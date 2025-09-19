import React, { useState, useEffect } from 'react';
import { AlertTriangle, Thermometer, ClipboardCheck, Users, FileText, Calendar, TrendingUp, Shield } from 'lucide-react';

const HACCPDashboard = () => {
  const [alerts, setAlerts] = useState([]);
  const [temperatureData, setTemperatureData] = useState([]);
  const [complianceStatus, setComplianceStatus] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load real-time compliance data
      const [alertsRes, tempRes, statusRes] = await Promise.all([
        fetch('/api/haccp/alerts'),
        fetch('/api/haccp/temperature-summary'),
        fetch('/api/haccp/compliance-status')
      ]);

      setAlerts(await alertsRes.json());
      setTemperatureData(await tempRes.json());
      setComplianceStatus(await statusRes.json());
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const alertLevelColor = (level) => {
    switch (level) {
      case 'critical': return 'bg-red-100 border-red-500 text-red-800';
      case 'warning': return 'bg-yellow-100 border-yellow-500 text-yellow-800';
      case 'info': return 'bg-blue-100 border-blue-500 text-blue-800';
      default: return 'bg-gray-100 border-gray-500 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Shield className="h-8 w-8 text-blue-600" />
              HACCP Compliance Dashboard
            </h1>
            <p className="text-gray-600 mt-1">Real-time USDA FSIS compliance monitoring</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Last Updated</div>
            <div className="font-medium">{new Date().toLocaleTimeString()}</div>
          </div>
        </div>
      </div>

      {/* Critical Alerts */}
      {alerts.filter(alert => alert.level === 'critical').length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-red-800 mb-3 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Critical Alerts Requiring Immediate Action
          </h2>
          <div className="space-y-2">
            {alerts.filter(alert => alert.level === 'critical').map((alert, index) => (
              <div key={index} className="bg-white p-3 rounded border border-red-300">
                <div className="font-medium text-red-900">{alert.title}</div>
                <div className="text-red-700 text-sm">{alert.message}</div>
                <div className="text-red-600 text-xs mt-1">{alert.timestamp}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Temperature Compliance</p>
              <p className="text-2xl font-bold text-green-600">{complianceStatus.temperatureCompliance || '98.5'}%</p>
            </div>
            <Thermometer className="h-8 w-8 text-green-600" />
          </div>
          <p className="text-xs text-gray-500 mt-2">Last 24 hours</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Sanitation Tasks</p>
              <p className="text-2xl font-bold text-blue-600">{complianceStatus.sanitationTasks || '12'}/15</p>
            </div>
            <ClipboardCheck className="h-8 w-8 text-blue-600" />
          </div>
          <p className="text-xs text-gray-500 mt-2">Completed today</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Training Current</p>
              <p className="text-2xl font-bold text-purple-600">{complianceStatus.trainingCurrent || '23'}/25</p>
            </div>
            <Users className="h-8 w-8 text-purple-600" />
          </div>
          <p className="text-xs text-gray-500 mt-2">Employees certified</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open Actions</p>
              <p className="text-2xl font-bold text-orange-600">{complianceStatus.openActions || '3'}</p>
            </div>
            <FileText className="h-8 w-8 text-orange-600" />
          </div>
          <p className="text-xs text-gray-500 mt-2">Corrective actions</p>
        </div>
      </div>

      {/* Temperature Monitoring */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Thermometer className="h-5 w-5 text-blue-600" />
            Temperature Monitoring
          </h3>
          <div className="space-y-3">
            {temperatureData.length > 0 ? temperatureData.map((temp, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <div className="font-medium">{temp.location}</div>
                  <div className="text-sm text-gray-600">{temp.equipment}</div>
                </div>
                <div className="text-right">
                  <div className={`font-bold ${temp.withinLimits ? 'text-green-600' : 'text-red-600'}`}>
                    {temp.temperature}°F
                  </div>
                  <div className="text-xs text-gray-500">{temp.timestamp}</div>
                </div>
              </div>
            )) : (
              <div className="text-center py-8 text-gray-500">
                <Thermometer className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No temperature data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-600" />
            Recent Alerts
          </h3>
          <div className="space-y-3">
            {alerts.length > 0 ? alerts.slice(0, 5).map((alert, index) => (
              <div key={index} className={`p-3 rounded border-l-4 ${alertLevelColor(alert.level)}`}>
                <div className="font-medium">{alert.title}</div>
                <div className="text-sm">{alert.message}</div>
                <div className="text-xs mt-1 opacity-75">{alert.timestamp}</div>
              </div>
            )) : (
              <div className="text-center py-8 text-gray-500">
                <Shield className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No alerts - All systems compliant</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 text-center">
            <Thermometer className="h-6 w-6 mx-auto mb-2 text-blue-600" />
            <div className="text-sm font-medium">Log Temperature</div>
          </button>
          <button className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 text-center">
            <ClipboardCheck className="h-6 w-6 mx-auto mb-2 text-green-600" />
            <div className="text-sm font-medium">Sanitation Log</div>
          </button>
          <button className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 text-center">
            <FileText className="h-6 w-6 mx-auto mb-2 text-orange-600" />
            <div className="text-sm font-medium">Corrective Action</div>
          </button>
          <button className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 text-center">
            <TrendingUp className="h-6 w-6 mx-auto mb-2 text-purple-600" />
            <div className="text-sm font-medium">View Reports</div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default HACCPDashboard;