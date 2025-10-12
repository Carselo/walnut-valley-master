import database from '../config/database.js';

export class CustomerList {
  constructor(data) {
    Object.assign(this, data);
  }

  static async findById(id) {
    try {
      const customerList = await database.get('SELECT * FROM customer_lists WHERE id = ?', [id]);
      return customerList ? new CustomerList(customerList) : null;
    } catch (error) {
      console.error('Error finding customer list by id:', error);
      throw error;
    }
  }

  static async findAll() {
    try {
      const customerLists = await database.all('SELECT * FROM customer_lists');
      return customerLists.map(customerList => new CustomerList(customerList));
    } catch (error) {
      console.error('Error finding all customer lists:', error);
      throw error;
    }
  }

  static async create(customerListData) {
    try {
      const { name } = customerListData;
      const result = await database.run(
        'INSERT INTO customer_lists (name) VALUES (?)',
        [name]
      );
      return await CustomerList.findById(result.lastID);
    } catch (error) {
      console.error('Error creating customer list:', error);
      throw error;
    }
  }

  async update(updates) {
    try {
      const allowedFields = ['name'];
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
        `UPDATE customer_lists SET ${updateFields.join(', ')}, updated_at = ? WHERE id = ?`,
        values
      );

      const updatedCustomerList = await CustomerList.findById(this.id);
      Object.assign(this, updatedCustomerList);

      return this;
    } catch (error) {
      console.error('Error updating customer list:', error);
      throw error;
    }
  }

  async delete() {
    try {
      await database.run('DELETE FROM customer_lists WHERE id = ?', [this.id]);
      return this;
    } catch (error) {
      console.error('Error deleting customer list:', error);
      throw error;
    }
  }

  async getCustomers() {
    try {
      const customers = await database.all(
        'SELECT u.* FROM users u JOIN customer_list_members clm ON u.id = clm.user_id WHERE clm.customer_list_id = ?',
        [this.id]
      );
      return customers;
    } catch (error) {
      console.error('Error getting customers for list:', error);
      throw error;
    }
  }
}
