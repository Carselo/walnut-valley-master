import express from 'express';
import { body, validationResult } from 'express-validator';
import database from '../config/database.js';
import { requireRole } from '../middleware/auth.js';
import { logger } from '../middleware/logger.js';

const router = express.Router();

// Validation middleware for training records
const validateTrainingRecord = [
  body('employee_id').isInt().withMessage('Employee ID must be an integer'),
  body('training_topic').isString().trim().notEmpty().withMessage('Training topic is required'),
  body('training_type').isString().trim().notEmpty().withMessage('Training type is required'),
  body('training_date').isISO8601().toDate().withMessage('Invalid training date'),
  body('duration_hours').isFloat({ gt: 0 }).withMessage('Duration must be a positive number'),
  body('completion_status').isIn(['completed', 'in_progress', 'pending']).withMessage('Invalid completion status'),
];

// Temperature Monitoring Routes
router.get('/temperature-logs', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { equipment_id, start_date, end_date, limit = 100 } = req.query;

    let query = `
      SELECT tl.*, e.equipment_name, e.equipment_type, e.location,
             u1.first_name || ' ' || u1.last_name as recorded_by_name,
             u2.first_name || ' ' || u2.last_name as verified_by_name,
             ccp.ccp_number, ccp.process_step
      FROM temperature_logs tl
      LEFT JOIN equipment e ON tl.equipment_id = e.id
      LEFT JOIN users u1 ON tl.recorded_by = u1.id
      LEFT JOIN users u2 ON tl.verified_by = u2.id
      LEFT JOIN critical_control_points ccp ON tl.ccp_id = ccp.id
      WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;

    if (equipment_id) {
      query += ` AND tl.equipment_id = $${paramIndex++}`;
      params.push(equipment_id);
    }

    if (start_date) {
      query += ` AND tl.recorded_at >= $${paramIndex++}`;
      params.push(start_date);
    }

    if (end_date) {
      query += ` AND tl.recorded_at <= $${paramIndex++}`;
      params.push(end_date);
    }

    query += ` ORDER BY tl.recorded_at DESC LIMIT $${paramIndex}`;
    params.push(limit);

    const result = await database.query(query, params);
    res.json(result.rows);
  } catch (error) {
    logger.error('Error fetching temperature logs:', error);
    res.status(500).json({ error: 'Failed to fetch temperature logs' });
  }
});

router.post('/temperature-logs', requireRole(['admin', 'manager', 'employee']), async (req, res) => {
  try {
    const {
      equipment_id,
      ccp_id,
      temperature_value,
      temperature_unit = 'F',
      location,
      equipment_type,
      target_min,
      target_max,
      notes
    } = req.body;

    const recorded_by = req.user.id;
    const recorded_at = new Date();
    const within_limits = target_min && target_max ?
      (temperature_value >= target_min && temperature_value <= target_max) : null;

    const query = `
      INSERT INTO temperature_logs
      (equipment_id, ccp_id, temperature_value, temperature_unit, recorded_at,
       recorded_by, location, equipment_type, target_min, target_max, within_limits, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;

    const result = await database.query(query, [
      equipment_id, ccp_id, temperature_value, temperature_unit, recorded_at,
      recorded_by, location, equipment_type, target_min, target_max, within_limits, notes
    ]);

    // Check if corrective action is needed
    if (!within_limits && (target_min || target_max)) {
      await createAutomaticCorrectiveAction(
        'temperature_violation',
        ccp_id,
        `Temperature out of range: ${temperature_value}°${temperature_unit} (Target: ${target_min}-${target_max}°${temperature_unit})`,
        recorded_by,
        'temperature_log',
        result.rows[0].id
      );
    }

    res.status(201).json(result.rows[0]);
  } catch (error) {
    logger.error('Error creating temperature log:', error);
    res.status(500).json({ error: 'Failed to create temperature log' });
  }
});

// Equipment Routes
router.get('/equipment', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const query = `
      SELECT * FROM equipment
      WHERE status = 'active'
      ORDER BY equipment_name
    `;
    const result = await database.query(query);
    res.json(result.rows);
  } catch (error) {
    logger.error('Error fetching equipment:', error);
    res.status(500).json({ error: 'Failed to fetch equipment' });
  }
});

