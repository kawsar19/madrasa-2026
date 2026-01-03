const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Madrasa = require('../models/Madrasa');

// Verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token - user not found'
      });
    }

    // Check if user is active
    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    // Check subscription status for non-super_admin users
    if (user.role !== 'super_admin' && user.madrasa_id) {
      const subscriptionStatus = await Madrasa.getSubscriptionStatus(user.madrasa_id);
      
      if (subscriptionStatus && subscriptionStatus.is_expired) {
        return res.status(401).json({
          success: false,
          message: 'Subscription has expired. Please contact your madrasa administrator.',
          subscription_expired: true,
          madrasa_name: subscriptionStatus.madrasa_name,
          expired_at: subscriptionStatus.subscription_expires_at
        });
      }
    }

    // Add user to request object
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }
    
    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication error'
    });
  }
};

// Role-based authorization middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
        required_roles: roles,
        user_role: req.user.role
      });
    }

    next();
  };
};

// Super Admin only
const superAdminOnly = authorize('super_admin');

// Super Admin or Principal
const adminOrPrincipal = authorize('super_admin', 'madrasa_principal');

// Admin, Principal, or Staff
const adminPrincipalOrStaff = authorize('super_admin', 'madrasa_principal', 'kormochari');

// All authenticated users
const allAuthenticated = authorize('super_admin', 'madrasa_principal', 'kormochari', 'teacher', 'student');

// Teacher or higher
const teacherOrHigher = authorize('super_admin', 'madrasa_principal', 'kormochari', 'teacher');

// Student or higher
const studentOrHigher = authorize('super_admin', 'madrasa_principal', 'kormochari', 'teacher', 'student');

// Madrasa-specific middleware (for multi-tenant)
const madrasaContext = (req, res, next) => {
  // If user is super_admin, they can access any madrasa
  if (req.user.role === 'super_admin') {
    return next();
  }

  // For other users, ensure they belong to the madrasa being accessed
  const madrasaId = req.params.madrasaId || req.body.madrasa_id || req.query.madrasa_id;
  
  if (madrasaId && req.user.madrasa_id !== parseInt(madrasaId)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied - different madrasa context'
    });
  }

  next();
};

// Optional authentication (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId);
      if (user && user.is_active) {
        req.user = user;
      }
    }
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

// Check subscription status and logout users from expired madrasas
const checkSubscriptionAndLogout = async (req, res, next) => {
  try {
    // Get all expired madrasas
    const expiredMadrasas = await Madrasa.getExpiredSubscriptions();
    
    if (expiredMadrasas.length > 0) {
      console.log(`Found ${expiredMadrasas.length} madrasas with expired subscriptions`);
      
      // For each expired madrasa, get all users (teachers, principals, staff)
      for (const madrasa of expiredMadrasas) {
        const users = await User.findByMadrasa(madrasa.id);
        const affectedUsers = users.filter(user => 
          ['teacher', 'madrasa_principal', 'kormochari'].includes(user.role)
        );
        
        if (affectedUsers.length > 0) {
          console.log(`Madrasa "${madrasa.name}" has ${affectedUsers.length} users that need to be logged out`);
          
          // Here you could implement additional logic like:
          // - Send notification emails
          // - Log the logout event
          // - Update user status if needed
        }
      }
    }
    
    next();
  } catch (error) {
    console.error('Error checking subscription status:', error);
    next(); // Continue even if there's an error
  }
};

module.exports = {
  authenticateToken,
  authorize,
  superAdminOnly,
  adminOrPrincipal,
  adminPrincipalOrStaff,
  allAuthenticated,
  teacherOrHigher,
  studentOrHigher,
  madrasaContext,
  optionalAuth,
  checkSubscriptionAndLogout
};
