import bcrypt from 'bcryptjs';
import database from '../config/database.js';

export class User {
  constructor(data) {
    Object.assign(this, data);
  }

  static async findById(id) {
    try {
      const user = await database.get(`
        SELECT u.*, l.name as location_name
        FROM users u
        LEFT JOIN locations l ON u.location_id = l.id
        WHERE u.id = ? AND u.is_active = 1
      `, [id]);

      return user ? new User(user) : null;
    } catch (error) {
      console.error('Error finding user by id:', error);
      throw error;
    }
  }

  static async findByUsername(username) {
    try {
      const user = await database.get(`
        SELECT u.*, l.name as location_name
        FROM users u
        LEFT JOIN locations l ON u.location_id = l.id
        WHERE u.username = ? AND u.is_active = 1
      `, [username]);

      return user ? new User(user) : null;
    } catch (error) {
      console.error('Error finding user by username:', error);
      throw error;
    }
  }

  static async findByEmail(email) {
    try {
      const user = await database.get(`
        SELECT u.*, l.name as location_name
        FROM users u
        LEFT JOIN locations l ON u.location_id = l.id
        WHERE u.email = ? AND u.is_active = 1
      `, [email]);

      return user ? new User(user) : null;
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw error;
    }
  }

  static async findAll() {
    try {
      const users = await database.all(`
        SELECT u.*, l.name as location_name
        FROM users u
        LEFT JOIN locations l ON u.location_id = l.id
        WHERE u.is_active = 1
        ORDER BY u.last_name, u.first_name
      `);

      return users.map(user => new User(user));
    } catch (error) {
      console.error('Error finding all users:', error);
      throw error;
    }
  }

  static async create(userData) {
    try {
      const { username, email, password, role, first_name, last_name, location_id } = userData;

      // Hash password
      const password_hash = await bcrypt.hash(password, 10);

      const result = await database.run(`
        INSERT INTO users (username, email, password_hash, role, first_name, last_name, location_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [username, email, password_hash, role, first_name, last_name, location_id]);

      return await User.findById(result.lastID);
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async update(updates) {
    try {
      const allowedFields = ['email', 'role', 'first_name', 'last_name', 'location_id', 'is_active'];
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

      await database.run(`
        UPDATE users
        SET ${updateFields.join(', ')}, updated_at = ?
        WHERE id = ?
      `, values);

      // Refresh user data
      const updatedUser = await User.findById(this.id);
      Object.assign(this, updatedUser);

      return this;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  async changePassword(newPassword) {
    try {
      const password_hash = await bcrypt.hash(newPassword, 10);

      await database.run(`
        UPDATE users
        SET password_hash = ?, updated_at = ?
        WHERE id = ?
      `, [password_hash, new Date().toISOString(), this.id]);

      return true;
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  }

  async verifyPassword(password) {
    try {
      return await bcrypt.compare(password, this.password_hash);
    } catch (error) {
      console.error('Error verifying password:', error);
      throw error;
    }
  }

  async delete() {
    try {
      // Soft delete - set is_active to false
      await database.run(`
        UPDATE users
        SET is_active = 0, updated_at = ?
        WHERE id = ?
      `, [new Date().toISOString(), this.id]);

      this.is_active = 0;
      return this;
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  // Remove sensitive data for API responses
  toJSON() {
    const { password_hash, ...userWithoutPassword } = this;
    return userWithoutPassword;
  }

  hasRole(requiredRole) {
    const roleHierarchy = {
      'employee': 1,
      'manager': 2,
      'admin': 3
    };

    const userLevel = roleHierarchy[this.role] || 0;
    const requiredLevel = roleHierarchy[requiredRole] || 0;

    return userLevel >= requiredLevel;
  }
}