router.post('/equipment', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const {
      equipment_name,
      equipment_type,
      location,
      model_number,
      serial_number,
      calibration_date,
      next_calibration_date,
      maintenance_schedule,
      notes
    } = req.body;

    const query = `
      INSERT INTO equipment
      (equipment_name, equipment_type, location, model_number, serial_number,
       calibration_date, next_calibration_date, maintenance_schedule, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const result = await database.query(query, [
      equipment_name, equipment_type, location, model_number, serial_number,
      calibration_date, next_calibration_date, maintenance_schedule, notes
    ]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    logger.error('Error creating equipment:', error);
    res.status(500).json({ error: 'Failed to create equipment' });
  }
});

// Sanitation Logs Routes
router.get('/sanitation-logs', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { start_date, end_date, limit = 100 } = req.query;

    let query = `
      SELECT sl.*,
             u1.first_name || ' ' || u1.last_name as cleaned_by_name,
             u2.first_name || ' ' || u2.last_name as verified_by_name
      FROM sanitation_logs sl
      LEFT JOIN users u1 ON sl.cleaned_by = u1.id
      LEFT JOIN users u2 ON sl.verified_by = u2.id
      WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;

    if (start_date) {
      query += ` AND sl.cleaned_at >= $${paramIndex++}`;
      params.push(start_date);
    }

    if (end_date) {
      query += ` AND sl.cleaned_at <= $${paramIndex++}`;
      params.push(end_date);
    }

    query += ` ORDER BY sl.cleaned_at DESC LIMIT $${paramIndex}`;
    params.push(limit);

    const result = await database.query(query, params);
    res.json(result.rows);
  } catch (error) {
    logger.error('Error fetching sanitation logs:', error);
    res.status(500).json({ error: 'Failed to fetch sanitation logs' });
  }
});

router.post('/sanitation-logs', requireRole(['admin', 'manager', 'employee']), async (req, res) => {
  try {
    const {
      area_equipment,
      cleaning_procedure,
      sanitizer_used,
      sanitizer_concentration,
      sanitizer_contact_time,
      effectiveness_rating,
      corrective_action,
      notes
    } = req.body;

    const cleaned_by = req.user.id;
    const cleaned_at = new Date();

    const query = `
      INSERT INTO sanitation_logs
      (area_equipment, cleaning_procedure, sanitizer_used, sanitizer_concentration,
       sanitizer_contact_time, cleaned_by, cleaned_at, effectiveness_rating,
       corrective_action, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;

    const result = await database.query(query, [
      area_equipment, cleaning_procedure, sanitizer_used, sanitizer_concentration,
      sanitizer_contact_time, cleaned_by, cleaned_at, effectiveness_rating,
      corrective_action, notes
    ]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    logger.error('Error creating sanitation log:', error);
    res.status(500).json({ error: 'Failed to create sanitation log' });
  }
});

// HACCP Plans Routes
router.get('/haccp-plans', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const query = `
      SELECT hp.*,
             u1.first_name || ' ' || u1.last_name as approved_by_name,
             u2.first_name || ' ' || u2.last_name as created_by_name
      FROM haccp_plans hp
      LEFT JOIN users u1 ON hp.approved_by = u1.id
      LEFT JOIN users u2 ON hp.created_by = u2.id
      ORDER BY hp.effective_date DESC
    `;
    const result = await database.query(query);
    res.json(result.rows);
  } catch (error) {
    logger.error('Error fetching HACCP plans:', error);
    res.status(500).json({ error: 'Failed to fetch HACCP plans' });
  }
});

router.get('/haccp-plans/:id/ccps', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT * FROM critical_control_points
      WHERE haccp_plan_id = $1 AND active = true
      ORDER BY ccp_number
    `;
    const result = await database.query(query, [id]);
    res.json(result.rows);
  } catch (error) {
    logger.error('Error fetching CCPs:', error);
    res.status(500).json({ error: 'Failed to fetch critical control points' });
  }
});

// Corrective Actions Routes
router.get('/corrective-actions', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { status, priority } = req.query;

    let query = `
      SELECT ca.*,
             u1.first_name || ' ' || u1.last_name as responsible_person_name,
             u2.first_name || ' ' || u2.last_name as verified_by_name,
             ccp.ccp_number, ccp.process_step
      FROM corrective_actions ca
      LEFT JOIN users u1 ON ca.responsible_person = u1.id
      LEFT JOIN users u2 ON ca.verified_by = u2.id
      LEFT JOIN critical_control_points ccp ON ca.ccp_id = ccp.id
      WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;

    if (status) {
      query += ` AND ca.status = $${paramIndex++}`;
      params.push(status);
    }

    if (priority) {
      query += ` AND ca.priority = $${paramIndex++}`;
      params.push(priority);
    }

    query += ` ORDER BY ca.created_at DESC`;

    const result = await database.query(query, params);
    res.json(result.rows);
  } catch (error) {
    logger.error('Error fetching corrective actions:', error);
    res.status(500).json({ error: 'Failed to fetch corrective actions' });
  }
});

router.post('/corrective-actions', requireRole(['admin', 'manager', 'employee']), async (req, res) => {
  try {
    const {
      violation_type,
      ccp_id,
      description,
      root_cause,
      immediate_action,
      preventive_action,
      due_date,
      priority = 'medium',
      related_record_type,
      related_record_id
    } = req.body;

    const responsible_person = req.user.id;

    const query = `
      INSERT INTO corrective_actions
      (violation_type, ccp_id, description, root_cause, immediate_action,
       preventive_action, responsible_person, due_date, priority,
       related_record_type, related_record_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;

    const result = await database.query(query, [
      violation_type, ccp_id, description, root_cause, immediate_action,
      preventive_action, responsible_person, due_date, priority,
      related_record_type, related_record_id
    ]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    logger.error('Error creating corrective action:', error);
    res.status(500).json({ error: 'Failed to create corrective action' });
  }
});

