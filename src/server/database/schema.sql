-- USDA FSIS Compliance Database Schema for Walnut Valley Meat Market
-- Comprehensive tracking system for food safety and HACCP compliance

-- Users table for authentication and role management
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'employee', -- admin, manager, supervisor, employee, auditor
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    department VARCHAR(50),
    certification_level VARCHAR(50),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    active BOOLEAN DEFAULT TRUE
);

-- HACCP Plans table
CREATE TABLE IF NOT EXISTS haccp_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plan_name VARCHAR(100) NOT NULL,
    product_category VARCHAR(50) NOT NULL, -- raw_ground, raw_not_ground, fully_cooked, etc.
    version VARCHAR(10) NOT NULL,
    effective_date DATE NOT NULL,
    review_date DATE,
    status VARCHAR(20) DEFAULT 'active', -- active, under_review, archived
    approved_by INTEGER,
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (approved_by) REFERENCES users(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Critical Control Points (CCPs)
CREATE TABLE IF NOT EXISTS critical_control_points (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    haccp_plan_id INTEGER NOT NULL,
    ccp_number VARCHAR(10) NOT NULL,
    process_step VARCHAR(100) NOT NULL,
    hazard_type VARCHAR(50) NOT NULL, -- biological, chemical, physical
    hazard_description TEXT NOT NULL,
    critical_limit_min DECIMAL(10,2),
    critical_limit_max DECIMAL(10,2),
    critical_limit_unit VARCHAR(20), -- celsius, fahrenheit, pH, aw, ppm
    monitoring_procedure TEXT NOT NULL,
    monitoring_frequency VARCHAR(50) NOT NULL,
    corrective_action TEXT NOT NULL,
    verification_procedure TEXT NOT NULL,
    record_keeping_procedure TEXT NOT NULL,
    responsible_person VARCHAR(100),
    active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (haccp_plan_id) REFERENCES haccp_plans(id)
);

-- Temperature Monitoring Logs
CREATE TABLE IF NOT EXISTS temperature_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    equipment_id INTEGER NOT NULL,
    ccp_id INTEGER,
    temperature_value DECIMAL(5,2) NOT NULL,
    temperature_unit VARCHAR(10) DEFAULT 'F',
    recorded_at DATETIME NOT NULL,
    recorded_by INTEGER NOT NULL,
    location VARCHAR(100),
    equipment_type VARCHAR(50), -- freezer, refrigerator, cooking, cooling
    target_min DECIMAL(5,2),
    target_max DECIMAL(5,2),
    within_limits BOOLEAN,
    corrective_action_taken TEXT,
    verified_by INTEGER,
    verified_at DATETIME,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (equipment_id) REFERENCES equipment(id),
    FOREIGN KEY (ccp_id) REFERENCES critical_control_points(id),
    FOREIGN KEY (recorded_by) REFERENCES users(id),
    FOREIGN KEY (verified_by) REFERENCES users(id)
);

-- Equipment table
CREATE TABLE IF NOT EXISTS equipment (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    equipment_name VARCHAR(100) NOT NULL,
    equipment_type VARCHAR(50) NOT NULL,
    location VARCHAR(100),
    model_number VARCHAR(50),
    serial_number VARCHAR(50),
    calibration_date DATE,
    next_calibration_date DATE,
    maintenance_schedule VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active', -- active, maintenance, out_of_service
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Cleaning and Sanitation Records
CREATE TABLE IF NOT EXISTS sanitation_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    area_equipment VARCHAR(100) NOT NULL,
    cleaning_procedure VARCHAR(100) NOT NULL,
    sanitizer_used VARCHAR(100),
    sanitizer_concentration DECIMAL(5,2),
    sanitizer_contact_time INTEGER, -- minutes
    cleaned_by INTEGER NOT NULL,
    cleaned_at DATETIME NOT NULL,
    verified_by INTEGER,
    verified_at DATETIME,
    effectiveness_rating INTEGER, -- 1-5 scale
    corrective_action TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cleaned_by) REFERENCES users(id),
    FOREIGN KEY (verified_by) REFERENCES users(id)
);

