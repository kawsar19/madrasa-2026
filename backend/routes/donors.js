const express = require('express');
const { body, validationResult } = require('express-validator');
const Donor = require('../models/Donor');
const DonationHistory = require('../models/DonationHistory');
const { authenticateToken, adminOrPrincipal, madrasaContext } = require('../middleware/auth');
const router = express.Router();

// Validation middleware for create
const validateCreateDonor = [
  body('name').notEmpty().withMessage('Name is required'),
  body('phone').optional({ checkFalsy: true }).trim(),
  body('email').optional({ checkFalsy: true }).isEmail().withMessage('Valid email is required'),
  body('donation_amount').optional({ checkFalsy: true }),
  body('madrasa_id').optional().isInt().withMessage('Madrasa ID must be a number')
];

// Validation middleware for update
const validateUpdateDonor = [
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('phone').optional({ checkFalsy: true }).trim(),
  body('email').optional({ checkFalsy: true }).isEmail().withMessage('Valid email is required'),
  body('donation_amount').optional({ checkFalsy: true }),
];

// Validation middleware for donation history
const validateDonation = [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount is required and must be positive'),
  body('donation_date').optional().isISO8601().withMessage('Valid date is required'),
  body('payment_method').optional().trim(),
  body('receipt_number').optional().trim(),
  body('notes').optional().trim(),
];

// GET /api/donors - Get all donors with pagination and filters
router.get('/', authenticateToken, adminOrPrincipal, madrasaContext, async (req, res) => {
  try {
    const { 
      madrasa_id, 
      search, 
      page = 1, 
      limit = 10
    } = req.query;
    
    // For non-super_admin users, restrict to their madrasa
    const userMadrasaId = req.user.role === 'super_admin' ? madrasa_id : req.user.madrasa_id;
    
    // Build options object
    const options = {
      page: parseInt(page),
      limit: parseInt(limit)
    };

    let result;
    if (search) {
      result = await Donor.search(search, userMadrasaId, options);
    } else if (userMadrasaId) {
      result = await Donor.findByMadrasa(userMadrasaId, options);
    } else {
      result = await Donor.findAll(options);
    }
    
    res.json({
      success: true,
      data: result.donors,
      count: result.donors.length,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('Error fetching donors:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching donors',
      error: error.message
    });
  }
});

// GET /api/donors/stats - Get donor statistics
router.get('/stats', authenticateToken, adminOrPrincipal, madrasaContext, async (req, res) => {
  try {
    const { madrasa_id } = req.query;
    // For non-super_admin users, restrict to their madrasa
    const userMadrasaId = req.user.role === 'super_admin' ? madrasa_id : req.user.madrasa_id;
    const stats = await Donor.getStats(userMadrasaId);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching donor stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching donor statistics',
      error: error.message
    });
  }
});

// GET /api/donors/:id - Get donor by ID
router.get('/:id', authenticateToken, adminOrPrincipal, madrasaContext, async (req, res) => {
  try {
    const { id } = req.params;
    const donor = await Donor.findById(id);
    
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found'
      });
    }
    
    // Check if user has access to this donor's madrasa
    if (req.user.role !== 'super_admin' && donor.madrasa_id !== req.user.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    res.json({
      success: true,
      data: donor
    });
  } catch (error) {
    console.error('Error fetching donor:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching donor',
      error: error.message
    });
  }
});

// POST /api/donors - Create new donor
router.post('/', authenticateToken, adminOrPrincipal, madrasaContext, validateCreateDonor, async (req, res) => {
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

    const {
      name,
      phone,
      email,
      address,
      donation_amount,
      donation_date,
      notes,
      madrasa_id
    } = req.body;

    // For non-super_admin users, use their madrasa_id
    const finalMadrasaId = req.user.role === 'super_admin' ? madrasa_id : req.user.madrasa_id;

    if (!finalMadrasaId) {
      return res.status(400).json({
        success: false,
        message: 'Madrasa ID is required'
      });
    }

    const donor = await Donor.create({
      name,
      phone,
      email,
      address,
      donation_amount,
      donation_date,
      notes,
      madrasa_id: finalMadrasaId
    });

    res.status(201).json({
      success: true,
      data: donor,
      message: 'Donor created successfully'
    });
  } catch (error) {
    console.error('Error creating donor:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating donor',
      error: error.message
    });
  }
});

// PUT /api/donors/:id - Update donor
router.put('/:id', authenticateToken, adminOrPrincipal, madrasaContext, validateUpdateDonor, async (req, res) => {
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

    const { id } = req.params;
    const {
      name,
      phone,
      email,
      address,
      donation_amount,
      donation_date,
      notes,
      is_active
    } = req.body;

    // Check if donor exists
    const existingDonor = await Donor.findById(id);
    if (!existingDonor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found'
      });
    }

    // Check if user has access to this donor's madrasa
    if (req.user.role !== 'super_admin' && existingDonor.madrasa_id !== req.user.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const donor = await Donor.update(id, {
      name,
      phone,
      email,
      address,
      donation_amount,
      donation_date,
      notes,
      is_active
    });

    res.json({
      success: true,
      data: donor,
      message: 'Donor updated successfully'
    });
  } catch (error) {
    console.error('Error updating donor:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating donor',
      error: error.message
    });
  }
});

