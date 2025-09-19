import React, { useState, useEffect } from 'react';
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  Filter,
  Search,
  Eye,
  Check,
  Truck as Ship,
  Calendar,
  MapPin,
  User,
  AlertCircle
} from 'lucide-react';

const TransferManagement = () => {
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    transfer_type: '',
    from_location_id: '',
    to_location_id: '',
    date_from: '',
    date_to: '',
    search: ''
  });
  const [locations, setLocations] = useState([]);
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [user, setUser] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    total_pages: 0
  });

  useEffect(() => {
    fetchLocations();
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
  }, []);

  useEffect(() => {
    fetchTransfers();
  }, [filters, pagination.page]);

  const fetchLocations = async () => {
    try {
      const response = await fetch('/api/locations', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setLocations(data);
      }
    } catch (error) {
      console.error('Failed to fetch locations:', error);
    }
  };

  const fetchTransfers = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...Object.fromEntries(Object.entries(filters).filter(([_, value]) => value))
      });

      const response = await fetch(`/api/transfers?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setTransfers(data.transfers || []);
        setPagination(prev => ({
          ...prev,
          total: data.pagination?.total || 0,
          total_pages: data.pagination?.total_pages || 0
        }));
      }
    } catch (error) {
      console.error('Failed to fetch transfers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransferDetails = async (transferId) => {
    try {
      const response = await fetch(`/api/transfers/${transferId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSelectedTransfer(data);
        setShowDetails(true);
      }
    } catch (error) {
      console.error('Failed to fetch transfer details:', error);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleTransferAction = async (transferId, action, data = {}) => {
    try {
      const response = await fetch(`/api/transfers/${transferId}/${action}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        const result = await response.json();

        // Show success message
        const event = new CustomEvent('showNotification', {
          detail: {
            type: 'success',
            message: result.message || `Transfer ${action} successful`
          }
        });
        window.dispatchEvent(event);

        // Refresh data
        fetchTransfers();
        if (selectedTransfer?.id === transferId) {
          fetchTransferDetails(transferId);
        }
      } else {
        const error = await response.json();
        throw new Error(error.error || `Failed to ${action} transfer`);
      }
    } catch (error) {
      console.error(`Failed to ${action} transfer:`, error);

      const event = new CustomEvent('showNotification', {
        detail: {
          type: 'error',
          message: error.message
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

  const getTransferTypeBadge = (type) => {
    const typeColors = {
      standard: 'bg-gray-100 text-gray-800',
      emergency: 'bg-red-100 text-red-800',
      weekly_batch: 'bg-blue-100 text-blue-800',
      monthly_batch: 'bg-green-100 text-green-800'
    };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${typeColors[type] || typeColors.standard}`}>
        {type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ')}
      </span>
    );
  };

  const canApprove = (transfer) => {
    return (user?.role === 'admin' ||
            (user?.role === 'manager' &&
             (transfer.from_location_id === user.location_id || transfer.from_location_id === 1))) &&
           transfer.status === 'pending';
  };

  const canShip = (transfer) => {
    return (user?.role === 'admin' ||
            (user?.role === 'manager' &&
             (transfer.from_location_id === user.location_id || transfer.from_location_id === 1))) &&
           transfer.status === 'approved';
  };

  const canComplete = (transfer) => {
    return (user?.role === 'admin' ||
            (user?.role === 'manager' && transfer.to_location_id === user.location_id)) &&
           transfer.status === 'in_transit';
  };

  const canCancel = (transfer) => {
    return (user?.role === 'admin' ||
            transfer.requested_by === user?.id ||
            (user?.role === 'manager' &&
             (transfer.from_location_id === user.location_id || transfer.to_location_id === user.location_id))) &&
           ['pending', 'approved'].includes(transfer.status);
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Transfer Management</h1>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="in_transit">In Transit</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select
                value={filters.transfer_type}
                onChange={(e) => handleFilterChange('transfer_type', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Types</option>
                <option value="standard">Standard</option>
                <option value="emergency">Emergency</option>
                <option value="weekly_batch">Weekly Batch</option>
                <option value="monthly_batch">Monthly Batch</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">From Location</label>
              <select
                value={filters.from_location_id}
                onChange={(e) => handleFilterChange('from_location_id', e.target.value)}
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
              <label className="block text-sm font-medium text-gray-700 mb-1">To Location</label>
              <select
                value={filters.to_location_id}
                onChange={(e) => handleFilterChange('to_location_id', e.target.value)}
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
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
              <input
                type="date"
                value={filters.date_from}
                onChange={(e) => handleFilterChange('date_from', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
              <input
                type="date"
                value={filters.date_to}
                onChange={(e) => handleFilterChange('date_to', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Transfers List */}
        <div className="p-6">
          {loading && (
            <div className="text-center py-12">
              <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-gray-600">Loading transfers...</p>
            </div>
          )}

          {!loading && transfers.length === 0 && (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No transfers found matching your criteria.</p>
            </div>
          )}

          {!loading && transfers.length > 0 && (
            <>
              <div className="space-y-4">
                {transfers.map((transfer) => (
                  <div key={transfer.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-3">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {transfer.transfer_number}
                          </h3>
                          {getStatusBadge(transfer.status)}
                          {getTransferTypeBadge(transfer.transfer_type)}

                          {transfer.transfer_type === 'emergency' && (
                            <span className="flex items-center gap-1 text-red-600">
                              <AlertCircle className="h-4 w-4" />
                              <span className="text-sm font-medium">Priority</span>
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <span>
                              <span className="font-medium">{transfer.from_location_name}</span> →
                              <span className="font-medium ml-1">{transfer.to_location_name}</span>
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-gray-400" />
                            <span>Requested by {transfer.requested_by_name}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            <span>{new Date(transfer.request_date).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-6 mt-3 text-sm">
                          <span className="text-gray-600">
                            Items: <span className="font-medium">{transfer.total_items}</span>
                          </span>
                          <span className="text-gray-600">
                            Value: <span className="font-medium">${parseFloat(transfer.total_value || 0).toFixed(2)}</span>
                          </span>
                        </div>

                        {transfer.notes && (
                          <p className="mt-3 text-sm text-gray-600 bg-gray-50 p-2 rounded">
                            {transfer.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 ml-4">
                        <button
                          onClick={() => fetchTransferDetails(transfer.id)}
                          className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 flex items-center gap-1"
                        >
                          <Eye className="h-3 w-3" />
                          View
                        </button>

                        {canApprove(transfer) && (
                          <button
                            onClick={() => handleTransferAction(transfer.id, 'approve')}
                            className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200 flex items-center gap-1"
                          >
                            <Check className="h-3 w-3" />
                            Approve
                          </button>
                        )}

                        {canShip(transfer) && (
                          <button
                            onClick={() => handleTransferAction(transfer.id, 'ship')}
                            className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 flex items-center gap-1"
                          >
                            <Ship className="h-3 w-3" />
                            Ship
                          </button>
                        )}

                        {canComplete(transfer) && (
                          <button
                            onClick={() => handleTransferAction(transfer.id, 'complete', { sync_ncr: true })}
                            className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded hover:bg-purple-200 flex items-center gap-1"
                          >
                            <CheckCircle className="h-3 w-3" />
                            Complete
                          </button>
                        )}

                        {canCancel(transfer) && (
                          <button
                            onClick={() => {
                              const reason = prompt('Enter cancellation reason:');
                              if (reason) {
                                handleTransferAction(transfer.id, 'cancel', { reason });
                              }
                            }}
                            className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 flex items-center gap-1"
                          >
                            <XCircle className="h-3 w-3" />
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {pagination.total_pages > 1 && (
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                  <div className="text-sm text-gray-600">
                    Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                    {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                    {pagination.total} transfers
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                      disabled={pagination.page <= 1}
                      className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>

                    <span className="px-3 py-1 text-sm text-gray-600">
                      Page {pagination.page} of {pagination.total_pages}
                    </span>

                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                      disabled={pagination.page >= pagination.total_pages}
                      className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Transfer Details Modal */}
      {showDetails && selectedTransfer && (
        <TransferDetailsModal
          transfer={selectedTransfer}
          onClose={() => {
            setShowDetails(false);
            setSelectedTransfer(null);
          }}
          onAction={handleTransferAction}
          canApprove={canApprove(selectedTransfer)}
          canShip={canShip(selectedTransfer)}
          canComplete={canComplete(selectedTransfer)}
          canCancel={canCancel(selectedTransfer)}
        />
      )}
    </div>
  );
};

// Transfer Details Modal Component
const TransferDetailsModal = ({ transfer, onClose, onAction, canApprove, canShip, canComplete, canCancel }) => {
  const [actionLoading, setActionLoading] = useState(false);

  const handleAction = async (action, data = {}) => {
    setActionLoading(true);
    try {
      await onAction(transfer.id, action, data);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Transfer Details - {transfer.transfer_number}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-md"
          >
            <XCircle className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Transfer Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Transfer Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className="font-medium">{transfer.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Type:</span>
                    <span className="font-medium">{transfer.transfer_type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Request Date:</span>
                    <span className="font-medium">{new Date(transfer.request_date).toLocaleString()}</span>
                  </div>
                  {transfer.approved_date && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Approved Date:</span>
                      <span className="font-medium">{new Date(transfer.approved_date).toLocaleString()}</span>
                    </div>
                  )}
                  {transfer.shipped_date && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Shipped Date:</span>
                      <span className="font-medium">{new Date(transfer.shipped_date).toLocaleString()}</span>
                    </div>
                  )}
                  {transfer.completed_date && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Completed Date:</span>
                      <span className="font-medium">{new Date(transfer.completed_date).toLocaleString()}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Locations & People</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">From:</span>
                    <span className="font-medium">{transfer.from_location_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">To:</span>
                    <span className="font-medium">{transfer.to_location_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Requested by:</span>
                    <span className="font-medium">{transfer.requested_by_name}</span>
                  </div>
                  {transfer.approved_by_name && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Approved by:</span>
                      <span className="font-medium">{transfer.approved_by_name}</span>
                    </div>
                  )}
                  {transfer.completed_by_name && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Completed by:</span>
                      <span className="font-medium">{transfer.completed_by_name}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Items */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Items</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left">Item</th>
                    <th className="px-4 py-2 text-right">Requested</th>
                    <th className="px-4 py-2 text-right">Approved</th>
                    <th className="px-4 py-2 text-right">Shipped</th>
                    <th className="px-4 py-2 text-right">Received</th>
                    <th className="px-4 py-2 text-right">Unit Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {transfer.items?.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-2">
                        <div>
                          <div className="font-medium">{item.name}</div>
                          <div className="text-gray-600">SKU: {item.sku}</div>
                        </div>
                      </td>
                      <td className="px-4 py-2 text-right">
                        {parseFloat(item.quantity_requested).toFixed(1)} {item.unit_of_measure}
                      </td>
                      <td className="px-4 py-2 text-right">
                        {item.quantity_approved ? `${parseFloat(item.quantity_approved).toFixed(1)} ${item.unit_of_measure}` : '-'}
                      </td>
                      <td className="px-4 py-2 text-right">
                        {item.quantity_shipped ? `${parseFloat(item.quantity_shipped).toFixed(1)} ${item.unit_of_measure}` : '-'}
                      </td>
                      <td className="px-4 py-2 text-right">
                        {item.quantity_received ? `${parseFloat(item.quantity_received).toFixed(1)} ${item.unit_of_measure}` : '-'}
                      </td>
                      <td className="px-4 py-2 text-right">
                        {item.unit_cost ? `$${parseFloat(item.unit_cost).toFixed(2)}` : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {transfer.notes && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-3">Notes</h3>
              <p className="text-gray-600 bg-gray-50 p-3 rounded">{transfer.notes}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            {canApprove && (
              <button
                onClick={() => handleAction('approve')}
                disabled={actionLoading}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Check className="h-4 w-4" />
                Approve Transfer
              </button>
            )}

            {canShip && (
              <button
                onClick={() => handleAction('ship')}
                disabled={actionLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Ship className="h-4 w-4" />
                Ship Transfer
              </button>
            )}

            {canComplete && (
              <button
                onClick={() => handleAction('complete', { sync_ncr: true })}
                disabled={actionLoading}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <CheckCircle className="h-4 w-4" />
                Complete Transfer
              </button>
            )}

            {canCancel && (
              <button
                onClick={() => {
                  const reason = prompt('Enter cancellation reason:');
                  if (reason) {
                    handleAction('cancel', { reason });
                  }
                }}
                disabled={actionLoading}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <XCircle className="h-4 w-4" />
                Cancel Transfer
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransferManagement;