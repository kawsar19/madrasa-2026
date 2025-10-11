const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');

// Middleware to check if user is admin or principal
const adminOrPrincipal = (req, res, next) => {
  if (req.user.role === 'super_admin' || req.user.role === 'madrasa_principal') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'শুধুমাত্র অ্যাডমিন বা প্রিন্সিপাল এই কাজ করতে পারবেন'
    });
  }
};

// ==================== GET ALL GRADE SETTINGS ====================
// GET /api/grade-settings
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { role, madrasa_id } = req.user;

    // Super admin can view any madrasa's settings with query param
    const madrasaIdToQuery = role === 'super_admin' && req.query.madrasa_id 
      ? parseInt(req.query.madrasa_id) 
      : madrasa_id;

    const gradeSettings = await prisma.gradeSetting.findMany({
      where: {
        madrasa_id: madrasaIdToQuery,
        is_active: true
      },
      orderBy: {
        display_order: 'asc'
      }
    });

    res.json({
      success: true,
      data: gradeSettings
    });
  } catch (error) {
    console.error('Error fetching grade settings:', error);
    res.status(500).json({
      success: false,
      message: 'গ্রেড সেটিংস লোড করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// ==================== CREATE GRADE SETTING ====================
// POST /api/grade-settings
router.post('/', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const { grade_name, min_percentage, max_percentage, grade_point, display_order } = req.body;
    const { role, madrasa_id } = req.user;

    // Validation
    if (!grade_name || min_percentage === undefined || max_percentage === undefined || !display_order) {
      return res.status(400).json({
        success: false,
        message: 'সকল আবশ্যক তথ্য প্রদান করুন'
      });
    }

    // Check if percentage range is valid
    if (parseFloat(min_percentage) >= parseFloat(max_percentage)) {
      return res.status(400).json({
        success: false,
        message: 'সর্বনিম্ন শতাংশ অবশ্যই সর্বোচ্চ শতাংশের চেয়ে কম হতে হবে'
      });
    }

    const gradeSetting = await prisma.gradeSetting.create({
      data: {
        madrasa_id,
        grade_name,
        min_percentage: parseFloat(min_percentage),
        max_percentage: parseFloat(max_percentage),
        grade_point: grade_point ? parseFloat(grade_point) : null,
        display_order: parseInt(display_order),
        is_active: true
      }
    });

    res.status(201).json({
      success: true,
      message: 'গ্রেড সেটিং সফলভাবে তৈরি করা হয়েছে',
      data: gradeSetting
    });
  } catch (error) {
    console.error('Error creating grade setting:', error);
    res.status(500).json({
      success: false,
      message: 'গ্রেড সেটিং তৈরি করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// ==================== UPDATE GRADE SETTING ====================
// PUT /api/grade-settings/:id
router.put('/:id', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;
    const { grade_name, min_percentage, max_percentage, grade_point, display_order } = req.body;
    const { madrasa_id } = req.user;

    // Check if grade setting exists and belongs to madrasa
    const existing = await prisma.gradeSetting.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'গ্রেড সেটিং পাওয়া যায়নি'
      });
    }

    if (existing.madrasa_id !== madrasa_id && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'আপনার এই গ্রেড সেটিং সম্পাদনা করার অনুমতি নেই'
      });
    }

    // Validate percentage range
    if (min_percentage !== undefined && max_percentage !== undefined) {
      if (parseFloat(min_percentage) >= parseFloat(max_percentage)) {
        return res.status(400).json({
          success: false,
          message: 'সর্বনিম্ন শতাংশ অবশ্যই সর্বোচ্চ শতাংশের চেয়ে কম হতে হবে'
        });
      }
    }

    const gradeSetting = await prisma.gradeSetting.update({
      where: { id: parseInt(id) },
      data: {
        ...(grade_name && { grade_name }),
        ...(min_percentage !== undefined && { min_percentage: parseFloat(min_percentage) }),
        ...(max_percentage !== undefined && { max_percentage: parseFloat(max_percentage) }),
        ...(grade_point !== undefined && { grade_point: grade_point ? parseFloat(grade_point) : null }),
        ...(display_order && { display_order: parseInt(display_order) })
      }
    });

    res.json({
      success: true,
      message: 'গ্রেড সেটিং সফলভাবে আপডেট করা হয়েছে',
      data: gradeSetting
    });
  } catch (error) {
    console.error('Error updating grade setting:', error);
    res.status(500).json({
      success: false,
      message: 'গ্রেড সেটিং আপডেট করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// ==================== DELETE GRADE SETTING ====================
// DELETE /api/grade-settings/:id
router.delete('/:id', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;
    const { madrasa_id } = req.user;

    // Check if grade setting exists and belongs to madrasa
    const existing = await prisma.gradeSetting.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'গ্রেড সেটিং পাওয়া যায়নি'
      });
    }

    if (existing.madrasa_id !== madrasa_id && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'আপনার এই গ্রেড সেটিং মুছে ফেলার অনুমতি নেই'
      });
    }

    // Soft delete
    await prisma.gradeSetting.update({
      where: { id: parseInt(id) },
      data: { is_active: false }
    });

    res.json({
      success: true,
      message: 'গ্রেড সেটিং মুছে ফেলা হয়েছে'
    });
  } catch (error) {
    console.error('Error deleting grade setting:', error);
    res.status(500).json({
      success: false,
      message: 'গ্রেড সেটিং মুছে ফেলতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// ==================== SET DEFAULT GRADES ====================
// POST /api/grade-settings/set-default/:system
// system: 'general', 'aliya', 'qawmi'
router.post('/set-default/:system', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const { system } = req.params;
    const { madrasa_id } = req.user;

    // Default grade configurations
    const gradeConfigs = {
      general: [
        { grade_name: 'A+', min_percentage: 80, max_percentage: 100, grade_point: 5.00, display_order: 1 },
        { grade_name: 'A', min_percentage: 70, max_percentage: 79.99, grade_point: 4.00, display_order: 2 },
        { grade_name: 'A-', min_percentage: 60, max_percentage: 69.99, grade_point: 3.50, display_order: 3 },
        { grade_name: 'B', min_percentage: 50, max_percentage: 59.99, grade_point: 3.00, display_order: 4 },
        { grade_name: 'C', min_percentage: 40, max_percentage: 49.99, grade_point: 2.00, display_order: 5 },
        { grade_name: 'D', min_percentage: 33, max_percentage: 39.99, grade_point: 1.00, display_order: 6 },
        { grade_name: 'F', min_percentage: 0, max_percentage: 32.99, grade_point: 0.00, display_order: 7 }
      ],
      aliya: [
        { grade_name: 'A+', min_percentage: 80, max_percentage: 100, grade_point: 5.00, display_order: 1 },
        { grade_name: 'A', min_percentage: 70, max_percentage: 79.99, grade_point: 4.00, display_order: 2 },
        { grade_name: 'A-', min_percentage: 60, max_percentage: 69.99, grade_point: 3.50, display_order: 3 },
        { grade_name: 'B', min_percentage: 50, max_percentage: 59.99, grade_point: 3.00, display_order: 4 },
        { grade_name: 'C', min_percentage: 40, max_percentage: 49.99, grade_point: 2.00, display_order: 5 },
        { grade_name: 'D', min_percentage: 33, max_percentage: 39.99, grade_point: 1.00, display_order: 6 },
        { grade_name: 'F', min_percentage: 0, max_percentage: 32.99, grade_point: 0.00, display_order: 7 }
      ],
      qawmi: [
        { grade_name: 'ممتاز (Mumtaz)', min_percentage: 80, max_percentage: 100, grade_point: null, display_order: 1 },
        { grade_name: 'جيد جداً (Jayyid Jiddan)', min_percentage: 70, max_percentage: 79.99, grade_point: null, display_order: 2 },
        { grade_name: 'جيد (Jayyid)', min_percentage: 60, max_percentage: 69.99, grade_point: null, display_order: 3 },
        { grade_name: 'مقبول (Maqbul)', min_percentage: 50, max_percentage: 59.99, grade_point: null, display_order: 4 },
        { grade_name: 'راسب (Rasib)', min_percentage: 0, max_percentage: 49.99, grade_point: null, display_order: 5 }
      ]
    };

    if (!gradeConfigs[system]) {
      return res.status(400).json({
        success: false,
        message: 'অবৈধ সিস্টেম। general, aliya বা qawmi ব্যবহার করুন'
      });
    }

    // Delete existing grades for this madrasa
    await prisma.gradeSetting.deleteMany({
      where: { madrasa_id }
    });

    // Create new grades
    const grades = await prisma.gradeSetting.createMany({
      data: gradeConfigs[system].map(grade => ({
        ...grade,
        madrasa_id
      }))
    });

    res.json({
      success: true,
      message: `${system} সিস্টেমের গ্রেড সফলভাবে সেট করা হয়েছে`,
      data: { count: grades.count }
    });
  } catch (error) {
    console.error('Error setting default grades:', error);
    res.status(500).json({
      success: false,
      message: 'ডিফল্ট গ্রেড সেট করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

module.exports = router;

