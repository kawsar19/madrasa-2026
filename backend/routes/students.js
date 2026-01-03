const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const Student = require('../models/Student');
const { prisma } = require('../config/prisma');
const { authenticateToken, teacherOrHigher, madrasaContext } = require('../middleware/auth');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/profiles';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'student-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept only image files
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});

// Validation middleware for create
const validateCreateStudent = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').optional({ checkFalsy: true }).trim(),
  body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Gender must be male, female, or other'),
  body('madrasa_id').optional().isInt().withMessage('Madrasa ID must be a number'),
  body('age').optional().isInt({ min: 1, max: 100 }).withMessage('Age must be between 1 and 100')
];

// Validation middleware for update
const validateUpdateStudent = [
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').optional({ checkFalsy: true }).trim(),
  body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Gender must be male, female, or other'),
  body('madrasa_id').optional().isInt().withMessage('Madrasa ID must be a number'),
  body('age').optional().isInt({ min: 1, max: 100 }).withMessage('Age must be between 1 and 100')
];

// GET /api/students - Get all students with pagination and filters
router.get('/', authenticateToken, teacherOrHigher, madrasaContext, async (req, res) => {
  try {
    const { 
      madrasa_id, 
      search, 
      page = 1, 
      limit = 10, 
      class_id, 
      gender, 
      district 
    } = req.query;
    
    // For non-super_admin users, restrict to their madrasa
    const userMadrasaId = req.user.role === 'super_admin' ? madrasa_id : req.user.madrasa_id;
    
    // Build options object
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      class_id,
      gender,
      district
    };

    let result;
    if (search) {
      result = await Student.search(search, userMadrasaId, options);
    } else if (userMadrasaId) {
      result = await Student.findByMadrasa(userMadrasaId, options);
    } else {
      result = await Student.findAll(options);
    }
    
    res.json({
      success: true,
      data: result.students,
      count: result.students.length,
      pagination: result.pagination
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching students',
      error: error.message
    });
  }
});

// GET /api/students/class/:classId - Get students by class
router.get('/class/:classId', authenticateToken, teacherOrHigher, madrasaContext, async (req, res) => {
  try {
    const { classId } = req.params;
    const { 
      page = 1, 
      limit = 10, 
      search,
      gender,
      district
    } = req.query;
    
    // For non-super_admin users, restrict to their madrasa
    const userMadrasaId = req.user.madrasa_id;
    
    // Build options object
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      class_id: classId,
      gender,
      district
    };

    let result;
    if (search) {
      result = await Student.search(search, userMadrasaId, options);
    } else {
      result = await Student.findByMadrasa(userMadrasaId, options);
    }
    
    res.json({
      success: true,
      data: result.students,
      count: result.students.length,
      pagination: result.pagination,
      class_id: parseInt(classId)
    });
  } catch (error) {
    console.error('Error fetching students by class:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching students by class',
      error: error.message
    });
  }
});

// GET /api/students/stats - Get student statistics
router.get('/stats', authenticateToken, teacherOrHigher, madrasaContext, async (req, res) => {
  try {
    const { madrasa_id } = req.query;
    // For non-super_admin users, restrict to their madrasa
    const userMadrasaId = req.user.role === 'super_admin' ? madrasa_id : req.user.madrasa_id;
    const stats = await Student.getStats(userMadrasaId);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching student stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching student statistics',
      error: error.message
    });
  }
});

// GET /api/students/:id - Get student by ID
router.get('/:id', authenticateToken, teacherOrHigher, madrasaContext, async (req, res) => {
  try {
    const { id } = req.params;
    const student = await Student.findById(id);
    
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }
    
    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    console.error('Error fetching student:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching student',
      error: error.message
    });
  }
});

// GET /api/students/:id/enrollments - Get student enrollments
router.get('/:id/enrollments', authenticateToken, teacherOrHigher, madrasaContext, async (req, res) => {
  try {
    const { id } = req.params;
    const enrollments = await Student.getEnrollments(id);
    
    res.json({
      success: true,
      data: enrollments,
      count: enrollments.length
    });
  } catch (error) {
    console.error('Error fetching student enrollments:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching student enrollments',
      error: error.message
    });
  }
});

// POST /api/students - Create new student
router.post('/', authenticateToken, teacherOrHigher, madrasaContext, validateCreateStudent, async (req, res) => {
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
      email,
      password,
      phone,
      madrasa_id,
      age,
      father_name,
      mother_name,
      village,
      union,
      upozilla,
      district,
      gender,
      birth_certificate_number
    } = req.body;

    // For non-super_admin users, use their madrasa_id
    const finalMadrasaId = req.user.role === 'super_admin' ? madrasa_id : req.user.madrasa_id;

    // Ensure madrasa_id is not null
    if (!finalMadrasaId) {
      return res.status(400).json({
        success: false,
        message: 'Madrasa ID is required. Please ensure you are assigned to a madrasa.'
      });
    }

    // Check if email already exists
    const existingStudent = await Student.findByEmail(email);
    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }

    const student = await Student.create({
      name,
      email,
      password,
      phone,
      madrasa_id: finalMadrasaId,
      age,
      father_name,
      mother_name,
      village,
      union,
      upozilla,
      district,
      gender,
      birth_certificate_number
    });

    res.status(201).json({
      success: true,
      data: student,
      message: 'Student created successfully'
    });
  } catch (error) {
    console.error('Error creating student:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating student',
      error: error.message
    });
  }
});

