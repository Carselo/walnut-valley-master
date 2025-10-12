import database from '../config/database.js';

export class LoyaltyCustomer {
  constructor(data) {
    Object.assign(this, data);
  }

  static async findById(id) {
    try {
      const customer = await database.get('SELECT * FROM loyalty_customers WHERE id = ?', [id]);
      return customer ? new LoyaltyCustomer(customer) : null;
    } catch (error) {
      console.error('Error finding loyalty customer by id:', error);
      throw error;
    }
  }

  static async findByUserId(userId) {
    try {
      const customer = await database.get('SELECT * FROM loyalty_customers WHERE user_id = ?', [userId]);
      return customer ? new LoyaltyCustomer(customer) : null;
    } catch (error) {
      console.error('Error finding loyalty customer by user id:', error);
      throw error;
    }
  }

  static async create(customerData) {
    try {
      const { user_id, phone_number, email } = customerData;
      const result = await database.run(
        'INSERT INTO loyalty_customers (user_id, phone_number, email) VALUES (?, ?, ?)',
        [user_id, phone_number, email]
      );
      return await LoyaltyCustomer.findById(result.lastID);
    } catch (error) {
      console.error('Error creating loyalty customer:', error);
      throw error;
    }
  }

  async update(updates) {
    try {
      const allowedFields = ['phone_number', 'email', 'points_balance', 'current_tier', 'total_spent'];
      const updateFields = [];
      const values = [];

      for (const [key, value] of Object.entries(updates)) {
        if (allowedFields.includes(key)) {
          updateFields.push(`${key} = ?`);
          values.push(value);
        }
      }

      if (updateFields.length === 0) {
        throw new Error('No valid fields to update');
      }

      values.push(new Date().toISOString());
      values.push(this.id);

      await database.run(
        `UPDATE loyalty_customers SET ${updateFields.join(', ')}, updated_at = ? WHERE id = ?`,
        values
      );

      const updatedCustomer = await LoyaltyCustomer.findById(this.id);
      Object.assign(this, updatedCustomer);

      return this;
    } catch (error) {
      console.error('Error updating loyalty customer:', error);
      throw error;
    }
  }
}
