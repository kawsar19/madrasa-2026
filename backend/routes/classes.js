const express = require('express');
const { body, validationResult } = require('express-validator');
const Class = require('../models/Class');
const User = require('../models/User');
const { authenticateToken, adminOrPrincipal, teacherOrHigher } = require('../middleware/auth');
const router = express.Router();

// Validation rules
const classValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Class name must be at least 2 characters'),
  body('description').optional().trim(),
  body('teacher_id').optional().isInt().withMessage('Teacher ID must be a valid integer'),
  body('start_date').optional().isISO8601().withMessage('Start date must be a valid date'),
  body('end_date').optional().isISO8601().withMessage('End date must be a valid date'),
  body('is_past_class').optional().isBoolean().withMessage('Is past class must be a boolean')
];

// Helper function to check madrasa access
const checkMadrasaAccess = (req, madrasa_id) => {
  if (req.user.role === 'super_admin') {
    return true;
  }
  return req.user.madrasa_id === parseInt(madrasa_id);
};

// GET /api/classes - Get all classes for user's madrasa
router.get('/', authenticateToken, async (req, res) => {
  try {
    const madrasaId = req.user.role === 'super_admin' 
      ? req.query.madrasa_id 
      : req.user.madrasa_id;

    if (!madrasaId) {
      return res.status(400).json({
        success: false,
        message: 'Madrasa ID is required'
      });
    }

    const classes = await Class.findByMadrasa(madrasaId);
    res.json({
      success: true,
      data: classes,
      count: classes.length
    });
  } catch (error) {
    console.error('Error fetching classes:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching classes',
      error: error.message
    });
  }
});

// GET /api/classes/search - Search classes
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { q } = req.query;
    const madrasaId = req.user.role === 'super_admin' 
      ? req.query.madrasa_id 
      : req.user.madrasa_id;

    if (!madrasaId) {
      return res.status(400).json({
        success: false,
        message: 'Madrasa ID is required'
      });
    }

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const classes = await Class.search(madrasaId, q);
    res.json({
      success: true,
      data: classes,
      count: classes.length,
      query: q
    });
  } catch (error) {
    console.error('Error searching classes:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching classes',
      error: error.message
    });
  }
});

// GET /api/classes/stats - Get class statistics
router.get('/stats', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const madrasaId = req.user.role === 'super_admin' 
      ? req.query.madrasa_id 
      : req.user.madrasa_id;

    if (!madrasaId) {
      return res.status(400).json({
        success: false,
        message: 'Madrasa ID is required'
      });
    }

    const stats = await Class.getMadrasaStats(madrasaId);
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching class stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching class stats',
      error: error.message
    });
  }
});

// POST /api/classes - Create new class (Principal or Admin)
router.post('/', authenticateToken, adminOrPrincipal, classValidation, async (req, res) => {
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

    const { name, description, teacher_id, start_date, end_date, is_past_class } = req.body;
    
    // Use user's madrasa_id (unless super_admin)
    const madrasaId = req.user.role === 'super_admin' && req.body.madrasa_id
      ? req.body.madrasa_id
      : req.user.madrasa_id;

    if (!madrasaId) {
      return res.status(400).json({
        success: false,
        message: 'Madrasa ID is required'
      });
    }

    // If teacher_id is provided, verify the teacher belongs to the same madrasa
    if (teacher_id) {
      const teacher = await User.findById(teacher_id);
      if (!teacher) {
        return res.status(404).json({
          success: false,
          message: 'Teacher not found'
        });
      }

      if (teacher.role !== 'teacher') {
        return res.status(400).json({
          success: false,
          message: 'Selected user is not a teacher'
        });
      }

      if (teacher.madrasa_id !== parseInt(madrasaId)) {
        return res.status(403).json({
          success: false,
          message: 'Teacher belongs to a different madrasa'
        });
      }
    }

    const newClass = await Class.create({
      name,
      description,
      teacher_id,
      madrasa_id: madrasaId,
      start_date,
      end_date,
      is_past_class
    });

    res.status(201).json({
      success: true,
      message: 'Class created successfully',
      data: newClass
    });
  } catch (error) {
    console.error('Error creating class:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating class',
      error: error.message
    });
  }
});

// GET /api/classes/:id - Get class by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const classData = await Class.findById(id);

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Check madrasa access
    if (!checkMadrasaAccess(req, classData.madrasa_id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    res.json({
      success: true,
      data: classData
    });
  } catch (error) {
    console.error('Error fetching class:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching class',
      error: error.message
    });
  }
});

