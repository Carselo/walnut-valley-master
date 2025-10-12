import React from 'react';
import { Link } from 'react-router-dom';
import './AdminLayout.css';

const AdminLayout = ({ children }) => {
  return (
    <div className="admin-layout">
      <nav className="admin-nav">
        <ul>
          <li><Link to="/admin/dashboard">Dashboard</Link></li>
          <li><Link to="/admin/inventory">Inventory</Link></li>
          <li><Link to="/admin/orders">Orders</Link></li>
          <li><Link to="/admin/customers">Customers</Link></li>
          <li><Link to="/admin/marketing">Marketing</Link></li>
          <li><Link to="/admin/sms-campaigns">SMS Campaigns</Link></li>
          <li><Link to="/admin/analytics">Analytics</Link></li>
          <li><Link to="/admin/haccp">HACCP</Link></li>
        </ul>
      </nav>
      <main className="admin-content">
        {children}
      </main>
    </div>
  );
};

export default AdminLayout;