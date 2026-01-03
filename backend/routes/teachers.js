const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { prisma } = require('../config/prisma');
const bcrypt = require('bcryptjs');
const { authenticateToken, adminOrPrincipal, teacherOrHigher } = require('../middleware/auth');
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
    cb(null, 'teacher-' + uniqueSuffix + path.extname(file.originalname));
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

// GET /api/teachers - Get all teachers (Madrasa Principal can see all, Teachers can see only their madrasa)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    let whereClause = {
      role: 'teacher',
      is_active: true
    };

    // If user is not super_admin, filter by madrasa
    if (user.role !== 'super_admin' && user.madrasa_id) {
      whereClause.madrasa_id = user.madrasa_id;
    }

    const teachers = await prisma.user.findMany({
      where: whereClause,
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
        has_edit_permission: true,
        father_name: true,
        mother_name: true,
        village: true,
        union: true,
        upozilla: true,
        district: true,
        gender: true,
        created_at: true,
        updated_at: true,
        madrasa: {
          select: {
            id: true,
            name: true,
            address: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    res.json({
      success: true,
      data: teachers,
      count: teachers.length
    });
  } catch (error) {
    console.error('Error fetching teachers:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching teachers',
      error: error.message
    });
  }
});

// GET /api/teachers/:id - Get teacher by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const teacher = await prisma.user.findUnique({
      where: { 
        id: parseInt(id),
        role: 'teacher'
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
        has_edit_permission: true,
        father_name: true,
        mother_name: true,
        village: true,
        union: true,
        upozilla: true,
        district: true,
        gender: true,
        created_at: true,
        updated_at: true,
        madrasa: {
          select: {
            id: true,
            name: true,
            address: true
          }
        }
      }
    });

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    // Check if user has permission to view this teacher
    if (user.role !== 'super_admin' && user.madrasa_id !== teacher.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa'
      });
    }

    res.json({
      success: true,
      data: teacher
    });
  } catch (error) {
    console.error('Error fetching teacher:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching teacher',
      error: error.message
    });
  }
});

// POST /api/teachers - Create new teacher (Only Madrasa Principal and Super Admin)
router.post('/', authenticateToken, adminOrPrincipal, upload.single('profile_picture'), async (req, res) => {
  try {
    const { 
      name, 
      email, 
      password, 
      phone, 
      age, 
      has_edit_permission,
      father_name,
      mother_name,
      village,
      union,
      upozilla,
      district,
      gender
    } = req.body;
    const user = req.user;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required'
      });
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Determine madrasa_id
    let madrasaId = null;
    if (user.role === 'super_admin') {
      madrasaId = req.body.madrasa_id ? parseInt(req.body.madrasa_id) : null;
    } else {
      madrasaId = user.madrasa_id;
    }

    // Handle profile picture
    let profilePicture = null;
    if (req.file) {
      profilePicture = req.file.filename;
    }

    const teacher = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'teacher',
        phone,
        madrasa_id: madrasaId,
        age: age ? parseInt(age) : null,
        profile_picture: profilePicture,
        is_active: true,
        has_edit_permission: has_edit_permission === 'true' || has_edit_permission === true,
        father_name,
        mother_name,
        village,
        union,
        upozilla,
        district,
        gender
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
        has_edit_permission: true,
        father_name: true,
        mother_name: true,
        village: true,
        union: true,
        upozilla: true,
        district: true,
        gender: true,
        created_at: true,
        updated_at: true,
        madrasa: {
          select: {
            id: true,
            name: true,
            address: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Teacher created successfully',
      data: teacher
    });
  } catch (error) {
    console.error('Error creating teacher:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating teacher',
      error: error.message
    });
  }
});

// PUT /api/teachers/:id - Update teacher (Only Madrasa Principal and Super Admin)
router.put('/:id', authenticateToken, adminOrPrincipal, upload.single('profile_picture'), async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      name, 
      email, 
      phone, 
      age, 
      is_active,
      has_edit_permission,
      father_name,
      mother_name,
      village,
      union,
      upozilla,
      district,
      gender
    } = req.body;
    const user = req.user;

    // Check if teacher exists
    const existingTeacher = await prisma.user.findUnique({
      where: { 
        id: parseInt(id),
        role: 'teacher'
      }
    });

    if (!existingTeacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    // Check permissions
    if (user.role !== 'super_admin' && user.madrasa_id !== existingTeacher.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa'
      });
    }

    // Check if email is being changed and already exists
    if (email && email !== existingTeacher.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email }
      });
      if (emailExists) {
        return res.status(409).json({
          success: false,
          message: 'Email already exists'
        });
      }
    }

    // Handle profile picture
    let profilePicture = existingTeacher.profile_picture;
    if (req.file) {
      // Delete old profile picture if exists
      if (existingTeacher.profile_picture) {
        const oldImagePath = path.join('uploads/profiles', existingTeacher.profile_picture);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      profilePicture = req.file.filename;
    }

    const teacher = await prisma.user.update({
      where: { id: parseInt(id) },
      data: {
        name,
        email,
        phone,
        age: age ? parseInt(age) : null,
        profile_picture: profilePicture,
        is_active: is_active !== undefined ? is_active : existingTeacher.is_active,
        has_edit_permission: has_edit_permission !== undefined ? (has_edit_permission === 'true' || has_edit_permission === true) : existingTeacher.has_edit_permission,
        father_name,
        mother_name,
        village,
        union,
        upozilla,
        district,
        gender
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
        has_edit_permission: true,
        father_name: true,
        mother_name: true,
        village: true,
        union: true,
        upozilla: true,
        district: true,
        gender: true,
        created_at: true,
        updated_at: true,
        madrasa: {
          select: {
            id: true,
            name: true,
            address: true
          }
        }
      }
    });

    res.json({
      success: true,
      message: 'Teacher updated successfully',
      data: teacher
    });
  } catch (error) {
    console.error('Error updating teacher:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating teacher',
      error: error.message
    });
  }
});

