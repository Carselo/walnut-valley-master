import sqlite3 from 'sqlite3';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database connection with proper configuration for USDA FSIS compliance
class ComplianceDatabase {
    constructor(dbPath = './compliance.db') {
        this.dbPath = dbPath;
        this.db = null;
    }

    async initialize() {
        try {
            // Create database directory if it doesn't exist
            const dbDir = path.dirname(this.dbPath);
            await fs.mkdir(dbDir, { recursive: true });

            // Initialize database connection
            this.db = new sqlite3.Database(this.dbPath, (err) => {
                if (err) {
                    console.error('Error opening database:', err.message);
                    throw err;
                }
                console.log('Connected to SQLite database for USDA FSIS compliance');
            });

            // Enable foreign keys
            await this.run('PRAGMA foreign_keys = ON');

            // Enable WAL mode for better concurrency
            await this.run('PRAGMA journal_mode = WAL');

            // Set synchronous mode for data integrity
            await this.run('PRAGMA synchronous = FULL');

            // Create all tables from schema
            await this.createTables();

            // Insert default data
            await this.insertDefaultData();

            console.log('Database initialized successfully');
            return this.db;
        } catch (error) {
            console.error('Error initializing database:', error);
            throw error;
        }
    }

    async createTables() {
        try {
            const schemaPath = path.join(__dirname, 'schema.sql');
            const schema = await fs.readFile(schemaPath, 'utf8');

            // Split schema into individual statements
            const statements = schema.split(';').filter(stmt => stmt.trim());

            for (const statement of statements) {
                if (statement.trim()) {
                    await this.run(statement);
                }
            }

            console.log('All database tables created successfully');
        } catch (error) {
            console.error('Error creating tables:', error);
            throw error;
        }
    }

    async insertDefaultData() {
        try {
            // Insert default admin user (password: admin123 - should be changed in production)
            const bcrypt = await import('bcryptjs');
            const hashedPassword = await bcrypt.hash('admin123', 10);

            await this.run(`
                INSERT OR IGNORE INTO users (
                    username, email, password_hash, role, first_name, last_name,
                    department, certification_level
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                'admin',
                'admin@walnutvalleymeat.com',
                hashedPassword,
                'admin',
                'System',
                'Administrator',
                'Management',
                'HACCP Certified'
            ]);

            // Insert default equipment
            const defaultEquipment = [
                ['Walk-in Freezer #1', 'freezer', 'Storage Area A', 'TF-2023-001', 'WF001', null, null, 'Daily inspection', 'active'],
                ['Walk-in Refrigerator #1', 'refrigerator', 'Storage Area A', 'TR-2023-001', 'WR001', null, null, 'Daily inspection', 'active'],
                ['Blast Chiller', 'cooling', 'Production Floor', 'BC-2023-001', 'BC001', null, null, 'Weekly maintenance', 'active'],
                ['Smoker #1', 'cooking', 'Production Floor', 'SM-2023-001', 'SM001', null, null, 'Daily cleaning', 'active'],
                ['Grinder #1', 'processing', 'Production Floor', 'GR-2023-001', 'GR001', null, null, 'Daily sanitizing', 'active']
            ];

            for (const equipment of defaultEquipment) {
                await this.run(`
                    INSERT OR IGNORE INTO equipment (
                        equipment_name, equipment_type, location, model_number,
                        serial_number, calibration_date, next_calibration_date,
                        maintenance_schedule, status
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                `, equipment);
            }

            // Insert default HACCP plans
            const defaultHACCPPlans = [
                ['Raw Ground Beef Processing', 'raw_ground', '1.0', '2024-01-01'],
                ['Raw Not Ground Processing', 'raw_not_ground', '1.0', '2024-01-01'],
                ['Fully Cooked Products', 'fully_cooked', '1.0', '2024-01-01'],
                ['Ham & Bacon Processing', 'cured_products', '1.0', '2024-01-01'],
                ['Slaughter Operations', 'slaughter', '1.0', '2024-01-01']
            ];

            for (const plan of defaultHACCPPlans) {
                await this.run(`
                    INSERT OR IGNORE INTO haccp_plans (
                        plan_name, product_category, version, effective_date, created_by
                    ) VALUES (?, ?, ?, ?, 1)
                `, plan);
            }

            // Insert critical control points for raw ground beef
            const rawGroundCCPs = [
                [1, 'CCP-1', 'Receiving Raw Materials', 'biological', 'Pathogenic bacteria contamination', 40.0, null, 'fahrenheit', 'Temperature check with calibrated thermometer', 'Every delivery', 'Reject product if >40°F, notify supplier', 'Daily thermometer calibration check', 'Receiving temperature log'],
                [1, 'CCP-2', 'Grinding Operation', 'biological', 'Cross-contamination during processing', null, null, null, 'Visual inspection and equipment sanitization verification', 'Between product lots', 'Re-sanitize equipment, discard contaminated product', 'Weekly sanitation verification', 'Sanitation log and visual inspection records'],
                [1, 'CCP-3', 'Cold Storage', 'biological', 'Temperature abuse during storage', 32.0, 40.0, 'fahrenheit', 'Continuous temperature monitoring', 'Every 4 hours', 'Investigate cause, move product to compliant storage', 'Daily temperature log review', 'Temperature monitoring records']
            ];

            for (const ccp of rawGroundCCPs) {
                await this.run(`
                    INSERT OR IGNORE INTO critical_control_points (
                        haccp_plan_id, ccp_number, process_step, hazard_type, hazard_description,
                        critical_limit_min, critical_limit_max, critical_limit_unit, monitoring_procedure,
                        monitoring_frequency, corrective_action, verification_procedure, record_keeping_procedure
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `, ccp);
            }

            // Insert default suppliers
            const defaultSuppliers = [
                ['ABC Cattle Ranch', 'John Smith', '555-0123', 'john@abccattle.com', '123 Ranch Rd, Cattle City, KS 67000', 'meat', 'Approved', '2024-01-15', '2025-01-15', 'low', true],
                ['Prime Packaging Solutions', 'Sarah Johnson', '555-0124', 'sarah@primepack.com', '456 Industrial Blvd, Package City, KS 67001', 'packaging', 'Approved', '2024-02-01', '2025-02-01', 'low', true],
                ['CleanChem Sanitizers', 'Mike Wilson', '555-0125', 'mike@cleanchem.com', '789 Chemical Ave, Clean City, KS 67002', 'chemicals', 'Conditional', '2024-01-30', '2024-07-30', 'medium', true]
            ];

            for (const supplier of defaultSuppliers) {
                await this.run(`
                    INSERT OR IGNORE INTO suppliers (
                        supplier_name, contact_person, phone, email, address, supplier_type,
                        certification_status, last_audit_date, next_audit_date, risk_level, approved
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `, supplier);
            }

            console.log('Default data inserted successfully');
        } catch (error) {
            console.error('Error inserting default data:', error);
            throw error;
        }
    }

    // Helper method to promisify database operations
    run(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.run(sql, params, function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ id: this.lastID, changes: this.changes });
                }
            });
        });
    }

    get(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.get(sql, params, (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }

    all(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.all(sql, params, (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    close() {
        return new Promise((resolve, reject) => {
            if (this.db) {
                this.db.close((err) => {
                    if (err) {
                        reject(err);
                    } else {
                        console.log('Database connection closed');
                        resolve();
                    }
                });
            } else {
                resolve();
            }
        });
    }
}

export default ComplianceDatabase;