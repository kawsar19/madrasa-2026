const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, adminOrPrincipal } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const prisma = new PrismaClient();

// Validation middleware
const categoryValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ min: 1, max: 100 })
    .withMessage('Category name must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must be less than 500 characters')
];

// GET /api/sms-template-categories - Get all categories for madrasa
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    
    // Get categories for user's madrasa (or all if super_admin)
    const whereClause = {
      is_active: true
    };

    if (user.role !== 'super_admin' && user.madrasa_id) {
      whereClause.madrasa_id = user.madrasa_id;
    }

    const categories = await prisma.smsTemplateCategory.findMany({
      where: whereClause,
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        madrasa: {
          select: {
            id: true,
            name: true
          }
        },
        _count: {
          select: {
            templates: true
          }
        }
      },
      orderBy: {
        name: 'asc'
      }
    });

    res.json({
      success: true,
      data: categories,
      count: categories.length
    });
  } catch (error) {
    console.error('Error fetching SMS template categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch SMS template categories',
      error: error.message
    });
  }
});

// GET /api/sms-template-categories/:id - Get category by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const category = await prisma.smsTemplateCategory.findUnique({
      where: { id: parseInt(id) },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        madrasa: {
          select: {
            id: true,
            name: true
          }
        },
        templates: {
          where: { is_active: true },
          select: {
            id: true,
            name: true,
            content: true,
            created_at: true
          }
        }
      }
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'SMS template category not found'
      });
    }

    // Check permissions
    if (user.role !== 'super_admin' && user.madrasa_id !== category.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa'
      });
    }

    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    console.error('Error fetching SMS template category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch SMS template category',
      error: error.message
    });
  }
});

// POST /api/sms-template-categories - Create new category
router.post('/', authenticateToken, adminOrPrincipal, categoryValidation, async (req, res) => {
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

    const { name, description } = req.body;
    const user = req.user;

    // Use user's madrasa_id (unless super_admin)
    const madrasaId = user.role === 'super_admin' && req.body.madrasa_id
      ? req.body.madrasa_id
      : user.madrasa_id;

    if (!madrasaId) {
      return res.status(400).json({
        success: false,
        message: 'Madrasa ID is required'
      });
    }

    // Check if category with same name already exists for this madrasa
    const existingCategory = await prisma.smsTemplateCategory.findUnique({
      where: {
        name_madrasa_id: {
          name: name.trim(),
          madrasa_id: madrasaId
        }
      }
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: 'Category with this name already exists for this madrasa'
      });
    }

    const category = await prisma.smsTemplateCategory.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        madrasa_id: madrasaId,
        created_by: user.id
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        madrasa: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'SMS template category created successfully',
      data: category
    });
  } catch (error) {
    console.error('Error creating SMS template category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create SMS template category',
      error: error.message
    });
  }
});

// PUT /api/sms-template-categories/:id - Update category
router.put('/:id', authenticateToken, adminOrPrincipal, categoryValidation, async (req, res) => {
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
    const { name, description } = req.body;
    const user = req.user;

    // Check if category exists
    const existingCategory = await prisma.smsTemplateCategory.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: 'SMS template category not found'
      });
    }

    // Check permissions
    if (user.role !== 'super_admin' && user.madrasa_id !== existingCategory.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa'
      });
    }

    // Check if new name conflicts with existing category
    if (name.trim() !== existingCategory.name) {
      const nameConflict = await prisma.smsTemplateCategory.findUnique({
        where: {
          name_madrasa_id: {
            name: name.trim(),
            madrasa_id: existingCategory.madrasa_id
          }
        }
      });

      if (nameConflict) {
        return res.status(409).json({
          success: false,
          message: 'Category with this name already exists for this madrasa'
        });
      }
    }

    const updatedCategory = await prisma.smsTemplateCategory.update({
      where: { id: parseInt(id) },
      data: {
        name: name.trim(),
        description: description?.trim() || null
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        madrasa: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    res.json({
      success: true,
      message: 'SMS template category updated successfully',
      data: updatedCategory
    });
  } catch (error) {
    console.error('Error updating SMS template category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update SMS template category',
      error: error.message
    });
  }
});

// DELETE /api/sms-template-categories/:id - Delete category
router.delete('/:id', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    // Check if category exists
    const existingCategory = await prisma.smsTemplateCategory.findUnique({
      where: { id: parseInt(id) },
      include: {
        _count: {
          select: {
            templates: true
          }
        }
      }
    });

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: 'SMS template category not found'
      });
    }

    // Check permissions
    if (user.role !== 'super_admin' && user.madrasa_id !== existingCategory.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa'
      });
    }

    // Check if category has templates
    if (existingCategory._count.templates > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category. It has ${existingCategory._count.templates} template(s). Please move or delete the templates first.`
      });
    }

    await prisma.smsTemplateCategory.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'SMS template category deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting SMS template category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete SMS template category',
      error: error.message
    });
  }
});

// PUT /api/sms-template-categories/:id/activate - Activate category
router.put('/:id/activate', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const category = await prisma.smsTemplateCategory.findUnique({
      where: { id: parseInt(id) }
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'SMS template category not found'
      });
    }

    // Check permissions
    if (user.role !== 'super_admin' && user.madrasa_id !== category.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa'
      });
    }

    const updatedCategory = await prisma.smsTemplateCategory.update({
      where: { id: parseInt(id) },
      data: { is_active: true }
    });

    res.json({
      success: true,
      message: 'SMS template category activated successfully',
      data: updatedCategory
    });
  } catch (error) {
    console.error('Error activating SMS template category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to activate SMS template category',
      error: error.message
    });
  }
});

// PUT /api/sms-template-categories/:id/deactivate - Deactivate category
router.put('/:id/deactivate', authenticateToken, adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const category = await prisma.smsTemplateCategory.findUnique({
      where: { id: parseInt(id) }
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'SMS template category not found'
      });
    }

    // Check permissions
    if (user.role !== 'super_admin' && user.madrasa_id !== category.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa'
      });
    }

    const updatedCategory = await prisma.smsTemplateCategory.update({
      where: { id: parseInt(id) },
      data: { is_active: false }
    });

    res.json({
      success: true,
      message: 'SMS template category deactivated successfully',
      data: updatedCategory
    });
  } catch (error) {
    console.error('Error deactivating SMS template category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to deactivate SMS template category',
      error: error.message
    });
  }
});

module.exports = router;
