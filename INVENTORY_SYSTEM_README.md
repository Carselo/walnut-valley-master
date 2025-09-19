# Walnut Valley Meat Market - Inventory Management & Transfer System

A comprehensive internal inventory management and transfer system designed for Walnut Valley Meat Market's multi-location operations.

## System Overview

This system provides complete inventory management and transfer capabilities across multiple locations:
- **El Dorado**: Main warehouse/distribution center (Hub)
- **Winfield**: Retail location
- **Arkansas City**: Retail location
- **Wichita**: Retail location

## Key Features

### 🏢 Multi-Location Inventory Management
- Real-time inventory tracking across all locations
- Centralized stock level monitoring
- Location-specific inventory views
- Cross-location item availability lookup

### 🚚 Transfer System
- **Transfer Request Workflow**: Employees can request inventory from hub or other locations
- **Approval Process**: Managers can approve transfer quantities
- **Shipping Management**: Track items in transit
- **Completion & Receiving**: Record received quantities and update inventory

### 🔄 NCR Silver Essentials Integration
- **Real-time POS Sync**: Automatic inventory updates in NCR system
- **Bi-directional Sync**: Import inventory data from NCR
- **Transfer Processing**: Automatic POS inventory adjustments for transfers
- **Error Handling**: Comprehensive logging and error recovery

### ⚠️ Stock Level Monitoring
- **Automated Alerts**: Real-time low stock notifications
- **Severity Levels**: Critical, Warning, and Info alerts
- **Reorder Point Management**: Configurable stock thresholds
- **Auto-refresh Dashboard**: Live monitoring capabilities

### 👥 Role-Based Access Control
- **Admin**: Full system access, user management, all locations
- **Manager**: Location-specific management, transfer approvals
- **Employee**: Inventory lookup, transfer requests for their location

## Technical Architecture

### Backend (Node.js/Express)
- **Database**: PostgreSQL with comprehensive schema
- **Authentication**: JWT-based with role permissions
- **API Routes**: RESTful endpoints for all operations
- **NCR Integration**: OAuth2 service integration
- **Logging**: Winston-based audit trail

### Frontend (React)
- **Component Architecture**: Modular, reusable components
- **State Management**: React hooks and context
- **Responsive Design**: Mobile-friendly interface
- **Real-time Updates**: Auto-refresh capabilities

### Database Schema
Key tables:
- `locations`: Store/hub location data
- `inventory_items`: Product inventory by location
- `inventory_transfers`: Transfer requests and tracking
- `transfer_items`: Individual items in transfers
- `users`: Employee accounts and permissions
- `audit_logs`: Complete activity tracking
- `ncr_sync_logs`: NCR integration monitoring

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Create new user (admin only)
- `GET /api/auth/verify` - Token verification

### Inventory Management
- `GET /api/inventory` - List inventory items (filtered)
- `GET /api/inventory/search/multi-location` - Cross-location search
- `POST /api/inventory` - Create inventory item
- `PUT /api/inventory/:id` - Update inventory item
- `POST /api/inventory/:id/adjust` - Adjust stock quantities

### Transfer System
- `GET /api/transfers` - List transfers (role-filtered)
- `POST /api/transfers` - Create transfer request
- `POST /api/transfers/:id/approve` - Approve transfer
- `POST /api/transfers/:id/ship` - Ship transfer
- `POST /api/transfers/:id/complete` - Complete transfer
- `POST /api/transfers/:id/cancel` - Cancel transfer

### NCR Integration
- `GET /api/ncr/locations` - Fetch NCR locations
- `POST /api/ncr/sync` - Trigger inventory sync
- `GET /api/ncr/sync/history` - View sync history

### Location Management
- `GET /api/locations` - List all locations
- `GET /api/locations/:id/inventory-summary` - Location inventory stats
- `GET /api/locations/:id/low-stock` - Low stock items by location

## User Interface

### 🏠 Admin Dashboard
- Key metrics and statistics
- Transfer status breakdown
- NCR sync status and controls
- Low stock alerts
- Location overview

### 🔍 Inventory Lookup
- Multi-location item search
- Real-time availability checking
- Direct transfer request creation
- Stock level indicators

### 🚛 Transfer Management
- Complete transfer workflow
- Status tracking and updates
- Approval/rejection capabilities
- Item-level detail management

### 🚨 Stock Alerts
- Real-time low stock monitoring
- Severity-based filtering
- Auto-refresh capabilities
- Quick transfer request actions

## Deployment & Setup

### Environment Variables
```env
# NCR API Configuration
NCR_CLIENT_ID=A00094514
NCR_CLIENT_SECRET=[from .env]
NCR_BASE_URL=https://api.ncrsilver.com
NCR_API_VERSION=v1

# Database Configuration
DATABASE_URL=postgresql://user:pass@localhost:5432/walnut_valley_meat_market

# Application Settings
NODE_ENV=production
PORT=3000
JWT_SECRET=[secure-secret]
```

### Database Setup
1. Create PostgreSQL database
2. Run server to auto-initialize tables
3. Seed with default locations and admin user
4. Configure NCR location IDs in database

### Starting the System
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start
```

### Access URLs
- **Inventory System**: `/inventory-system`
- **Admin Dashboard**: `/admin/dashboard`
- **Login**: `/login`

## Workflow Examples

### Transfer Request Process
1. **Employee** searches for needed items in Inventory Lookup
2. **Employee** clicks "Request Transfer" for items from hub/other locations
3. **Manager** reviews and approves transfer in Transfer Management
4. **Manager** ships approved items, reducing source inventory
5. **Employee** receives items and marks transfer complete
6. **System** automatically updates NCR POS inventory levels

### Stock Monitoring
1. **System** continuously monitors inventory levels
2. **Alerts** are generated when items fall below reorder points
3. **Managers** review alerts in Stock Alerts dashboard
4. **Quick Actions** allow immediate transfer requests
5. **Auto-refresh** ensures real-time visibility

## Security Features

- JWT-based authentication with expiration
- Role-based authorization for all endpoints
- Location-based access restrictions
- Audit logging for all inventory changes
- Secure NCR API integration
- Input validation and SQL injection prevention

## Support & Maintenance

### Monitoring
- Real-time stock alerts
- NCR sync status monitoring
- Transfer workflow tracking
- User activity logging

### Backup & Recovery
- PostgreSQL database backups
- NCR sync log retention
- Audit trail preservation
- Configuration management

This system provides Walnut Valley Meat Market with professional-grade inventory management capabilities, enabling efficient multi-location operations while maintaining real-time POS integration.