-- Supplier Verification Records
CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    supplier_name VARCHAR(100) NOT NULL,
    contact_person VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(100),
    address TEXT,
    supplier_type VARCHAR(50), -- meat, packaging, chemicals, equipment
    certification_status VARCHAR(50),
    last_audit_date DATE,
    next_audit_date DATE,
    risk_level VARCHAR(20), -- low, medium, high
    approved BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Supplier Verification Logs
CREATE TABLE IF NOT EXISTS supplier_verifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    supplier_id INTEGER NOT NULL,
    verification_type VARCHAR(50) NOT NULL, -- certificate_review, facility_audit, product_testing
    verification_date DATE NOT NULL,
    verified_by INTEGER NOT NULL,
    results VARCHAR(20) NOT NULL, -- pass, fail, conditional
    findings TEXT,
    corrective_actions TEXT,
    follow_up_required BOOLEAN DEFAULT FALSE,
    follow_up_date DATE,
    documents_reviewed TEXT,
    next_verification_date DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id),
    FOREIGN KEY (verified_by) REFERENCES users(id)
);

-- Training Records
CREATE TABLE IF NOT EXISTS training_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL,
    training_topic VARCHAR(100) NOT NULL,
    training_type VARCHAR(50), -- initial, refresher, specialized
    training_date DATE NOT NULL,
    trainer VARCHAR(100),
    duration_hours DECIMAL(4,2),
    completion_status VARCHAR(20) DEFAULT 'completed', -- completed, in_progress, failed
    test_score DECIMAL(5,2),
    certification_earned VARCHAR(100),
    expiration_date DATE,
    refresher_required BOOLEAN DEFAULT FALSE,
    refresher_date DATE,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES users(id)
);

-- Corrective Actions
CREATE TABLE IF NOT EXISTS corrective_actions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    violation_type VARCHAR(50) NOT NULL,
    ccp_id INTEGER,
    description TEXT NOT NULL,
    root_cause TEXT,
    immediate_action TEXT NOT NULL,
    preventive_action TEXT,
    responsible_person INTEGER NOT NULL,
    due_date DATE,
    completion_date DATE,
    status VARCHAR(20) DEFAULT 'open', -- open, in_progress, completed, verified
    verified_by INTEGER,
    verified_at DATETIME,
    effectiveness_verified BOOLEAN DEFAULT FALSE,
    related_record_type VARCHAR(50), -- temperature_log, sanitation_log, supplier_verification
    related_record_id INTEGER,
    priority VARCHAR(10) DEFAULT 'medium', -- low, medium, high, critical
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ccp_id) REFERENCES critical_control_points(id),
    FOREIGN KEY (responsible_person) REFERENCES users(id),
    FOREIGN KEY (verified_by) REFERENCES users(id)
);

-- Audit Logs for tracking all system changes
CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    table_name VARCHAR(50) NOT NULL,
    record_id INTEGER NOT NULL,
    action VARCHAR(20) NOT NULL, -- insert, update, delete
    old_values TEXT, -- JSON format
    new_values TEXT, -- JSON format
    changed_by INTEGER NOT NULL,
    changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    user_agent TEXT,
    FOREIGN KEY (changed_by) REFERENCES users(id)
);

-- Compliance Violations
CREATE TABLE IF NOT EXISTS compliance_violations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    violation_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL, -- minor, major, critical
    description TEXT NOT NULL,
    regulation_reference VARCHAR(100),
    detected_at DATETIME NOT NULL,
    detected_by INTEGER,
    status VARCHAR(20) DEFAULT 'open', -- open, investigating, resolved, closed
    corrective_action_id INTEGER,
    resolution_date DATE,
    resolved_by INTEGER,
    recurrence_prevention TEXT,
    follow_up_required BOOLEAN DEFAULT FALSE,
    follow_up_date DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (detected_by) REFERENCES users(id),
    FOREIGN KEY (corrective_action_id) REFERENCES corrective_actions(id),
    FOREIGN KEY (resolved_by) REFERENCES users(id)
);