// POST /api/students/:id/enroll - Enroll student in class
router.post('/:id/enroll', authenticateToken, teacherOrHigher, madrasaContext, [
  body('class_id').isInt().withMessage('Class ID is required and must be a number')
], async (req, res) => {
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
    const { class_id } = req.body;

    // Check if student exists
    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const enrollment = await Student.enrollInClass(id, class_id);

    res.status(201).json({
      success: true,
      data: enrollment,
      message: 'Student enrolled successfully'
    });
  } catch (error) {
    console.error('Error enrolling student:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error enrolling student',
      error: error.message
    });
  }
});

// PUT /api/students/:id - Update student
router.put('/:id', authenticateToken, teacherOrHigher, madrasaContext, validateUpdateStudent, async (req, res) => {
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
      email,
      phone,
      madrasa_id,
      age,
      father_name,
      mother_name,
      village,
      union,
      upozilla,
      district,
      gender,
      birth_certificate_number,
      is_active
    } = req.body;

    // Check if student exists
    const existingStudent = await Student.findById(id);
    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Check if email is being changed and already exists
    if (email && email !== existingStudent.email) {
      const emailExists = await Student.findByEmail(email);
      if (emailExists) {
        return res.status(409).json({
          success: false,
          message: 'Email already exists'
        });
      }
    }

    const student = await Student.update(id, {
      name,
      email,
      phone,
      madrasa_id,
      age,
      father_name,
      mother_name,
      village,
      union,
      upozilla,
      district,
      gender,
      birth_certificate_number,
      is_active
    });

    res.json({
      success: true,
      data: student,
      message: 'Student updated successfully'
    });
  } catch (error) {
    console.error('Error updating student:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating student',
      error: error.message
    });
  }
});

// PATCH /api/students/:id/activate - Activate student
router.patch('/:id/activate', authenticateToken, teacherOrHigher, madrasaContext, async (req, res) => {
  try {
    const { id } = req.params;
    
    const student = await Student.activate(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }
    
    res.json({
      success: true,
      data: student,
      message: 'Student activated successfully'
    });
  } catch (error) {
    console.error('Error activating student:', error);
    res.status(500).json({
      success: false,
      message: 'Error activating student',
      error: error.message
    });
  }
});

// PATCH /api/students/:id/deactivate - Deactivate student
router.patch('/:id/deactivate', authenticateToken, teacherOrHigher, madrasaContext, async (req, res) => {
  try {
    const { id } = req.params;
    
    const student = await Student.deactivate(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }
    
    res.json({
      success: true,
      data: student,
      message: 'Student deactivated successfully'
    });
  } catch (error) {
    console.error('Error deactivating student:', error);
    res.status(500).json({
      success: false,
      message: 'Error deactivating student',
      error: error.message
    });
  }
});

// DELETE /api/students/:id - Delete student
router.delete('/:id', authenticateToken, teacherOrHigher, madrasaContext, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if student exists
    const existingStudent = await Student.findById(id);
    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }
    
    await Student.delete(id);
    
    res.json({
      success: true,
      message: 'Student deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting student',
      error: error.message
    });
  }
});

// POST /api/students/:id/upload-profile - Upload profile picture only
router.post('/:id/upload-profile', authenticateToken, teacherOrHigher, upload.single('profile_picture'), async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Check if student exists
    const existingStudent = await prisma.user.findUnique({
      where: { 
        id: parseInt(id),
        role: 'student'
      }
    });

    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Check permissions
    if (user.role !== 'super_admin' && user.madrasa_id !== existingStudent.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa'
      });
    }

    // Delete old profile picture if exists
    if (existingStudent.profile_picture) {
      const oldImagePath = path.join('uploads/profiles', existingStudent.profile_picture);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
    }

    // Update student with new profile picture
    const student = await prisma.user.update({
      where: { id: parseInt(id) },
      data: {
        profile_picture: req.file.filename
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        profile_picture: true,
        is_active: true,
        father_name: true,
        mother_name: true,
        village: true,
        union: true,
        upozilla: true,
        district: true,
        gender: true,
        birth_certificate_number: true,
        created_at: true,
        updated_at: true
      }
    });

    res.json({
      success: true,
      message: 'Profile picture uploaded successfully',
      data: student
    });
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading profile picture',
      error: error.message
    });
  }
});

module.exports = router;
