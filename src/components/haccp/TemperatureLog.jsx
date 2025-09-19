import React, { useState, useEffect } from 'react';
import { Thermometer, AlertTriangle, CheckCircle, Clock, MapPin, Save } from 'lucide-react';

const TemperatureLog = () => {
  const [temperatureEntry, setTemperatureEntry] = useState({
    equipment_id: '',
    temperature_value: '',
    location: '',
    equipment_type: 'freezer',
    notes: ''
  });
  const [equipment, setEquipment] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [saving, setSaving] = useState(false);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    loadEquipment();
    loadRecentLogs();
    loadAlerts();
  }, []);

  const loadEquipment = async () => {
    try {
      const response = await fetch('/api/haccp/equipment');
      const data = await response.json();
      setEquipment(data);
    } catch (error) {
      console.error('Failed to load equipment:', error);
      // Mock data for demo
      setEquipment([
        { id: 1, equipment_name: 'Walk-in Freezer #1', location: 'Main Floor', equipment_type: 'freezer', target_min: -5, target_max: 5 },
        { id: 2, equipment_name: 'Meat Display Case', location: 'Sales Floor', equipment_type: 'refrigerator', target_min: 35, target_max: 40 },
        { id: 3, equipment_name: 'Walk-in Cooler', location: 'Back Room', equipment_type: 'refrigerator', target_min: 32, target_max: 38 },
        { id: 4, equipment_name: 'Prep Room Freezer', location: 'Prep Area', equipment_type: 'freezer', target_min: -10, target_max: 0 }
      ]);
    }
  };

  const loadRecentLogs = async () => {
    try {
      const response = await fetch('/api/haccp/temperature-logs?limit=10');
      const data = await response.json();
      setRecentLogs(data);
    } catch (error) {
      console.error('Failed to load recent logs:', error);
      // Mock data for demo
      setRecentLogs([
        {
          id: 1,
          equipment_name: 'Walk-in Freezer #1',
          temperature_value: 2,
          temperature_unit: 'F',
          recorded_at: new Date().toISOString(),
          recorded_by_name: 'John Smith',
          within_limits: true,
          location: 'Main Floor'
        },
        {
          id: 2,
          equipment_name: 'Meat Display Case',
          temperature_value: 38,
          temperature_unit: 'F',
          recorded_at: new Date(Date.now() - 3600000).toISOString(),
          recorded_by_name: 'Sarah Johnson',
          within_limits: true,
          location: 'Sales Floor'
        }
      ]);
    }
  };

  const loadAlerts = async () => {
    try {
      const response = await fetch('/api/haccp/temperature-alerts');
      const data = await response.json();
      setAlerts(data);
    } catch (error) {
      console.error('Failed to load alerts:', error);
      // Mock alerts for demo
      setAlerts([
        {
          id: 1,
          equipment_name: 'Prep Room Freezer',
          current_temp: 8,
          target_max: 0,
          duration_minutes: 45,
          level: 'critical'
        }
      ]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const selectedEquipment = equipment.find(eq => eq.id === parseInt(temperatureEntry.equipment_id));
      const temp = parseFloat(temperatureEntry.temperature_value);
      const withinLimits = temp >= selectedEquipment.target_min && temp <= selectedEquipment.target_max;

      const logData = {
        ...temperatureEntry,
        temperature_value: temp,
        within_limits: withinLimits,
        recorded_at: new Date().toISOString(),
        recorded_by: 1 // Current user ID
      };

      const response = await fetch('/api/haccp/temperature-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(logData)
      });

      if (response.ok) {
        setTemperatureEntry({
          equipment_id: '',
          temperature_value: '',
          location: '',
          equipment_type: 'freezer',
          notes: ''
        });
        loadRecentLogs();
        loadAlerts();

        if (!withinLimits) {
          alert('Temperature out of range! Corrective action may be required.');
        }
      }
    } catch (error) {
      console.error('Failed to save temperature log:', error);
    } finally {
      setSaving(false);
    }
  };

  const selectedEquipment = equipment.find(eq => eq.id === parseInt(temperatureEntry.equipment_id));

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Thermometer className="h-8 w-8 text-blue-600" />
          Temperature Monitoring
        </h1>
        <p className="text-gray-600 mt-1">Critical Control Point temperature logging and monitoring</p>
      </div>

      {/* Critical Alerts */}
      {alerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-red-800 mb-3 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Critical Temperature Alerts
          </h2>
          <div className="space-y-2">
            {alerts.map((alert) => (
              <div key={alert.id} className="bg-white p-3 rounded border border-red-300">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-red-900">{alert.equipment_name}</div>
                    <div className="text-red-700 text-sm">
                      Current: {alert.current_temp}°F | Target: ≤{alert.target_max}°F
                    </div>
                    <div className="text-red-600 text-xs">Out of range for {alert.duration_minutes} minutes</div>
                  </div>
                  <button className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700">
                    Take Action
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Temperature Entry Form */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">Log Temperature Reading</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Equipment <span className="text-red-500">*</span>
              </label>
              <select
                value={temperatureEntry.equipment_id}
                onChange={(e) => {
                  const selected = equipment.find(eq => eq.id === parseInt(e.target.value));
                  setTemperatureEntry({
                    ...temperatureEntry,
                    equipment_id: e.target.value,
                    location: selected?.location || '',
                    equipment_type: selected?.equipment_type || 'freezer'
                  });
                }}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select Equipment</option>
                {equipment.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    {eq.equipment_name} - {eq.location}
                  </option>
                ))}
              </select>
            </div>

            {selectedEquipment && (
              <div className="bg-blue-50 border border-blue-200 rounded p-3">
                <div className="text-sm text-blue-800">
                  <strong>Target Range:</strong> {selectedEquipment.target_min}°F to {selectedEquipment.target_max}°F
                </div>
                <div className="text-sm text-blue-600">
                  Location: {selectedEquipment.location}
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Temperature (°F) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.1"
                value={temperatureEntry.temperature_value}
                onChange={(e) => setTemperatureEntry({...temperatureEntry, temperature_value: e.target.value})}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter temperature"
                required
              />
              {selectedEquipment && temperatureEntry.temperature_value && (
                <div className="mt-1">
                  {parseFloat(temperatureEntry.temperature_value) >= selectedEquipment.target_min &&
                   parseFloat(temperatureEntry.temperature_value) <= selectedEquipment.target_max ? (
                    <span className="text-green-600 text-sm flex items-center gap-1">
                      <CheckCircle className="h-4 w-4" />
                      Within acceptable range
                    </span>
                  ) : (
                    <span className="text-red-600 text-sm flex items-center gap-1">
                      <AlertTriangle className="h-4 w-4" />
                      OUT OF RANGE - Corrective action required
                    </span>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                value={temperatureEntry.notes}
                onChange={(e) => setTemperatureEntry({...temperatureEntry, notes: e.target.value})}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows="3"
                placeholder="Any additional observations or notes"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Log Temperature
                </>
              )}
            </button>
          </form>
        </div>

        {/* Recent Temperature Logs */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">Recent Temperature Logs</h2>

          <div className="space-y-3">
            {recentLogs.map((log) => (
              <div key={log.id} className="border border-gray-200 rounded p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900">{log.equipment_name}</div>
                    <div className="text-sm text-gray-600 flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {log.location}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold ${log.within_limits ? 'text-green-600' : 'text-red-600'}`}>
                      {log.temperature_value}°{log.temperature_unit}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(log.recorded_at).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  Recorded by: {log.recorded_by_name}
                </div>
                {!log.within_limits && (
                  <div className="text-xs text-red-600 mt-1 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    Out of range reading
                  </div>
                )}
              </div>
            ))}

            {recentLogs.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Thermometer className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No temperature logs recorded yet</p>
                <p className="text-sm">Complete the form to add the first entry</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemperatureLog;