import express from 'express';
import database from '../config/database.js';
import { requireRole, requireLocation } from '../middleware/auth.js';
import { logger } from '../middleware/logger.js';
import ncrService from '../services/ncrService.js';

const router = express.Router();

// Get inventory items (with filters)
router.get('/', async (req, res) => {
  try {
    const {
      location_id,
      category,
      search,
      low_stock,
      page = 1,
      limit = 50,
      sort_by = 'name',
      sort_order = 'ASC'
    } = req.query;

    let whereConditions = ['ii.is_active = true'];
    let queryParams = [];
    let paramCount = 0;

    // Filter by location
    if (location_id) {
      paramCount++;
      whereConditions.push(`ii.location_id = $${paramCount}`);
      queryParams.push(location_id);
    } else if (req.user.role === 'employee') {
      // Employees can only see their location's inventory
      paramCount++;
      whereConditions.push(`ii.location_id = $${paramCount}`);
      queryParams.push(req.user.location_id);
    }

    // Filter by category
    if (category) {
      paramCount++;
      whereConditions.push(`ii.category = $${paramCount}`);
      queryParams.push(category);
    }

    // Search filter
    if (search) {
      paramCount++;
      whereConditions.push(`(ii.name ILIKE $${paramCount} OR ii.sku ILIKE $${paramCount} OR ii.description ILIKE $${paramCount})`);
      queryParams.push(`%${search}%`);
    }

    // Low stock filter
    if (low_stock === 'true') {
      whereConditions.push('ii.quantity_on_hand <= ii.reorder_point');
    }

    // Validate sort fields
    const validSortFields = ['name', 'sku', 'category', 'quantity_on_hand', 'sell_price', 'updated_at'];
    const validSortOrders = ['ASC', 'DESC'];

    const sortField = validSortFields.includes(sort_by) ? sort_by : 'name';
    const sortDirection = validSortOrders.includes(sort_order.toUpperCase()) ? sort_order.toUpperCase() : 'ASC';

    // Calculate offset
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const query = `
      SELECT
        ii.*,
        l.name as location_name,
        l.is_hub as location_is_hub
      FROM inventory_items ii
      JOIN locations l ON ii.location_id = l.id
      WHERE ${whereConditions.join(' AND ')}
      ORDER BY ii.${sortField} ${sortDirection}
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `;

    queryParams.push(parseInt(limit), offset);

    const items = await database.all(query, queryParams);

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM inventory_items ii
      JOIN locations l ON ii.location_id = l.id
      WHERE ${whereConditions.join(' AND ')}
    `;

    const countResult = await database.get(countQuery, queryParams.slice(0, -2));
    const total = parseInt(countResult.total);

    res.json({
      items,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        total_pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    logger.error('Failed to fetch inventory:', error);
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
});

// Get specific inventory item
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const item = await database.get(`
      SELECT
        ii.*,
        l.name as location_name,
        l.ncr_location_id,
        l.is_hub as location_is_hub
      FROM inventory_items ii
      JOIN locations l ON ii.location_id = l.id
      WHERE ii.id = $1 AND ii.is_active = true
    `, [id]);

    if (!item) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }

    // Check location access
    if (req.user.role === 'employee' && item.location_id !== req.user.location_id) {
      return res.status(403).json({ error: 'Access denied to this location' });
    }

    res.json(item);
  } catch (error) {
    logger.error(`Failed to fetch inventory item ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to fetch inventory item' });
  }
});

