import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

class Database {
  constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    });
  }

  async connect() {
    try {
      await this.pool.connect();
      console.log('Connected to PostgreSQL database');
    } catch (err) {
      console.error('Error connecting to database:', err);
      throw err;
    }
  }

  async close() {
    try {
      await this.pool.end();
      console.log('Database connection closed');
    } catch (err) {
      console.error('Error closing database:', err);
      throw err;
    }
  }

  async query(text, params) {
    try {
      const result = await this.pool.query(text, params);
      return result;
    } catch (err) {
      console.error('Database query error:', err);
      throw err;
    }
  }

  async run(text, params) {
    return this.query(text, params);
  }

  async get(text, params) {
    const result = await this.query(text, params);
    return result.rows[0];
  }

  async all(text, params) {
    const result = await this.query(text, params);
    return result.rows;
  }

  async initializeTables() {
    try {
      // Users table
      await this.run(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          username VARCHAR(255) UNIQUE NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          role VARCHAR(50) NOT NULL CHECK (role IN ('employee', 'manager', 'admin')),
          first_name VARCHAR(255) NOT NULL,
          last_name VARCHAR(255) NOT NULL,
          location_id INTEGER,
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (location_id) REFERENCES locations (id)
        )
      `);

      // Locations table
      await this.run(`
        CREATE TABLE IF NOT EXISTS locations (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          address TEXT NOT NULL,
          city VARCHAR(255) NOT NULL,
          state VARCHAR(50) NOT NULL,
          zip_code VARCHAR(20) NOT NULL,
          phone VARCHAR(20),
          is_hub BOOLEAN DEFAULT false,
          is_active BOOLEAN DEFAULT true,
          ncr_location_id VARCHAR(255),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Inventory items table
      await this.run(`
        CREATE TABLE IF NOT EXISTS inventory_items (
          id SERIAL PRIMARY KEY,
          sku VARCHAR(255) NOT NULL,
          name VARCHAR(255) NOT NULL,
          description TEXT,
          category VARCHAR(255) NOT NULL,
          unit_of_measure VARCHAR(50) NOT NULL,
          cost_price DECIMAL(10, 2),
          sell_price DECIMAL(10, 2),
          location_id INTEGER NOT NULL,
          quantity_on_hand DECIMAL(10, 3) DEFAULT 0,
          quantity_allocated DECIMAL(10, 3) DEFAULT 0,
          quantity_available DECIMAL(10, 3) GENERATED ALWAYS AS (quantity_on_hand - quantity_allocated) STORED,
          reorder_point DECIMAL(10, 3) DEFAULT 0,
          max_stock_level DECIMAL(10, 3),
          expiration_date DATE,
          lot_number VARCHAR(255),
          ncr_item_id VARCHAR(255),
          last_ncr_sync TIMESTAMP,
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (location_id) REFERENCES locations (id),
          UNIQUE(sku, location_id)
        )
      `);

      // Inventory transfers table
      await this.run(`
        CREATE TABLE IF NOT EXISTS inventory_transfers (
          id SERIAL PRIMARY KEY,
          transfer_number VARCHAR(255) UNIQUE NOT NULL,
          from_location_id INTEGER NOT NULL,
          to_location_id INTEGER NOT NULL,
          status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'in_transit', 'completed', 'cancelled')),
          transfer_type VARCHAR(50) NOT NULL DEFAULT 'standard' CHECK (transfer_type IN ('standard', 'emergency', 'weekly_batch', 'monthly_batch')),
          requested_by INTEGER NOT NULL,
          approved_by INTEGER,
          completed_by INTEGER,
          request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          approved_date TIMESTAMP,
          shipped_date TIMESTAMP,
          completed_date TIMESTAMP,
          notes TEXT,
          total_items INTEGER DEFAULT 0,
          total_value DECIMAL(12, 2) DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (from_location_id) REFERENCES locations (id),
          FOREIGN KEY (to_location_id) REFERENCES locations (id),
          FOREIGN KEY (requested_by) REFERENCES users (id),
          FOREIGN KEY (approved_by) REFERENCES users (id),
          FOREIGN KEY (completed_by) REFERENCES users (id)
        )
      `);

      // Transfer items table
      await this.run(`
        CREATE TABLE IF NOT EXISTS transfer_items (
          id SERIAL PRIMARY KEY,
          transfer_id INTEGER NOT NULL,
          inventory_item_id INTEGER NOT NULL,
          quantity_requested DECIMAL(10, 3) NOT NULL,
          quantity_approved DECIMAL(10, 3),
          quantity_shipped DECIMAL(10, 3),
          quantity_received DECIMAL(10, 3),
          unit_cost DECIMAL(10, 2),
          notes TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (transfer_id) REFERENCES inventory_transfers (id) ON DELETE CASCADE,
          FOREIGN KEY (inventory_item_id) REFERENCES inventory_items (id)
        )
      `);

      // Customer orders table
      await this.run(`
        CREATE TABLE IF NOT EXISTS customer_orders (
          id SERIAL PRIMARY KEY,
          order_number VARCHAR(255) UNIQUE NOT NULL,
          customer_name VARCHAR(255) NOT NULL,
          customer_phone VARCHAR(20),
          customer_email VARCHAR(255),
          order_type VARCHAR(50) NOT NULL CHECK (order_type IN ('pickup', 'delivery')),
          pickup_location_id INTEGER,
          delivery_address TEXT,
          status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'ready', 'completed', 'cancelled')),
          created_by INTEGER NOT NULL,
          total_amount DECIMAL(12, 2) DEFAULT 0,
          order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          requested_date TIMESTAMP,
          completed_date TIMESTAMP,
          notes TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (pickup_location_id) REFERENCES locations (id),
          FOREIGN KEY (created_by) REFERENCES users (id)
        )
      `);

      // Order items table
      await this.run(`
        CREATE TABLE IF NOT EXISTS order_items (
          id SERIAL PRIMARY KEY,
          order_id INTEGER NOT NULL,
          inventory_item_id INTEGER NOT NULL,
          quantity DECIMAL(10, 3) NOT NULL,
          unit_price DECIMAL(10, 2) NOT NULL,
          total_price DECIMAL(12, 2) NOT NULL,
          source_location_id INTEGER NOT NULL,
          notes TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (order_id) REFERENCES customer_orders (id) ON DELETE CASCADE,
          FOREIGN KEY (inventory_item_id) REFERENCES inventory_items (id),
          FOREIGN KEY (source_location_id) REFERENCES locations (id)
        )
      `);

      // Audit logs table
      await this.run(`
        CREATE TABLE IF NOT EXISTS audit_logs (
          id SERIAL PRIMARY KEY,
          table_name VARCHAR(255) NOT NULL,
          record_id INTEGER NOT NULL,
          action VARCHAR(50) NOT NULL CHECK (action IN ('CREATE', 'UPDATE', 'DELETE')),
          old_values JSONB,
          new_values JSONB,
          user_id INTEGER,
          ip_address VARCHAR(45),
          user_agent TEXT,
          timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id)
        )
      `);

      // NCR sync logs table
      await this.run(`
        CREATE TABLE IF NOT EXISTS ncr_sync_logs (
          id SERIAL PRIMARY KEY,
          sync_type VARCHAR(50) NOT NULL CHECK (sync_type IN ('FULL', 'INCREMENTAL', 'ITEM_UPDATE')),
          location_id INTEGER,
          status VARCHAR(50) NOT NULL CHECK (status IN ('SUCCESS', 'FAILED', 'PARTIAL')),
          records_processed INTEGER DEFAULT 0,
          records_updated INTEGER DEFAULT 0,
          records_failed INTEGER DEFAULT 0,
          error_message TEXT,
          started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          completed_at TIMESTAMP,
          user_id INTEGER,
          FOREIGN KEY (location_id) REFERENCES locations (id),
          FOREIGN KEY (user_id) REFERENCES users (id)
        )
      `);

      // Create indexes for better performance
      await this.run('CREATE INDEX IF NOT EXISTS idx_inventory_location ON inventory_items(location_id)');
      await this.run('CREATE INDEX IF NOT EXISTS idx_inventory_sku ON inventory_items(sku)');
      await this.run('CREATE INDEX IF NOT EXISTS idx_inventory_active ON inventory_items(is_active)');
      await this.run('CREATE INDEX IF NOT EXISTS idx_transfers_status ON inventory_transfers(status)');
      await this.run('CREATE INDEX IF NOT EXISTS idx_transfers_from_location ON inventory_transfers(from_location_id)');
      await this.run('CREATE INDEX IF NOT EXISTS idx_transfers_to_location ON inventory_transfers(to_location_id)');
      await this.run('CREATE INDEX IF NOT EXISTS idx_orders_status ON customer_orders(status)');
      await this.run('CREATE INDEX IF NOT EXISTS idx_audit_table_record ON audit_logs(table_name, record_id)');
      await this.run('CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp)');

      console.log('Database tables initialized successfully');
    } catch (error) {
      console.error('Error initializing database tables:', error);
      throw error;
    }
  }

  async seedData() {
    try {
      // Check if locations already exist
      const existingLocations = await this.all('SELECT COUNT(*) as count FROM locations');
      if (existingLocations[0].count > 0) {
        console.log('Database already seeded');
        return;
      }

      // Insert default locations
      await this.run(`
        INSERT INTO locations (name, address, city, state, zip_code, phone, is_hub, ncr_location_id)
        VALUES
        ('El Dorado Hub', '123 Main St', 'El Dorado', 'KS', '67042', '316-555-0001', true, 'EDH001'),
        ('Winfield Store', '456 Central Ave', 'Winfield', 'KS', '67156', '316-555-0002', false, 'WNF002'),
        ('Arkansas City Store', '789 State St', 'Arkansas City', 'KS', '67005', '316-555-0003', false, 'ARK003'),
        ('Wichita Store', '321 Commerce Rd', 'Wichita', 'KS', '67201', '316-555-0004', false, 'WCH004')
      `);

      // Insert default admin user (password: admin123)
      await this.run(`
        INSERT INTO users (username, email, password_hash, role, first_name, last_name, location_id)
        VALUES ('admin', 'admin@walnutvalley.com', '$2b$10$rOZ1UMXbkxQw5.ZrFDNd9eB8qJ2sVtL1P9QxGHCc8DQZ5K7M3N4P6', 'admin', 'System', 'Administrator', 1)
      `);

      console.log('Database seeded successfully');
    } catch (error) {
      console.error('Error seeding database:', error);
      throw error;
    }
  }
}

export default new Database();