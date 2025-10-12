import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Import database and routes
import database from './config/database.js';
import authRoutes from './routes/auth.js';
import inventoryRoutes from './routes/inventory.js';
import transferRoutes from './routes/transfers.js';
import ncrRoutes from './routes/ncr.js';
import locationRoutes from './routes/locations.js';
import userRoutes from './routes/users.js';
import haccpRoutes from './routes/haccp.js';
import marketingRoutes from './routes/marketing.js';
import loyaltyRoutes from './routes/loyalty.js';

// Import middleware
import authMiddleware from './middleware/auth.js';
import errorHandler from './middleware/errorHandler.js';
import logger from './middleware/logger.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(logger);

// Static files
app.use(express.static(path.join(__dirname, '../../dist')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/locations', authMiddleware, locationRoutes);
app.use('/api/inventory', authMiddleware, inventoryRoutes);
app.use('/api/transfers', authMiddleware, transferRoutes);
app.use('/api/ncr', authMiddleware, ncrRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/haccp', authMiddleware, haccpRoutes);
app.use('/api/marketing', authMiddleware, marketingRoutes);
app.use('/api/loyalty', authMiddleware, loyaltyRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Serve React app for all non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../dist/index.html'));
});

// Error handling middleware
app.use(errorHandler);

// Database initialization and server startup
async function startServer() {
  try {
    // Connect to database
    await database.connect();
    console.log('Database connected successfully');

    // Initialize database tables
    await database.initializeTables();
    console.log('Database tables initialized');

    // Seed initial data
    await database.seedData();
    console.log('Database seeded');

    // Start server
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
      console.log(`Database: ${process.env.DB_NAME}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Received SIGINT. Shutting down gracefully...');
  try {
    await database.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
});

process.on('SIGTERM', async () => {
  console.log('Received SIGTERM. Shutting down gracefully...');
  try {
    await database.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
});

startServer();
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Import database and routes
import database from './config/database.js';
import authRoutes from './routes/auth.js';
import inventoryRoutes from './routes/inventory.js';
import transferRoutes from './routes/transfers.js';
import ncrRoutes from './routes/ncr.js';
import locationRoutes from './routes/locations.js';
import userRoutes from './routes/users.js';
import haccpRoutes from './routes/haccp.js';

// Import middleware
import authMiddleware from './middleware/auth.js';
import errorHandler from './middleware/errorHandler.js';
import logger from './middleware/logger.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(logger);

// Static files
app.use(express.static(path.join(__dirname, '../../dist')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/locations', authMiddleware, locationRoutes);
app.use('/api/inventory', authMiddleware, inventoryRoutes);
app.use('/api/transfers', authMiddleware, transferRoutes);
app.use('/api/ncr', authMiddleware, ncrRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/haccp', authMiddleware, haccpRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Serve React app for all non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../dist/index.html'));
});

// Error handling middleware
app.use(errorHandler);

// Database initialization and server startup
async function startServer() {
  try {
    // Connect to database
    await database.connect();
    console.log('Database connected successfully');

    // Initialize database tables
    await database.initializeTables();
    console.log('Database tables initialized');

    // Seed initial data
    await database.seedData();
    console.log('Database seeded');

    // Start server
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
      console.log(`Database: ${process.env.DB_NAME}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Received SIGINT. Shutting down gracefully...');
  try {
    await database.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
});

process.on('SIGTERM', async () => {
  console.log('Received SIGTERM. Shutting down gracefully...');
  try {
    await database.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
});

startServer();
