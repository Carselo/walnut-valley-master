import React, { useEffect, useState } from 'react';
import { useHACCP } from '../../contexts/HACCPContext';
import {
  Thermometer,
  Shield,
  AlertTriangle,
  Users,
  CheckCircle,
  Clock,
  TrendingUp,
  Calendar,
  FileText,
  Bell
} from 'lucide-react';

export default function HACCPDashboard() {
  const {
    dashboardSummary,
    notifications,
    fetchDashboardSummary,
    fetchNotifications,
    markNotificationAsRead,
    loading,
    error
  } = useHACCP();

  const [activeAlerts, setActiveAlerts] = useState([]);

  useEffect(() => {
    fetchDashboardSummary();
    fetchNotifications({ read_status: false });
  }, []);

  useEffect(() => {
    if (notifications) {
      setActiveAlerts(notifications.filter(n => !n.read_status && n.priority === 'urgent'));
    }
  }, [notifications]);

  const handleDismissAlert = async (alertId) => {
    try {
      await markNotificationAsRead(alertId);
      setActiveAlerts(prev => prev.filter(alert => alert.id !== alertId));
    } catch (error) {
      console.error('Failed to dismiss alert:', error);
    }
  };

  if (loading && !dashboardSummary) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">HACCP Compliance Dashboard</h1>
          <p className="text-gray-600">Real-time monitoring and compliance management</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleString()}
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-green-600">System Active</span>
          </div>
        </div>
      </div>

      {/* Critical Alerts */}
      {activeAlerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center mb-3">
            <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
            <h3 className="text-lg font-semibold text-red-800">Critical Alerts</h3>
          </div>
          <div className="space-y-2">
            {activeAlerts.map((alert) => (
              <div key={alert.id} className="flex items-center justify-between bg-white p-3 rounded border border-red-200">
                <div>
                  <p className="font-medium text-red-800">{alert.title}</p>
                  <p className="text-sm text-red-600">{alert.message}</p>
                  <p className="text-xs text-gray-500">{new Date(alert.sent_at).toLocaleString()}</p>
                </div>
                <button
                  onClick={() => handleDismissAlert(alert.id)}
                  className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                >
                  Dismiss
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Temperature Monitoring */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Temperature Monitoring</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardSummary?.temperature_monitoring?.total_readings || 0}
              </p>
              <p className="text-sm text-gray-500">readings today</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Thermometer className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{
                    width: `${dashboardSummary?.temperature_monitoring?.total_readings > 0
                      ? ((dashboardSummary.temperature_monitoring.total_readings - (dashboardSummary.temperature_monitoring.out_of_range || 0)) / dashboardSummary.temperature_monitoring.total_readings) * 100
                      : 100}%`
                  }}
                ></div>
              </div>
              <span className="ml-2 text-sm text-gray-600">
                {dashboardSummary?.temperature_monitoring?.out_of_range || 0} out of range
              </span>
            </div>
          </div>
        </div>

        {/* Corrective Actions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Open Actions</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardSummary?.corrective_actions?.total || 0}
              </p>
              <p className="text-sm text-gray-500">requiring attention</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <Shield className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-4 flex space-x-4 text-sm">
            <span className="text-red-600">
              {dashboardSummary?.corrective_actions?.critical || 0} Critical
            </span>
            <span className="text-orange-600">
              {dashboardSummary?.corrective_actions?.high || 0} High
            </span>
          </div>
        </div>

        {/* Training Compliance */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Training Due</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardSummary?.training?.due_soon || 0}
              </p>
              <p className="text-sm text-gray-500">next 30 days</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Users className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center text-sm text-green-600">
              <CheckCircle className="w-4 h-4 mr-1" />
              Training program active
            </div>
          </div>
        </div>

        {/* Recent Violations */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Recent Violations</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardSummary?.violations?.recent_violations || 0}
              </p>
              <p className="text-sm text-gray-500">last 7 days</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center text-sm text-gray-600">
              <TrendingUp className="w-4 h-4 mr-1" />
              Tracking trends
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Tasks */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Priority Tasks</h3>
          <div className="space-y-3">
            <div className="flex items-center p-3 bg-gray-50 rounded">
              <Clock className="w-5 h-5 text-blue-600 mr-3" />
              <div className="flex-1">
                <p className="font-medium">Morning Temperature Check</p>
                <p className="text-sm text-gray-600">All refrigeration units</p>
              </div>
              <span className="text-sm px-2 py-1 bg-green-100 text-green-800 rounded">Due</span>
            </div>
            <div className="flex items-center p-3 bg-gray-50 rounded">
              <Shield className="w-5 h-5 text-yellow-600 mr-3" />
              <div className="flex-1">
                <p className="font-medium">Sanitation Verification</p>
                <p className="text-sm text-gray-600">Processing area cleaning</p>
              </div>
              <span className="text-sm px-2 py-1 bg-yellow-100 text-yellow-800 rounded">Pending</span>
            </div>
            <div className="flex items-center p-3 bg-gray-50 rounded">
              <FileText className="w-5 h-5 text-purple-600 mr-3" />
              <div className="flex-1">
                <p className="font-medium">HACCP Plan Review</p>
                <p className="text-sm text-gray-600">Monthly compliance check</p>
              </div>
              <span className="text-sm px-2 py-1 bg-purple-100 text-purple-800 rounded">Scheduled</span>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            <div className="flex items-start">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Temperature log recorded</p>
                <p className="text-xs text-gray-500">Freezer Unit A - 5 minutes ago</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Sanitation completed</p>
                <p className="text-xs text-gray-500">Processing Area B - 30 minutes ago</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
              <div className="flex-1">
                <p className="text-sm font-medium">Corrective action initiated</p>
                <p className="text-xs text-gray-500">Temperature deviation - 2 hours ago</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Access */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Access</h3>
          <div className="grid grid-cols-2 gap-3">
            <button className="p-3 bg-blue-50 rounded-lg text-center hover:bg-blue-100 transition-colors">
              <Thermometer className="w-6 h-6 text-blue-600 mx-auto mb-1" />
              <p className="text-sm font-medium">Temperature Log</p>
            </button>
            <button className="p-3 bg-green-50 rounded-lg text-center hover:bg-green-100 transition-colors">
              <Shield className="w-6 h-6 text-green-600 mx-auto mb-1" />
              <p className="text-sm font-medium">Sanitation</p>
            </button>
            <button className="p-3 bg-yellow-50 rounded-lg text-center hover:bg-yellow-100 transition-colors">
              <AlertTriangle className="w-6 h-6 text-yellow-600 mx-auto mb-1" />
              <p className="text-sm font-medium">Report Issue</p>
            </button>
            <button className="p-3 bg-purple-50 rounded-lg text-center hover:bg-purple-100 transition-colors">
              <FileText className="w-6 h-6 text-purple-600 mx-auto mb-1" />
              <p className="text-sm font-medium">Reports</p>
            </button>
          </div>
        </div>
      </div>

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