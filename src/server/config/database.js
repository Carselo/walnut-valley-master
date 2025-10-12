import { Sequelize, DataTypes } from 'sequelize';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../../database.sqlite'),
  logging: false,
});

class Database {
  constructor() {
    this.sequelize = sequelize;
    this.models = {};
  }

  async connect() {
    try {
      await this.sequelize.authenticate();
      console.log('Connected to SQLite database');
    } catch (err) {
      console.error('Error connecting to database:', err);
      throw err;
    }
  }

  async close() {
    try {
      await this.sequelize.close();
      console.log('Database connection closed');
    } catch (err) {
      console.error('Error closing database:', err);
      throw err;
    }
  }

  async initializeTables() {
    try {
      this.defineModels();
      await this.sequelize.sync({ force: true });
      console.log('Database tables initialized successfully');
    } catch (error) {
      console.error('Error initializing database tables:', error);
      throw error;
    }
  }

  defineModels() {
    this.models.User = this.sequelize.define('User', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      username: { type: DataTypes.STRING, unique: true, allowNull: false },
      email: { type: DataTypes.STRING, unique: true, allowNull: false },
      password_hash: { type: DataTypes.STRING, allowNull: false },
      role: { type: DataTypes.STRING, allowNull: false, validate: { isIn: [['employee', 'manager', 'admin']] } },
      first_name: { type: DataTypes.STRING, allowNull: false },
      last_name: { type: DataTypes.STRING, allowNull: false },
      location_id: { type: DataTypes.INTEGER, references: { model: 'Locations', key: 'id' } },
      is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    });

