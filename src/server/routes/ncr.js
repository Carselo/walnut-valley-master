import express from 'express';
import { requireRole } from '../middleware/auth.js';
import { logger } from '../middleware/logger.js';
import ncrService from '../services/ncrService.js';

const router = express.Router();

// Get NCR locations
router.get('/locations', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const locations = await ncrService.getLocations();
    res.json(locations);
  } catch (error) {
    logger.error('Failed to fetch NCR locations:', error);
    res.status(500).json({ error: 'Failed to fetch NCR locations: ' + error.message });
  }
});

// Get inventory for NCR location
router.get('/locations/:ncrLocationId/inventory', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { ncrLocationId } = req.params;
    const inventory = await ncrService.getLocationInventory(ncrLocationId);
    res.json(inventory);
  } catch (error) {
    logger.error(`Failed to fetch NCR inventory for location ${req.params.ncrLocationId}:`, error);
    res.status(500).json({ error: 'Failed to fetch NCR inventory: ' + error.message });
  }
});

// Get NCR item details
router.get('/items/:itemId', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { itemId } = req.params;
    const item = await ncrService.getItem(itemId);
    res.json(item);
  } catch (error) {
    logger.error(`Failed to fetch NCR item ${req.params.itemId}:`, error);
    res.status(500).json({ error: 'Failed to fetch NCR item: ' + error.message });
  }
});

// Update inventory quantity in NCR
router.put('/locations/:ncrLocationId/inventory/:itemId', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { ncrLocationId, itemId } = req.params;
    const { quantity, reason = 'Manual adjustment' } = req.body;

    if (typeof quantity !== 'number') {
      return res.status(400).json({ error: 'Quantity must be a number' });
    }

    const result = await ncrService.updateInventoryQuantity(ncrLocationId, itemId, quantity, reason);

    logger.info(`NCR inventory updated: ${quantity} for item ${itemId} at location ${ncrLocationId} by user ${req.user.username}`);

    res.json(result);
  } catch (error) {
    logger.error(`Failed to update NCR inventory:`, error);
    res.status(500).json({ error: 'Failed to update NCR inventory: ' + error.message });
  }
});

// Sync inventory from NCR
router.post('/sync', requireRole(['admin']), async (req, res) => {
  try {
    const { location_id, sync_type = 'FULL' } = req.body;

    const result = await ncrService.syncInventory(location_id);

    logger.info(`NCR sync initiated by user ${req.user.username}: ${sync_type}${location_id ? ` for location ${location_id}` : ''}`);

    res.json({
      message: 'NCR sync completed successfully',
      result
    });
  } catch (error) {
    logger.error('NCR sync failed:', error);
    res.status(500).json({ error: 'NCR sync failed: ' + error.message });
  }
});

// Get sync history
router.get('/sync/history', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { limit = 50 } = req.query;

    const history = await ncrService.getSyncHistory(parseInt(limit));

    res.json(history);
  } catch (error) {
    logger.error('Failed to fetch NCR sync history:', error);
    res.status(500).json({ error: 'Failed to fetch sync history: ' + error.message });
  }
});

// Test NCR connection
router.get('/test-connection', requireRole(['admin']), async (req, res) => {
  try {
    // Try to get access token
    const token = await ncrService.getAccessToken();

    if (token) {
      // Try to fetch locations to test API access
      const locations = await ncrService.getLocations();

      res.json({
        status: 'connected',
        message: 'NCR connection successful',
        locations_count: locations?.length || 0,
        test_time: new Date().toISOString()
      });
    } else {
      res.status(500).json({
        status: 'failed',
        message: 'Failed to obtain access token'
      });
    }
  } catch (error) {
    logger.error('NCR connection test failed:', error);
    res.status(500).json({
      status: 'failed',
      message: 'NCR connection failed: ' + error.message
    });
  }
});

export default router;