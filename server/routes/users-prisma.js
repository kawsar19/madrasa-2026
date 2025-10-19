const express = require('express');
const { prisma } = require('../config/prisma');
const bcrypt = require('bcryptjs');
const router = express.Router();

// GET /api/users - Get all users
router.get('/', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        is_active: true,
        created_at: true,
        updated_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    res.json({
      success: true,
      data: users,
      count: users.length
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
});

// GET /api/users/:id - Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        // Student specific fields
        father_name: true,
        mother_name: true,
        village: true,
        union: true,
        upozilla: true,
        district: true,
        gender: true,
        birth_certificate_number: true,
        madrasa: {
          select: {
            id: true,
            name: true,
            address: true
          }
        },
        enrollments: {
          where: {
            is_active: true
          },
          include: {
            class: {
              select: {
                id: true,
                name: true,
                description: true
              }
            }
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: error.message
    });
  }
});

// POST /api/users - Create new user
router.post('/', async (req, res) => {
  try {
    const { name, email, password, role, phone, madrasa_id, age } = req.body;

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        phone,
        madrasa_id: madrasa_id ? parseInt(madrasa_id) : null,
        age: age ? parseInt(age) : null,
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
        is_active: true,
        created_at: true,
        updated_at: true
      }
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating user',
      error: error.message
    });
  }
});

// PUT /api/users/:id - Update user
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, phone, madrasa_id, age, is_active } = req.body;

    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: {
        name,
        email,
        role,
        phone,
        madrasa_id: madrasa_id ? parseInt(madrasa_id) : null,
        age: age ? parseInt(age) : null,
        is_active
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        is_active: true,
        created_at: true,
        updated_at: true
      }
    });

    res.json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user',
      error: error.message
    });
  }
});

// DELETE /api/users/:id - Delete user
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.user.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
      error: error.message
    });
  }
});

// GET /api/users/role/:role - Get users by role
router.get('/role/:role', async (req, res) => {
  try {
    const { role } = req.params;

    const users = await prisma.user.findMany({
      where: {
        role: role,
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
        is_active: true,
        created_at: true,
        updated_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });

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

// GET /api/users/madrasa/:madrasaId - Get users by madrasa
router.get('/madrasa/:madrasaId', async (req, res) => {
  try {
    const { madrasaId } = req.params;

    const users = await prisma.user.findMany({
      where: {
        madrasa_id: parseInt(madrasaId),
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
        is_active: true,
        created_at: true,
        updated_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    res.json({
      success: true,
      data: users,
      count: users.length
    });
  } catch (error) {
    console.error('Error fetching users by madrasa:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users by madrasa',
      error: error.message
    });
  }
});

// GET /api/users/stats/:madrasaId - Get user statistics for madrasa
router.get('/stats/:madrasaId', async (req, res) => {
  try {
    const { madrasaId } = req.params;

    const stats = await prisma.user.groupBy({
      by: ['role'],
      where: {
        madrasa_id: parseInt(madrasaId),
        is_active: true
      },
      _count: {
        id: true
      }
    });

    const totalUsers = await prisma.user.count({
      where: {
        madrasa_id: parseInt(madrasaId),
        is_active: true
      }
    });

    res.json({
      success: true,
      data: {
        total_users: totalUsers,
        by_role: stats,
        madrasa_id: parseInt(madrasaId)
      }
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user stats',
      error: error.message
    });
  }
});

module.exports = router;