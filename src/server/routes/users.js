import express from 'express';
import bcrypt from 'bcryptjs';
import database from '../config/database.js';
import { requireRole } from '../middleware/auth.js';
import { logger } from '../middleware/logger.js';

const router = express.Router();

// Get users (with role-based filtering)
router.get('/', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const {
      location_id,
      role,
      is_active,
      search,
      page = 1,
      limit = 20
    } = req.query;

    let whereConditions = ['1=1'];
    let queryParams = [];
    let paramCount = 0;

    // Role-based filtering
    if (req.user.role === 'manager') {
      // Managers can only see users from their location
      paramCount++;
      whereConditions.push(`u.location_id = $${paramCount}`);
      queryParams.push(req.user.location_id);
    }

    // Location filter
    if (location_id && req.user.role === 'admin') {
      paramCount++;
      whereConditions.push(`u.location_id = $${paramCount}`);
      queryParams.push(location_id);
    }

    // Role filter
    if (role) {
      paramCount++;
      whereConditions.push(`u.role = $${paramCount}`);
      queryParams.push(role);
    }

    // Active status filter
    if (is_active !== undefined) {
      paramCount++;
      whereConditions.push(`u.is_active = $${paramCount}`);
      queryParams.push(is_active === 'true');
    }

    // Search filter
    if (search) {
      paramCount++;
      whereConditions.push(`(u.first_name ILIKE $${paramCount} OR u.last_name ILIKE $${paramCount} OR u.username ILIKE $${paramCount} OR u.email ILIKE $${paramCount})`);
      queryParams.push(`%${search}%`);
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const query = `
      SELECT
        u.id,
        u.username,
        u.email,
        u.role,
        u.first_name,
        u.last_name,
        u.location_id,
        u.is_active,
        u.created_at,
        u.updated_at,
        l.name as location_name
      FROM users u
      LEFT JOIN locations l ON u.location_id = l.id
      WHERE ${whereConditions.join(' AND ')}
      ORDER BY u.last_name, u.first_name
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `;

    queryParams.push(parseInt(limit), offset);

    const users = await database.all(query, queryParams);

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM users u
      WHERE ${whereConditions.join(' AND ')}
    `;

    const countResult = await database.get(countQuery, queryParams.slice(0, -2));
    const total = parseInt(countResult.total);

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        total_pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    logger.error('Failed to fetch users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get specific user
router.get('/:id', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { id } = req.params;

    let whereCondition = 'u.id = $1';
    let params = [id];

    // Managers can only access users from their location
    if (req.user.role === 'manager') {
      whereCondition += ' AND u.location_id = $2';
      params.push(req.user.location_id);
    }

    const user = await database.get(`
      SELECT
        u.id,
        u.username,
        u.email,
        u.role,
        u.first_name,
        u.last_name,
        u.location_id,
        u.is_active,
        u.created_at,
        u.updated_at,
        l.name as location_name
      FROM users u
      LEFT JOIN locations l ON u.location_id = l.id
      WHERE ${whereCondition}
    `, params);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    logger.error(`Failed to fetch user ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Create new user (admin only)
router.post('/', requireRole(['admin']), async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      role,
      first_name,
      last_name,
      location_id
    } = req.body;

    // Validate required fields
    if (!username || !email || !password || !role || !first_name || !last_name) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    // Validate role
    const validRoles = ['employee', 'manager', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    // Check if user already exists
    const existingUser = await database.get(
      'SELECT id FROM users WHERE username = $1 OR email = $2',
      [username, email]
    );

    if (existingUser) {
      return res.status(409).json({ error: 'User with this username or email already exists' });
    }

    // Validate location exists
    if (location_id) {
      const location = await database.get('SELECT id FROM locations WHERE id = $1', [location_id]);
      if (!location) {
        return res.status(400).json({ error: 'Invalid location ID' });
      }
    }

    // Hash password
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Create user
    const result = await database.query(`
      INSERT INTO users (username, email, password_hash, role, first_name, last_name, location_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, username, email, role, first_name, last_name, location_id, is_active, created_at
    `, [username, email, password_hash, role, first_name, last_name, location_id]);

    const user = result.rows[0];

    logger.info(`New user created: ${username} (${role}) by admin ${req.user.username}`);

    res.status(201).json(user);
  } catch (error) {
    logger.error('Failed to create user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Update user (admin and managers for their location)
router.put('/:id', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      username,
      email,
      role,
      first_name,
      last_name,
      location_id,
      is_active
    } = req.body;

    // Get existing user
    const existingUser = await database.get('SELECT * FROM users WHERE id = $1', [id]);
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check permissions
    if (req.user.role === 'manager') {
      // Managers can only update users from their location
      if (existingUser.location_id !== req.user.location_id) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // Managers cannot change roles or assign to other locations
      if (role && role !== existingUser.role) {
        return res.status(403).json({ error: 'Cannot change user role' });
      }

      if (location_id && location_id !== existingUser.location_id) {
        return res.status(403).json({ error: 'Cannot change user location' });
      }
    }

    // Validate role if provided
    if (role) {
      const validRoles = ['employee', 'manager', 'admin'];
      if (!validRoles.includes(role)) {
        return res.status(400).json({ error: 'Invalid role' });
      }
    }

    // Check for username/email conflicts
    if (username && username !== existingUser.username) {
      const usernameConflict = await database.get(
        'SELECT id FROM users WHERE username = $1 AND id != $2',
        [username, id]
      );
      if (usernameConflict) {
        return res.status(409).json({ error: 'Username already exists' });
      }
    }

    if (email && email !== existingUser.email) {
      const emailConflict = await database.get(
        'SELECT id FROM users WHERE email = $1 AND id != $2',
        [email, id]
      );
      if (emailConflict) {
        return res.status(409).json({ error: 'Email already exists' });
      }
    }

    // Validate location if provided
    if (location_id && location_id !== existingUser.location_id) {
      const location = await database.get('SELECT id FROM locations WHERE id = $1', [location_id]);
      if (!location) {
        return res.status(400).json({ error: 'Invalid location ID' });
      }
    }

    // Update user
    const result = await database.query(`
      UPDATE users
      SET username = COALESCE($1, username),
          email = COALESCE($2, email),
          role = COALESCE($3, role),
          first_name = COALESCE($4, first_name),
          last_name = COALESCE($5, last_name),
          location_id = COALESCE($6, location_id),
          is_active = COALESCE($7, is_active),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $8
      RETURNING id, username, email, role, first_name, last_name, location_id, is_active, updated_at
    `, [username, email, role, first_name, last_name, location_id, is_active, id]);

    const user = result.rows[0];

    logger.info(`User ${id} updated by ${req.user.username}`);

    res.json(user);
  } catch (error) {
    logger.error(`Failed to update user ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Reset user password (admin only)
router.post('/:id/reset-password', requireRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { new_password } = req.body;

    if (!new_password) {
      return res.status(400).json({ error: 'New password is required' });
    }

    // Get user
    const user = await database.get('SELECT * FROM users WHERE id = $1', [id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Hash new password
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(new_password, saltRounds);

    // Update password
    await database.run(
      'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [password_hash, id]
    );

    logger.info(`Password reset for user ${user.username} by admin ${req.user.username}`);

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    logger.error(`Failed to reset password for user ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

// Get user activity summary
router.get('/:id/activity', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { id } = req.params;
    const { days = 30 } = req.query;

    // Check access permissions
    if (req.user.role === 'manager') {
      const user = await database.get('SELECT location_id FROM users WHERE id = $1', [id]);
      if (!user || user.location_id !== req.user.location_id) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    // Get transfer activity
    const transferStats = await database.get(`
      SELECT
        COUNT(*) as total_transfers_requested,
        COUNT(CASE WHEN approved_by = $1 THEN 1 END) as total_transfers_approved,
        COUNT(CASE WHEN completed_by = $1 THEN 1 END) as total_transfers_completed
      FROM inventory_transfers
      WHERE (requested_by = $1 OR approved_by = $1 OR completed_by = $1)
        AND request_date >= CURRENT_DATE - INTERVAL '${days} days'
    `, [id]);

    // Get audit log activity
    const auditStats = await database.get(`
      SELECT
        COUNT(*) as total_actions,
        COUNT(CASE WHEN action = 'CREATE' THEN 1 END) as creates,
        COUNT(CASE WHEN action = 'UPDATE' THEN 1 END) as updates,
        COUNT(CASE WHEN action = 'DELETE' THEN 1 END) as deletes
      FROM audit_logs
      WHERE user_id = $1
        AND timestamp >= CURRENT_DATE - INTERVAL '${days} days'
    `, [id]);

    res.json({
      transfer_activity: transferStats,
      audit_activity: auditStats,
      period_days: parseInt(days)
    });
  } catch (error) {
    logger.error(`Failed to fetch activity for user ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to fetch user activity' });
  }
});

export default router;