router.put('/corrective-actions/:id', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { id } = req.params;
    const {
      status,
      completion_date,
      effectiveness_verified,
      preventive_action,
      root_cause
    } = req.body;

    const verified_by = req.user.id;
    const verified_at = new Date();

    const query = `
      UPDATE corrective_actions
      SET status = $1, completion_date = $2, effectiveness_verified = $3,
          preventive_action = $4, root_cause = $5, verified_by = $6,
          verified_at = $7, updated_at = CURRENT_TIMESTAMP
      WHERE id = $8
      RETURNING *
    `;

    const result = await database.query(query, [
      status, completion_date, effectiveness_verified, preventive_action,
      root_cause, verified_by, verified_at, id
    ]);

    res.json(result.rows[0]);
  } catch (error) {
    logger.error('Error updating corrective action:', error);
    res.status(500).json({ error: 'Failed to update corrective action' });
  }
});

// Training Records Routes
router.get('/training-records', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { employee_id } = req.query;

    let query = `
      SELECT tr.*, u.first_name || ' ' || u.last_name as employee_name
      FROM training_records tr
      LEFT JOIN users u ON tr.employee_id = u.id
      WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;

    if (employee_id) {
      query += ` AND tr.employee_id = $${paramIndex++}`;
      params.push(employee_id);
    }

    query += ` ORDER BY tr.training_date DESC`;

    const result = await database.query(query, params);
    res.json(result.rows);
  } catch (error) {
    logger.error('Error fetching training records:', error);
    res.status(500).json({ error: 'Failed to fetch training records' });
  }
});

router.post('/training-records', requireRole(['admin', 'manager']), validateTrainingRecord, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const {
      employee_id,
      training_topic,
      training_type,
      training_date,
      trainer,
      duration_hours,
      completion_status,
      test_score,
      certification_earned,
      expiration_date,
      refresher_required,
      refresher_date,
      notes
    } = req.body;

    const query = `
      INSERT INTO training_records
      (employee_id, training_topic, training_type, training_date, trainer,
       duration_hours, completion_status, test_score, certification_earned,
       expiration_date, refresher_required, refresher_date, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `;

    const result = await database.query(query, [
      employee_id, training_topic, training_type, training_date, trainer,
      duration_hours, completion_status, test_score, certification_earned,
      expiration_date, refresher_required, refresher_date, notes
    ]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    logger.error('Error creating training record:', error);
    res.status(500).json({ error: 'Failed to create training record' });
  }
});

router.put('/training-records/:id', requireRole(['admin', 'manager']), validateTrainingRecord, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { id } = req.params;
    const {
      employee_id,
      training_topic,
      training_type,
      training_date,
      trainer,
      duration_hours,
      completion_status,
      test_score,
      certification_earned,
      expiration_date,
      refresher_required,
      refresher_date,
      notes
    } = req.body;

    const query = `
      UPDATE training_records
      SET employee_id = $1, training_topic = $2, training_type = $3, training_date = $4,
          trainer = $5, duration_hours = $6, completion_status = $7, test_score = $8,
          certification_earned = $9, expiration_date = $10, refresher_required = $11,
          refresher_date = $12, notes = $13, updated_at = CURRENT_TIMESTAMP
      WHERE id = $14
      RETURNING *
    `;

    const result = await database.query(query, [
      employee_id, training_topic, training_type, training_date, trainer,
      duration_hours, completion_status, test_score, certification_earned,
      expiration_date, refresher_required, refresher_date, notes, id
    ]);

    res.json(result.rows[0]);
  } catch (error) {
    logger.error('Error updating training record:', error);
    res.status(500).json({ error: 'Failed to update training record' });
  }
});

router.delete('/training-records/:id', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      DELETE FROM training_records
      WHERE id = $1
    `;

    await database.query(query, [id]);

    res.status(204).send();
  } catch (error) {
    logger.error('Error deleting training record:', error);
    res.status(500).json({ error: 'Failed to delete training record' });
  }
});

// Suppliers and Verification Routes
router.get('/suppliers', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const query = `
      SELECT * FROM suppliers
      ORDER BY supplier_name
    `;
    const result = await database.query(query);
    res.json(result.rows);
  } catch (error) {
    logger.error('Error fetching suppliers:', error);
    res.status(500).json({ error: 'Failed to fetch suppliers' });
  }
});

