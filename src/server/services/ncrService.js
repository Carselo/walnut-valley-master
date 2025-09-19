import axios from 'axios';
import database from '../config/database.js';
import { logger } from '../middleware/logger.js';

class NCRService {
  constructor() {
    this.baseURL = process.env.NCR_BASE_URL;
    this.clientId = process.env.NCR_CLIENT_ID;
    this.clientSecret = process.env.NCR_CLIENT_SECRET;
    this.apiVersion = process.env.NCR_API_VERSION || 'v1';
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  // Get OAuth access token
  async getAccessToken() {
    try {
      // Check if token is still valid
      if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
        return this.accessToken;
      }

      const response = await axios.post(`${this.baseURL}/oauth/token`, {
        grant_type: 'client_credentials',
        client_id: this.clientId,
        client_secret: this.clientSecret
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 60000; // 1 minute buffer

      logger.info('NCR access token obtained successfully');
      return this.accessToken;
    } catch (error) {
      logger.error('Failed to get NCR access token:', error);
      throw new Error('NCR authentication failed');
    }
  }

  // Make authenticated API request
  async makeRequest(method, endpoint, data = null) {
    try {
      const token = await this.getAccessToken();

      const config = {
        method,
        url: `${this.baseURL}/${this.apiVersion}${endpoint}`,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      };

      if (data) {
        config.data = data;
      }

      const response = await axios(config);
      return response.data;
    } catch (error) {
      logger.error(`NCR API request failed: ${method} ${endpoint}`, error);
      throw error;
    }
  }

  // Get all locations from NCR
  async getLocations() {
    try {
      return await this.makeRequest('GET', '/locations');
    } catch (error) {
      logger.error('Failed to fetch NCR locations:', error);
      throw error;
    }
  }

  // Get inventory for a specific location
  async getLocationInventory(ncrLocationId) {
    try {
      return await this.makeRequest('GET', `/locations/${ncrLocationId}/inventory`);
    } catch (error) {
      logger.error(`Failed to fetch inventory for location ${ncrLocationId}:`, error);
      throw error;
    }
  }

  // Get specific item details
  async getItem(itemId) {
    try {
      return await this.makeRequest('GET', `/items/${itemId}`);
    } catch (error) {
      logger.error(`Failed to fetch item ${itemId}:`, error);
      throw error;
    }
  }

  // Update inventory quantity for an item at a location
  async updateInventoryQuantity(ncrLocationId, itemId, quantity, reason = 'Transfer') {
    try {
      const data = {
        quantity,
        reason,
        timestamp: new Date().toISOString()
      };

      return await this.makeRequest('PUT', `/locations/${ncrLocationId}/inventory/${itemId}`, data);
    } catch (error) {
      logger.error(`Failed to update inventory for item ${itemId} at location ${ncrLocationId}:`, error);
      throw error;
    }
  }

  // Process transfer in NCR (reduce at source, increase at destination)
  async processTransfer(fromLocationId, toLocationId, items) {
    const results = [];

    try {
      // Process each item in the transfer
      for (const item of items) {
        try {
          // Reduce quantity at source location
          await this.updateInventoryQuantity(
            fromLocationId,
            item.ncr_item_id,
            -item.quantity_shipped,
            `Transfer to ${toLocationId}`
          );

          // Increase quantity at destination location
          await this.updateInventoryQuantity(
            toLocationId,
            item.ncr_item_id,
            item.quantity_shipped,
            `Transfer from ${fromLocationId}`
          );

          results.push({
            item_id: item.ncr_item_id,
            status: 'success',
            quantity: item.quantity_shipped
          });

          logger.info(`Transfer processed in NCR: ${item.quantity_shipped} of ${item.ncr_item_id} from ${fromLocationId} to ${toLocationId}`);
        } catch (error) {
          results.push({
            item_id: item.ncr_item_id,
            status: 'failed',
            error: error.message
          });

          logger.error(`Failed to process transfer for item ${item.ncr_item_id}:`, error);
        }
      }

      return results;
    } catch (error) {
      logger.error('Failed to process transfer in NCR:', error);
      throw error;
    }
  }

  // Sync inventory from NCR to local database
  async syncInventory(locationId = null) {
    try {
      const syncLog = {
        sync_type: locationId ? 'INCREMENTAL' : 'FULL',
        location_id: locationId,
        started_at: new Date(),
        records_processed: 0,
        records_updated: 0,
        records_failed: 0
      };

      logger.info(`Starting NCR inventory sync: ${syncLog.sync_type}${locationId ? ` for location ${locationId}` : ''}`);

      // Get locations to sync
      let locationsToSync = [];
      if (locationId) {
        const location = await database.get('SELECT * FROM locations WHERE id = $1', [locationId]);
        if (location) {
          locationsToSync.push(location);
        }
      } else {
        locationsToSync = await database.all('SELECT * FROM locations WHERE is_active = true AND ncr_location_id IS NOT NULL');
      }

      for (const location of locationsToSync) {
        try {
          // Get inventory from NCR
          const ncrInventory = await this.getLocationInventory(location.ncr_location_id);

          for (const ncrItem of ncrInventory.items || []) {
            syncLog.records_processed++;

            try {
              // Update or insert inventory item
              const existingItem = await database.get(
                'SELECT * FROM inventory_items WHERE ncr_item_id = $1 AND location_id = $2',
                [ncrItem.id, location.id]
              );

              if (existingItem) {
                // Update existing item
                await database.run(`
                  UPDATE inventory_items
                  SET quantity_on_hand = $1,
                      sell_price = $2,
                      last_ncr_sync = CURRENT_TIMESTAMP,
                      updated_at = CURRENT_TIMESTAMP
                  WHERE id = $3
                `, [ncrItem.quantity, ncrItem.price, existingItem.id]);
              } else {
                // Insert new item
                await database.run(`
                  INSERT INTO inventory_items (
                    sku, name, description, category, unit_of_measure,
                    cost_price, sell_price, location_id, quantity_on_hand,
                    ncr_item_id, last_ncr_sync
                  ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP)
                `, [
                  ncrItem.sku || ncrItem.id,
                  ncrItem.name,
                  ncrItem.description,
                  ncrItem.category || 'General',
                  ncrItem.unit || 'Each',
                  ncrItem.cost,
                  ncrItem.price,
                  location.id,
                  ncrItem.quantity,
                  ncrItem.id
                ]);
              }

              syncLog.records_updated++;
            } catch (error) {
              syncLog.records_failed++;
              logger.error(`Failed to sync item ${ncrItem.id} for location ${location.id}:`, error);
            }
          }
        } catch (error) {
          logger.error(`Failed to sync inventory for location ${location.id}:`, error);
        }
      }

      // Log sync completion
      syncLog.completed_at = new Date();
      syncLog.status = syncLog.records_failed > 0 ? 'PARTIAL' : 'SUCCESS';

      await database.run(`
        INSERT INTO ncr_sync_logs (
          sync_type, location_id, status, records_processed,
          records_updated, records_failed, started_at, completed_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [
        syncLog.sync_type,
        syncLog.location_id,
        syncLog.status,
        syncLog.records_processed,
        syncLog.records_updated,
        syncLog.records_failed,
        syncLog.started_at,
        syncLog.completed_at
      ]);

      logger.info(`NCR sync completed: ${syncLog.records_updated}/${syncLog.records_processed} records updated`);
      return syncLog;
    } catch (error) {
      logger.error('NCR inventory sync failed:', error);

      // Log failed sync
      await database.run(`
        INSERT INTO ncr_sync_logs (
          sync_type, location_id, status, records_processed,
          records_updated, records_failed, error_message, started_at, completed_at
        ) VALUES ($1, $2, 'FAILED', 0, 0, 0, $3, $4, $5)
      `, [
        locationId ? 'INCREMENTAL' : 'FULL',
        locationId,
        error.message,
        new Date(),
        new Date()
      ]);

      throw error;
    }
  }

  // Get sync history
  async getSyncHistory(limit = 50) {
    try {
      return await database.all(`
        SELECT nsl.*, l.name as location_name
        FROM ncr_sync_logs nsl
        LEFT JOIN locations l ON nsl.location_id = l.id
        ORDER BY nsl.started_at DESC
        LIMIT $1
      `, [limit]);
    } catch (error) {
      logger.error('Failed to get sync history:', error);
      throw error;
    }
  }
}

export default new NCRService();