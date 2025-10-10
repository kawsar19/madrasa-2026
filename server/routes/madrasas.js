const express = require('express');
const { body, validationResult } = require('express-validator');
const Madrasa = require('../models/Madrasa');
const User = require('../models/User');
const { authenticateToken, superAdminOnly, adminOrPrincipal } = require('../middleware/auth');
const router = express.Router();

// Validation rules
const madrasaValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Madrasa name must be at least 2 characters'),
  body('address').trim().isLength({ min: 5 }).withMessage('Address must be at least 5 characters'),
  body('phone').isMobilePhone().withMessage('Valid phone number required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('principal_name').trim().isLength({ min: 2 }).withMessage('Principal name is required'),
  body('subscription_plan').optional().isIn(['basic', 'premium', 'enterprise']).withMessage('Invalid subscription plan')
];

// GET /api/madrasas - Get all madrasas (Super Admin only)
router.get('/', authenticateToken, superAdminOnly, async (req, res) => {
  try {
    const madrasas = await Madrasa.findAll();
    res.json({
      success: true,
      data: madrasas,
      count: madrasas.length
    });
  } catch (error) {
    console.error('Error fetching madrasas:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching madrasas',
      error: error.message
    });
  }
});

// GET /api/madrasas/search - Search madrasas (Super Admin only)
router.get('/search', authenticateToken, superAdminOnly, async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }
    
    const madrasas = await Madrasa.search(q);
    res.json({
      success: true,
      data: madrasas,
      count: madrasas.length,
      query: q
    });
  } catch (error) {
    console.error('Error searching madrasas:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching madrasas',
      error: error.message
    });
  }
});

// GET /api/madrasas/stats - Get subscription analytics (Super Admin only)
router.get('/stats', authenticateToken, superAdminOnly, async (req, res) => {
  try {
    const analytics = await Madrasa.getSubscriptionAnalytics();
    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching analytics',
      error: error.message
    });
  }
});

// GET /api/madrasas/subscriptions/expiring - Get expiring subscriptions (Super Admin only)
router.get('/subscriptions/expiring', authenticateToken, superAdminOnly, async (req, res) => {
  try {
    const { days = 7 } = req.query;

    const expiringSubscriptions = await Madrasa.getExpiringSubscriptions(parseInt(days));

    res.json({
      success: true,
      data: expiringSubscriptions,
      count: expiringSubscriptions.length,
      days_threshold: parseInt(days)
    });
  } catch (error) {
    console.error('Error fetching expiring subscriptions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching expiring subscriptions',
      error: error.message
    });
  }
});

// GET /api/madrasas/subscriptions/expired - Get expired subscriptions (Super Admin only)
router.get('/subscriptions/expired', authenticateToken, superAdminOnly, async (req, res) => {
  try {
    const expiredSubscriptions = await Madrasa.getExpiredSubscriptions();

    res.json({
      success: true,
      data: expiredSubscriptions,
      count: expiredSubscriptions.length
    });
  } catch (error) {
    console.error('Error fetching expired subscriptions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching expired subscriptions',
      error: error.message
    });
  }
});

// POST /api/madrasas - Create new madrasa with principal (Super Admin only)
router.post('/', authenticateToken, superAdminOnly, madrasaValidation, async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, address, phone, email, website, principal_name, subscription_plan, principal_email, principal_password } = req.body;

    // Validate principal credentials
    if (!principal_email || !principal_password) {
      return res.status(400).json({
        success: false,
        message: 'Principal email and password are required'
      });
    }

    // Check if principal email already exists
    const existingPrincipal = await User.findByEmail(principal_email);
    if (existingPrincipal) {
      return res.status(409).json({
        success: false,
        message: 'Principal email already exists'
      });
    }

    // Create madrasa
    const madrasa = await Madrasa.create({
      name,
      address,
      phone,
      email,
      website,
      principal_name,
      subscription_plan: subscription_plan || 'basic'
    });

    // Create principal user
    const principal = await User.create({
      name: principal_name,
      email: principal_email,
      password: principal_password,
      role: 'madrasa_principal',
      madrasa_id: madrasa.id
    });

    res.status(201).json({
      success: true,
      message: 'Madrasa and principal created successfully',
      data: {
        madrasa,
        principal: {
          id: principal.id,
          name: principal.name,
          email: principal.email,
          role: principal.role,
          madrasa_id: principal.madrasa_id
        }
      }
    });
  } catch (error) {
    console.error('Error creating madrasa:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating madrasa',
      error: error.message
    });
  }
});

// PUT /api/madrasas/:id/subscription/dates - Update subscription dates (Super Admin only)
router.put('/:id/subscription/dates', authenticateToken, superAdminOnly, [
  body('subscription_end_date').optional().isISO8601().withMessage('Valid end date required'),
  body('subscription_plan').optional().isIn(['basic', 'premium', 'enterprise']).withMessage('Invalid subscription plan')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { subscription_start_date, subscription_end_date, subscription_plan } = req.body;

    const madrasa = await Madrasa.updateSubscriptionDates(id, {
      subscription_start_date,
      subscription_end_date,
      subscription_plan
    });

    if (!madrasa) {
      return res.status(404).json({
        success: false,
        message: 'Madrasa not found'
      });
    }

    res.json({
      success: true,
      data: madrasa,
      message: 'Subscription dates updated successfully'
    });
  } catch (error) {
    console.error('Error updating subscription dates:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating subscription dates',
      error: error.message
    });
  }
});