// GET /api/classes/:id/students - Get class with enrolled students
router.get('/:id/students', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const classData = await Class.findByIdWithStudents(id);

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Check madrasa access
    if (!checkMadrasaAccess(req, classData.madrasa_id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    res.json({
      success: true,
      data: classData
    });
  } catch (error) {
    console.error('Error fetching class with students:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching class with students',
      error: error.message
    });
  }
});

// GET /api/classes/:id/enrollment-count - Get enrollment count
router.get('/:id/enrollment-count', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const classData = await Class.findById(id);

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Check madrasa access
    if (!checkMadrasaAccess(req, classData.madrasa_id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    const enrollmentData = await Class.getEnrollmentCount(id);
    res.json({
      success: true,
      data: enrollmentData
    });
  } catch (error) {
    console.error('Error fetching enrollment count:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching enrollment count',
      error: error.message
    });
  }
});

// PUT /api/classes/:id - Update class (Principal or Admin)
router.put('/:id', authenticateToken, adminOrPrincipal, classValidation, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if class exists and user has access
    const existingClass = await Class.findById(id);
    if (!existingClass) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Check madrasa access
    if (!checkMadrasaAccess(req, existingClass.madrasa_id)) {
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

    const { name, description, teacher_id, start_date, end_date, is_past_class, is_active } = req.body;

    // If teacher_id is provided, verify the teacher
    if (teacher_id) {
      const teacher = await User.findById(teacher_id);
      if (!teacher) {
        return res.status(404).json({
          success: false,
          message: 'Teacher not found'
        });
      }

      if (teacher.role !== 'teacher') {
        return res.status(400).json({
          success: false,
          message: 'Selected user is not a teacher'
        });
      }

      if (teacher.madrasa_id !== existingClass.madrasa_id) {
        return res.status(403).json({
          success: false,
          message: 'Teacher belongs to a different madrasa'
        });
      }
    }

    const updatedClass = await Class.update(id, {
      name,
      description,
      teacher_id,
      start_date,
      end_date,
      is_past_class,
      is_active: is_active !== undefined ? is_active : existingClass.is_active
    });

    res.json({
      success: true,
      message: 'Class updated successfully',
      data: updatedClass
    });
  } catch (error) {
    console.error('Error updating class:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating class',
      error: error.message
    });
  }
});

// PUT /api/classes/:id/assign-teacher - Assign teacher to class
router.put('/:id/assign-teacher', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;
    const { teacher_id } = req.body;

    if (!teacher_id) {
      return res.status(400).json({
        success: false,
        message: 'Teacher ID is required'
      });
    }

    // Check if class exists and user has access
    const existingClass = await Class.findById(id);
    if (!existingClass) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Check madrasa access
    if (!checkMadrasaAccess(req, existingClass.madrasa_id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    // Verify teacher
    const teacher = await User.findById(teacher_id);
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    if (teacher.role !== 'teacher') {
      return res.status(400).json({
        success: false,
        message: 'Selected user is not a teacher'
      });
    }

    if (teacher.madrasa_id !== existingClass.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Teacher belongs to a different madrasa'
      });
    }

    const updatedClass = await Class.assignTeacher(id, teacher_id);

    res.json({
      success: true,
      message: 'Teacher assigned successfully',
      data: updatedClass
    });
  } catch (error) {
    console.error('Error assigning teacher:', error);
    res.status(500).json({
      success: false,
      message: 'Error assigning teacher',
      error: error.message
    });
  }
});

// DELETE /api/classes/:id - Deactivate class (Principal or Admin)
router.delete('/:id', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if class exists and user has access
    const existingClass = await Class.findById(id);
    if (!existingClass) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Check madrasa access
    if (!checkMadrasaAccess(req, existingClass.madrasa_id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    const deactivatedClass = await Class.deactivate(id);

    res.json({
      success: true,
      message: 'Class deactivated successfully',
      data: deactivatedClass
    });
  } catch (error) {
    console.error('Error deactivating class:', error);
    res.status(500).json({
      success: false,
      message: 'Error deactivating class',
      error: error.message
    });
  }
});

// PUT /api/classes/:id/activate - Activate class
router.put('/:id/activate', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if class exists and user has access
    const existingClass = await Class.findById(id);
    if (!existingClass) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    // Check madrasa access
    if (!checkMadrasaAccess(req, existingClass.madrasa_id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    const activatedClass = await Class.activate(id);

    res.json({
      success: true,
      message: 'Class activated successfully',
      data: activatedClass
    });
  } catch (error) {
    console.error('Error activating class:', error);
    res.status(500).json({
      success: false,
      message: 'Error activating class',
      error: error.message
    });
  }
});

module.exports = router;

