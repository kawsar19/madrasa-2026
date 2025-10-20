const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Get all FAQs for a madrasa (public endpoint for landing page)
router.get('/:madrasaId', async (req, res) => {
  try {
    const { madrasaId } = req.params;
    
    const faqs = await prisma.faq.findMany({
      where: {
        madrasa_id: parseInt(madrasaId),
        is_active: true
      },
      orderBy: [
        { display_order: 'asc' },
        { created_at: 'asc' }
      ]
    });

    res.json({
      success: true,
      data: faqs
    });
  } catch (error) {
    console.error('Error fetching FAQs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch FAQs',
      details: error.message
    });
  }
});

// Get all FAQs for admin dashboard
router.get('/admin/:madrasaId', authenticateToken, async (req, res) => {
  try {
    const { madrasaId } = req.params;
    const user = req.user;

    // Check if user has access to this madrasa
    if (user.madrasa_id !== parseInt(madrasaId) && user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    const faqs = await prisma.faq.findMany({
      where: {
        madrasa_id: parseInt(madrasaId)
      },
      orderBy: [
        { display_order: 'asc' },
        { created_at: 'asc' }
      ]
    });

    res.json({
      success: true,
      data: faqs
    });
  } catch (error) {
    console.error('Error fetching FAQs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch FAQs',
      details: error.message
    });
  }
});

// Create new FAQ
router.post('/', authenticateToken, authorize(['super_admin', 'admin', 'principal']), async (req, res) => {
  try {
    const { question, answer, category, display_order, madrasa_id } = req.body;
    const user = req.user;

    // Validate required fields
    if (!question || !answer || !madrasa_id) {
      return res.status(400).json({
        success: false,
        error: 'Question, answer, and madrasa_id are required'
      });
    }

    // Check if user has access to this madrasa
    if (user.madrasa_id !== parseInt(madrasa_id) && user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    const faq = await prisma.faq.create({
      data: {
        question,
        answer,
        category: category || null,
        display_order: display_order || 0,
        madrasa_id: parseInt(madrasa_id)
      }
    });

    res.status(201).json({
      success: true,
      data: faq,
      message: 'FAQ created successfully'
    });
  } catch (error) {
    console.error('Error creating FAQ:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create FAQ',
      details: error.message
    });
  }
});

// Update FAQ
router.put('/:id', authenticateToken, authorize(['super_admin', 'admin', 'principal']), async (req, res) => {
  try {
    const { id } = req.params;
    const { question, answer, category, display_order, is_active } = req.body;
    const user = req.user;

    // Get existing FAQ to check madrasa access
    const existingFaq = await prisma.faq.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingFaq) {
      return res.status(404).json({
        success: false,
        error: 'FAQ not found'
      });
    }

    // Check if user has access to this madrasa
    if (user.madrasa_id !== existingFaq.madrasa_id && user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    const faq = await prisma.faq.update({
      where: { id: parseInt(id) },
      data: {
        question: question || existingFaq.question,
        answer: answer || existingFaq.answer,
        category: category !== undefined ? category : existingFaq.category,
        display_order: display_order !== undefined ? display_order : existingFaq.display_order,
        is_active: is_active !== undefined ? is_active : existingFaq.is_active
      }
    });

    res.json({
      success: true,
      data: faq,
      message: 'FAQ updated successfully'
    });
  } catch (error) {
    console.error('Error updating FAQ:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update FAQ',
      details: error.message
    });
  }
});

// Delete FAQ
router.delete('/:id', authenticateToken, authorize(['super_admin', 'admin', 'principal']), async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    // Get existing FAQ to check madrasa access
    const existingFaq = await prisma.faq.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingFaq) {
      return res.status(404).json({
        success: false,
        error: 'FAQ not found'
      });
    }

    // Check if user has access to this madrasa
    if (user.madrasa_id !== existingFaq.madrasa_id && user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    await prisma.faq.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'FAQ deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting FAQ:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete FAQ',
      details: error.message
    });
  }
});

// Bulk update FAQ order
router.put('/bulk/order', authenticateToken, authorize(['super_admin', 'admin', 'principal']), async (req, res) => {
  try {
    const { faqs } = req.body; // Array of {id, display_order}
    const user = req.user;

    if (!Array.isArray(faqs)) {
      return res.status(400).json({
        success: false,
        error: 'FAQs must be an array'
      });
    }

    // Update each FAQ's display order
    const updatePromises = faqs.map(faq => 
      prisma.faq.update({
        where: { id: faq.id },
        data: { display_order: faq.display_order }
      })
    );

    await Promise.all(updatePromises);

    res.json({
      success: true,
      message: 'FAQ order updated successfully'
    });
  } catch (error) {
    console.error('Error updating FAQ order:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update FAQ order',
      details: error.message
    });
  }
});

module.exports = router;