// Search inventory across all locations
router.get('/search/multi-location', async (req, res) => {
  try {
    const { search, limit = 20 } = req.query;

    if (!search) {
      return res.status(400).json({ error: 'Search term is required' });
    }

    const items = await database.all(`
      SELECT
        ii.id,
        ii.sku,
        ii.name,
        ii.description,
        ii.category,
        ii.unit_of_measure,
        ii.sell_price,
        ii.quantity_on_hand,
        ii.quantity_available,
        l.id as location_id,
        l.name as location_name,
        l.is_hub
      FROM inventory_items ii
      JOIN locations l ON ii.location_id = l.id
      WHERE ii.is_active = true
        AND l.is_active = true
        AND (ii.name ILIKE $1 OR ii.sku ILIKE $1 OR ii.description ILIKE $1)
      ORDER BY ii.name, l.is_hub DESC, l.name
      LIMIT $2
    `, [`%${search}%`, parseInt(limit)]);

    // Group by item (sku/name) and show availability across locations
    const groupedItems = {};

    items.forEach(item => {
      const key = `${item.sku}-${item.name}`;
      if (!groupedItems[key]) {
        groupedItems[key] = {
          sku: item.sku,
          name: item.name,
          description: item.description,
          category: item.category,
          unit_of_measure: item.unit_of_measure,
          sell_price: item.sell_price,
          locations: []
        };
      }

      groupedItems[key].locations.push({
        location_id: item.location_id,
        location_name: item.location_name,
        is_hub: item.is_hub,
        quantity_on_hand: item.quantity_on_hand,
        quantity_available: item.quantity_available,
        inventory_item_id: item.id
      });
    });

    res.json(Object.values(groupedItems));
  } catch (error) {
    logger.error('Failed to search inventory across locations:', error);
    res.status(500).json({ error: 'Failed to search inventory' });
  }
});

// Create new inventory item (managers and admins)
router.post('/', requireRole(['manager', 'admin']), async (req, res) => {
  try {
    const {
      sku,
      name,
      description,
      category,
      unit_of_measure,
      cost_price,
      sell_price,
      location_id,
      quantity_on_hand = 0,
      reorder_point = 0,
      max_stock_level,
      expiration_date,
      lot_number,
      ncr_item_id
    } = req.body;

    // Validate required fields
    if (!sku || !name || !category || !unit_of_measure || !location_id) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    // Check if SKU already exists at this location
    const existingItem = await database.get(
      'SELECT id FROM inventory_items WHERE sku = $1 AND location_id = $2',
      [sku, location_id]
    );

    if (existingItem) {
      return res.status(409).json({ error: 'SKU already exists at this location' });
    }

    // Check location access
    if (req.user.role === 'manager' && location_id !== req.user.location_id && location_id !== 1) {
      return res.status(403).json({ error: 'Access denied to this location' });
    }

    const result = await database.query(`
      INSERT INTO inventory_items (
        sku, name, description, category, unit_of_measure,
        cost_price, sell_price, location_id, quantity_on_hand,
        reorder_point, max_stock_level, expiration_date,
        lot_number, ncr_item_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *
    `, [
      sku, name, description, category, unit_of_measure,
      cost_price, sell_price, location_id, quantity_on_hand,
      reorder_point, max_stock_level, expiration_date,
      lot_number, ncr_item_id
    ]);

    const item = result.rows[0];

    logger.info(`New inventory item created: ${sku} at location ${location_id} by user ${req.user.username}`);

    res.status(201).json(item);
  } catch (error) {
    logger.error('Failed to create inventory item:', error);
    res.status(500).json({ error: 'Failed to create inventory item' });
  }
});

