const express = require('express');
const { body, validationResult } = require('express-validator');
const smsService = require('../services/smsService');
const Donor = require('../models/Donor');
const { prisma } = require('../config/prisma');
const { authenticateToken, adminOrPrincipal, teacherOrHigher, madrasaContext } = require('../middleware/auth');
const router = express.Router();

// Validation middleware
const validateSMS = [
  body('message').notEmpty().withMessage('Message is required'),
  body('recipient_ids').optional().isArray().withMessage('Recipient IDs must be an array'),
  body('mobile').optional().isMobilePhone('any').withMessage('Valid mobile number is required'),
];

// POST /api/sms/send-to-donors - Send SMS to specific donors
router.post('/send-to-donors', authenticateToken, adminOrPrincipal, madrasaContext, validateSMS, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { recipient_ids, message, template_id } = req.body;

    if (!recipient_ids || recipient_ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one donor must be selected'
      });
    }

    // Check SMS balance first
    const madrasa = await prisma.madrasa.findUnique({
      where: { id: req.user.madrasa_id },
      select: { sms_balance: true, name: true }
    });

    if (!madrasa) {
      return res.status(404).json({
        success: false,
        message: 'Madrasa not found'
      });
    }

    // Count recipients with valid phone numbers
    const donors = await prisma.donor.findMany({
      where: {
        id: { in: recipient_ids.map(id => parseInt(id)) },
        madrasa_id: req.user.madrasa_id,
        is_active: true
      },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        donation_amount: true,
        donation_date: true,
        address: true,
        madrasa_id: true,
        madrasa: {
          select: {
            name: true
          }
        }
      }
    });

    if (donors.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No donors found'
      });
    }

    const validPhoneCount = donors.filter(d => d.phone).length;

    if (madrasa.sms_balance < validPhoneCount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient SMS balance',
        current_balance: madrasa.sms_balance,
        required: validPhoneCount
      });
    }

    // Send SMS to donors
    const result = await smsService.sendToDonors(donors, message);

    // Save SMS history
    const smsHistoryRecords = result.results.map(r => ({
      recipient_type: 'donor',
      recipient_id: r.donor_id,
      recipient_name: r.donor_name,
      mobile: r.mobile || 'N/A',
      message,
      template_id: template_id ? parseInt(template_id) : null,
      status: r.status,
      status_message: r.statusText,
      madrasa_id: req.user.madrasa_id,
      sent_by: req.user.id,
    }));

    await prisma.sMSHistory.createMany({
      data: smsHistoryRecords
    });

    // Deduct SMS balance (only for successfully sent messages)
    if (result.success > 0) {
      await prisma.madrasa.update({
        where: { id: req.user.madrasa_id },
        data: {
          sms_balance: {
            decrement: result.success
          }
        }
      });
    }

    res.json({
      success: true,
      data: result,
      message: `SMS sent to ${result.success} out of ${result.total} donors`,
      remaining_balance: madrasa.sms_balance - result.success
    });
  } catch (error) {
    console.error('Error sending SMS to donors:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending SMS',
      error: error.message
    });
  }
});

