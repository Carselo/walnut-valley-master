import database from '../config/database.js';

export class Loyalty {
  constructor(data) {
    Object.assign(this, data);
  }

  static async findByCustomerId(customerId) {
    try {
      const loyalty = await database.get('SELECT * FROM loyalty_points WHERE customer_id = ?', [customerId]);
      return loyalty ? new Loyalty(loyalty) : null;
    } catch (error) {
      console.error('Error finding loyalty points by customer id:', error);
      throw error;
    }
  }

  static async create(loyaltyData) {
    try {
      const { customer_id, points } = loyaltyData;
      const result = await database.run(
        'INSERT INTO loyalty_points (customer_id, points) VALUES (?, ?)',
        [customer_id, points]
      );
      return await Loyalty.findByCustomerId(customer_id);
    } catch (error) {
      console.error('Error creating loyalty points:', error);
      throw error;
    }
  }

  async addPoints(pointsToAdd) {
    try {
      const newPoints = this.points + pointsToAdd;
      await database.run(
        'UPDATE loyalty_points SET points = ?, updated_at = ? WHERE customer_id = ?',
        [newPoints, new Date().toISOString(), this.customer_id]
      );
      this.points = newPoints;
      return this;
    } catch (error) {
      console.error('Error adding loyalty points:', error);
      throw error;
    }
  }
}
