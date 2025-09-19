import React, { useState, useEffect } from 'react';
import { useHACCP } from '../../contexts/HACCPContext';
import {
  Shield,
  Plus,
  Search,
  Calendar,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Star
} from 'lucide-react';

export default function SanitationLogs() {
  const {
    sanitationLogs,
    fetchSanitationLogs,
    addSanitationLog,
    loading,
    error
  } = useHACCP();

  const [showAddForm, setShowAddForm] = useState(false);
  const [filters, setFilters] = useState({
    start_date: '',
    end_date: '',
    area_equipment: ''
  });

  const [newLog, setNewLog] = useState({
    area_equipment: '',
    cleaning_procedure: '',
    sanitizer_used: '',
    sanitizer_concentration: '',
    sanitizer_contact_time: '',
    effectiveness_rating: '',
    corrective_action: '',
    notes: ''
  });

  const sanitizingProcedures = [
    'Daily cleaning and sanitizing',
    'Deep cleaning procedure',
    'Equipment breakdown cleaning',
    'Pre-operational sanitizing',
    'End-of-shift cleaning',
    'Weekly deep clean',
    'Monthly comprehensive cleaning'
  ];

  const commonSanitizers = [
    'Quaternary Ammonium (200 ppm)',
    'Chlorine solution (100 ppm)',
    'Iodine solution (25 ppm)',
    'Peracetic acid (80 ppm)',
    'Hot water (180°F)',
    'Steam cleaning'
  ];

  const areasEquipment = [
    'Processing Area A',
    'Processing Area B',
    'Packaging Line 1',
    'Packaging Line 2',
    'Freezer Unit A',
    'Freezer Unit B',
    'Refrigerator Unit 1',
    'Refrigerator Unit 2',
    'Meat Grinder #1',
    'Meat Grinder #2',
    'Slicer #1',
    'Slicer #2',
    'Scales and Weighing',
    'Conveyor Systems',
    'Hand Washing Stations',
    'Floor Drains',
    'Walls and Ceilings',
    'Storage Areas'
  ];

  useEffect(() => {
    fetchSanitationLogs();
  }, []);

  const handleFilterChange = (field, value) => {
    const newFilters = { ...filters, [field]: value };
    setFilters(newFilters);
    fetchSanitationLogs(newFilters);
  };

  const handleAddLog = async (e) => {
    e.preventDefault();
    try {
      await addSanitationLog({
        ...newLog,
        sanitizer_concentration: newLog.sanitizer_concentration ? parseFloat(newLog.sanitizer_concentration) : null,
        sanitizer_contact_time: newLog.sanitizer_contact_time ? parseInt(newLog.sanitizer_contact_time) : null,
        effectiveness_rating: newLog.effectiveness_rating ? parseInt(newLog.effectiveness_rating) : null
      });
      setNewLog({
        area_equipment: '',
        cleaning_procedure: '',
        sanitizer_used: '',
        sanitizer_concentration: '',
        sanitizer_contact_time: '',
        effectiveness_rating: '',
        corrective_action: '',
        notes: ''
      });
      setShowAddForm(false);
    } catch (error) {
      console.error('Failed to add sanitation log:', error);
    }
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return 'text-green-600';
    if (rating >= 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Sanitation Logs</h2>
          <p className="text-gray-600">Cleaning and sanitizing records for SSOP compliance</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => fetchSanitationLogs(filters)}
            className="flex items-center px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Sanitation Log
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
          <Search className="w-5 h-5 text-gray-500" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Area/Equipment</label>
            <select
              value={filters.area_equipment}
              onChange={(e) => handleFilterChange('area_equipment', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
            >
              <option value="">All Areas</option>
              {areasEquipment.map((area) => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              value={filters.start_date}
              onChange={(e) => handleFilterChange('start_date', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              value={filters.end_date}
              onChange={(e) => handleFilterChange('end_date', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>
        </div>
      </div>

      {/* Sanitation Logs Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Cleaning & Sanitizing Records</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Area/Equipment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Procedure
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sanitizer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Effectiveness
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cleaned By
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date/Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sanitationLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{log.area_equipment}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{log.cleaning_procedure}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{log.sanitizer_used}</div>
                    {log.sanitizer_concentration && (
                      <div className="text-xs text-gray-500">
                        {log.sanitizer_concentration} ppm
                        {log.sanitizer_contact_time && ` - ${log.sanitizer_contact_time} min`}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {log.effectiveness_rating && (
                      <div className="flex items-center">
                        <div className="flex mr-2">
                          {renderStars(log.effectiveness_rating)}
                        </div>
                        <span className={`text-sm font-medium ${getRatingColor(log.effectiveness_rating)}`}>
                          {log.effectiveness_rating}/5
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{log.cleaned_by_name}</div>
                    {log.verified_by_name && (
                      <div className="text-xs text-green-600">
                        Verified by {log.verified_by_name}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(log.cleaned_at).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col space-y-1">
                      {log.verified_by_name ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          <Calendar className="w-3 h-3 mr-1" />
                          Pending Verification
                        </span>
                      )}
                      {log.corrective_action && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Action Taken
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Sanitation Log Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-screen overflow-y-auto">
            <form onSubmit={handleAddLog}>
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Record Sanitation Activity</h3>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Area/Equipment</label>
                  <select
                    value={newLog.area_equipment}
                    onChange={(e) => setNewLog({ ...newLog, area_equipment: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    required
                  >
                    <option value="">Select Area or Equipment</option>
                    {areasEquipment.map((area) => (
                      <option key={area} value={area}>{area}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cleaning Procedure</label>
                  <select
                    value={newLog.cleaning_procedure}
                    onChange={(e) => setNewLog({ ...newLog, cleaning_procedure: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    required
                  >
                    <option value="">Select Procedure</option>
                    {sanitizingProcedures.map((procedure) => (
                      <option key={procedure} value={procedure}>{procedure}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sanitizer Used</label>
                  <select
                    value={newLog.sanitizer_used}
                    onChange={(e) => setNewLog({ ...newLog, sanitizer_used: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">Select Sanitizer</option>
                    {commonSanitizers.map((sanitizer) => (
                      <option key={sanitizer} value={sanitizer}>{sanitizer}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Concentration (ppm)</label>
                    <input
                      type="number"
                      value={newLog.sanitizer_concentration}
                      onChange={(e) => setNewLog({ ...newLog, sanitizer_concentration: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="e.g., 200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contact Time (minutes)</label>
                    <input
                      type="number"
                      value={newLog.sanitizer_contact_time}
                      onChange={(e) => setNewLog({ ...newLog, sanitizer_contact_time: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="e.g., 5"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Effectiveness Rating (1-5)</label>
                  <select
                    value={newLog.effectiveness_rating}
                    onChange={(e) => setNewLog({ ...newLog, effectiveness_rating: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="">Rate Effectiveness</option>
                    <option value="5">5 - Excellent (No visible contamination)</option>
                    <option value="4">4 - Good (Minor issues addressed)</option>
                    <option value="3">3 - Satisfactory (Acceptable with notes)</option>
                    <option value="2">2 - Poor (Requires corrective action)</option>
                    <option value="1">1 - Unacceptable (Major issues found)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Corrective Action (if any)</label>
                  <textarea
                    value={newLog.corrective_action}
                    onChange={(e) => setNewLog({ ...newLog, corrective_action: e.target.value })}
                    rows={2}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Describe any corrective actions taken..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Additional Notes</label>
                  <textarea
                    value={newLog.notes}
                    onChange={(e) => setNewLog({ ...newLog, notes: e.target.value })}
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Additional observations or notes..."
                  />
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
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {loading ? 'Recording...' : 'Record Sanitation'}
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