// Update inventory item (managers and admins)
router.put('/:id', requireRole(['manager', 'admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      sku,
      name,
      description,
      category,
      unit_of_measure,
      cost_price,
      sell_price,
      reorder_point,
      max_stock_level,
      expiration_date,
      lot_number,
      ncr_item_id,
      is_active
    } = req.body;

    // Get existing item
    const existingItem = await database.get('SELECT * FROM inventory_items WHERE id = $1', [id]);
    if (!existingItem) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }

    // Check location access
    if (req.user.role === 'manager' && existingItem.location_id !== req.user.location_id && existingItem.location_id !== 1) {
      return res.status(403).json({ error: 'Access denied to this location' });
    }

    // Check if SKU change conflicts with existing item
    if (sku && sku !== existingItem.sku) {
      const skuConflict = await database.get(
        'SELECT id FROM inventory_items WHERE sku = $1 AND location_id = $2 AND id != $3',
        [sku, existingItem.location_id, id]
      );

      if (skuConflict) {
        return res.status(409).json({ error: 'SKU already exists at this location' });
      }
    }

    const result = await database.query(`
      UPDATE inventory_items
      SET sku = COALESCE($1, sku),
          name = COALESCE($2, name),
          description = COALESCE($3, description),
          category = COALESCE($4, category),
          unit_of_measure = COALESCE($5, unit_of_measure),
          cost_price = COALESCE($6, cost_price),
          sell_price = COALESCE($7, sell_price),
          reorder_point = COALESCE($8, reorder_point),
          max_stock_level = COALESCE($9, max_stock_level),
          expiration_date = COALESCE($10, expiration_date),
          lot_number = COALESCE($11, lot_number),
          ncr_item_id = COALESCE($12, ncr_item_id),
          is_active = COALESCE($13, is_active),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $14
      RETURNING *
    `, [
      sku, name, description, category, unit_of_measure,
      cost_price, sell_price, reorder_point, max_stock_level,
      expiration_date, lot_number, ncr_item_id, is_active, id
    ]);

    const item = result.rows[0];

    logger.info(`Inventory item ${id} updated by user ${req.user.username}`);

    res.json(item);
  } catch (error) {
    logger.error(`Failed to update inventory item ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to update inventory item' });
  }
});

// Adjust inventory quantity (managers and admins)
router.post('/:id/adjust', requireRole(['manager', 'admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { adjustment, reason } = req.body;

    if (typeof adjustment !== 'number' || !reason) {
      return res.status(400).json({ error: 'Adjustment amount and reason are required' });
    }

    // Get existing item
    const existingItem = await database.get('SELECT * FROM inventory_items WHERE id = $1', [id]);
    if (!existingItem) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }

    // Check location access
    if (req.user.role === 'manager' && existingItem.location_id !== req.user.location_id && existingItem.location_id !== 1) {
      return res.status(403).json({ error: 'Access denied to this location' });
    }

    const newQuantity = parseFloat(existingItem.quantity_on_hand) + parseFloat(adjustment);

    if (newQuantity < 0) {
      return res.status(400).json({ error: 'Adjustment would result in negative inventory' });
    }

    // Update quantity
    const result = await database.query(`
      UPDATE inventory_items
      SET quantity_on_hand = $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `, [newQuantity, id]);

    const item = result.rows[0];

    // Log the adjustment
    await database.run(`
      INSERT INTO audit_logs (table_name, record_id, action, old_values, new_values, user_id)
      VALUES ('inventory_items', $1, 'UPDATE', $2, $3, $4)
    `, [
      id,
      JSON.stringify({ quantity_on_hand: existingItem.quantity_on_hand }),
      JSON.stringify({ quantity_on_hand: newQuantity, reason }),
      req.user.id
    ]);

    logger.info(`Inventory adjusted for item ${id}: ${adjustment} (${reason}) by user ${req.user.username}`);

    res.json(item);
  } catch (error) {
    logger.error(`Failed to adjust inventory for item ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to adjust inventory' });
  }
});

// Get inventory categories
router.get('/meta/categories', async (req, res) => {
  try {
    const categories = await database.all(`
      SELECT category, COUNT(*) as item_count
      FROM inventory_items
      WHERE is_active = true
      GROUP BY category
      ORDER BY category
    `);

    res.json(categories);
  } catch (error) {
    logger.error('Failed to fetch categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Sync inventory with NCR (admins only)
router.post('/sync/ncr', requireRole(['admin']), async (req, res) => {
  try {
    const { location_id } = req.body;

    const syncResult = await ncrService.syncInventory(location_id);

    logger.info(`NCR sync initiated by user ${req.user.username}${location_id ? ` for location ${location_id}` : ''}`);

    res.json({
      message: 'NCR sync completed',
      result: syncResult
    });
  } catch (error) {
    logger.error('NCR sync failed:', error);
    res.status(500).json({ error: 'NCR sync failed: ' + error.message });
  }
});

// Get NCR sync history
router.get('/sync/history', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    const history = await ncrService.getSyncHistory(parseInt(limit));

    res.json(history);
  } catch (error) {
    logger.error('Failed to fetch sync history:', error);
    res.status(500).json({ error: 'Failed to fetch sync history' });
  }
});

export default router;