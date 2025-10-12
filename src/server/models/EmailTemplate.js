import database from '../config/database.js';

export class EmailTemplate {
  constructor(data) {
    Object.assign(this, data);
  }

  static async findById(id) {
    try {
      const emailTemplate = await database.get('SELECT * FROM email_templates WHERE id = ?', [id]);
      return emailTemplate ? new EmailTemplate(emailTemplate) : null;
    } catch (error) {
      console.error('Error finding email template by id:', error);
      throw error;
    }
  }

  static async findAll() {
    try {
      const emailTemplates = await database.all('SELECT * FROM email_templates');
      return emailTemplates.map(emailTemplate => new EmailTemplate(emailTemplate));
    } catch (error) {
      console.error('Error finding all email templates:', error);
      throw error;
    }
  }

  static async create(emailTemplateData) {
    try {
      const { name, subject, body } = emailTemplateData;
      const result = await database.run(
        'INSERT INTO email_templates (name, subject, body) VALUES (?, ?, ?)',
        [name, subject, body]
      );
      return await EmailTemplate.findById(result.lastID);
    } catch (error) {
      console.error('Error creating email template:', error);
      throw error;
    }
  }

  async update(updates) {
    try {
      const allowedFields = ['name', 'subject', 'body'];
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
        `UPDATE email_templates SET ${updateFields.join(', ')}, updated_at = ? WHERE id = ?`,
        values
      );

      const updatedEmailTemplate = await EmailTemplate.findById(this.id);
      Object.assign(this, updatedEmailTemplate);

      return this;
    } catch (error) {
      console.error('Error updating email template:', error);
      throw error;
    }
  }

  async delete() {
    try {
      await database.run('DELETE FROM email_templates WHERE id = ?', [this.id]);
      return this;
    } catch (error) {
      console.error('Error deleting email template:', error);
      throw error;
    }
  }
}
