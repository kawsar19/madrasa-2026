const express = require('express');
const router = express.Router();
const { authenticateToken, superAdminOnly } = require('../middleware/auth');
const Madrasa = require('../models/Madrasa');
const User = require('../models/User');

// Get all expired subscriptions (Super Admin only)
router.get('/expired', authenticateToken, superAdminOnly, async (req, res) => {
  try {
    const expiredMadrasas = await Madrasa.getExpiredSubscriptions();
    
    res.json({
      success: true,
      data: expiredMadrasas,
      count: expiredMadrasas.length
    });
  } catch (error) {
    console.error('Error fetching expired subscriptions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching expired subscriptions'
    });
  }
});

// Get expiring subscriptions (Super Admin only)
router.get('/expiring', authenticateToken, superAdminOnly, async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const expiringMadrasas = await Madrasa.getExpiringSubscriptions(days);
    
    res.json({
      success: true,
      data: expiringMadrasas,
      count: expiringMadrasas.length,
      days_ahead: days
    });
  } catch (error) {
    console.error('Error fetching expiring subscriptions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching expiring subscriptions'
    });
  }
});

// Get users affected by expired subscriptions (Super Admin only)
router.get('/expired/users', authenticateToken, superAdminOnly, async (req, res) => {
  try {
    const expiredMadrasas = await Madrasa.getExpiredSubscriptions();
    const affectedUsers = [];
    
    for (const madrasa of expiredMadrasas) {
      const users = await User.findByMadrasa(madrasa.id);
      const madrasaUsers = users.filter(user => 
        ['teacher', 'madrasa_principal', 'kormochari'].includes(user.role)
      );
      
      affectedUsers.push({
        madrasa: {
          id: madrasa.id,
          name: madrasa.name,
          email: madrasa.email,
          subscription_expires_at: madrasa.subscription_expires_at,
          days_expired: madrasa.days_expired
        },
        users: madrasaUsers,
        user_count: madrasaUsers.length
      });
    }
    
    const totalAffectedUsers = affectedUsers.reduce((sum, item) => sum + item.user_count, 0);
    
    res.json({
      success: true,
      data: affectedUsers,
      total_madrasas: expiredMadrasas.length,
      total_affected_users: totalAffectedUsers
    });
  } catch (error) {
    console.error('Error fetching affected users:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching affected users'
    });
  }
});

// Extend subscription for a madrasa (Super Admin only)
router.post('/extend/:madrasaId', authenticateToken, superAdminOnly, async (req, res) => {
  try {
    const { madrasaId } = req.params;
    const { extension_days } = req.body;
    
    if (!extension_days || extension_days <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid extension days required'
      });
    }
    
    const result = await Madrasa.extendSubscription(madrasaId, extension_days);
    
    res.json({
      success: true,
      data: result,
      message: `Subscription extended by ${extension_days} days`
    });
  } catch (error) {
    console.error('Error extending subscription:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error extending subscription'
    });
  }
});

// Get subscription status for a specific madrasa
router.get('/status/:madrasaId', authenticateToken, async (req, res) => {
  try {
    const { madrasaId } = req.params;
    const user = req.user;
    
    // Check if user has access to this madrasa
    if (user.role !== 'super_admin' && user.madrasa_id !== parseInt(madrasaId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    const subscriptionStatus = await Madrasa.getSubscriptionStatus(madrasaId);
    
    if (!subscriptionStatus) {
      return res.status(404).json({
        success: false,
        message: 'Madrasa not found'
      });
    }
    
    res.json({
      success: true,
      data: subscriptionStatus
    });
  } catch (error) {
    console.error('Error fetching subscription status:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching subscription status'
    });
  }
});

// Update subscription dates for a madrasa (Super Admin only)
router.put('/:madrasaId', authenticateToken, superAdminOnly, async (req, res) => {
  try {
    const { madrasaId } = req.params;
    const { subscription_start_date, subscription_end_date, subscription_plan } = req.body;
    
    const result = await Madrasa.updateSubscriptionDates(madrasaId, {
      subscription_start_date,
      subscription_end_date,
      subscription_plan
    });
    
    res.json({
      success: true,
      data: result,
      message: 'Subscription updated successfully'
    });
  } catch (error) {
    console.error('Error updating subscription:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error updating subscription'
    });
  }
});

// Get subscription analytics (Super Admin only)
router.get('/analytics', authenticateToken, superAdminOnly, async (req, res) => {
  try {
    const analytics = await Madrasa.getSubscriptionAnalytics();
    
    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Error fetching subscription analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching subscription analytics'
    });
  }
});

module.exports = router;
