import React, { useState, useEffect } from 'react';
import { useHACCP } from '../../contexts/HACCPContext';
import {
  AlertTriangle,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  Filter,
  Calendar,
  User,
  RefreshCw,
  Edit,
  Eye
} from 'lucide-react';

export default function CorrectiveActions() {
  const {
    correctiveActions,
    fetchCorrectiveActions,
    addCorrectiveAction,
    updateCorrectiveAction,
    loading,
    error
  } = useHACCP();

  const [showAddForm, setShowAddForm] = useState(false);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    priority: ''
  });

  const [newAction, setNewAction] = useState({
    violation_type: '',
    description: '',
    root_cause: '',
    immediate_action: '',
    preventive_action: '',
    due_date: '',
    priority: 'medium'
  });

  const [updateData, setUpdateData] = useState({
    status: '',
    completion_date: '',
    effectiveness_verified: false,
    preventive_action: '',
    root_cause: ''
  });

  const violationTypes = [
    'temperature_violation',
    'sanitation_issue',
    'cross_contamination',
    'pest_control',
    'employee_training',
    'supplier_issue',
    'equipment_malfunction',
    'documentation_error',
    'other'
  ];

  const statusOptions = [
    { value: 'open', label: 'Open', color: 'bg-red-100 text-red-800' },
    { value: 'in_progress', label: 'In Progress', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'completed', label: 'Completed', color: 'bg-blue-100 text-blue-800' },
    { value: 'verified', label: 'Verified', color: 'bg-green-100 text-green-800' }
  ];

  const priorityOptions = [
    { value: 'critical', label: 'Critical', color: 'bg-red-100 text-red-800' },
    { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-800' },
    { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'low', label: 'Low', color: 'bg-green-100 text-green-800' }
  ];

  useEffect(() => {
    fetchCorrectiveActions();
  }, []);

  const handleFilterChange = (field, value) => {
    const newFilters = { ...filters, [field]: value };
    setFilters(newFilters);
    fetchCorrectiveActions(newFilters);
  };

  const handleAddAction = async (e) => {
    e.preventDefault();
    try {
      await addCorrectiveAction(newAction);
      setNewAction({
        violation_type: '',
        description: '',
        root_cause: '',
        immediate_action: '',
        preventive_action: '',
        due_date: '',
        priority: 'medium'
      });
      setShowAddForm(false);
    } catch (error) {
      console.error('Failed to add corrective action:', error);
    }
  };

  const handleUpdateAction = async (e) => {
    e.preventDefault();
    try {
      await updateCorrectiveAction(selectedAction.id, updateData);
      setShowUpdateForm(false);
      setSelectedAction(null);
      setUpdateData({
        status: '',
        completion_date: '',
        effectiveness_verified: false,
        preventive_action: '',
        root_cause: ''
      });
    } catch (error) {
      console.error('Failed to update corrective action:', error);
    }
  };

  const openUpdateForm = (action) => {
    setSelectedAction(action);
    setUpdateData({
      status: action.status,
      completion_date: action.completion_date || '',
      effectiveness_verified: action.effectiveness_verified || false,
      preventive_action: action.preventive_action || '',
      root_cause: action.root_cause || ''
    });
    setShowUpdateForm(true);
  };

  const getStatusColor = (status) => {
    const statusOption = statusOptions.find(opt => opt.value === status);
    return statusOption ? statusOption.color : 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority) => {
    const priorityOption = priorityOptions.find(opt => opt.value === priority);
    return priorityOption ? priorityOption.color : 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'open':
        return <XCircle className="w-4 h-4" />;
      case 'in_progress':
        return <Clock className="w-4 h-4" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'verified':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const isOverdue = (dueDate, status) => {
    if (!dueDate || status === 'completed' || status === 'verified') return false;
    return new Date(dueDate) < new Date();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Corrective Actions</h2>
          <p className="text-gray-600">Manage compliance violations and corrective measures</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => fetchCorrectiveActions(filters)}
            className="flex items-center px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Action
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {statusOptions.map((status) => {
          const count = correctiveActions.filter(action => action.status === status.value).length;
          return (
            <div key={status.value} className="bg-white rounded-lg shadow-md p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{status.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{count}</p>
                </div>
                <div className={`p-2 rounded-full ${status.color}`}>
                  {getStatusIcon(status.value)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
          <Filter className="w-5 h-5 text-gray-500" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
            >
              <option value="">All Statuses</option>
              {statusOptions.map((status) => (
                <option key={status.value} value={status.value}>{status.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
            <select
              value={filters.priority}
              onChange={(e) => handleFilterChange('priority', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
            >
              <option value="">All Priorities</option>
              {priorityOptions.map((priority) => (
                <option key={priority.value} value={priority.value}>{priority.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Corrective Actions Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Active Corrective Actions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Violation & Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Priority
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Responsible Person
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {correctiveActions.map((action) => (
                <tr key={action.id} className={isOverdue(action.due_date, action.status) ? 'bg-red-50' : ''}>
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {action.violation_type.replace('_', ' ').toUpperCase()}
                      </div>
                      <div className="text-sm text-gray-500 max-w-xs">
                        {action.description}
                      </div>
                      {action.ccp_number && (
                        <div className="text-xs text-blue-600 mt-1">
                          CCP {action.ccp_number}: {action.process_step}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(action.priority)}`}>
                      {action.priority.charAt(0).toUpperCase() + action.priority.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(action.status)}`}>
                      {getStatusIcon(action.status)}
                      <span className="ml-1">{action.status.charAt(0).toUpperCase() + action.status.slice(1)}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{action.responsible_person_name}</div>
                    {action.verified_by_name && (
                      <div className="text-xs text-green-600">
                        Verified by {action.verified_by_name}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {action.due_date ? new Date(action.due_date).toLocaleDateString() : 'Not set'}
                    </div>
                    {isOverdue(action.due_date, action.status) && (
                      <div className="text-xs text-red-600 font-medium">OVERDUE</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => openUpdateForm(action)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Update action"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Corrective Action Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-screen overflow-y-auto">
            <form onSubmit={handleAddAction}>
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Create Corrective Action</h3>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Violation Type</label>
                  <select
                    value={newAction.violation_type}
                    onChange={(e) => setNewAction({ ...newAction, violation_type: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    required
                  >
                    <option value="">Select Violation Type</option>
                    {violationTypes.map((type) => (
                      <option key={type} value={type}>
                        {type.replace('_', ' ').toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={newAction.description}
                    onChange={(e) => setNewAction({ ...newAction, description: e.target.value })}
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Describe the issue or violation..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Root Cause</label>
                  <textarea
                    value={newAction.root_cause}
                    onChange={(e) => setNewAction({ ...newAction, root_cause: e.target.value })}
                    rows={2}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Identify the root cause of the issue..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Immediate Action</label>
                  <textarea
                    value={newAction.immediate_action}
                    onChange={(e) => setNewAction({ ...newAction, immediate_action: e.target.value })}
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Describe immediate actions taken to address the issue..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Preventive Action</label>
                  <textarea
                    value={newAction.preventive_action}
                    onChange={(e) => setNewAction({ ...newAction, preventive_action: e.target.value })}
                    rows={2}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Describe preventive measures to avoid recurrence..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                    <select
                      value={newAction.priority}
                      onChange={(e) => setNewAction({ ...newAction, priority: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    >
                      {priorityOptions.map((priority) => (
                        <option key={priority.value} value={priority.value}>{priority.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                    <input
                      type="date"
                      value={newAction.due_date}
                      onChange={(e) => setNewAction({ ...newAction, due_date: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Action'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Corrective Action Modal */}
      {showUpdateForm && selectedAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-screen overflow-y-auto">
            <form onSubmit={handleUpdateAction}>
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Update Corrective Action</h3>
                <p className="text-sm text-gray-600">{selectedAction.violation_type.replace('_', ' ').toUpperCase()}</p>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={updateData.status}
                    onChange={(e) => setUpdateData({ ...updateData, status: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    required
                  >
                    {statusOptions.map((status) => (
                      <option key={status.value} value={status.value}>{status.label}</option>
                    ))}
                  </select>
                </div>

                {(updateData.status === 'completed' || updateData.status === 'verified') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Completion Date</label>
                    <input
                      type="date"
                      value={updateData.completion_date}
                      onChange={(e) => setUpdateData({ ...updateData, completion_date: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Updated Root Cause</label>
                  <textarea
                    value={updateData.root_cause}
                    onChange={(e) => setUpdateData({ ...updateData, root_cause: e.target.value })}
                    rows={2}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Update root cause analysis..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Updated Preventive Action</label>
                  <textarea
                    value={updateData.preventive_action}
                    onChange={(e) => setUpdateData({ ...updateData, preventive_action: e.target.value })}
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    placeholder="Update preventive measures..."
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="effectiveness_verified"
                    checked={updateData.effectiveness_verified}
                    onChange={(e) => setUpdateData({ ...updateData, effectiveness_verified: e.target.checked })}
                    className="mr-2"
                  />
                  <label htmlFor="effectiveness_verified" className="text-sm font-medium text-gray-700">
                    Effectiveness of corrective action has been verified
                  </label>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowUpdateForm(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                >
                  {loading ? 'Updating...' : 'Update Action'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
            <span className="text-red-800 font-medium">Error: {error}</span>
          </div>
        </div>
      )}
    </div>
  );
}