import express from 'express';
import database from '../config/database.js';
import { requireRole } from '../middleware/auth.js';
import { logger } from '../middleware/logger.js';

const router = express.Router();

// Get all locations
router.get('/', async (req, res) => {
  try {
    const locations = await database.all(`
      SELECT l.*,
        COUNT(ii.id) as total_items,
        SUM(ii.quantity_on_hand * ii.cost_price) as total_inventory_value
      FROM locations l
      LEFT JOIN inventory_items ii ON l.id = ii.location_id AND ii.is_active = true
      WHERE l.is_active = true
      GROUP BY l.id
      ORDER BY l.is_hub DESC, l.name
    `);

    res.json(locations);
  } catch (error) {
    logger.error('Failed to fetch locations:', error);
    res.status(500).json({ error: 'Failed to fetch locations' });
  }
});

// Get specific location
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const location = await database.get(`
      SELECT l.*,
        COUNT(ii.id) as total_items,
        SUM(ii.quantity_on_hand * ii.cost_price) as total_inventory_value,
        COUNT(DISTINCT u.id) as total_employees
      FROM locations l
      LEFT JOIN inventory_items ii ON l.id = ii.location_id AND ii.is_active = true
      LEFT JOIN users u ON l.id = u.location_id AND u.is_active = true
      WHERE l.id = $1 AND l.is_active = true
      GROUP BY l.id
    `, [id]);

    if (!location) {
      return res.status(404).json({ error: 'Location not found' });
    }

    res.json(location);
  } catch (error) {
    logger.error(`Failed to fetch location ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to fetch location' });
  }
});

// Create new location (admin only)
router.post('/', requireRole(['admin']), async (req, res) => {
  try {
    const {
      name,
      address,
      city,
      state,
      zip_code,
      phone,
      is_hub = false,
      ncr_location_id
    } = req.body;

    // Validate required fields
    if (!name || !address || !city || !state || !zip_code) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    // Check if NCR location ID is unique
    if (ncr_location_id) {
      const existingNCR = await database.get(
        'SELECT id FROM locations WHERE ncr_location_id = $1',
        [ncr_location_id]
      );

      if (existingNCR) {
        return res.status(409).json({ error: 'NCR location ID already exists' });
      }
    }

    const result = await database.query(`
      INSERT INTO locations (name, address, city, state, zip_code, phone, is_hub, ncr_location_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [name, address, city, state, zip_code, phone, is_hub, ncr_location_id]);

    const location = result.rows[0];

    logger.info(`New location created: ${name} by user ${req.user.username}`);

    res.status(201).json(location);
  } catch (error) {
    logger.error('Failed to create location:', error);
    res.status(500).json({ error: 'Failed to create location' });
  }
});

// Update location (admin only)
router.put('/:id', requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      address,
      city,
      state,
      zip_code,
      phone,
      is_hub,
      ncr_location_id,
      is_active
    } = req.body;

    // Check if location exists
    const existingLocation = await database.get('SELECT * FROM locations WHERE id = $1', [id]);
    if (!existingLocation) {
      return res.status(404).json({ error: 'Location not found' });
    }

    // Check if NCR location ID is unique (if changed)
    if (ncr_location_id && ncr_location_id !== existingLocation.ncr_location_id) {
      const existingNCR = await database.get(
        'SELECT id FROM locations WHERE ncr_location_id = $1 AND id != $2',
        [ncr_location_id, id]
      );

      if (existingNCR) {
        return res.status(409).json({ error: 'NCR location ID already exists' });
      }
    }

    const result = await database.query(`
      UPDATE locations
      SET name = COALESCE($1, name),
          address = COALESCE($2, address),
          city = COALESCE($3, city),
          state = COALESCE($4, state),
          zip_code = COALESCE($5, zip_code),
          phone = COALESCE($6, phone),
          is_hub = COALESCE($7, is_hub),
          ncr_location_id = COALESCE($8, ncr_location_id),
          is_active = COALESCE($9, is_active),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $10
      RETURNING *
    `, [name, address, city, state, zip_code, phone, is_hub, ncr_location_id, is_active, id]);

    const location = result.rows[0];

    logger.info(`Location ${id} updated by user ${req.user.username}`);

    res.json(location);
  } catch (error) {
    logger.error(`Failed to update location ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to update location' });
  }
});

// Get location inventory summary
router.get('/:id/inventory-summary', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if location exists
    const location = await database.get('SELECT * FROM locations WHERE id = $1', [id]);
    if (!location) {
      return res.status(404).json({ error: 'Location not found' });
    }

    const summary = await database.all(`
      SELECT
        category,
        COUNT(*) as item_count,
        SUM(quantity_on_hand) as total_quantity,
        SUM(quantity_on_hand * cost_price) as total_cost_value,
        SUM(quantity_on_hand * sell_price) as total_sell_value,
        COUNT(CASE WHEN quantity_on_hand <= reorder_point THEN 1 END) as low_stock_items
      FROM inventory_items
      WHERE location_id = $1 AND is_active = true
      GROUP BY category
      ORDER BY category
    `, [id]);

    const totalSummary = await database.get(`
      SELECT
        COUNT(*) as total_items,
        SUM(quantity_on_hand) as total_quantity,
        SUM(quantity_on_hand * cost_price) as total_cost_value,
        SUM(quantity_on_hand * sell_price) as total_sell_value,
        COUNT(CASE WHEN quantity_on_hand <= reorder_point THEN 1 END) as total_low_stock
      FROM inventory_items
      WHERE location_id = $1 AND is_active = true
    `, [id]);

    res.json({
      location: location.name,
      by_category: summary,
      totals: totalSummary
    });
  } catch (error) {
    logger.error(`Failed to fetch inventory summary for location ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to fetch inventory summary' });
  }
});

// Get low stock items for location
router.get('/:id/low-stock', async (req, res) => {
  try {
    const { id } = req.params;

    const lowStockItems = await database.all(`
      SELECT *
      FROM inventory_items
      WHERE location_id = $1
        AND is_active = true
        AND quantity_on_hand <= reorder_point
      ORDER BY (quantity_on_hand - reorder_point) ASC, name
    `, [id]);

    res.json(lowStockItems);
  } catch (error) {
    logger.error(`Failed to fetch low stock items for location ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to fetch low stock items' });
  }
});

export default router;