// PATCH /api/donors/:id/activate - Activate donor
router.patch('/:id/activate', authenticateToken, adminOrPrincipal, madrasaContext, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if donor exists
    const existingDonor = await Donor.findById(id);
    if (!existingDonor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found'
      });
    }

    // Check if user has access to this donor's madrasa
    if (req.user.role !== 'super_admin' && existingDonor.madrasa_id !== req.user.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    const donor = await Donor.activate(id);
    
    res.json({
      success: true,
      data: donor,
      message: 'Donor activated successfully'
    });
  } catch (error) {
    console.error('Error activating donor:', error);
    res.status(500).json({
      success: false,
      message: 'Error activating donor',
      error: error.message
    });
  }
});

// PATCH /api/donors/:id/deactivate - Deactivate donor
router.patch('/:id/deactivate', authenticateToken, adminOrPrincipal, madrasaContext, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if donor exists
    const existingDonor = await Donor.findById(id);
    if (!existingDonor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found'
      });
    }

    // Check if user has access to this donor's madrasa
    if (req.user.role !== 'super_admin' && existingDonor.madrasa_id !== req.user.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    const donor = await Donor.deactivate(id);
    
    res.json({
      success: true,
      data: donor,
      message: 'Donor deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating donor:', error);
    res.status(500).json({
      success: false,
      message: 'Error deactivating donor',
      error: error.message
    });
  }
});

// DELETE /api/donors/:id - Delete donor
router.delete('/:id', authenticateToken, adminOrPrincipal, madrasaContext, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if donor exists
    const existingDonor = await Donor.findById(id);
    if (!existingDonor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found'
      });
    }

    // Check if user has access to this donor's madrasa
    if (req.user.role !== 'super_admin' && existingDonor.madrasa_id !== req.user.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    await Donor.delete(id);
    
    res.json({
      success: true,
      message: 'Donor deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting donor:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting donor',
      error: error.message
    });
  }
});

// ==================== DONATION HISTORY ROUTES ====================

// GET /api/donors/:id/donations - Get donation history for a donor
router.get('/:id/donations', authenticateToken, adminOrPrincipal, madrasaContext, async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Check if donor exists and user has access
    const donor = await Donor.findById(id);
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found'
      });
    }

    if (req.user.role !== 'super_admin' && donor.madrasa_id !== req.user.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const result = await DonationHistory.findByDonor(id, { page, limit });

    res.json({
      success: true,
      data: result.donations,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('Error fetching donation history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching donation history',
      error: error.message
    });
  }
});

// GET /api/donors/:id/donations/stats - Get donation statistics for a donor
router.get('/:id/donations/stats', authenticateToken, adminOrPrincipal, madrasaContext, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if donor exists and user has access
    const donor = await Donor.findById(id);
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found'
      });
    }

    if (req.user.role !== 'super_admin' && donor.madrasa_id !== req.user.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const stats = await DonationHistory.getDonorStats(id);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching donation stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching donation statistics',
      error: error.message
    });
  }
});

// POST /api/donors/:id/donations - Add new donation for a donor
router.post('/:id/donations', authenticateToken, adminOrPrincipal, madrasaContext, validateDonation, async (req, res) => {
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
    const { amount, donation_date, payment_method, receipt_number, notes } = req.body;

    // Check if donor exists and user has access
    const donor = await Donor.findById(id);
    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found'
      });
    }

    if (req.user.role !== 'super_admin' && donor.madrasa_id !== req.user.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const donation = await DonationHistory.create({
      donor_id: id,
      amount,
      donation_date,
      payment_method,
      receipt_number,
      notes,
      created_by: req.user.id
    });

    res.status(201).json({
      success: true,
      data: donation,
      message: 'Donation added successfully'
    });
  } catch (error) {
    console.error('Error adding donation:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding donation',
      error: error.message
    });
  }
});

// PUT /api/donors/donations/:donationId - Update a donation record
router.put('/donations/:donationId', authenticateToken, adminOrPrincipal, madrasaContext, validateDonation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { donationId } = req.params;
    const { amount, donation_date, payment_method, receipt_number, notes } = req.body;

    // Check if donation exists and user has access
    const existingDonation = await DonationHistory.findById(donationId);
    if (!existingDonation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    if (req.user.role !== 'super_admin' && existingDonation.donor.madrasa_id !== req.user.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const donation = await DonationHistory.update(donationId, {
      amount,
      donation_date,
      payment_method,
      receipt_number,
      notes
    });

    res.json({
      success: true,
      data: donation,
      message: 'Donation updated successfully'
    });
  } catch (error) {
    console.error('Error updating donation:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating donation',
      error: error.message
    });
  }
});

// DELETE /api/donors/donations/:donationId - Delete a donation record
router.delete('/donations/:donationId', authenticateToken, adminOrPrincipal, madrasaContext, async (req, res) => {
  try {
    const { donationId } = req.params;

    // Check if donation exists and user has access
    const existingDonation = await DonationHistory.findById(donationId);
    if (!existingDonation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    if (req.user.role !== 'super_admin' && existingDonation.donor.madrasa_id !== req.user.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    await DonationHistory.delete(donationId);

    res.json({
      success: true,
      message: 'Donation deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting donation:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting donation',
      error: error.message
    });
  }
});

module.exports = router;

