import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Package,
  MapPin,
  TrendingDown,
  Clock,
  RefreshCw,
  Plus,
  Filter,
  Bell,
  BellOff,
  Calendar,
  Search
} from 'lucide-react';

const StockAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    location_id: '',
    category: '',
    severity: '', // 'critical', 'warning', 'info'
    search: ''
  });
  const [categories, setCategories] = useState([]);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchStockAlerts();
  }, [filters]);

  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(() => {
        fetchStockAlerts();
        setLastUpdate(new Date());
      }, 60000); // Refresh every minute
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh, filters]);

  const fetchInitialData = async () => {
    try {
      await Promise.all([
        fetchLocations(),
        fetchCategories(),
        fetchStockAlerts()
      ]);
    } catch (error) {
      console.error('Failed to fetch initial data:', error);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await fetch('/api/locations', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        setLocations(data);
      }
    } catch (error) {
      console.error('Failed to fetch locations:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/inventory/meta/categories', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchStockAlerts = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        low_stock: 'true',
        limit: '1000',
        ...Object.fromEntries(Object.entries(filters).filter(([_, value]) => value))
      });

      const response = await fetch(`/api/inventory?${queryParams}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });

      if (response.ok) {
        const data = await response.json();
        const alertsWithSeverity = (data.items || []).map(item => ({
          ...item,
          severity: calculateSeverity(item),
          days_of_stock: calculateDaysOfStock(item)
        }));

        // Sort by severity (critical first)
        alertsWithSeverity.sort((a, b) => {
          const severityOrder = { critical: 0, warning: 1, info: 2 };
          return severityOrder[a.severity] - severityOrder[b.severity];
        });

        setAlerts(alertsWithSeverity);
      }
    } catch (error) {
      console.error('Failed to fetch stock alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateSeverity = (item) => {
    const stockRatio = item.quantity_on_hand / (item.reorder_point || 1);

    if (item.quantity_on_hand <= 0) return 'critical';
    if (stockRatio <= 0.25) return 'critical';
    if (stockRatio <= 0.5) return 'warning';
    return 'info';
  };

  const calculateDaysOfStock = (item) => {
    // This is a simplified calculation - in reality you'd want historical usage data
    const avgDailyUsage = (item.reorder_point || 0) / 30; // Assume reorder point represents ~30 days
    if (avgDailyUsage <= 0) return null;
    return Math.floor(item.quantity_on_hand / avgDailyUsage);
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'warning': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'info': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'warning': return <TrendingDown className="h-4 w-4 text-orange-600" />;
      case 'info': return <Clock className="h-4 w-4 text-yellow-600" />;
      default: return <Package className="h-4 w-4 text-gray-600" />;
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCreateTransferRequest = (item) => {
    // Find hub location
    const hubLocation = locations.find(loc => loc.is_hub);
    if (!hubLocation) {
      alert('No hub location found for transfer request');
      return;
    }

    const event = new CustomEvent('openTransferRequest', {
      detail: {
        fromLocationId: hubLocation.id,
        toLocationId: item.location_id,
        item: {
          inventory_item_id: item.id,
          name: item.name,
          sku: item.sku,
          available_quantity: 100, // Assume hub has stock
          unit_of_measure: item.unit_of_measure
        }
      }
    });
    window.dispatchEvent(event);
  };

  const filteredAlerts = alerts.filter(alert => {
    if (filters.severity && alert.severity !== filters.severity) return false;
    return true;
  });

  const alertCounts = {
    critical: filteredAlerts.filter(a => a.severity === 'critical').length,
    warning: filteredAlerts.filter(a => a.severity === 'warning').length,
    info: filteredAlerts.filter(a => a.severity === 'info').length
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">Stock Level Alerts</h1>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className={`p-2 rounded-md ${autoRefresh ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}`}
                  title={autoRefresh ? 'Disable auto-refresh' : 'Enable auto-refresh'}
                >
                  {autoRefresh ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                </button>

                <button
                  onClick={() => {
                    fetchStockAlerts();
                    setLastUpdate(new Date());
                  }}
                  className="p-2 bg-blue-100 text-blue-600 rounded-md hover:bg-blue-200"
                  title="Refresh now"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>

              <div className="text-sm text-gray-600">
                Last updated: {lastUpdate.toLocaleTimeString()}
              </div>
            </div>
          </div>

          {/* Alert Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-full">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-red-800">Critical</p>
                  <p className="text-lg font-bold text-red-900">{alertCounts.critical}</p>
                </div>
              </div>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-full">
                  <TrendingDown className="h-4 w-4 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-orange-800">Warning</p>
                  <p className="text-lg font-bold text-orange-900">{alertCounts.warning}</p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-full">
                  <Clock className="h-4 w-4 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-yellow-800">Info</p>
                  <p className="text-lg font-bold text-yellow-900">{alertCounts.info}</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-full">
                  <Package className="h-4 w-4 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">Total Alerts</p>
                  <p className="text-lg font-bold text-gray-900">{filteredAlerts.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <select
                value={filters.location_id}
                onChange={(e) => handleFilterChange('location_id', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Locations</option>
                {locations.map(location => (
                  <option key={location.id} value={location.id}>
                    {location.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category.category} value={category.category}>
                    {category.category} ({category.item_count})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Severity</label>
              <select
                value={filters.severity}
                onChange={(e) => handleFilterChange('severity', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Severities</option>
                <option value="critical">Critical</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search items..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Alerts List */}
        <div className="p-6">
          {loading && (
            <div className="text-center py-12">
              <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-gray-600">Loading stock alerts...</p>
            </div>
          )}

          {!loading && filteredAlerts.length === 0 && (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-green-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">All Stock Levels Good!</h3>
              <p className="text-gray-600">No low stock alerts found with current filters.</p>
            </div>
          )}

          {!loading && filteredAlerts.length > 0 && (
            <div className="space-y-4">
              {filteredAlerts.map((item) => (
                <div
                  key={item.id}
                  className={`border rounded-lg p-6 ${getSeverityColor(item.severity)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        {getSeverityIcon(item.severity)}
                        <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(item.severity)}`}>
                          {item.severity.toUpperCase()}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-4">
                        <div>
                          <p className="text-gray-600">Current Stock</p>
                          <p className="font-semibold text-lg">
                            {parseFloat(item.quantity_on_hand).toFixed(1)} {item.unit_of_measure}
                          </p>
                          {item.days_of_stock !== null && (
                            <p className="text-xs text-gray-500">
                              ~{item.days_of_stock} days remaining
                            </p>
                          )}
                        </div>

                        <div>
                          <p className="text-gray-600">Reorder Point</p>
                          <p className="font-medium">
                            {parseFloat(item.reorder_point).toFixed(1)} {item.unit_of_measure}
                          </p>
                          <p className="text-xs text-gray-500">
                            Stock ratio: {((item.quantity_on_hand / (item.reorder_point || 1)) * 100).toFixed(1)}%
                          </p>
                        </div>

                        <div>
                          <p className="text-gray-600">Location</p>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-gray-400" />
                            <p className="font-medium">{item.location_name}</p>
                          </div>
                          <p className="text-xs text-gray-500">
                            SKU: {item.sku} | Category: {item.category}
                          </p>
                        </div>
                      </div>

                      {item.description && (
                        <p className="text-sm text-gray-600 mb-4">{item.description}</p>
                      )}

                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar className="h-3 w-3" />
                        <span>Last updated: {new Date(item.updated_at).toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 ml-4">
                      <button
                        onClick={() => handleCreateTransferRequest(item)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2 text-sm"
                      >
                        <Plus className="h-4 w-4" />
                        Request Transfer
                      </button>

                      <button
                        onClick={() => {
                          window.open(`/inventory/${item.id}`, '_blank');
                        }}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 flex items-center gap-2 text-sm"
                      >
                        <Package className="h-4 w-4" />
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StockAlerts;