import database from '../config/database.js';

export class LoyaltyTransaction {
  constructor(data) {
    Object.assign(this, data);
  }

  static async findById(id) {
    try {
      const transaction = await database.get('SELECT * FROM loyalty_transactions WHERE id = ?', [id]);
      return transaction ? new LoyaltyTransaction(transaction) : null;
    } catch (error) {
      console.error('Error finding loyalty transaction by id:', error);
      throw error;
    }
  }

  static async findByCustomerId(customerId) {
    try {
      const transactions = await database.all('SELECT * FROM loyalty_transactions WHERE customer_id = ? ORDER BY created_at DESC', [customerId]);
      return transactions.map(transaction => new LoyaltyTransaction(transaction));
    } catch (error) {
      console.error('Error finding loyalty transactions by customer id:', error);
      throw error;
    }
  }

  static async create(transactionData) {
    try {
      const { customer_id, transaction_type, points_changed, transaction_amount, notes } = transactionData;
      const result = await database.run(
        'INSERT INTO loyalty_transactions (customer_id, transaction_type, points_changed, transaction_amount, notes) VALUES (?, ?, ?, ?, ?)',
        [customer_id, transaction_type, points_changed, transaction_amount, notes]
      );
      return await LoyaltyTransaction.findById(result.lastID);
    } catch (error) {
      console.error('Error creating loyalty transaction:', error);
      throw error;
    }
  }
}
