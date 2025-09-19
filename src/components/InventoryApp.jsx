import React, { useState, useEffect } from 'react';
import {
  Package,
  Search,
  Truck,
  BarChart3,
  Bell,
  Settings,
  Users,
  MapPin,
  Menu,
  X,
  LogOut,
  Home
} from 'lucide-react';

import InventoryLookup from './inventory/InventoryLookup';
import TransferManagement from './transfers/TransferManagement';
import TransferRequestModal from './transfers/TransferRequestModal';
import AdminDashboard from './admin/AdminDashboard';
import StockAlerts from './inventory/StockAlerts';

const InventoryApp = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [transferRequestModal, setTransferRequestModal] = useState({
    isOpen: false,
    data: null
  });
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    // Get user from localStorage or auth context
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);

    // Listen for transfer request events
    const handleTransferRequest = (event) => {
      setTransferRequestModal({
        isOpen: true,
        data: event.detail
      });
    };

    // Listen for notification events
    const handleNotification = (event) => {
      setNotification(event.detail);
      setTimeout(() => setNotification(null), 5000);
    };

    window.addEventListener('openTransferRequest', handleTransferRequest);
    window.addEventListener('showNotification', handleNotification);

    return () => {
      window.removeEventListener('openTransferRequest', handleTransferRequest);
      window.removeEventListener('showNotification', handleNotification);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const navigation = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      icon: Home,
      roles: ['admin', 'manager']
    },
    {
      id: 'inventory',
      name: 'Inventory Lookup',
      icon: Search,
      roles: ['admin', 'manager', 'employee']
    },
    {
      id: 'transfers',
      name: 'Transfer Management',
      icon: Truck,
      roles: ['admin', 'manager', 'employee']
    },
    {
      id: 'alerts',
      name: 'Stock Alerts',
      icon: Bell,
      roles: ['admin', 'manager']
    },
    {
      id: 'reports',
      name: 'Reports',
      icon: BarChart3,
      roles: ['admin', 'manager']
    }
  ];

  const visibleNavigation = navigation.filter(item =>
    item.roles.includes(user?.role)
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'inventory':
        return <InventoryLookup />;
      case 'transfers':
        return <TransferManagement />;
      case 'alerts':
        return <StockAlerts />;
      case 'reports':
        return (
          <div className="max-w-7xl mx-auto p-6">
            <div className="bg-white rounded-lg shadow-lg p-8 text-center">
              <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Reports Coming Soon</h2>
              <p className="text-gray-600">Advanced reporting and analytics features are under development.</p>
            </div>
          </div>
        );
      default:
        return <AdminDashboard />;
    }
  };

  if (!user?.id) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <Package className="h-16 w-16 text-blue-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Required</h1>
          <p className="text-gray-600 mb-6">Please log in to access the inventory management system.</p>
          <button
            onClick={() => window.location.href = '/login'}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 max-w-sm rounded-lg shadow-lg p-4 ${
          notification.type === 'success' ? 'bg-green-50 border border-green-200 text-green-800' :
          notification.type === 'error' ? 'bg-red-50 border border-red-200 text-red-800' :
          'bg-blue-50 border border-blue-200 text-blue-800'
        }`}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">{notification.message}</p>
            <button
              onClick={() => setNotification(null)}
              className="ml-3 p-1 hover:bg-gray-100 rounded"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Package className="h-8 w-8 text-blue-600" />
            <span className="text-lg font-semibold text-gray-900">Inventory System</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-md hover:bg-gray-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col h-full">
          <nav className="flex-1 px-4 py-6 space-y-2">
            {visibleNavigation.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-left rounded-md transition-colors ${
                    activeTab === item.id
                      ? 'bg-blue-100 text-blue-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {item.name}
                </button>
              );
            })}
          </nav>

          {/* User info and logout */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-blue-600">
                  {user.first_name?.[0]?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user.first_name} {user.last_name}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <div className="bg-white shadow-sm border-b border-gray-200 px-4 py-4 lg:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-md hover:bg-gray-100 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div>
                <h1 className="text-lg font-semibold text-gray-900">
                  {visibleNavigation.find(item => item.id === activeTab)?.name || 'Dashboard'}
                </h1>
                <p className="text-sm text-gray-600">Walnut Valley Meat Market</p>
              </div>
            </div>

            {/* Quick actions */}
            <div className="flex items-center gap-3">
              {(user.role === 'admin' || user.role === 'manager') && (
                <button
                  onClick={() => setTransferRequestModal({ isOpen: true, data: null })}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2 text-sm"
                >
                  <Truck className="h-4 w-4" />
                  <span className="hidden sm:inline">New Transfer</span>
                </button>
              )}

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {user.location_name || `Location ${user.location_id}`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="min-h-screen bg-gray-50">
          {renderContent()}
        </main>
      </div>

      {/* Transfer Request Modal */}
      <TransferRequestModal
        isOpen={transferRequestModal.isOpen}
        onClose={() => setTransferRequestModal({ isOpen: false, data: null })}
        initialData={transferRequestModal.data}
      />
    </div>
  );
};

export default InventoryApp;