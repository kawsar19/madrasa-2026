const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');
const { authenticateToken, authorize } = require('../middleware/auth');

// Get all employees (Principal only)
router.get('/', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;
    const { search, page = 1, limit = 50 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      madrasa_id,
      role: 'employee',
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search } },
        ]
      })
    };

    const [employees, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { created_at: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          age: true,
          address: true,
          designation: true,
          joining_date: true,
          salary: true,
          profile_picture: true,
          is_active: true,
          created_at: true,
        }
      }),
      prisma.user.count({ where })
    ]);

    res.json({
      success: true,
      data: employees,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch employees'
    });
  }
});

// Get employee by ID
router.get('/:id', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;
    const { id } = req.params;

    const employee = await prisma.user.findFirst({
      where: {
        id: parseInt(id),
        madrasa_id,
        role: 'employee'
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        age: true,
        address: true,
        designation: true,
        joining_date: true,
        salary: true,
        profile_picture: true,
        is_active: true,
        created_at: true,
      }
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    res.json({
      success: true,
      data: employee
    });
  } catch (error) {
    console.error('Error fetching employee:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch employee'
    });
  }
});

// Create employee
router.post('/', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;
    const { name, email, phone, age, address, designation, joining_date, salary, password } = req.body;

    // Validation
    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        error: 'Name and phone are required'
      });
    }

    // Check if phone already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        phone,
        madrasa_id
      }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'Phone number already exists'
      });
    }

    // Hash password (default: phone number)
    const hashedPassword = await bcrypt.hash(password || phone, 10);

    const employee = await prisma.user.create({
      data: {
        madrasa_id,
        name,
        email,
        phone,
        age: age ? parseInt(age) : null,
        address,
        designation,
        joining_date: joining_date ? new Date(joining_date) : new Date(),
        salary: salary ? parseFloat(salary) : null,
        role: 'employee',
        password: hashedPassword,
        is_active: true
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        age: true,
        address: true,
        designation: true,
        joining_date: true,
        salary: true,
        is_active: true,
        created_at: true,
      }
    });

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: employee
    });
  } catch (error) {
    console.error('Error creating employee:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create employee'
    });
  }
});

// Update employee
router.put('/:id', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;
    const { id } = req.params;
    const { name, email, phone, age, address, designation, joining_date, salary, is_active, password } = req.body;

    // Check if employee exists
    const existingEmployee = await prisma.user.findFirst({
      where: {
        id: parseInt(id),
        madrasa_id,
        role: 'employee'
      }
    });

    if (!existingEmployee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    // If changing phone, check for duplicates
    if (phone && phone !== existingEmployee.phone) {
      const duplicatePhone = await prisma.user.findFirst({
        where: {
          phone,
          madrasa_id,
          id: { not: parseInt(id) }
        }
      });

      if (duplicatePhone) {
        return res.status(400).json({
          success: false,
          error: 'Phone number already exists'
        });
      }
    }

    const updateData = {
      name,
      email,
      phone,
      age: age ? parseInt(age) : null,
      address,
      designation,
      joining_date: joining_date ? new Date(joining_date) : undefined,
      salary: salary ? parseFloat(salary) : null,
      is_active: is_active !== undefined ? is_active : undefined,
    };

    // Update password if provided
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const employee = await prisma.user.update({
      where: { id: parseInt(id) },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        age: true,
        address: true,
        designation: true,
        joining_date: true,
        salary: true,
        is_active: true,
        updated_at: true,
      }
    });

    res.json({
      success: true,
      message: 'Employee updated successfully',
      data: employee
    });
  } catch (error) {
    console.error('Error updating employee:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update employee'
    });
  }
});

// Delete employee
router.delete('/:id', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;
    const { id } = req.params;

    // Check if employee exists
    const employee = await prisma.user.findFirst({
      where: {
        id: parseInt(id),
        madrasa_id,
        role: 'employee'
      }
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    await prisma.user.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'Employee deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete employee'
    });
  }
});

module.exports = router;