// DELETE /api/teachers/:id - Delete teacher (Only Madrasa Principal and Super Admin)
router.delete('/:id', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    // Check if teacher exists
    const existingTeacher = await prisma.user.findUnique({
      where: { 
        id: parseInt(id),
        role: 'teacher'
      }
    });

    if (!existingTeacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    // Check permissions
    if (user.role !== 'super_admin' && user.madrasa_id !== existingTeacher.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa'
      });
    }

    // Delete profile picture if exists
    if (existingTeacher.profile_picture) {
      const imagePath = path.join('uploads/profiles', existingTeacher.profile_picture);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await prisma.user.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'Teacher deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting teacher:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting teacher',
      error: error.message
    });
  }
});

// POST /api/teachers/:id/upload-profile - Upload profile picture only
router.post('/:id/upload-profile', authenticateToken, adminOrPrincipal, upload.single('profile_picture'), async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Check if teacher exists
    const existingTeacher = await prisma.user.findUnique({
      where: { 
        id: parseInt(id),
        role: 'teacher'
      }
    });

    if (!existingTeacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    // Check permissions
    if (user.role !== 'super_admin' && user.madrasa_id !== existingTeacher.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa'
      });
    }

    // Delete old profile picture if exists
    if (existingTeacher.profile_picture) {
      const oldImagePath = path.join('uploads/profiles', existingTeacher.profile_picture);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
    }

    // Update teacher with new profile picture
    const teacher = await prisma.user.update({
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
        has_edit_permission: true,
        father_name: true,
        mother_name: true,
        village: true,
        union: true,
        upozilla: true,
        district: true,
        gender: true,
        created_at: true,
        updated_at: true
      }
    });

    res.json({
      success: true,
      message: 'Profile picture uploaded successfully',
      data: teacher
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

// GET /api/teachers/:id/profile-picture - Get profile picture
router.get('/:id/profile-picture', async (req, res) => {
  try {
    const { id } = req.params;

    const teacher = await prisma.user.findUnique({
      where: { 
        id: parseInt(id),
        role: 'teacher'
      },
      select: {
        profile_picture: true
      }
    });

    if (!teacher || !teacher.profile_picture) {
      return res.status(404).json({
        success: false,
        message: 'Profile picture not found'
      });
    }

    const imagePath = path.join('uploads/profiles', teacher.profile_picture);
    
    if (!fs.existsSync(imagePath)) {
      return res.status(404).json({
        success: false,
        message: 'Profile picture file not found'
      });
    }

    res.sendFile(path.resolve(imagePath));
  } catch (error) {
    console.error('Error fetching profile picture:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile picture',
      error: error.message
    });
  }
});

// GET /api/teachers/madrasa/:madrasaId - Get teachers by madrasa
router.get('/madrasa/:madrasaId', authenticateToken, async (req, res) => {
  try {
    const { madrasaId } = req.params;
    const user = req.user;

    // Check permissions
    if (user.role !== 'super_admin' && user.madrasa_id !== parseInt(madrasaId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa'
      });
    }

    const teachers = await prisma.user.findMany({
      where: {
        madrasa_id: parseInt(madrasaId),
        role: 'teacher',
        is_active: true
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
        has_edit_permission: true,
        father_name: true,
        mother_name: true,
        village: true,
        union: true,
        upozilla: true,
        district: true,
        gender: true,
        created_at: true,
        updated_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    res.json({
      success: true,
      data: teachers,
      count: teachers.length
    });
  } catch (error) {
    console.error('Error fetching teachers by madrasa:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching teachers by madrasa',
      error: error.message
    });
  }
});

// GET /api/teachers/stats/:madrasaId - Get teacher statistics
router.get('/stats/:madrasaId', authenticateToken, async (req, res) => {
  try {
    const { madrasaId } = req.params;
    const user = req.user;

    // Check permissions
    if (user.role !== 'super_admin' && user.madrasa_id !== parseInt(madrasaId)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa'
      });
    }

    const totalTeachers = await prisma.user.count({
      where: {
        madrasa_id: parseInt(madrasaId),
        role: 'teacher',
        is_active: true
      }
    });

    const activeTeachers = await prisma.user.count({
      where: {
        madrasa_id: parseInt(madrasaId),
        role: 'teacher',
        is_active: true
      }
    });

    const teachersWithProfilePictures = await prisma.user.count({
      where: {
        madrasa_id: parseInt(madrasaId),
        role: 'teacher',
        is_active: true,
        profile_picture: {
          not: null
        }
      }
    });

    res.json({
      success: true,
      data: {
        total_teachers: totalTeachers,
        active_teachers: activeTeachers,
        teachers_with_profile_pictures: teachersWithProfilePictures,
        madrasa_id: parseInt(madrasaId)
      }
    });
  } catch (error) {
    console.error('Error fetching teacher stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching teacher stats',
      error: error.message
    });
  }
});

module.exports = router;