// POST /api/sms/send-to-students - Send SMS to specific students
router.post('/send-to-students', authenticateToken, teacherOrHigher, madrasaContext, validateSMS, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { recipient_ids, message, template_id } = req.body;

    if (!recipient_ids || recipient_ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one student must be selected'
      });
    }

    // Check SMS balance first
    const madrasa = await prisma.madrasa.findUnique({
      where: { id: req.user.madrasa_id },
      select: { sms_balance: true, name: true }
    });

    if (!madrasa) {
      return res.status(404).json({
        success: false,
        message: 'Madrasa not found'
      });
    }

    // Get students
    const students = await prisma.user.findMany({
      where: {
        id: { in: recipient_ids.map(id => parseInt(id)) },
        role: 'student',
        madrasa_id: req.user.madrasa_id,
        is_active: true
      },
      select: {
        id: true,
        name: true,
        phone: true,
        madrasa_id: true
      }
    });

    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No students found'
      });
    }

    const validPhoneCount = students.filter(s => s.phone).length;

    if (madrasa.sms_balance < validPhoneCount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient SMS balance',
        current_balance: madrasa.sms_balance,
        required: validPhoneCount
      });
    }

    // Send SMS to students
    const result = await smsService.sendToStudents(students, message);

    // Save SMS history
    const smsHistoryRecords = result.results.map(r => ({
      recipient_type: 'student',
      recipient_id: r.student_id,
      recipient_name: r.student_name,
      mobile: r.mobile || 'N/A',
      message,
      template_id: template_id ? parseInt(template_id) : null,
      status: r.status,
      status_message: r.statusText,
      madrasa_id: req.user.madrasa_id,
      sent_by: req.user.id,
    }));

    await prisma.sMSHistory.createMany({
      data: smsHistoryRecords
    });

    // Deduct SMS balance (only for successfully sent messages)
    if (result.success > 0) {
      await prisma.madrasa.update({
        where: { id: req.user.madrasa_id },
        data: {
          sms_balance: {
            decrement: result.success
          }
        }
      });
    }

    res.json({
      success: true,
      data: result,
      message: `SMS sent to ${result.success} out of ${result.total} students`,
      remaining_balance: madrasa.sms_balance - result.success
    });
  } catch (error) {
    console.error('Error sending SMS to students:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending SMS',
      error: error.message
    });
  }
});

// POST /api/sms/send-custom - Send SMS to custom number
router.post('/send-custom', authenticateToken, adminOrPrincipal, madrasaContext, [
  body('mobile').notEmpty().withMessage('Mobile number is required'),
  body('message').notEmpty().withMessage('Message is required'),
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

    const { mobile, message, recipient_name, template_id } = req.body;

    // Send SMS
    const result = await smsService.sendSMS(mobile, message);

    // Save SMS history
    await prisma.sMSHistory.create({
      data: {
        recipient_type: 'custom',
        recipient_id: null,
        recipient_name: recipient_name || null,
        mobile: result.mobile,
        message,
        template_id: template_id ? parseInt(template_id) : null,
        status: result.status,
        status_message: result.statusText,
        madrasa_id: req.user.madrasa_id,
        sent_by: req.user.id,
      }
    });

    res.json({
      success: result.success,
      data: result,
      message: result.statusText
    });
  } catch (error) {
    console.error('Error sending custom SMS:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending SMS',
      error: error.message
    });
  }
});

// GET /api/sms/history - Get SMS history
router.get('/history', authenticateToken, adminOrPrincipal, madrasaContext, async (req, res) => {
  try {
    const { page = 1, limit = 20, recipient_type, status } = req.query;

    const where = {
      madrasa_id: req.user.madrasa_id
    };

    if (recipient_type) {
      where.recipient_type = recipient_type;
    }

    if (status !== undefined) {
      where.status = parseInt(status);
    }

    const skip = (page - 1) * limit;
    const take = parseInt(limit);

    const [history, total] = await Promise.all([
      prisma.sMSHistory.findMany({
        where,
        skip,
        take,
        orderBy: {
          sent_at: 'desc'
        }
      }),
      prisma.sMSHistory.count({ where })
    ]);

    res.json({
      success: true,
      data: history,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching SMS history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching SMS history',
      error: error.message
    });
  }
});

// GET /api/sms/stats - Get SMS statistics
router.get('/stats', authenticateToken, adminOrPrincipal, madrasaContext, async (req, res) => {
  try {
    const totalSent = await prisma.sMSHistory.count({
      where: { madrasa_id: req.user.madrasa_id }
    });

    const delivered = await prisma.sMSHistory.count({
      where: { madrasa_id: req.user.madrasa_id, status: 0 }
    });

    const failed = await prisma.sMSHistory.count({
      where: { madrasa_id: req.user.madrasa_id, status: { not: 0 } }
    });

    const byType = await prisma.sMSHistory.groupBy({
      by: ['recipient_type'],
      where: { madrasa_id: req.user.madrasa_id },
      _count: true
    });

    res.json({
      success: true,
      data: {
        total_sent: totalSent,
        delivered,
        failed,
        success_rate: totalSent > 0 ? ((delivered / totalSent) * 100).toFixed(2) : 0,
        by_type: byType
      }
    });
  } catch (error) {
    console.error('Error fetching SMS stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching SMS statistics',
      error: error.message
    });
  }
});

module.exports = router;

