const express = require('express');
const { body, validationResult } = require('express-validator');
const { prisma } = require('../config/prisma');
const { authenticateToken, superAdminOnly, adminOrPrincipal, madrasaContext } = require('../middleware/auth');
const router = express.Router();

// GET /api/sms-balance - Get SMS balance for a madrasa
router.get('/', authenticateToken, madrasaContext, async (req, res) => {
  try {
    const { madrasa_id } = req.query;
    
    // For non-super_admin users, restrict to their madrasa
    const userMadrasaId = req.user.role === 'super_admin' && madrasa_id ? parseInt(madrasa_id) : req.user.madrasa_id;
    
    if (!userMadrasaId) {
      return res.status(400).json({
        success: false,
        message: 'Madrasa ID is required'
      });
    }

    const madrasa = await prisma.madrasa.findUnique({
      where: { id: userMadrasaId },
      select: {
        id: true,
        name: true,
        sms_balance: true
      }
    });

    if (!madrasa) {
      return res.status(404).json({
        success: false,
        message: 'Madrasa not found'
      });
    }

    res.json({
      success: true,
      data: {
        madrasa_id: madrasa.id,
        madrasa_name: madrasa.name,
        sms_balance: madrasa.sms_balance
      }
    });
  } catch (error) {
    console.error('Error fetching SMS balance:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching SMS balance',
      error: error.message
    });
  }
});

// POST /api/sms-balance/set - Set SMS balance (Super Admin only)
router.post('/set', authenticateToken, superAdminOnly, [
  body('madrasa_id').isInt({ min: 1 }).withMessage('Valid madrasa ID is required'),
  body('balance').isInt({ min: 0 }).withMessage('Balance must be a non-negative integer'),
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

    const { madrasa_id, balance } = req.body;

    const madrasa = await prisma.madrasa.update({
      where: { id: parseInt(madrasa_id) },
      data: { sms_balance: parseInt(balance) },
      select: {
        id: true,
        name: true,
        sms_balance: true
      }
    });

    res.json({
      success: true,
      message: 'SMS balance updated successfully',
      data: {
        madrasa_id: madrasa.id,
        madrasa_name: madrasa.name,
        sms_balance: madrasa.sms_balance
      }
    });
  } catch (error) {
    console.error('Error setting SMS balance:', error);
    res.status(500).json({
      success: false,
      message: 'Error setting SMS balance',
      error: error.message
    });
  }
});

// POST /api/sms-balance/add - Add to SMS balance (Super Admin only)
router.post('/add', authenticateToken, superAdminOnly, [
  body('madrasa_id').isInt({ min: 1 }).withMessage('Valid madrasa ID is required'),
  body('amount').isInt({ min: 1 }).withMessage('Amount must be a positive integer'),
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

    const { madrasa_id, amount } = req.body;

    const madrasa = await prisma.madrasa.update({
      where: { id: parseInt(madrasa_id) },
      data: { 
        sms_balance: {
          increment: parseInt(amount)
        }
      },
      select: {
        id: true,
        name: true,
        sms_balance: true
      }
    });

    res.json({
      success: true,
      message: `${amount} SMS credits added successfully`,
      data: {
        madrasa_id: madrasa.id,
        madrasa_name: madrasa.name,
        sms_balance: madrasa.sms_balance
      }
    });
  } catch (error) {
    console.error('Error adding SMS balance:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding SMS balance',
      error: error.message
    });
  }
});

// POST /api/sms-balance/deduct - Deduct from SMS balance (Internal use)
router.post('/deduct', authenticateToken, madrasaContext, [
  body('madrasa_id').isInt({ min: 1 }).withMessage('Valid madrasa ID is required'),
  body('amount').isInt({ min: 1 }).withMessage('Amount must be a positive integer'),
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

    const { madrasa_id, amount } = req.body;

    // Check current balance
    const currentMadrasa = await prisma.madrasa.findUnique({
      where: { id: parseInt(madrasa_id) },
      select: { sms_balance: true }
    });

    if (!currentMadrasa) {
      return res.status(404).json({
        success: false,
        message: 'Madrasa not found'
      });
    }

    if (currentMadrasa.sms_balance < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient SMS balance',
        current_balance: currentMadrasa.sms_balance,
        required: amount
      });
    }

    const madrasa = await prisma.madrasa.update({
      where: { id: parseInt(madrasa_id) },
      data: { 
        sms_balance: {
          decrement: parseInt(amount)
        }
      },
      select: {
        id: true,
        name: true,
        sms_balance: true
      }
    });

    res.json({
      success: true,
      message: `${amount} SMS credits deducted`,
      data: {
        madrasa_id: madrasa.id,
        madrasa_name: madrasa.name,
        sms_balance: madrasa.sms_balance
      }
    });
  } catch (error) {
    console.error('Error deducting SMS balance:', error);
    res.status(500).json({
      success: false,
      message: 'Error deducting SMS balance',
      error: error.message
    });
  }
});

// GET /api/sms-balance/all - Get all madrasas with their SMS balance (Super Admin only)
router.get('/all', authenticateToken, superAdminOnly, async (req, res) => {
  try {
    const madrasas = await prisma.madrasa.findMany({
      select: {
        id: true,
        name: true,
        sms_balance: true,
        is_active: true,
        subscription_plan: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    res.json({
      success: true,
      data: madrasas,
      count: madrasas.length
    });
  } catch (error) {
    console.error('Error fetching all SMS balances:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching SMS balances',
      error: error.message
    });
  }
});

module.exports = router;

