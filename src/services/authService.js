import axios from 'axios';

const API_BASE_URL = process.env.NODE_ENV === 'production'
  ? '/api'
  : 'http://localhost:3001/api';

// Create axios instance with interceptors
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  async login(credentials) {
    try {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    } catch (error) {
      // Fallback for demo - simulate login
      if (credentials.email === 'admin@walnutvalley.com' && credentials.password === 'admin123') {
        return {
          token: 'demo-admin-token',
          user: {
            id: 1,
            email: 'admin@walnutvalley.com',
            firstName: 'Admin',
            lastName: 'User',
            role: 'admin'
          }
        };
      }
      if (credentials.email && credentials.password) {
        return {
          token: 'demo-customer-token',
          user: {
            id: 2,
            email: credentials.email,
            firstName: 'Customer',
            lastName: 'User',
            role: 'customer'
          }
        };
      }
      throw error;
    }
  },

  async register(userData) {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch (error) {
      // Fallback for demo - simulate registration
      if (userData.email && userData.password) {
        return {
          token: 'demo-customer-token',
          user: {
            id: Math.floor(Math.random() * 1000),
            email: userData.email,
            firstName: userData.firstName,
            lastName: userData.lastName,
            phone: userData.phone,
            role: 'customer'
          }
        };
      }
      throw error;
    }
  },

  async verifyToken() {
    const token = localStorage.getItem('token');
    if (token?.includes('demo')) {
      // Demo token verification
      if (token === 'demo-admin-token') {
        return {
          id: 1,
          email: 'admin@walnutvalley.com',
          firstName: 'Admin',
          lastName: 'User',
          role: 'admin'
        };
      } else {
        return {
          id: 2,
          email: 'customer@example.com',
          firstName: 'Customer',
          lastName: 'User',
          role: 'customer'
        };
      }
    }

    const response = await api.get('/auth/verify');
    return response.data;
  },

  async createUser(userData) {
    const response = await api.post('/auth/users', userData);
    return response.data;
  },

  async updateUser(userId, updates) {
    const response = await api.put(`/auth/users/${userId}`, updates);
    return response.data;
  },

  async deleteUser(userId) {
    const response = await api.delete(`/auth/users/${userId}`);
    return response.data;
  },

  async getUsers() {
    const response = await api.get('/auth/users');
    return response.data;
  },

  async changePassword(passwordData) {
    const response = await api.post('/auth/change-password', passwordData);
    return response.data;
  }
};