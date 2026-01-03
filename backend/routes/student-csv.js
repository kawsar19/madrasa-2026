const express = require('express');
const multer = require('multer');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, adminOrPrincipal } = require('../middleware/auth');
const bcrypt = require('bcryptjs');

const router = express.Router();
const prisma = new PrismaClient();

// Configure multer for CSV upload
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

// ==================== PUBLIC ROUTES ====================

// GET /api/students/csv-template - Download CSV template (No authentication required)
router.get('/csv-template', (req, res) => {
  try {
    // CSV template with Bengali headers and sample data
    const csvContent = `name,email,password,phone,age,gender,father_name,mother_name,village,union,upozilla,district,birth_certificate_number
মোঃ রহিম উদ্দিন,rahim@example.com,password123,01712345678,15,male,মোঃ করিম উদ্দিন,রহিমা বেগম,রামপুর,সদর,সাভার,ঢাকা,20091234567890
ফাতিমা খাতুন,fatima@example.com,password123,01798765432,14,female,আব্দুল হক,সালমা বেগম,কামারপাড়া,সদর,ডুমুরিয়া,খুলনা,20101234567891`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=student-template.csv');
    res.send('\ufeff' + csvContent); // Add BOM for proper Bengali display in Excel
  } catch (error) {
    console.error('Error generating CSV template:', error);
    res.status(500).json({
      success: false,
      message: 'CSV template তৈরি করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// ==================== AUTHENTICATED ROUTES ====================

// POST /api/students/import-csv - Import students from CSV
router.post('/import-csv', authenticateToken, adminOrPrincipal, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'CSV file প্রয়োজন'
      });
    }

    const madrasaId = req.user.madrasa_id;
    const csvContent = req.file.buffer.toString('utf-8');
    
    // Parse CSV
    const lines = csvContent.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    
    // Validate headers
    const requiredHeaders = ['name', 'email', 'password'];
    const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));
    
    if (missingHeaders.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Required headers missing: ${missingHeaders.join(', ')}`
      });
    }

    const students = [];
    const errors = [];
    let successCount = 0;
    let skipCount = 0;

    // Process each row (skip header)
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values = line.split(',').map(v => v.trim());
      const student = {};
      
      headers.forEach((header, index) => {
        student[header] = values[index] || '';
      });

      // Validate required fields
      if (!student.name || !student.email || !student.password) {
        errors.push({
          row: i + 1,
          data: student,
          error: 'নাম, ইমেইল এবং পাসওয়ার্ড প্রয়োজন'
        });
        continue;
      }

      // Check if student already exists
      const existingStudent = await prisma.user.findUnique({
        where: { email: student.email }
      });

      if (existingStudent) {
        skipCount++;
        errors.push({
          row: i + 1,
          email: student.email,
          error: 'এই ইমেইল দিয়ে ইতিমধ্যে একজন ব্যবহারকারী আছে'
        });
        continue;
      }

      try {
        // Hash password
        const hashedPassword = await bcrypt.hash(student.password, 10);

        // Prepare data
        const studentData = {
          name: student.name,
          email: student.email,
          password: hashedPassword,
          role: 'student',
          madrasa_id: madrasaId,
          is_active: true
        };

        // Add optional fields if provided
        if (student.phone) studentData.phone = student.phone;
        if (student.age) studentData.age = parseInt(student.age);
        if (student.gender) studentData.gender = student.gender;
        if (student.father_name) studentData.father_name = student.father_name;
        if (student.mother_name) studentData.mother_name = student.mother_name;
        if (student.village) studentData.village = student.village;
        if (student.union) studentData.union = student.union;
        if (student.upozilla) studentData.upozilla = student.upozilla;
        if (student.district) studentData.district = student.district;
        if (student.birth_certificate_number) {
          studentData.birth_certificate_number = student.birth_certificate_number;
        }

        // Create student
        const createdStudent = await prisma.user.create({
          data: studentData
        });

        students.push(createdStudent);
        successCount++;
      } catch (error) {
        errors.push({
          row: i + 1,
          email: student.email,
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      message: `${successCount} জন শিক্ষার্থী সফলভাবে যুক্ত হয়েছে`,
      data: {
        total_processed: lines.length - 1,
        success_count: successCount,
        skip_count: skipCount,
        error_count: errors.length,
        students: students,
        errors: errors
      }
    });
  } catch (error) {
    console.error('Error importing CSV:', error);
    res.status(500).json({
      success: false,
      message: 'CSV import করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

module.exports = router;

