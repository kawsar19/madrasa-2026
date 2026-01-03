const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, adminOrPrincipal, madrasaContext } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Apply authentication and authorization middleware to all routes
router.use(authenticateToken);
router.use(adminOrPrincipal); // Only madrasa principals and super admins can manage SMS templates
router.use(madrasaContext); // Ensure users can only access their own madrasa's templates

// GET /api/sms-templates - Get all SMS templates for the madrasa
router.get('/', async (req, res) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;
    const madrasaId = req.user.madrasa_id;

    // Build where clause
    const where = {
      madrasa_id: madrasaId,
      is_active: true
    };

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Get templates with pagination
    const [templates, total] = await Promise.all([
      prisma.smsTemplate.findMany({
        where,
        skip,
        take,
        orderBy: { created_at: 'desc' },
        include: {
          creator: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      }),
      prisma.smsTemplate.count({ where })
    ]);

    res.json({
      success: true,
      data: templates,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching SMS templates:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch SMS templates',
      error: error.message
    });
  }
});

// GET /api/sms-templates/categories - Get all available categories
router.get('/categories', async (req, res) => {
  try {
    const madrasaId = req.user.madrasa_id;

    const categories = await prisma.smsTemplate.findMany({
      where: {
        madrasa_id: madrasaId,
        is_active: true,
        category: { not: null }
      },
      select: {
        category: true
      },
      distinct: ['category']
    });

    const categoryList = categories.map(item => item.category).filter(Boolean);

    res.json({
      success: true,
      data: categoryList
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    });
  }
});

// GET /api/sms-templates/:id - Get a specific SMS template
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const madrasaId = req.user.madrasa_id;

    const template = await prisma.smsTemplate.findFirst({
      where: {
        id: parseInt(id),
        madrasa_id: madrasaId,
        is_active: true
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'SMS template not found'
      });
    }

    res.json({
      success: true,
      data: template
    });
  } catch (error) {
    console.error('Error fetching SMS template:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch SMS template',
      error: error.message
    });
  }
});

// POST /api/sms-templates - Create a new SMS template
router.post('/', async (req, res) => {
  try {
    const { name, content, category } = req.body;
    const madrasaId = req.user.madrasa_id;
    const createdBy = req.user.id;

    // Validation
    if (!name || !content) {
      return res.status(400).json({
        success: false,
        message: 'Name and content are required'
      });
    }

    if (content.length > 160) {
      return res.status(400).json({
        success: false,
        message: 'SMS content cannot exceed 160 characters'
      });
    }

    // Check if template name already exists in this madrasa
    const existingTemplate = await prisma.smsTemplate.findFirst({
      where: {
        name: name,
        madrasa_id: madrasaId,
        is_active: true
      }
    });

    if (existingTemplate) {
      return res.status(400).json({
        success: false,
        message: 'A template with this name already exists'
      });
    }

    const template = await prisma.smsTemplate.create({
      data: {
        name,
        content,
        category: category || null,
        madrasa_id: madrasaId,
        created_by: createdBy
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'SMS template created successfully',
      data: template
    });
  } catch (error) {
    console.error('Error creating SMS template:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create SMS template',
      error: error.message
    });
  }
});

// PUT /api/sms-templates/:id - Update an SMS template
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, content, category } = req.body;
    const madrasaId = req.user.madrasa_id;

    // Validation
    if (!name || !content) {
      return res.status(400).json({
        success: false,
        message: 'Name and content are required'
      });
    }

    if (content.length > 160) {
      return res.status(400).json({
        success: false,
        message: 'SMS content cannot exceed 160 characters'
      });
    }

    // Check if template exists and belongs to the madrasa
    const existingTemplate = await prisma.smsTemplate.findFirst({
      where: {
        id: parseInt(id),
        madrasa_id: madrasaId,
        is_active: true
      }
    });

    if (!existingTemplate) {
      return res.status(404).json({
        success: false,
        message: 'SMS template not found'
      });
    }

    // Check if another template with the same name exists (excluding current one)
    const duplicateTemplate = await prisma.smsTemplate.findFirst({
      where: {
        name: name,
        madrasa_id: madrasaId,
        is_active: true,
        id: { not: parseInt(id) }
      }
    });

    if (duplicateTemplate) {
      return res.status(400).json({
        success: false,
        message: 'A template with this name already exists'
      });
    }

    const updatedTemplate = await prisma.smsTemplate.update({
      where: { id: parseInt(id) },
      data: {
        name,
        content,
        category: category || null,
        updated_at: new Date()
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.json({
      success: true,
      message: 'SMS template updated successfully',
      data: updatedTemplate
    });
  } catch (error) {
    console.error('Error updating SMS template:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update SMS template',
      error: error.message
    });
  }
});

// DELETE /api/sms-templates/:id - Soft delete an SMS template
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const madrasaId = req.user.madrasa_id;

    // Check if template exists and belongs to the madrasa
    const existingTemplate = await prisma.smsTemplate.findFirst({
      where: {
        id: parseInt(id),
        madrasa_id: madrasaId,
        is_active: true
      }
    });

    if (!existingTemplate) {
      return res.status(404).json({
        success: false,
        message: 'SMS template not found'
      });
    }

    // Soft delete by setting is_active to false
    await prisma.smsTemplate.update({
      where: { id: parseInt(id) },
      data: { is_active: false }
    });

    res.json({
      success: true,
      message: 'SMS template deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting SMS template:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete SMS template',
      error: error.message
    });
  }
});

// POST /api/sms-templates/:id/duplicate - Duplicate an SMS template
router.post('/:id/duplicate', async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const madrasaId = req.user.madrasa_id;
    const createdBy = req.user.id;

    // Get the original template
    const originalTemplate = await prisma.smsTemplate.findFirst({
      where: {
        id: parseInt(id),
        madrasa_id: madrasaId,
        is_active: true
      }
    });

    if (!originalTemplate) {
      return res.status(404).json({
        success: false,
        message: 'SMS template not found'
      });
    }

    const newName = name || `${originalTemplate.name} (Copy)`;

    // Check if template name already exists
    const existingTemplate = await prisma.smsTemplate.findFirst({
      where: {
        name: newName,
        madrasa_id: madrasaId,
        is_active: true
      }
    });

    if (existingTemplate) {
      return res.status(400).json({
        success: false,
        message: 'A template with this name already exists'
      });
    }

    const duplicatedTemplate = await prisma.smsTemplate.create({
      data: {
        name: newName,
        content: originalTemplate.content,
        category: originalTemplate.category,
        madrasa_id: madrasaId,
        created_by: createdBy
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'SMS template duplicated successfully',
      data: duplicatedTemplate
    });
  } catch (error) {
    console.error('Error duplicating SMS template:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to duplicate SMS template',
      error: error.message
    });
  }
});

module.exports = router;
