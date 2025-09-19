import React, { useState } from 'react';
import HACCPDashboard from './HACCPDashboard';
import TemperatureMonitoring from '../../components/haccp/TemperatureMonitoring';
import SanitationLogs from '../../components/haccp/SanitationLogs';
import CorrectiveActions from '../../components/haccp/CorrectiveActions';
import {
  Thermometer,
  Shield,
  AlertTriangle,
  Users,
  FileText,
  Truck,
  Settings,
  BarChart3,
  Home
} from 'lucide-react';

export default function HACCPManagement() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabs = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      icon: Home,
      component: HACCPDashboard
    },
    {
      id: 'temperature',
      name: 'Temperature Monitoring',
      icon: Thermometer,
      component: TemperatureMonitoring
    },
    {
      id: 'sanitation',
      name: 'Sanitation Logs',
      icon: Shield,
      component: SanitationLogs
    },
    {
      id: 'corrective-actions',
      name: 'Corrective Actions',
      icon: AlertTriangle,
      component: CorrectiveActions
    },
    {
      id: 'training',
      name: 'Training Records',
      icon: Users,
      component: () => <div className="p-8 text-center text-gray-500">Training Records module coming soon...</div>
    },
    {
      id: 'suppliers',
      name: 'Supplier Verification',
      icon: Truck,
      component: () => <div className="p-8 text-center text-gray-500">Supplier Verification module coming soon...</div>
    },
    {
      id: 'haccp-plans',
      name: 'HACCP Plans',
      icon: FileText,
      component: () => <div className="p-8 text-center text-gray-500">HACCP Plans module coming soon...</div>
    },
    {
      id: 'equipment',
      name: 'Equipment Management',
      icon: Settings,
      component: () => <div className="p-8 text-center text-gray-500">Equipment Management module coming soon...</div>
    },
    {
      id: 'reports',
      name: 'Compliance Reports',
      icon: BarChart3,
      component: () => <div className="p-8 text-center text-gray-500">Compliance Reports module coming soon...</div>
    }
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || HACCPDashboard;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Tabs */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-3 py-4 text-sm font-medium border-b-2 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ActiveComponent />
      </div>
    </div>
  );
}