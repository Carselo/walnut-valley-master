import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { InventoryProvider } from './contexts/InventoryContext';
import { CartProvider } from './contexts/CartContext';
import { SEOProvider } from './contexts/SEOContext';
import { HACCPProvider } from './contexts/HACCPContext';

// Public Marketing Website Pages
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import ProductsPage from './pages/public/ProductsPage';
import ServicesPage from './pages/public/ServicesPage';
import ContactPage from './pages/public/ContactPage';
import OrderOnlinePage from './pages/public/OrderOnlinePage';
import CheckoutPage from './pages/public/CheckoutPage';
import OrderConfirmationPage from './pages/public/OrderConfirmationPage';
import ProfilePage from './pages/public/ProfilePage';

// Admin/Management Pages
import Login from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import InventoryManagement from './pages/admin/InventoryManagement';
import OrderManagement from './pages/admin/OrderManagement';
import CustomerManagement from './pages/admin/CustomerManagement';
import MarketingCampaigns from './pages/admin/MarketingCampaigns';
import SMSCampaigns from './pages/admin/SMSCampaigns';
import AnalyticsDashboard from './pages/admin/AnalyticsDashboard';
import HACCPDashboard from './pages/admin/HACCPDashboard';

// Inventory & Transfer System
import InventoryApp from './components/InventoryApp';

// Layout Components
import PublicLayout from './components/layout/PublicLayout';
import AdminLayout from './components/layout/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';

import './styles/App.css';

function App() {
  return (
    <AuthProvider>
      <InventoryProvider>
        <CartProvider>
          <SEOProvider>
            <HACCPProvider>
              <Router>
              <div className="App">
                <Routes>
                  {/* Public Marketing Website Routes */}
                  <Route path="/" element={
                    <PublicLayout>
                      <HomePage />
                    </PublicLayout>
                  } />
                  <Route path="/about" element={
                    <PublicLayout>
                      <AboutPage />
                    </PublicLayout>
                  } />
                  <Route path="/products" element={
                    <PublicLayout>
                      <ProductsPage />
                    </PublicLayout>
                  } />
                  <Route path="/services" element={
                    <PublicLayout>
                      <ServicesPage />
                    </PublicLayout>
                  } />
                  <Route path="/contact" element={
                    <PublicLayout>
                      <ContactPage />
                    </PublicLayout>
                  } />
                  <Route path="/order-online" element={
                    <PublicLayout>
                      <OrderOnlinePage />
                    </PublicLayout>
                  } />
                  <Route path="/checkout" element={
                    <PublicLayout>
                      <CheckoutPage />
                    </PublicLayout>
                  } />
                  <Route path="/order-confirmation" element={
                    <PublicLayout>
                      <OrderConfirmationPage />
                    </PublicLayout>
                  } />
                  <Route path="/profile" element={
                    <PublicLayout>
                      <ProfilePage />
                    </PublicLayout>
                  } />

                  {/* Admin Routes */}
                  <Route path="/admin/login" element={<Login />} />
                  <Route path="/admin/*" element={
                    <ProtectedRoute>
                      <AdminLayout>
                        <Routes>
                          <Route path="dashboard" element={<Dashboard />} />
                          <Route path="inventory" element={<InventoryManagement />} />
                          <Route path="orders" element={<OrderManagement />} />
                          <Route path="customers" element={<CustomerManagement />} />
                          <Route path="marketing" element={<MarketingCampaigns />} />
                          <Route path="sms-campaigns" element={<SMSCampaigns />} />
                          <Route path="analytics" element={<AnalyticsDashboard />} />
                          <Route path="haccp" element={<HACCPDashboard />} />
                        </Routes>
                      </AdminLayout>
                    </ProtectedRoute>
                  } />

                  {/* Inventory & Transfer Management System */}
                  <Route path="/inventory-system" element={<InventoryApp />} />
                  <Route path="/login" element={<Login />} />
                </Routes>
              </div>
            </Router>
            </HACCPProvider>
          </SEOProvider>
        </CartProvider>
      </InventoryProvider>
    </AuthProvider>
  );
}

export default App;