import jwt from 'jsonwebtoken';
import database from '../config/database.js';

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user details from database
    const user = await database.get(
      'SELECT id, username, email, role, first_name, last_name, location_id, is_active FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'Invalid token or user is inactive.' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ error: 'Invalid token.' });
  }
};

// Role-based authorization middleware
export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions.' });
    }

    next();
  };
};

// Location-based authorization middleware
export const requireLocation = (allowHub = true) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const locationId = req.params.locationId || req.body.location_id;

    // Admins can access all locations
    if (req.user.role === 'admin') {
      return next();
    }

    // Managers can access their location and hub (if allowed)
    if (req.user.role === 'manager') {
      if (locationId == req.user.location_id || (allowHub && locationId == 1)) {
        return next();
      }
    }

    // Employees can only access their own location
    if (req.user.role === 'employee' && locationId == req.user.location_id) {
      return next();
    }

    return res.status(403).json({ error: 'Access denied to this location.' });
  };
};

export default authMiddleware;