router.get('/supplier-verifications', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const { supplier_id } = req.query;

    let query = `
      SELECT sv.*, s.supplier_name,
             u1.first_name || ' ' || u1.last_name as verified_by_name
      FROM supplier_verifications sv
      LEFT JOIN suppliers s ON sv.supplier_id = s.id
      LEFT JOIN users u ON sv.verified_by = u.id
      WHERE 1=1
    `;

    const params = [];
    let paramIndex = 1;

    if (supplier_id) {
      query += ` AND sv.supplier_id = $${paramIndex++}`;
      params.push(supplier_id);
    }

    query += ` ORDER BY sv.verification_date DESC`;

    const result = await database.query(query, params);
    res.json(result.rows);
  } catch (error) {
    logger.error('Error fetching supplier verifications:', error);
    res.status(500).json({ error: 'Failed to fetch supplier verifications' });
  }
});

// Notifications and Alerts
router.get('/notifications', requireRole(['admin', 'manager', 'employee']), async (req, res) => {
  try {
    const recipient_id = req.user.id;
    const { read_status, limit = 50 } = req.query;

    let query = `
      SELECT * FROM notifications
      WHERE recipient_id = $1
    `;

    const params = [recipient_id];
    let paramIndex = 2;

    if (read_status !== undefined) {
      query += ` AND read_status = $${paramIndex++}`;
      params.push(read_status === 'true');
    }

    query += ` ORDER BY sent_at DESC LIMIT $${paramIndex}`;
    params.push(limit);

    const result = await database.query(query, params);
    res.json(result.rows);
  } catch (error) {
    logger.error('Error fetching notifications:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

router.put('/notifications/:id/mark-read', requireRole(['admin', 'manager', 'employee']), async (req, res) => {
  try {
    const { id } = req.params;
    const recipient_id = req.user.id;

    const query = `
      UPDATE notifications
      SET read_status = true, read_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND recipient_id = $2
      RETURNING *
    `;

    const result = await database.query(query, [id, recipient_id]);
    res.json(result.rows[0]);
  } catch (error) {
    logger.error('Error marking notification as read:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
});

// Dashboard Summary
router.get('/dashboard-summary', requireRole(['admin', 'manager']), async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // Get temperature readings for today
    const tempQuery = `
      SELECT COUNT(*) as total_readings,
             COUNT(CASE WHEN within_limits = false THEN 1 END) as out_of_range
      FROM temperature_logs
      WHERE DATE(recorded_at) = $1
    `;
    const tempResult = await database.query(tempQuery, [today]);

    // Get open corrective actions
    const caQuery = `
      SELECT COUNT(*) as total,
             COUNT(CASE WHEN priority = 'critical' THEN 1 END) as critical,
             COUNT(CASE WHEN priority = 'high' THEN 1 END) as high
      FROM corrective_actions
      WHERE status IN ('open', 'in_progress')
    `;
    const caResult = await database.query(caQuery);

    // Get training due soon
    const trainingQuery = `
      SELECT COUNT(*) as due_soon
      FROM training_records
      WHERE expiration_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days'
      AND completion_status = 'completed'
    `;
    const trainingResult = await database.query(trainingQuery);

    // Get recent violations
    const violationsQuery = `
      SELECT COUNT(*) as recent_violations
      FROM compliance_violations
      WHERE detected_at >= $1 AND status != 'closed'
    `;
    const violationsResult = await database.query(violationsQuery, [sevenDaysAgo]);

    res.json({
      temperature_monitoring: tempResult.rows[0],
      corrective_actions: caResult.rows[0],
      training: trainingResult.rows[0],
      violations: violationsResult.rows[0]
    });
  } catch (error) {
    logger.error('Error fetching dashboard summary:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard summary' });
  }
});

// Helper function to create automatic corrective actions
async function createAutomaticCorrectiveAction(violationType, ccpId, description, responsiblePerson, relatedType, relatedId) {
  try {
    const query = `
      INSERT INTO corrective_actions
      (violation_type, ccp_id, description, immediate_action, responsible_person,
       priority, related_record_type, related_record_id, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'open')
      RETURNING *
    `;

    const immediateAction = violationType === 'temperature_violation'
      ? 'Check equipment calibration, adjust temperature controls, and re-monitor'
      : 'Investigate root cause and implement immediate containment measures';

    const priority = violationType.includes('critical') ? 'critical' : 'high';

    await database.query(query, [
      violationType, ccpId, description, immediateAction, responsiblePerson,
      priority, relatedType, relatedId
    ]);
  } catch (error) {
    logger.error('Error creating automatic corrective action:', error);
  }
}

export default router;
