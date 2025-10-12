import database from '../config/database.js';

export class Campaign {
  constructor(data) {
    Object.assign(this, data);
  }

  static async findById(id) {
    try {
      const campaign = await database.get('SELECT * FROM marketing_campaigns WHERE id = ?', [id]);
      return campaign ? new Campaign(campaign) : null;
    } catch (error) {
      console.error('Error finding campaign by id:', error);
      throw error;
    }
  }

  static async findAll() {
    try {
      const campaigns = await database.all('SELECT * FROM marketing_campaigns');
      return campaigns.map(campaign => new Campaign(campaign));
    } catch (error) {
      console.error('Error finding all campaigns:', error);
      throw error;
    }
  }

  static async create(campaignData) {
    try {
      const { name, subject, body, customer_list_id } = campaignData;
      const result = await database.run(
        'INSERT INTO marketing_campaigns (name, subject, body, customer_list_id) VALUES (?, ?, ?, ?)',
        [name, subject, body, customer_list_id]
      );
      return await Campaign.findById(result.lastID);
    } catch (error) {
      console.error('Error creating campaign:', error);
      throw error;
    }
  }

  async update(updates) {
    try {
      const allowedFields = ['name', 'subject', 'body', 'customer_list_id'];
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
        `UPDATE marketing_campaigns SET ${updateFields.join(', ')}, updated_at = ? WHERE id = ?`,
        values
      );

      const updatedCampaign = await Campaign.findById(this.id);
      Object.assign(this, updatedCampaign);

      return this;
    } catch (error) {
      console.error('Error updating campaign:', error);
      throw error;
    }
  }

  async delete() {
    try {
      await database.run('DELETE FROM marketing_campaigns WHERE id = ?', [this.id]);
      return this;
    } catch (error) {
      console.error('Error deleting campaign:', error);
      throw error;
    }
  }
}