-- Document Storage for digital forms and files
CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_name VARCHAR(255) NOT NULL,
    document_type VARCHAR(50) NOT NULL, -- haccp_plan, sop, form, certificate, audit_report
    file_path VARCHAR(500),
    file_size INTEGER,
    mime_type VARCHAR(100),
    related_table VARCHAR(50),
    related_id INTEGER,
    uploaded_by INTEGER NOT NULL,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    version INTEGER DEFAULT 1,
    status VARCHAR(20) DEFAULT 'active', -- active, archived, deleted
    access_level VARCHAR(20) DEFAULT 'internal', -- public, internal, restricted, confidential
    retention_date DATE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id)
);

-- Notification/Alert System
CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recipient_id INTEGER NOT NULL,
    notification_type VARCHAR(50) NOT NULL, -- alert, reminder, violation, audit
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    priority VARCHAR(10) DEFAULT 'medium', -- low, medium, high, urgent
    read_status BOOLEAN DEFAULT FALSE,
    action_required BOOLEAN DEFAULT FALSE,
    related_table VARCHAR(50),
    related_id INTEGER,
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    read_at DATETIME,
    expires_at DATETIME,
    FOREIGN KEY (recipient_id) REFERENCES users(id)
);

-- System Configuration
CREATE TABLE IF NOT EXISTS system_config (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    config_key VARCHAR(100) UNIQUE NOT NULL,
    config_value TEXT,
    config_type VARCHAR(20) DEFAULT 'string', -- string, integer, boolean, json
    description TEXT,
    category VARCHAR(50),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_temperature_logs_equipment_date ON temperature_logs(equipment_id, recorded_at);
CREATE INDEX idx_temperature_logs_ccp ON temperature_logs(ccp_id);
CREATE INDEX idx_corrective_actions_status ON corrective_actions(status);
CREATE INDEX idx_notifications_recipient ON notifications(recipient_id, read_status);
CREATE INDEX idx_audit_logs_table_record ON audit_logs(table_name, record_id);
CREATE INDEX idx_training_records_employee ON training_records(employee_id);
CREATE INDEX idx_supplier_verifications_supplier ON supplier_verifications(supplier_id);

-- Insert default system configuration
INSERT OR IGNORE INTO system_config (config_key, config_value, config_type, description, category) VALUES
('temp_alert_threshold_minutes', '30', 'integer', 'Minutes before temperature out of range triggers alert', 'alerts'),
('audit_retention_days', '2555', 'integer', 'Days to retain audit logs (7 years)', 'compliance'),
('backup_frequency_hours', '24', 'integer', 'Hours between automatic backups', 'system'),
('training_reminder_days', '30', 'integer', 'Days before training expiration to send reminder', 'training'),
('supplier_audit_frequency_months', '12', 'integer', 'Months between required supplier audits', 'suppliers'),
('ccp_monitoring_required', 'true', 'boolean', 'Whether CCP monitoring is mandatory', 'haccp'),
('auto_corrective_actions', 'true', 'boolean', 'Automatically create corrective action records for violations', 'compliance'),
('notification_retention_days', '90', 'integer', 'Days to retain notification records', 'notifications');

-- Marketing Campaigns
CREATE TABLE IF NOT EXISTS marketing_campaigns (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    customer_list_id INTEGER,
    template_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_list_id) REFERENCES customer_lists(id),
    FOREIGN KEY (template_id) REFERENCES email_templates(id)
);

-- Customer Lists
CREATE TABLE IF NOT EXISTS customer_lists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Customer List Members (Join Table)
CREATE TABLE IF NOT EXISTS customer_list_members (
    customer_list_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    PRIMARY KEY (customer_list_id, user_id),
    FOREIGN KEY (customer_list_id) REFERENCES customer_lists(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Email Templates
CREATE TABLE IF NOT EXISTS email_templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Loyalty Points
-- Loyalty Customers
CREATE TABLE IF NOT EXISTS loyalty_customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE,
    phone_number VARCHAR(20) UNIQUE,
    email VARCHAR(100) UNIQUE,
    points_balance INTEGER NOT NULL DEFAULT 0,
    current_tier VARCHAR(20) NOT NULL DEFAULT 'Apprentice',
    total_spent DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Loyalty Transactions
CREATE TABLE IF NOT EXISTS loyalty_transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    transaction_type VARCHAR(20) NOT NULL, -- 'earn', 'redeem'
    points_changed INTEGER NOT NULL,
    transaction_amount DECIMAL(10, 2),
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES loyalty_customers(id)
);