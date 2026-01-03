const express = require('express');
const { body, validationResult } = require('express-validator');
const Subject = require('../models/Subject');
const Class = require('../models/Class');
const User = require('../models/User');
const { authenticateToken, adminOrPrincipal, teacherOrHigher } = require('../middleware/auth');
const router = express.Router();

// Validation rules
const subjectValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Subject name must be at least 2 characters'),
  body('description').optional().trim(),
  body('class_id').isInt().withMessage('Class ID is required and must be valid'),
  body('teacher_id').optional().isInt().withMessage('Teacher ID must be a valid integer')
];

// Helper function to check madrasa access
const checkMadrasaAccess = (req, madrasa_id) => {
  if (req.user.role === 'super_admin') {
    return true;
  }
  return req.user.madrasa_id === parseInt(madrasa_id);
};

// GET /api/subjects - Get all subjects for user's madrasa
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

    const subjects = await Subject.findByMadrasa(madrasaId);
    res.json({
      success: true,
      data: subjects,
      count: subjects.length
    });
  } catch (error) {
    console.error('Error fetching subjects:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching subjects',
      error: error.message
    });
  }
});

// GET /api/subjects/class/:classId - Get all subjects for a specific class
router.get('/class/:classId', authenticateToken, async (req, res) => {
  try {
    const { classId } = req.params;

    // Check if class exists and user has access
    const classData = await Class.findById(classId);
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

    const subjects = await Subject.findByClass(classId);
    res.json({
      success: true,
      data: subjects,
      count: subjects.length,
      class: {
        id: classData.id,
        name: classData.name
      }
    });
  } catch (error) {
    console.error('Error fetching subjects by class:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching subjects by class',
      error: error.message
    });
  }
});

// GET /api/subjects/search - Search subjects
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

    const subjects = await Subject.search(madrasaId, q);
    res.json({
      success: true,
      data: subjects,
      count: subjects.length,
      query: q
    });
  } catch (error) {
    console.error('Error searching subjects:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching subjects',
      error: error.message
    });
  }
});

// GET /api/subjects/stats - Get subject statistics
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

    const stats = await Subject.getMadrasaStats(madrasaId);
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching subject stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching subject stats',
      error: error.message
    });
  }
});

// GET /api/subjects/stats/class/:classId - Get subject statistics for a class
router.get('/stats/class/:classId', authenticateToken, async (req, res) => {
  try {
    const { classId } = req.params;

    // Check if class exists and user has access
    const classData = await Class.findById(classId);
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

    const stats = await Subject.getClassStats(classId);
    res.json({
      success: true,
      data: stats,
      class: {
        id: classData.id,
        name: classData.name
      }
    });
  } catch (error) {
    console.error('Error fetching class subject stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching class subject stats',
      error: error.message
    });
  }
});

// POST /api/subjects - Create new subject (Principal or Admin)
router.post('/', authenticateToken, adminOrPrincipal, subjectValidation, async (req, res) => {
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

    const { name, description, class_id, teacher_id, credits } = req.body;

    // Check if class exists
    const classData = await Class.findById(class_id);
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

      if (teacher.madrasa_id !== classData.madrasa_id) {
        return res.status(403).json({
          success: false,
          message: 'Teacher belongs to a different madrasa'
        });
      }
    }

    const newSubject = await Subject.create({
      name,
      description,
      class_id,
      teacher_id,
      madrasa_id: classData.madrasa_id,
      credits
    });

    res.status(201).json({
      success: true,
      message: 'Subject created successfully',
      data: newSubject
    });
  } catch (error) {
    console.error('Error creating subject:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating subject',
      error: error.message
    });
  }
});

// GET /api/subjects/:id - Get subject by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const subject = await Subject.findById(id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    // Check madrasa access
    if (!checkMadrasaAccess(req, subject.madrasa_id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    res.json({
      success: true,
      data: subject
    });
  } catch (error) {
    console.error('Error fetching subject:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching subject',
      error: error.message
    });
  }
});

// PUT /api/subjects/:id - Update subject (Principal or Admin)
router.put('/:id', authenticateToken, adminOrPrincipal, subjectValidation, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if subject exists and user has access
    const existingSubject = await Subject.findById(id);
    if (!existingSubject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    // Check madrasa access
    if (!checkMadrasaAccess(req, existingSubject.madrasa_id)) {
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

    const { name, description, class_id, teacher_id, credits, is_active } = req.body;

    // If class_id is being changed, verify the new class
    if (class_id && class_id !== existingSubject.class_id) {
      const classData = await Class.findById(class_id);
      if (!classData) {
        return res.status(404).json({
          success: false,
          message: 'Class not found'
        });
      }

      // Must be same madrasa
      if (classData.madrasa_id !== existingSubject.madrasa_id) {
        return res.status(403).json({
          success: false,
          message: 'Cannot move subject to different madrasa'
        });
      }
    }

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

      if (teacher.madrasa_id !== existingSubject.madrasa_id) {
        return res.status(403).json({
          success: false,
          message: 'Teacher belongs to a different madrasa'
        });
      }
    }

    const updatedSubject = await Subject.update(id, {
      name,
      description,
      teacher_id,
      credits,
      is_active: is_active !== undefined ? is_active : existingSubject.is_active
    });

    res.json({
      success: true,
      message: 'Subject updated successfully',
      data: updatedSubject
    });
  } catch (error) {
    console.error('Error updating subject:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating subject',
      error: error.message
    });
  }
});

// PUT /api/subjects/:id/assign-teacher - Assign teacher to subject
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

    // Check if subject exists and user has access
    const existingSubject = await Subject.findById(id);
    if (!existingSubject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    // Check madrasa access
    if (!checkMadrasaAccess(req, existingSubject.madrasa_id)) {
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

    if (teacher.madrasa_id !== existingSubject.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Teacher belongs to a different madrasa'
      });
    }

    const updatedSubject = await Subject.assignTeacher(id, teacher_id);

    res.json({
      success: true,
      message: 'Teacher assigned successfully',
      data: updatedSubject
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

// DELETE /api/subjects/:id - Delete subject (Principal or Admin)
router.delete('/:id', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if subject exists and user has access
    const existingSubject = await Subject.findById(id);
    if (!existingSubject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    // Check madrasa access
    if (!checkMadrasaAccess(req, existingSubject.madrasa_id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    await Subject.delete(id);

    res.json({
      success: true,
      message: 'Subject deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting subject:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting subject',
      error: error.message
    });
  }
});

// PUT /api/subjects/:id/activate - Activate subject
router.put('/:id/activate', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if subject exists and user has access
    const existingSubject = await Subject.findById(id);
    if (!existingSubject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    // Check madrasa access
    if (!checkMadrasaAccess(req, existingSubject.madrasa_id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    const activatedSubject = await Subject.activate(id);

    res.json({
      success: true,
      message: 'Subject activated successfully',
      data: activatedSubject
    });
  } catch (error) {
    console.error('Error activating subject:', error);
    res.status(500).json({
      success: false,
      message: 'Error activating subject',
      error: error.message
    });
  }
});

module.exports = router;

