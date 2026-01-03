const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');

// Get all remarks for a specific student
router.get('/student/:studentId', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.params;
    const { role, madrasa_id, id: currentUserId } = req.user;

    // Verify the student exists and belongs to the same madrasa
    const student = await prisma.user.findFirst({
      where: {
        id: parseInt(studentId),
        role: 'student',
        madrasa_id: role === 'super_admin' ? undefined : madrasa_id
      }
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'শিক্ষার্থী পাওয়া যায়নি'
      });
    }

    // Get remarks for this student
    const remarks = await prisma.studentRemark.findMany({
      where: {
        student_id: parseInt(studentId),
        madrasa_id: role === 'super_admin' ? undefined : madrasa_id,
        // Show private remarks only to the teacher who wrote them
        OR: [
          { is_private: false },
          { is_private: true, teacher_id: currentUserId }
        ]
      },
      include: {
        teacher: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    res.json({
      success: true,
      data: remarks
    });
  } catch (error) {
    console.error('Error fetching student remarks:', error);
    res.status(500).json({
      success: false,
      message: 'শিক্ষার্থীর মন্তব্য লোড করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// Add a new remark for a student
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      student_id,
      remark_type,
      title,
      content,
      is_positive,
      is_private
    } = req.body;

    const { id: teacherId, role, madrasa_id } = req.user;

    // Validate required fields
    if (!student_id || !title || !content) {
      return res.status(400).json({
        success: false,
        message: 'সকল প্রয়োজনীয় তথ্য প্রদান করুন'
      });
    }

    // Verify the student exists and belongs to the same madrasa
    const student = await prisma.user.findFirst({
      where: {
        id: parseInt(student_id),
        role: 'student',
        madrasa_id: role === 'super_admin' ? undefined : madrasa_id
      }
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'শিক্ষার্থী পাওয়া যায়নি'
      });
    }

    // Create the remark
    const remark = await prisma.studentRemark.create({
      data: {
        student_id: parseInt(student_id),
        teacher_id: teacherId,
        remark_type: remark_type || 'general',
        title,
        content,
        is_positive: is_positive !== undefined ? is_positive : true,
        is_private: is_private || false,
        madrasa_id: student.madrasa_id
      },
      include: {
        teacher: {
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
      message: 'মন্তব্য সফলভাবে যোগ করা হয়েছে',
      data: remark
    });
  } catch (error) {
    console.error('Error creating student remark:', error);
    res.status(500).json({
      success: false,
      message: 'মন্তব্য যোগ করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// Update a remark (only by the teacher who created it)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      content,
      is_positive,
      is_private,
      remark_type
    } = req.body;

    const { id: currentUserId, role, madrasa_id } = req.user;

    // Check if remark exists
    const existingRemark = await prisma.studentRemark.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingRemark) {
      return res.status(404).json({
        success: false,
        message: 'মন্তব্য পাওয়া যায়নি'
      });
    }

    // Verify authorization (only the teacher who created it can edit)
    if (existingRemark.teacher_id !== currentUserId && role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'আপনার এই মন্তব্য সম্পাদনা করার অনুমতি নেই'
      });
    }

    // Verify madrasa access
    if (role !== 'super_admin' && existingRemark.madrasa_id !== madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'আপনার এই মন্তব্য দেখার অনুমতি নেই'
      });
    }

    // Update the remark
    const updatedRemark = await prisma.studentRemark.update({
      where: { id: parseInt(id) },
      data: {
        ...(title && { title }),
        ...(content && { content }),
        ...(is_positive !== undefined && { is_positive }),
        ...(is_private !== undefined && { is_private }),
        ...(remark_type && { remark_type })
      },
      include: {
        teacher: {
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
      message: 'মন্তব্য সফলভাবে আপডেট করা হয়েছে',
      data: updatedRemark
    });
  } catch (error) {
    console.error('Error updating student remark:', error);
    res.status(500).json({
      success: false,
      message: 'মন্তব্য আপডেট করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// Delete a remark (only by the teacher who created it or super admin)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { id: currentUserId, role, madrasa_id } = req.user;

    // Check if remark exists
    const existingRemark = await prisma.studentRemark.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingRemark) {
      return res.status(404).json({
        success: false,
        message: 'মন্তব্য পাওয়া যায়নি'
      });
    }

    // Verify authorization (only the teacher who created it or super admin can delete)
    if (existingRemark.teacher_id !== currentUserId && role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'আপনার এই মন্তব্য মুছে ফেলার অনুমতি নেই'
      });
    }

    // Verify madrasa access
    if (role !== 'super_admin' && existingRemark.madrasa_id !== madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'আপনার এই মন্তব্য দেখার অনুমতি নেই'
      });
    }

    // Delete the remark
    await prisma.studentRemark.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'মন্তব্য সফলভাবে মুছে ফেলা হয়েছে'
    });
  } catch (error) {
    console.error('Error deleting student remark:', error);
    res.status(500).json({
      success: false,
      message: 'মন্তব্য মুছে ফেলতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// Get remark statistics for a student
router.get('/student/:studentId/stats', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.params;
    const { role, madrasa_id, id: currentUserId } = req.user;

    // Verify the student exists
    const student = await prisma.user.findFirst({
      where: {
        id: parseInt(studentId),
        role: 'student',
        madrasa_id: role === 'super_admin' ? undefined : madrasa_id
      }
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'শিক্ষার্থী পাওয়া যায়নি'
      });
    }

    // Get remark statistics
    const [totalRemarks, positiveRemarks, negativeRemarks, recentRemarks] = await Promise.all([
      prisma.studentRemark.count({
        where: {
          student_id: parseInt(studentId),
          madrasa_id: role === 'super_admin' ? undefined : madrasa_id,
          OR: [
            { is_private: false },
            { is_private: true, teacher_id: currentUserId }
          ]
        }
      }),
      prisma.studentRemark.count({
        where: {
          student_id: parseInt(studentId),
          madrasa_id: role === 'super_admin' ? undefined : madrasa_id,
          is_positive: true,
          OR: [
            { is_private: false },
            { is_private: true, teacher_id: currentUserId }
          ]
        }
      }),
      prisma.studentRemark.count({
        where: {
          student_id: parseInt(studentId),
          madrasa_id: role === 'super_admin' ? undefined : madrasa_id,
          is_positive: false,
          OR: [
            { is_private: false },
            { is_private: true, teacher_id: currentUserId }
          ]
        }
      }),
      prisma.studentRemark.count({
        where: {
          student_id: parseInt(studentId),
          madrasa_id: role === 'super_admin' ? undefined : madrasa_id,
          created_at: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
          },
          OR: [
            { is_private: false },
            { is_private: true, teacher_id: currentUserId }
          ]
        }
      })
    ]);

    res.json({
      success: true,
      data: {
        total_remarks: totalRemarks,
        positive_remarks: positiveRemarks,
        negative_remarks: negativeRemarks,
        recent_remarks: recentRemarks
      }
    });
  } catch (error) {
    console.error('Error fetching remark statistics:', error);
    res.status(500).json({
      success: false,
      message: 'মন্তব্যের পরিসংখ্যান লোড করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

module.exports = router;