    this.models.Location = this.sequelize.define('Location', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING, allowNull: false },
      address: { type: DataTypes.TEXT, allowNull: false },
      city: { type: DataTypes.STRING, allowNull: false },
      state: { type: DataTypes.STRING, allowNull: false },
      zip_code: { type: DataTypes.STRING, allowNull: false },
      phone: { type: DataTypes.STRING },
      is_hub: { type: DataTypes.BOOLEAN, defaultValue: false },
      is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
      ncr_location_id: { type: DataTypes.STRING },
    });

    this.models.InventoryItem = this.sequelize.define('InventoryItem', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      sku: { type: DataTypes.STRING, allowNull: false },
      name: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT },
      category: { type: DataTypes.STRING, allowNull: false },
      unit_of_measure: { type: DataTypes.STRING, allowNull: false },
      cost_price: { type: DataTypes.DECIMAL(10, 2) },
      sell_price: { type: DataTypes.DECIMAL(10, 2) },
      location_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Locations', key: 'id' } },
      quantity_on_hand: { type: DataTypes.DECIMAL(10, 3), defaultValue: 0 },
      quantity_allocated: { type: DataTypes.DECIMAL(10, 3), defaultValue: 0 },
      reorder_point: { type: DataTypes.DECIMAL(10, 3), defaultValue: 0 },
      max_stock_level: { type: DataTypes.DECIMAL(10, 3) },
      expiration_date: { type: DataTypes.DATE },
      lot_number: { type: DataTypes.STRING },
      ncr_item_id: { type: DataTypes.STRING },
      last_ncr_sync: { type: DataTypes.DATE },
      is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
    });

    this.models.InventoryTransfer = this.sequelize.define('InventoryTransfer', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      transfer_number: { type: DataTypes.STRING, unique: true, allowNull: false },
      from_location_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Locations', key: 'id' } },
      to_location_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Locations', key: 'id' } },
      status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'pending', validate: { isIn: [['pending', 'approved', 'in_transit', 'completed', 'cancelled']] } },
      transfer_type: { type: DataTypes.STRING, allowNull: false, defaultValue: 'standard', validate: { isIn: [['standard', 'emergency', 'weekly_batch', 'monthly_batch']] } },
      requested_by: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Users', key: 'id' } },
      approved_by: { type: DataTypes.INTEGER, references: { model: 'Users', key: 'id' } },
      completed_by: { type: DataTypes.INTEGER, references: { model: 'Users', key: 'id' } },
      request_date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
      approved_date: { type: DataTypes.DATE },
      shipped_date: { type: DataTypes.DATE },
      completed_date: { type: DataTypes.DATE },
      notes: { type: DataTypes.TEXT },
      total_items: { type: DataTypes.INTEGER, defaultValue: 0 },
      total_value: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
    });

    this.models.TransferItem = this.sequelize.define('TransferItem', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        transfer_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'InventoryTransfers', key: 'id' } },
        inventory_item_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'InventoryItems', key: 'id' } },
        quantity_requested: { type: DataTypes.DECIMAL(10, 3), allowNull: false },
        quantity_approved: { type: DataTypes.DECIMAL(10, 3) },
        quantity_shipped: { type: DataTypes.DECIMAL(10, 3) },
        quantity_received: { type: DataTypes.DECIMAL(10, 3) },
        unit_cost: { type: DataTypes.DECIMAL(10, 2) },
        notes: { type: DataTypes.TEXT },
    });

    this.models.CustomerOrder = this.sequelize.define('CustomerOrder', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        order_number: { type: DataTypes.STRING, unique: true, allowNull: false },
        customer_name: { type: DataTypes.STRING, allowNull: false },
        customer_phone: { type: DataTypes.STRING },
        customer_email: { type: DataTypes.STRING },
        order_type: { type: DataTypes.STRING, allowNull: false, validate: { isIn: [['pickup', 'delivery']] } },
        pickup_location_id: { type: DataTypes.INTEGER, references: { model: 'Locations', key: 'id' } },
        delivery_address: { type: DataTypes.TEXT },
        status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'pending', validate: { isIn: [['pending', 'confirmed', 'ready', 'completed', 'cancelled']] } },
        created_by: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Users', key: 'id' } },
        total_amount: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 },
        order_date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
        requested_date: { type: DataTypes.DATE },
        completed_date: { type: DataTypes.DATE },
        notes: { type: DataTypes.TEXT },
    });

    this.models.OrderItem = this.sequelize.define('OrderItem', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        order_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'CustomerOrders', key: 'id' } },
        inventory_item_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'InventoryItems', key: 'id' } },
        quantity: { type: DataTypes.DECIMAL(10, 3), allowNull: false },
        unit_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
        total_price: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
        source_location_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'Locations', key: 'id' } },
        notes: { type: DataTypes.TEXT },
    });

    this.models.AuditLog = this.sequelize.define('AuditLog', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        table_name: { type: DataTypes.STRING, allowNull: false },
        record_id: { type: DataTypes.INTEGER, allowNull: false },
        action: { type: DataTypes.STRING, allowNull: false, validate: { isIn: [['CREATE', 'UPDATE', 'DELETE']] } },
        old_values: { type: DataTypes.TEXT },
        new_values: { type: DataTypes.TEXT },
        user_id: { type: DataTypes.INTEGER, references: { model: 'Users', key: 'id' } },
        ip_address: { type: DataTypes.STRING },
        user_agent: { type: DataTypes.TEXT },
    });

    this.models.NcrSyncLog = this.sequelize.define('NcrSyncLog', {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        sync_type: { type: DataTypes.STRING, allowNull: false, validate: { isIn: [['FULL', 'INCREMENTAL', 'ITEM_UPDATE']] } },
        location_id: { type: DataTypes.INTEGER, references: { model: 'Locations', key: 'id' } },
        status: { type: DataTypes.STRING, allowNull: false, validate: { isIn: [['SUCCESS', 'FAILED', 'PARTIAL']] } },
        records_processed: { type: DataTypes.INTEGER, defaultValue: 0 },
        records_updated: { type: DataTypes.INTEGER, defaultValue: 0 },
        records_failed: { type: DataTypes.INTEGER, defaultValue: 0 },
        error_message: { type: DataTypes.TEXT },
        started_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
        completed_at: { type: DataTypes.DATE },
        user_id: { type: DataTypes.INTEGER, references: { model: 'Users', key: 'id' } },
    });
  }

  async seedData() {
    try {
      const existingLocations = await this.models.Location.count();
      if (existingLocations > 0) {
        console.log('Database already seeded');
        return;
      }

      await this.models.Location.bulkCreate([
        { name: 'El Dorado Hub', address: '123 Main St', city: 'El Dorado', state: 'KS', zip_code: '67042', phone: '316-555-0001', is_hub: true, ncr_location_id: 'EDH001' },
        { name: 'Winfield Store', address: '456 Central Ave', city: 'Winfield', state: 'KS', zip_code: '67156', phone: '316-555-0002', is_hub: false, ncr_location_id: 'WNF002' },
        { name: 'Arkansas City Store', address: '789 State St', city: 'Arkansas City', state: 'KS', zip_code: '67005', phone: '316-555-0003', is_hub: false, ncr_location_id: 'ARK003' },
        { name: 'Wichita Store', address: '321 Commerce Rd', city: 'Wichita', state: 'KS', zip_code: '67201', phone: '316-555-0004', is_hub: false, ncr_location_id: 'WCH004' },
      ]);

      const usersToCreate = [
        { firstName: 'Matt', username: 'matt' },
        { firstName: 'Megan', username: 'megan' },
        { firstName: 'Bruce', username: 'bruce' },
        { firstName: 'Jordan', username: 'jordan' },
      ];

      const password = '16Ribeyes';
      const hashedPassword = await bcrypt.hash(password, 10);

      for (const userData of usersToCreate) {
        const { firstName, username } = userData;
        const email = `${username}@walnutvalley.com`;

        await this.models.User.findOrCreate({
          where: { username },
          defaults: {
            email,
            password_hash: hashedPassword,
            role: 'employee',
            first_name: firstName,
            last_name: 'User',
            location_id: 1, // Default to El Dorado Hub
            is_active: true,
          },
        });
      }

      const adminPassword = await bcrypt.hash('admin123', 10);
      await this.models.User.findOrCreate({
        where: { username: 'admin' },
        defaults: {
          email: 'admin@walnutvalley.com',
          password_hash: adminPassword,
          role: 'admin',
          first_name: 'System',
          last_name: 'Administrator',
          location_id: 1
        },
      });

      console.log('Database seeded successfully');
    } catch (error) {
      console.error('Error seeding database:', error);
      throw error;
    }
  }
}

export default new Database();