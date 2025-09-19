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

export const inventoryService = {
  // Location management
  async getLocations() {
    const response = await api.get('/inventory/locations');
    return response.data;
  },

  async createLocation(locationData) {
    const response = await api.post('/inventory/locations', locationData);
    return response.data;
  },

  // Product management (customer-facing)
  async getProducts(category = null, locationId = null) {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (locationId) params.append('locationId', locationId);

    const url = params.toString() ? `/products?${params}` : '/products';
    const response = await api.get(url);
    return response.data;
  },

  async getProduct(productId) {
    const response = await api.get(`/products/${productId}`);
    return response.data;
  },

  async searchProducts(query, filters = {}) {
    const params = new URLSearchParams({ query, ...filters });
    const response = await api.get(`/products/search?${params}`);
    return response.data;
  },

  // Inventory management
  async getInventory(locationId = null) {
    const url = locationId
      ? `/inventory/items?locationId=${locationId}`
      : '/inventory/items';
    const response = await api.get(url);
    return response.data;
  },

  async getInventoryItem(itemId) {
    const response = await api.get(`/inventory/items/${itemId}`);
    return response.data;
  },

  async updateInventory(itemId, updates) {
    const response = await api.put(`/inventory/items/${itemId}`, updates);
    return response.data;
  },

  async createInventoryItem(itemData) {
    const response = await api.post('/inventory/items', itemData);
    return response.data;
  },

  async deleteInventoryItem(itemId) {
    const response = await api.delete(`/inventory/items/${itemId}`);
    return response.data;
  },

  async searchInventory(query, locationId = null) {
    const params = new URLSearchParams({ query });
    if (locationId) params.append('locationId', locationId);

    const response = await api.get(`/inventory/search?${params}`);
    return response.data;
  },

  // Transfer management
  async getTransfers(status = null) {
    const url = status
      ? `/inventory/transfers?status=${status}`
      : '/inventory/transfers';
    const response = await api.get(url);
    return response.data;
  },

  async createTransfer(transferData) {
    const response = await api.post('/inventory/transfers', transferData);
    return response.data;
  },

  async updateTransfer(transferId, updates) {
    const response = await api.put(`/inventory/transfers/${transferId}`, updates);
    return response.data;
  },

  async approveTransfer(transferId) {
    const response = await api.post(`/inventory/transfers/${transferId}/approve`);
    return response.data;
  },

  async completeTransfer(transferId) {
    const response = await api.post(`/inventory/transfers/${transferId}/complete`);
    return response.data;
  },

  async cancelTransfer(transferId) {
    const response = await api.post(`/inventory/transfers/${transferId}/cancel`);
    return response.data;
  },

  // Customer orders
  async createCustomerOrder(orderData) {
    const response = await api.post('/inventory/orders', orderData);
    return response.data;
  },

  async getCustomerOrders() {
    const response = await api.get('/inventory/orders');
    return response.data;
  },

  async updateCustomerOrder(orderId, updates) {
    const response = await api.put(`/inventory/orders/${orderId}`, updates);
    return response.data;
  },

  // NCR integration
  async syncWithNCR(locationId = null) {
    const url = locationId
      ? `/inventory/ncr-sync?locationId=${locationId}`
      : '/inventory/ncr-sync';
    const response = await api.post(url);
    return response.data;
  },

  async updateNCRData(itemId, ncrData) {
    const response = await api.put(`/inventory/items/${itemId}/ncr`, ncrData);
    return response.data;
  },

  // Audit logs
  async getAuditLogs(filters = {}) {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/inventory/audit-logs?${params}`);
    return response.data;
  }
};