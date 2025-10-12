import React, { useState, useEffect } from 'react';
import {
  Package,
  MapPin,
  Truck,
  Users,
  AlertTriangle,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Database,
  RefreshCw,
  BarChart3,
  Calendar,
  Activity
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    locations: [],
    transfers: {
      total_transfers: 0,
      pending_transfers: 0,
      approved_transfers: 0,
      in_transit_transfers: 0,
      completed_transfers: 0,
      cancelled_transfers: 0
    },
    inventory: {
      total_items: 0,
      low_stock_items: 0,
      total_value: 0
    },
    sync: {
      last_sync: null,
      sync_status: 'unknown'
    }
  });
  const [loading, setLoading] = useState(true);
  const [lowStockItems, setLowStockItems] = useState([]);
  const [recentTransfers, setRecentTransfers] = useState([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState('30');

  useEffect(() => {
    fetchDashboardData();
  }, [selectedTimeframe]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchLocations(),
        fetchTransferStats(),
        fetchInventoryStats(),
        fetchLowStockItems(),
        fetchRecentTransfers(),
        fetchSyncStatus()
      ]);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await fetch('/api/locations', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        setStats(prev => ({ ...prev, locations: data }));
      }
    } catch (error) {
      console.error('Failed to fetch locations:', error);
    }
  };

  const fetchTransferStats = async () => {
    try {
      const response = await fetch(`/api/transfers/stats/summary?days=${selectedTimeframe}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        setStats(prev => ({ ...prev, transfers: data }));
      }
    } catch (error) {
      console.error('Failed to fetch transfer stats:', error);
    }
  };

  const fetchInventoryStats = async () => {
    try {
      const response = await fetch('/api/inventory?limit=1', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();

        // Get inventory summary across all locations
        const summaryResponse = await fetch('/api/locations', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        });

        if (summaryResponse.ok) {
          const locations = await summaryResponse.json();
          const totals = locations.reduce((acc, location) => ({
            total_items: acc.total_items + (location.total_items || 0),
            total_value: acc.total_value + (parseFloat(location.total_inventory_value) || 0)
          }), { total_items: 0, total_value: 0 });

          setStats(prev => ({
            ...prev,
            inventory: {
              total_items: totals.total_items,
              total_value: totals.total_value,
              low_stock_items: 0 // Will be updated by fetchLowStockItems
            }
          }));
        }
      }
    } catch (error) {
      console.error('Failed to fetch inventory stats:', error);
    }
  };

  const fetchLowStockItems = async () => {
    try {
      const response = await fetch('/api/inventory?low_stock=true&limit=10', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        setLowStockItems(data.items || []);
        setStats(prev => ({
          ...prev,
          inventory: {
            ...prev.inventory,
            low_stock_items: data.pagination?.total || data.items?.length || 0
          }
        }));
      }
    } catch (error) {
      console.error('Failed to fetch low stock items:', error);
    }
  };

  const fetchRecentTransfers = async () => {
    try {
      const response = await fetch('/api/transfers?limit=5', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        setRecentTransfers(data.transfers || []);
      }
    } catch (error) {
      console.error('Failed to fetch recent transfers:', error);
    }
  };

  const fetchSyncStatus = async () => {
    try {
      const response = await fetch('/api/inventory/sync/history?limit=1', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.length > 0) {
          setStats(prev => ({
            ...prev,
            sync: {
              last_sync: data[0].completed_at || data[0].started_at,
              sync_status: data[0].status
            }
          }));
        }
      }
    } catch (error) {
      console.error('Failed to fetch sync status:', error);
    }
  };

  const handleNCRSync = async () => {
    try {
      const response = await fetch('/api/inventory/sync/ncr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const event = new CustomEvent('showNotification', {
          detail: {
            type: 'success',
            message: 'NCR sync initiated successfully'
          }
        });
        window.dispatchEvent(event);

        // Refresh sync status after a delay
        setTimeout(() => {
          fetchSyncStatus();
        }, 2000);
      } else {
        throw new Error('NCR sync failed');
      }
    } catch (error) {
      const event = new CustomEvent('showNotification', {
        detail: {
          type: 'error',
          message: 'NCR sync failed: ' + error.message
        }
      });
      window.dispatchEvent(event);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      approved: { color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
      in_transit: { color: 'bg-purple-100 text-purple-800', icon: Truck },
      completed: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      cancelled: { color: 'bg-red-100 text-red-800', icon: XCircle }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${config.color}`}>
        <Icon className="h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
      </span>
    );
  };

  const getSyncStatusColor = (status) => {
    switch (status) {
      case 'SUCCESS': return 'text-green-600';
      case 'FAILED': return 'text-red-600';
      case 'PARTIAL': return 'text-orange-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="text-center py-12">
          <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Walnut Valley Meat Market - Inventory & Transfer Management</p>
        </div>

        <div className="flex items-center gap-4">
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>

          <button
            onClick={handleNCRSync}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2"
          >
            <Sync className="h-4 w-4" />
            Sync NCR
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Locations</p>
              <p className="text-2xl font-bold text-gray-900">{stats.locations.length}</p>
              <p className="text-xs text-gray-500 mt-1">
                {stats.locations.filter(l => l.is_hub).length} Hub, {stats.locations.filter(l => !l.is_hub).length} Stores
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <MapPin className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Inventory Items</p>
              <p className="text-2xl font-bold text-gray-900">{stats.inventory.total_items.toLocaleString()}</p>
              <p className="text-xs text-gray-500 mt-1">
                ${stats.inventory.total_value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} value
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Package className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Transfers ({selectedTimeframe} days)</p>
              <p className="text-2xl font-bold text-gray-900">{stats.transfers.total_transfers}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-green-600">{stats.transfers.completed_transfers} completed</span>
                <span className="text-xs text-yellow-600">{stats.transfers.pending_transfers} pending</span>
              </div>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Truck className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Low Stock Items</p>
              <p className="text-2xl font-bold text-gray-900">{stats.inventory.low_stock_items}</p>
              <p className="text-xs text-orange-600 mt-1">
                {stats.inventory.low_stock_items > 0 ? 'Requires attention' : 'All items in stock'}
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <AlertTriangle className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Transfer Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Transfer Status Breakdown
            </h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {[
                { key: 'pending_transfers', label: 'Pending', color: 'bg-yellow-500' },
                { key: 'approved_transfers', label: 'Approved', color: 'bg-blue-500' },
                { key: 'in_transit_transfers', label: 'In Transit', color: 'bg-purple-500' },
                { key: 'completed_transfers', label: 'Completed', color: 'bg-green-500' },
                { key: 'cancelled_transfers', label: 'Cancelled', color: 'bg-red-500' }
              ].map(({ key, label, color }) => {
                const value = stats.transfers[key] || 0;
                const percentage = stats.transfers.total_transfers > 0
                  ? (value / stats.transfers.total_transfers) * 100
                  : 0;

                return (
                  <div key={key} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${color}`} />
                      <span className="text-sm text-gray-700">{label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900">{value}</span>
                      <span className="text-xs text-gray-500">({percentage.toFixed(1)}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Database className="h-5 w-5" />
              NCR Sync Status
            </h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Last Sync:</span>
                <span className="text-sm font-medium text-gray-900">
                  {stats.sync.last_sync
                    ? new Date(stats.sync.last_sync).toLocaleString()
                    : 'Never'
                  }
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Status:</span>
                <span className={`text-sm font-medium ${getSyncStatusColor(stats.sync.sync_status)}`}>
                  {stats.sync.sync_status || 'Unknown'}
                </span>
              </div>
              <div className="pt-4">
                <button
                  onClick={handleNCRSync}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center justify-center gap-2"
                >
                  <Sync className="h-4 w-4" />
                  Sync Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Recent Transfers
            </h2>
          </div>
          <div className="p-6">
            {recentTransfers.length === 0 ? (
              <div className="text-center py-8">
                <Truck className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No recent transfers</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentTransfers.map((transfer) => (
                  <div key={transfer.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{transfer.transfer_number}</h3>
                      {getStatusBadge(transfer.status)}
                    </div>
                    <div className="text-sm text-gray-600">
                      <div className="flex items-center gap-2 mb-1">
                        <MapPin className="h-3 w-3" />
                        <span>{transfer.from_location_name} → {transfer.to_location_name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3 w-3" />
                        <span>{new Date(transfer.request_date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Low Stock Items
            </h2>
          </div>
          <div className="p-6">
            {lowStockItems.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-4" />
                <p className="text-gray-600">All items are well stocked</p>
              </div>
            ) : (
              <div className="space-y-4">
                {lowStockItems.map((item) => (
                  <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{item.name}</h3>
                      <span className="text-sm text-orange-600 font-medium">
                        {parseFloat(item.quantity_on_hand).toFixed(1)} {item.unit_of_measure}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <div className="flex items-center gap-2 mb-1">
                        <span>SKU: {item.sku}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3 w-3" />
                        <span>{item.location_name}</span>
                        <span className="ml-2">Reorder Point: {parseFloat(item.reorder_point).toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Location Summary */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Location Overview
          </h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.locations.map((location) => (
              <div key={location.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900">{location.name}</h3>
                  {location.is_hub && (
                    <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                      Hub
                    </span>
                  )}
                </div>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Items:</span>
                    <span className="font-medium">{location.total_items || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Value:</span>
                    <span className="font-medium">
                      ${parseFloat(location.total_inventory_value || 0).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;