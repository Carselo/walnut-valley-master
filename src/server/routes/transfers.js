import express from 'express';
import database from '../config/database.js';
import { requireRole } from '../middleware/auth.js';
import { logger } from '../middleware/logger.js';
import ncrService from '../services/ncrService.js';

const router = express.Router();

// Generate transfer number
function generateTransferNumber() {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const time = now.getTime().toString().slice(-6);
  return `TR${year}${month}${day}${time}`;
}

// Get transfers (with filters)
router.get('/', async (req, res) => {
  try {
    const {
      status,
      from_location_id,
      to_location_id,
      transfer_type,
      date_from,
      date_to,
      page = 1,
      limit = 20
    } = req.query;

    let whereConditions = ['1=1'];
    let queryParams = [];
    let paramCount = 0;

    // Role-based filtering
    if (req.user.role === 'employee') {
      paramCount++;
      whereConditions.push(`(it.from_location_id = $${paramCount} OR it.to_location_id = $${paramCount})`);
      queryParams.push(req.user.location_id);
    } else if (req.user.role === 'manager') {
      paramCount++;
      whereConditions.push(`(it.from_location_id = $${paramCount} OR it.to_location_id = $${paramCount} OR it.from_location_id = 1)`);
      queryParams.push(req.user.location_id);
    }

    // Status filter
    if (status) {
      paramCount++;
      whereConditions.push(`it.status = $${paramCount}`);
      queryParams.push(status);
    }

    // Location filters
    if (from_location_id) {
      paramCount++;
      whereConditions.push(`it.from_location_id = $${paramCount}`);
      queryParams.push(from_location_id);
    }

    if (to_location_id) {
      paramCount++;
      whereConditions.push(`it.to_location_id = $${paramCount}`);
      queryParams.push(to_location_id);
    }

    // Transfer type filter
    if (transfer_type) {
      paramCount++;
      whereConditions.push(`it.transfer_type = $${paramCount}`);
      queryParams.push(transfer_type);
    }

    // Date filters
    if (date_from) {
      paramCount++;
      whereConditions.push(`it.request_date >= $${paramCount}`);
      queryParams.push(date_from);
    }

    if (date_to) {
      paramCount++;
      whereConditions.push(`it.request_date <= $${paramCount}`);
      queryParams.push(date_to);
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const query = `
      SELECT
        it.*,
        fl.name as from_location_name,
        tl.name as to_location_name,
        ru.first_name || ' ' || ru.last_name as requested_by_name,
        au.first_name || ' ' || au.last_name as approved_by_name,
        cu.first_name || ' ' || cu.last_name as completed_by_name
      FROM inventory_transfers it
      JOIN locations fl ON it.from_location_id = fl.id
      JOIN locations tl ON it.to_location_id = tl.id
      JOIN users ru ON it.requested_by = ru.id
      LEFT JOIN users au ON it.approved_by = au.id
      LEFT JOIN users cu ON it.completed_by = cu.id
      WHERE ${whereConditions.join(' AND ')}
      ORDER BY it.request_date DESC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `;

    queryParams.push(parseInt(limit), offset);

    const transfers = await database.all(query, queryParams);

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM inventory_transfers it
      WHERE ${whereConditions.join(' AND ')}
    `;

    const countResult = await database.get(countQuery, queryParams.slice(0, -2));
    const total = parseInt(countResult.total);

    res.json({
      transfers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        total_pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    logger.error('Failed to fetch transfers:', error);
    res.status(500).json({ error: 'Failed to fetch transfers' });
  }
});

// Get specific transfer with items
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const transfer = await database.get(`
      SELECT
        it.*,
        fl.name as from_location_name,
        fl.ncr_location_id as from_ncr_location_id,
        tl.name as to_location_name,
        tl.ncr_location_id as to_ncr_location_id,
        ru.first_name || ' ' || ru.last_name as requested_by_name,
        au.first_name || ' ' || au.last_name as approved_by_name,
        cu.first_name || ' ' || cu.last_name as completed_by_name
      FROM inventory_transfers it
      JOIN locations fl ON it.from_location_id = fl.id
      JOIN locations tl ON it.to_location_id = tl.id
      JOIN users ru ON it.requested_by = ru.id
      LEFT JOIN users au ON it.approved_by = au.id
      LEFT JOIN users cu ON it.completed_by = cu.id
      WHERE it.id = $1
    `, [id]);

    if (!transfer) {
      return res.status(404).json({ error: 'Transfer not found' });
    }

    // Check access permissions
    const hasAccess = req.user.role === 'admin' ||
      transfer.from_location_id === req.user.location_id ||
      transfer.to_location_id === req.user.location_id ||
      (req.user.role === 'manager' && transfer.from_location_id === 1);

    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied to this transfer' });
    }

    // Get transfer items
    const items = await database.all(`
      SELECT
        ti.*,
        ii.sku,
        ii.name,
        ii.description,
        ii.unit_of_measure,
        ii.ncr_item_id,
        ii.quantity_on_hand as current_stock
      FROM transfer_items ti
      JOIN inventory_items ii ON ti.inventory_item_id = ii.id
      WHERE ti.transfer_id = $1
      ORDER BY ii.name
    `, [id]);

    res.json({
      ...transfer,
      items
    });
  } catch (error) {
    logger.error(`Failed to fetch transfer ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to fetch transfer' });
  }
});

// Create new transfer request
router.post('/', async (req, res) => {
  try {
    const {
      from_location_id,
      to_location_id,
      transfer_type = 'standard',
      notes,
      items
    } = req.body;

    // Validation
    if (!from_location_id || !to_location_id || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Required fields missing or invalid items' });
    }

    if (from_location_id === to_location_id) {
      return res.status(400).json({ error: 'Source and destination cannot be the same' });
    }

    // Check location access
    const canRequestFrom = req.user.role === 'admin' ||
      from_location_id === 1 || // Hub
      (req.user.role === 'manager' && from_location_id === req.user.location_id);

    const canRequestTo = req.user.role === 'admin' ||
      to_location_id === req.user.location_id ||
      (req.user.role === 'manager' && to_location_id === req.user.location_id);

    if (!canRequestFrom || !canRequestTo) {
      return res.status(403).json({ error: 'Access denied for this transfer route' });
    }

    const transferNumber = generateTransferNumber();

    // Begin transaction
    try {
      await database.query('BEGIN');

      // Create transfer
      const transferResult = await database.query(`
        INSERT INTO inventory_transfers (
          transfer_number, from_location_id, to_location_id,
          transfer_type, requested_by, notes
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `, [transferNumber, from_location_id, to_location_id, transfer_type, req.user.id, notes]);

      const transfer = transferResult.rows[0];

      let totalItems = 0;
      let totalValue = 0;

      // Add transfer items
      for (const item of items) {
        const { inventory_item_id, quantity_requested } = item;

        if (!inventory_item_id || !quantity_requested || quantity_requested <= 0) {
          throw new Error('Invalid item data');
        }

        // Get item details and validate
        const inventoryItem = await database.get(
          'SELECT * FROM inventory_items WHERE id = $1 AND location_id = $2 AND is_active = true',
          [inventory_item_id, from_location_id]
        );

        if (!inventoryItem) {
          throw new Error(`Item ${inventory_item_id} not found at source location`);
        }

        if (inventoryItem.quantity_available < quantity_requested) {
          throw new Error(`Insufficient stock for item ${inventoryItem.name}. Available: ${inventoryItem.quantity_available}, Requested: ${quantity_requested}`);
        }

        // Create transfer item
        await database.run(`
          INSERT INTO transfer_items (
            transfer_id, inventory_item_id, quantity_requested, unit_cost
          ) VALUES ($1, $2, $3, $4)
        `, [transfer.id, inventory_item_id, quantity_requested, inventoryItem.cost_price]);

        // Reserve inventory
        await database.run(`
          UPDATE inventory_items
          SET quantity_allocated = quantity_allocated + $1,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = $2
        `, [quantity_requested, inventory_item_id]);

        totalItems++;
        totalValue += (inventoryItem.cost_price || 0) * quantity_requested;
      }

      // Update transfer totals
      await database.run(`
        UPDATE inventory_transfers
        SET total_items = $1, total_value = $2
        WHERE id = $3
      `, [totalItems, totalValue, transfer.id]);

      await database.query('COMMIT');

      logger.info(`Transfer ${transferNumber} created by user ${req.user.username}`);

      res.status(201).json({
        ...transfer,
        total_items: totalItems,
        total_value: totalValue
      });
    } catch (error) {
      await database.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    logger.error('Failed to create transfer:', error);
    res.status(500).json({ error: 'Failed to create transfer: ' + error.message });
  }
});

// Approve transfer (managers and admins)
router.post('/:id/approve', requireRole(['manager', 'admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { approved_items, notes } = req.body;

    const transfer = await database.get('SELECT * FROM inventory_transfers WHERE id = $1', [id]);

    if (!transfer) {
      return res.status(404).json({ error: 'Transfer not found' });
    }

    if (transfer.status !== 'pending') {
      return res.status(400).json({ error: 'Transfer is not in pending status' });
    }

    // Check approval permissions
    const canApprove = req.user.role === 'admin' ||
      (req.user.role === 'manager' && (transfer.from_location_id === req.user.location_id || transfer.from_location_id === 1));

    if (!canApprove) {
      return res.status(403).json({ error: 'Cannot approve this transfer' });
    }

    try {
      await database.query('BEGIN');

      // Update transfer status
      await database.run(`
        UPDATE inventory_transfers
        SET status = 'approved',
            approved_by = $1,
            approved_date = CURRENT_TIMESTAMP,
            notes = COALESCE($2, notes)
        WHERE id = $3
      `, [req.user.id, notes, id]);

      // Update approved quantities for items
      if (approved_items && Array.isArray(approved_items)) {
        for (const approvedItem of approved_items) {
          const { transfer_item_id, quantity_approved } = approvedItem;

          if (quantity_approved >= 0) {
            await database.run(`
              UPDATE transfer_items
              SET quantity_approved = $1
              WHERE id = $2 AND transfer_id = $3
            `, [quantity_approved, transfer_item_id, id]);
          }
        }
      } else {
        // Auto-approve all requested quantities
        await database.run(`
          UPDATE transfer_items
          SET quantity_approved = quantity_requested
          WHERE transfer_id = $1
        `, [id]);
      }

      await database.query('COMMIT');

      logger.info(`Transfer ${transfer.transfer_number} approved by user ${req.user.username}`);

      res.json({ message: 'Transfer approved successfully' });
    } catch (error) {
      await database.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    logger.error(`Failed to approve transfer ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to approve transfer' });
  }
});

// Ship transfer (managers and admins)
router.post('/:id/ship', requireRole(['manager', 'admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { shipped_items, notes } = req.body;

    const transfer = await database.get('SELECT * FROM inventory_transfers WHERE id = $1', [id]);

    if (!transfer) {
      return res.status(404).json({ error: 'Transfer not found' });
    }

    if (transfer.status !== 'approved') {
      return res.status(400).json({ error: 'Transfer must be approved before shipping' });
    }

    // Check shipping permissions
    const canShip = req.user.role === 'admin' ||
      (req.user.role === 'manager' && (transfer.from_location_id === req.user.location_id || transfer.from_location_id === 1));

    if (!canShip) {
      return res.status(403).json({ error: 'Cannot ship this transfer' });
    }

    try {
      await database.query('BEGIN');

      // Update transfer status
      await database.run(`
        UPDATE inventory_transfers
        SET status = 'in_transit',
            shipped_date = CURRENT_TIMESTAMP,
            notes = COALESCE($1, notes)
        WHERE id = $2
      `, [notes, id]);

      // Update shipped quantities and adjust inventory
      if (shipped_items && Array.isArray(shipped_items)) {
        for (const shippedItem of shipped_items) {
          const { transfer_item_id, quantity_shipped } = shippedItem;

          if (quantity_shipped > 0) {
            // Get transfer item details
            const transferItem = await database.get(`
              SELECT ti.*, ii.id as inventory_item_id
              FROM transfer_items ti
              JOIN inventory_items ii ON ti.inventory_item_id = ii.id
              WHERE ti.id = $1 AND ti.transfer_id = $2
            `, [transfer_item_id, id]);

            if (transferItem) {
              // Update shipped quantity
              await database.run(`
                UPDATE transfer_items
                SET quantity_shipped = $1
                WHERE id = $2
              `, [quantity_shipped, transfer_item_id]);

              // Reduce inventory at source
              await database.run(`
                UPDATE inventory_items
                SET quantity_on_hand = quantity_on_hand - $1,
                    quantity_allocated = quantity_allocated - LEAST(quantity_allocated, $1),
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = $2
              `, [quantity_shipped, transferItem.inventory_item_id]);
            }
          }
        }
      } else {
        // Auto-ship all approved quantities
        const transferItems = await database.all(`
          SELECT ti.*, ii.id as inventory_item_id
          FROM transfer_items ti
          JOIN inventory_items ii ON ti.inventory_item_id = ii.id
          WHERE ti.transfer_id = $1
        `, [id]);

        for (const item of transferItems) {
          const shippedQty = item.quantity_approved || item.quantity_requested;

          await database.run(`
            UPDATE transfer_items
            SET quantity_shipped = $1
            WHERE id = $2
          `, [shippedQty, item.id]);

          await database.run(`
            UPDATE inventory_items
            SET quantity_on_hand = quantity_on_hand - $1,
                quantity_allocated = quantity_allocated - LEAST(quantity_allocated, $1),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
          `, [shippedQty, item.inventory_item_id]);
        }
      }

      await database.query('COMMIT');

      logger.info(`Transfer ${transfer.transfer_number} shipped by user ${req.user.username}`);

      res.json({ message: 'Transfer shipped successfully' });
    } catch (error) {
      await database.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    logger.error(`Failed to ship transfer ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to ship transfer' });
  }
});

// Complete transfer and sync with NCR
router.post('/:id/complete', requireRole(['manager', 'admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { received_items, notes, sync_ncr = true } = req.body;

    const transfer = await database.get(`
      SELECT it.*, fl.ncr_location_id as from_ncr_id, tl.ncr_location_id as to_ncr_id
      FROM inventory_transfers it
      JOIN locations fl ON it.from_location_id = fl.id
      JOIN locations tl ON it.to_location_id = tl.id
      WHERE it.id = $1
    `, [id]);

    if (!transfer) {
      return res.status(404).json({ error: 'Transfer not found' });
    }

    if (transfer.status !== 'in_transit') {
      return res.status(400).json({ error: 'Transfer must be in transit before completion' });
    }

    // Check completion permissions
    const canComplete = req.user.role === 'admin' ||
      (req.user.role === 'manager' && transfer.to_location_id === req.user.location_id);

    if (!canComplete) {
      return res.status(403).json({ error: 'Cannot complete this transfer' });
    }

    try {
      await database.query('BEGIN');

      const transferItems = await database.all(`
        SELECT ti.*, ii.sku, ii.name, ii.ncr_item_id
        FROM transfer_items ti
        JOIN inventory_items ii ON ti.inventory_item_id = ii.id
        WHERE ti.transfer_id = $1
      `, [id]);

      let ncrSyncResults = [];

      // Process received items
      for (const transferItem of transferItems) {
        let receivedQty = transferItem.quantity_shipped;

        // Use received quantities if provided
        if (received_items && Array.isArray(received_items)) {
          const receivedItem = received_items.find(ri => ri.transfer_item_id === transferItem.id);
          if (receivedItem && receivedItem.quantity_received >= 0) {
            receivedQty = receivedItem.quantity_received;
          }
        }

        // Update received quantity
        await database.run(`
          UPDATE transfer_items
          SET quantity_received = $1
          WHERE id = $2
        `, [receivedQty, transferItem.id]);

        if (receivedQty > 0) {
          // Find or create inventory item at destination
          let destInventoryItem = await database.get(`
            SELECT * FROM inventory_items
            WHERE sku = $1 AND location_id = $2
          `, [transferItem.sku, transfer.to_location_id]);

          if (!destInventoryItem) {
            // Create new inventory item at destination
            const sourceItem = await database.get('SELECT * FROM inventory_items WHERE id = $1', [transferItem.inventory_item_id]);

            const result = await database.query(`
              INSERT INTO inventory_items (
                sku, name, description, category, unit_of_measure,
                cost_price, sell_price, location_id, quantity_on_hand,
                reorder_point, max_stock_level, ncr_item_id
              ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
              RETURNING *
            `, [
              sourceItem.sku, sourceItem.name, sourceItem.description,
              sourceItem.category, sourceItem.unit_of_measure,
              sourceItem.cost_price, sourceItem.sell_price,
              transfer.to_location_id, receivedQty,
              sourceItem.reorder_point, sourceItem.max_stock_level,
              sourceItem.ncr_item_id
            ]);

            destInventoryItem = result.rows[0];
          } else {
            // Update existing inventory
            await database.run(`
              UPDATE inventory_items
              SET quantity_on_hand = quantity_on_hand + $1,
                  updated_at = CURRENT_TIMESTAMP
              WHERE id = $2
            `, [receivedQty, destInventoryItem.id]);
          }

          // Prepare for NCR sync
          if (sync_ncr && transferItem.ncr_item_id && transfer.from_ncr_id && transfer.to_ncr_id) {
            ncrSyncResults.push({
              ncr_item_id: transferItem.ncr_item_id,
              quantity_shipped: receivedQty
            });
          }
        }
      }

      // Sync with NCR if requested
      if (sync_ncr && ncrSyncResults.length > 0 && transfer.from_ncr_id && transfer.to_ncr_id) {
        try {
          await ncrService.processTransfer(transfer.from_ncr_id, transfer.to_ncr_id, ncrSyncResults);
          logger.info(`NCR sync completed for transfer ${transfer.transfer_number}`);
        } catch (ncrError) {
          logger.error(`NCR sync failed for transfer ${transfer.transfer_number}:`, ncrError);
          // Don't fail the transfer if NCR sync fails, just log it
        }
      }

      // Complete transfer
      await database.run(`
        UPDATE inventory_transfers
        SET status = 'completed',
            completed_by = $1,
            completed_date = CURRENT_TIMESTAMP,
            notes = COALESCE($2, notes)
        WHERE id = $3
      `, [req.user.id, notes, id]);

      await database.query('COMMIT');

      logger.info(`Transfer ${transfer.transfer_number} completed by user ${req.user.username}`);

      res.json({
        message: 'Transfer completed successfully',
        ncr_synced: sync_ncr && ncrSyncResults.length > 0
      });
    } catch (error) {
      await database.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    logger.error(`Failed to complete transfer ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to complete transfer' });
  }
});

// Cancel transfer
router.post('/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const transfer = await database.get('SELECT * FROM inventory_transfers WHERE id = $1', [id]);

    if (!transfer) {
      return res.status(404).json({ error: 'Transfer not found' });
    }

    if (!['pending', 'approved'].includes(transfer.status)) {
      return res.status(400).json({ error: 'Cannot cancel transfer in current status' });
    }

    // Check cancellation permissions
    const canCancel = req.user.role === 'admin' ||
      transfer.requested_by === req.user.id ||
      (req.user.role === 'manager' && (
        transfer.from_location_id === req.user.location_id ||
        transfer.to_location_id === req.user.location_id
      ));

    if (!canCancel) {
      return res.status(403).json({ error: 'Cannot cancel this transfer' });
    }

    try {
      await database.query('BEGIN');

      // Release allocated inventory
      await database.run(`
        UPDATE inventory_items
        SET quantity_allocated = quantity_allocated - ti.quantity_requested
        FROM transfer_items ti
        WHERE inventory_items.id = ti.inventory_item_id
          AND ti.transfer_id = $1
      `, [id]);

      // Cancel transfer
      await database.run(`
        UPDATE inventory_transfers
        SET status = 'cancelled',
            notes = COALESCE($1, notes)
        WHERE id = $2
      `, [reason, id]);

      await database.query('COMMIT');

      logger.info(`Transfer ${transfer.transfer_number} cancelled by user ${req.user.username}`);

      res.json({ message: 'Transfer cancelled successfully' });
    } catch (error) {
      await database.query('ROLLBACK');
      throw error;
    }
  } catch (error) {
    logger.error(`Failed to cancel transfer ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to cancel transfer' });
  }
});

// Get transfer statistics
router.get('/stats/summary', requireRole(['manager', 'admin']), async (req, res) => {
  try {
    const { location_id, days = 30 } = req.query;

    let locationFilter = '';
    let params = [days];

    if (location_id) {
      locationFilter = 'AND (from_location_id = $2 OR to_location_id = $2)';
      params.push(location_id);
    } else if (req.user.role === 'manager') {
      locationFilter = 'AND (from_location_id = $2 OR to_location_id = $2)';
      params.push(req.user.location_id);
    }

    const stats = await database.get(`
      SELECT
        COUNT(*) as total_transfers,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_transfers,
        COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_transfers,
        COUNT(CASE WHEN status = 'in_transit' THEN 1 END) as in_transit_transfers,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_transfers,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_transfers,
        AVG(total_value) as avg_transfer_value,
        SUM(total_value) as total_transfer_value
      FROM inventory_transfers
      WHERE request_date >= CURRENT_DATE - INTERVAL '${days} days'
        ${locationFilter}
    `, params);

    res.json(stats);
  } catch (error) {
    logger.error('Failed to fetch transfer statistics:', error);
    res.status(500).json({ error: 'Failed to fetch transfer statistics' });
  }
});

export default router;