// Test route
router.get('/:id/test', authenticateToken, async (req, res) => {
  res.json({ success: true, message: 'Test route works' });
});

// GET /api/madrasas/:id/subscription/status - Get subscription status
router.get('/:id/subscription/status', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;

    const status = await Madrasa.getSubscriptionStatus(id);
    if (!status) {
      return res.status(404).json({
        success: false,
        message: 'Madrasa not found'
      });
    }

    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    console.error('Error fetching subscription status:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching subscription status',
      error: error.message
    });
  }
});

// POST /api/madrasas/:id/subscription/extend - Extend subscription (Super Admin only)
router.post('/:id/subscription/extend', authenticateToken, superAdminOnly, [
  body('extension_days').isInt({ min: 1 }).withMessage('Extension days must be a positive integer')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { extension_days } = req.body;

    const result = await Madrasa.extendSubscription(id, parseInt(extension_days));

    res.json({
      success: true,
      data: result,
      message: result.message
    });
  } catch (error) {
    console.error('Error extending subscription:', error);
    res.status(500).json({
      success: false,
      message: 'Error extending subscription',
      error: error.message
    });
  }
});

// GET /api/madrasas/:id - Get madrasa by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check access permissions
    if (req.user.role !== 'super_admin' && req.user.madrasa_id !== parseInt(id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    const madrasa = await Madrasa.findByIdWithStats(id);
    if (!madrasa) {
      return res.status(404).json({
        success: false,
        message: 'Madrasa not found'
      });
    }

    res.json({
      success: true,
      data: madrasa
    });
  } catch (error) {
    console.error('Error fetching madrasa:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching madrasa',
      error: error.message
    });
  }
});

// GET /api/madrasas/:id/dashboard - Get madrasa dashboard data
router.get('/:id/dashboard', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check access permissions
    if (req.user.role !== 'super_admin' && req.user.madrasa_id !== parseInt(id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    const dashboardData = await Madrasa.getDashboardData(id);
    res.json({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard data',
      error: error.message
    });
  }
});

// GET /api/madrasas/:id/users/:role - Get users by role in madrasa
router.get('/:id/users/:role', authenticateToken, async (req, res) => {
  try {
    const { id, role } = req.params;
    
    // Check access permissions
    if (req.user.role !== 'super_admin' && req.user.madrasa_id !== parseInt(id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    // Validate role
    const validRoles = ['student', 'teacher', 'kormochari', 'madrasa_principal'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role'
      });
    }

    const users = await Madrasa.getUsersByRole(id, role);
    res.json({
      success: true,
      data: users,
      count: users.length
    });
  } catch (error) {
    console.error('Error fetching users by role:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users by role',
      error: error.message
    });
  }
});

// GET /api/madrasas/:id/classes - Get madrasa classes
router.get('/:id/classes', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check access permissions
    if (req.user.role !== 'super_admin' && req.user.madrasa_id !== parseInt(id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    const classes = await Madrasa.getClasses(id);
    res.json({
      success: true,
      data: classes,
      count: classes.length
    });
  } catch (error) {
    console.error('Error fetching madrasa classes:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching madrasa classes',
      error: error.message
    });
  }
});

// PUT /api/madrasas/:id - Update madrasa (Super Admin or Principal)
router.put('/:id', authenticateToken, adminOrPrincipal, madrasaValidation, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check access permissions
    if (req.user.role !== 'super_admin' && req.user.madrasa_id !== parseInt(id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const madrasaData = req.body;
    const madrasa = await Madrasa.update(id, madrasaData);

    res.json({
      success: true,
      data: madrasa,
      message: 'Madrasa updated successfully'
    });
  } catch (error) {
    console.error('Error updating madrasa:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating madrasa',
      error: error.message
    });
  }
});

// PUT /api/madrasas/:id/subscription - Update subscription (Super Admin only)
router.put('/:id/subscription', authenticateToken, superAdminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { subscription_plan, subscription_expires_at } = req.body;

    const madrasa = await Madrasa.updateSubscription(id, {
      subscription_plan,
      subscription_expires_at
    });

    res.json({
      success: true,
      data: madrasa,
      message: 'Subscription updated successfully'
    });
  } catch (error) {
    console.error('Error updating subscription:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating subscription',
      error: error.message
    });
  }
});

// DELETE /api/madrasas/:id - Deactivate madrasa (Super Admin only)
router.delete('/:id', authenticateToken, superAdminOnly, async (req, res) => {
  try {
    const { id } = req.params;

    const madrasa = await Madrasa.deactivate(id);
    if (!madrasa) {
      return res.status(404).json({
        success: false,
        message: 'Madrasa not found'
      });
    }

    res.json({
      success: true,
      data: madrasa,
      message: 'Madrasa deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating madrasa:', error);
    res.status(500).json({
      success: false,
      message: 'Error deactivating madrasa',
      error: error.message
    });
  }
});

module.exports = router;
