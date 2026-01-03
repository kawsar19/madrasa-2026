const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken, authorize } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = 'uploads/landing-pages';
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'landing-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Get landing page settings (Public - by slug or domain)
router.get('/public/:identifier', async (req, res) => {
  try {
    const { identifier } = req.params;

    // Find madrasa by slug or custom domain
    const madrasa = await prisma.madrasa.findFirst({
      where: {
        OR: [
          { slug: identifier },
          { custom_domain: identifier }
        ],
        is_active: true
      },
      include: {
        landing_page_settings: true,
        landing_page_gallery: {
          where: { is_active: true },
          orderBy: { display_order: 'asc' }
        },
        landing_page_announcements: {
          where: { is_active: true },
          orderBy: { published_date: 'desc' },
          take: 10
        },
        classes: {
          where: { is_active: true },
          select: {
            id: true,
            name: true,
            description: true
          }
        },
        users: {
          where: {
            role: 'teacher',
            is_active: true
          },
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            profile_picture: true
          }
        }
      }
    });

    if (!madrasa) {
      return res.status(404).json({
        success: false,
        error: 'Madrasa not found'
      });
    }

    res.json({
      success: true,
      data: madrasa
    });
  } catch (error) {
    console.error('Error fetching landing page:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch landing page'
    });
  }
});

// Get own madrasa landing page settings (Principal)
router.get('/settings', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;

    let settings = await prisma.landingPageSetting.findUnique({
      where: { madrasa_id }
    });

    // Create default settings if not exists
    if (!settings) {
      settings = await prisma.landingPageSetting.create({
        data: {
          madrasa_id,
          hero_title: 'আমাদের মাদরাসায় স্বাগতম',
          hero_subtitle: 'ইসলামী শিক্ষায় শিক্ষিত হোন',
          about_title: 'আমাদের সম্পর্কে',
          about_description: 'আমরা একটি আধুনিক ইসলামী শিক্ষা প্রতিষ্ঠান...',
        }
      });
    }

    res.json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch settings'
    });
  }
});

// Update landing page settings (Principal)
router.put('/settings', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;
    const data = req.body;

    const settings = await prisma.landingPageSetting.upsert({
      where: { madrasa_id },
      update: data,
      create: {
        madrasa_id,
        ...data
      }
    });

    res.json({
      success: true,
      message: 'Settings updated successfully',
      data: settings
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update settings',
      details: error.message
    });
  }
});

// Upload image
router.post('/upload', authenticateToken, authorize('madrasa_principal'), upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No image file provided'
      });
    }

    const imageUrl = `/uploads/landing-pages/${req.file.filename}`;

    res.json({
      success: true,
      data: {
        url: imageUrl,
        filename: req.file.filename
      }
    });
  } catch (error) {
    console.error('Error uploading image:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload image'
    });
  }
});

// Gallery Management
router.get('/gallery', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;

    const gallery = await prisma.landingPageGallery.findMany({
      where: { madrasa_id },
      orderBy: { display_order: 'asc' }
    });

    res.json({
      success: true,
      data: gallery
    });
  } catch (error) {
    console.error('Error fetching gallery:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch gallery'
    });
  }
});

router.post('/gallery', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;
    const { title, image_url, description, display_order } = req.body;

    const image = await prisma.landingPageGallery.create({
      data: {
        madrasa_id,
        title,
        image_url,
        description,
        display_order: display_order || 0
      }
    });

    res.status(201).json({
      success: true,
      data: image
    });
  } catch (error) {
    console.error('Error adding gallery image:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add image'
    });
  }
});

router.delete('/gallery/:id', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;
    const { id } = req.params;

    await prisma.landingPageGallery.deleteMany({
      where: {
        id: parseInt(id),
        madrasa_id
      }
    });

    res.json({
      success: true,
      message: 'Image deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete image'
    });
  }
});

// Announcements Management
router.get('/announcements', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;

    const announcements = await prisma.landingPageAnnouncement.findMany({
      where: { madrasa_id },
      orderBy: { published_date: 'desc' }
    });

    res.json({
      success: true,
      data: announcements
    });
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch announcements'
    });
  }
});

router.post('/announcements', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;
    const { title, content, published_date } = req.body;

    const announcement = await prisma.landingPageAnnouncement.create({
      data: {
        madrasa_id,
        title,
        content,
        published_date: new Date(published_date)
      }
    });

    res.status(201).json({
      success: true,
      data: announcement
    });
  } catch (error) {
    console.error('Error creating announcement:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create announcement'
    });
  }
});

router.put('/announcements/:id', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;
    const { id } = req.params;
    const { title, content, published_date, is_active } = req.body;

    const announcement = await prisma.landingPageAnnouncement.updateMany({
      where: {
        id: parseInt(id),
        madrasa_id
      },
      data: {
        title,
        content,
        published_date: published_date ? new Date(published_date) : undefined,
        is_active
      }
    });

    res.json({
      success: true,
      message: 'Announcement updated successfully'
    });
  } catch (error) {
    console.error('Error updating announcement:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update announcement'
    });
  }
});

router.delete('/announcements/:id', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;
    const { id } = req.params;

    await prisma.landingPageAnnouncement.deleteMany({
      where: {
        id: parseInt(id),
        madrasa_id
      }
    });

    res.json({
      success: true,
      message: 'Announcement deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting announcement:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete announcement'
    });
  }
});

// Update madrasa slug/domain (Principal)
router.put('/domain', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { madrasa_id } = req.user;
    const { slug, custom_domain } = req.body;

    const updateData = {};
    if (slug) updateData.slug = slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    if (custom_domain) updateData.custom_domain = custom_domain.toLowerCase();

    const madrasa = await prisma.madrasa.update({
      where: { id: madrasa_id },
      data: updateData
    });

    res.json({
      success: true,
      message: 'Domain settings updated successfully',
      data: madrasa
    });
  } catch (error) {
    console.error('Error updating domain:', error);
    res.status(500).json({
      success: false,
      error: error.code === 'P2002' ? 'Domain already in use' : 'Failed to update domain'
    });
  }
});

module.exports = router;

