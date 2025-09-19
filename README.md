# Walnut Valley Meat Market - Business Management System

A comprehensive marketing and business management system designed specifically for Walnut Valley Meat Market.

## Features

### Core Business Management
- **Inventory Management**: Track meat products, quantities, expiration dates, and supplier information
- **Point of Sale (POS)**: Complete checkout system with receipt generation
- **Customer Management**: Customer profiles, purchase history, and loyalty programs
- **Employee Management**: Staff scheduling, time tracking, and payroll integration
- **Financial Reporting**: Sales reports, profit analysis, and expense tracking

### Marketing & Customer Engagement
- **Email Marketing**: Automated campaigns for promotions and newsletters
- **Social Media Integration**: Post updates and promotions across platforms
- **Loyalty Program**: Points-based rewards system
- **Promotional Tools**: Discount codes, seasonal sales, and special offers
- **Customer Analytics**: Purchase patterns and demographic insights

### Operations
- **Supplier Management**: Vendor contacts, order tracking, and delivery schedules
- **Quality Control**: Temperature monitoring, freshness tracking, and compliance logs
- **Order Management**: Pre-orders, special requests, and delivery coordination
- **Equipment Monitoring**: Freezer/refrigerator temperature alerts and maintenance schedules

## Tech Stack

- **Frontend**: React 18 with Vite
- **Backend**: Express.js
- **Database**: SQLite (easily upgradeable to PostgreSQL)
- **Authentication**: JWT-based auth system
- **File Upload**: Multer for product images
- **Email**: Nodemailer integration
- **Charts**: Recharts for analytics visualization

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Start Backend Server**
   ```bash
   npm start
   ```

4. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

## Project Structure

```
src/
├── components/        # Reusable React components
├── pages/            # Main application pages
├── hooks/            # Custom React hooks
├── utils/            # Utility functions
├── services/         # API service functions
├── types/            # TypeScript type definitions
└── server/           # Backend Express server
    ├── routes/       # API route handlers
    ├── middleware/   # Express middleware
    ├── models/       # Database models
    └── config/       # Server configuration
```

## Development Commands

- `npm run dev` - Start frontend development server
- `npm start` - Start backend server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm test` - Run tests

## Environment Setup

Create a `.env` file in the root directory:

```env
NODE_ENV=development
PORT=3001
JWT_SECRET=your_jwt_secret_here
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

## License

MIT License - Feel free to modify and use for your business needs.