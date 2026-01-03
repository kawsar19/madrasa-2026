const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, teacherOrHigher, adminOrPrincipal } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Helper function to get Bangladesh date (UTC+6)
const getBangladeshDate = (dateString = null) => {
  if (dateString) {
    // Parse YYYY-MM-DD and treat as Bangladesh date
    // Simply append time to create a proper date without timezone shifts
    return new Date(dateString + 'T00:00:00.000Z');
  } else {
    // Get current date in Bangladesh (UTC+6)
    const now = new Date();
    const bdOffset = 6 * 60; // Bangladesh is UTC+6 (360 minutes ahead)
    const bdTime = new Date(now.getTime() + bdOffset * 60 * 1000);
    const year = bdTime.getUTCFullYear();
    const month = String(bdTime.getUTCMonth() + 1).padStart(2, '0');
    const day = String(bdTime.getUTCDate()).padStart(2, '0');
    const bdDateString = `${year}-${month}-${day}`;
    return new Date(bdDateString + 'T00:00:00.000Z');
  }
};

// Apply authentication middleware
router.use(authenticateToken);

// ==================== TEACHER CHECK-IN/OUT ====================

// POST /api/teacher-attendance/check-in - Teacher checks in
router.post('/check-in', teacherOrHigher, async (req, res) => {
  try {
    const teacherId = req.user.id;
    const madrasaId = req.user.madrasa_id;
    const today = getBangladeshDate(); // Use BD timezone

    // Check if already checked in today
    const existing = await prisma.teacherAttendance.findUnique({
      where: {
        teacher_id_date: {
          teacher_id: teacherId,
          date: today
        }
      }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'আপনি আজকে ইতিমধ্যে check-in করেছেন',
        data: existing
      });
    }

    const attendance = await prisma.teacherAttendance.create({
      data: {
        teacher_id: teacherId,
        date: today,
        check_in_time: new Date(),
        status: 'present',
        recorded_by: teacherId,
        madrasa_id: madrasaId
      }
    });

    res.status(201).json({
      success: true,
      message: 'Check-in সফল হয়েছে',
      data: attendance
    });
  } catch (error) {
    console.error('Error checking in:', error);
    res.status(500).json({
      success: false,
      message: 'Check-in করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// POST /api/teacher-attendance/check-out - Teacher checks out
router.post('/check-out', teacherOrHigher, async (req, res) => {
  try {
    const teacherId = req.user.id;
    const today = getBangladeshDate(); // Use BD timezone

    // Find today's attendance
    const attendance = await prisma.teacherAttendance.findUnique({
      where: {
        teacher_id_date: {
          teacher_id: teacherId,
          date: today
        }
      }
    });

    if (!attendance) {
      return res.status(400).json({
        success: false,
        message: 'আপনি আজকে check-in করেননি'
      });
    }

    if (attendance.check_out_time) {
      return res.status(400).json({
        success: false,
        message: 'আপনি ইতিমধ্যে check-out করেছেন',
        data: attendance
      });
    }

    const updated = await prisma.teacherAttendance.update({
      where: { id: attendance.id },
      data: {
        check_out_time: new Date(),
        updated_at: new Date()
      }
    });

    res.json({
      success: true,
      message: 'Check-out সফল হয়েছে',
      data: updated
    });
  } catch (error) {
    console.error('Error checking out:', error);
    res.status(500).json({
      success: false,
      message: 'Check-out করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// GET /api/teacher-attendance/my-status - Get teacher's today status
router.get('/my-status', teacherOrHigher, async (req, res) => {
  try {
    const teacherId = req.user.id;
    const today = getBangladeshDate(); // Use BD timezone

    const attendance = await prisma.teacherAttendance.findUnique({
      where: {
        teacher_id_date: {
          teacher_id: teacherId,
          date: today
        }
      }
    });

    res.json({
      success: true,
      data: attendance || null
    });
  } catch (error) {
    console.error('Error fetching status:', error);
    res.status(500).json({
      success: false,
      message: 'Status fetch করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// ==================== VIEW ALL TEACHERS ATTENDANCE ====================

// GET /api/teacher-attendance/all - View all teachers attendance
router.get('/all', teacherOrHigher, async (req, res) => {
  try {
    const madrasaId = req.user.madrasa_id;
    const { date, start_date, end_date, teacher_id } = req.query;

    const where = {
      madrasa_id: madrasaId
    };

    if (teacher_id) {
      where.teacher_id = parseInt(teacher_id);
    }

    if (date) {
      where.date = getBangladeshDate(date);
    } else if (start_date && end_date) {
      where.date = {
        gte: getBangladeshDate(start_date),
        lte: getBangladeshDate(end_date)
      };
    } else {
      // Default to today (BD time)
      where.date = getBangladeshDate();
    }

    const attendances = await prisma.teacherAttendance.findMany({
      where,
      orderBy: [
        { date: 'desc' },
        { check_in_time: 'asc' }
      ]
    });

    // Get teacher details
    const teacherIds = [...new Set(attendances.map(a => a.teacher_id))];
    const teachers = await prisma.user.findMany({
      where: {
        id: { in: teacherIds },
        role: 'teacher'
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        profile_picture: true
      }
    });

    const teacherMap = teachers.reduce((acc, teacher) => {
      acc[teacher.id] = teacher;
      return acc;
    }, {});

    const attendancesWithTeacher = attendances.map(att => ({
      ...att,
      teacher: teacherMap[att.teacher_id]
    }));

    res.json({
      success: true,
      data: attendancesWithTeacher
    });
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Attendance fetch করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// GET /api/teacher-attendance/stats - Get attendance statistics
router.get('/stats', teacherOrHigher, async (req, res) => {
  try {
    const madrasaId = req.user.madrasa_id;
    const { month, year } = req.query;

    const currentDate = new Date();
    const targetMonth = month ? parseInt(month) : currentDate.getMonth() + 1;
    const targetYear = year ? parseInt(year) : currentDate.getFullYear();

    // Get first and last day of the month
    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0);

    const attendances = await prisma.teacherAttendance.findMany({
      where: {
        madrasa_id: madrasaId,
        date: {
          gte: startDate,
          lte: endDate
        }
      }
    });

    // Calculate stats
    const totalTeachers = await prisma.user.count({
      where: {
        madrasa_id: madrasaId,
        role: 'teacher',
        is_active: true
      }
    });

    const presentDays = attendances.filter(a => a.status === 'present').length;
    const absentDays = attendances.filter(a => a.status === 'absent').length;
    const totalRecords = attendances.length;

    res.json({
      success: true,
      data: {
        total_teachers: totalTeachers,
        total_records: totalRecords,
        present_days: presentDays,
        absent_days: absentDays,
        month: targetMonth,
        year: targetYear
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Stats fetch করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// ==================== PRINCIPAL MANAGEMENT ====================

// POST /api/teacher-attendance/mark - Principal marks teacher attendance
router.post('/mark', adminOrPrincipal, async (req, res) => {
  try {
    const {
      teacher_id,
      date,
      check_in_time,
      check_out_time,
      status,
      notes
    } = req.body;

    const madrasaId = req.user.madrasa_id;
    const recordedBy = req.user.id;

    if (!teacher_id || !date) {
      return res.status(400).json({
        success: false,
        message: 'Teacher ID এবং date প্রয়োজন'
      });
    }

    const targetDate = getBangladeshDate(date); // Use BD timezone

    // Check if already exists
    const existing = await prisma.teacherAttendance.findUnique({
      where: {
        teacher_id_date: {
          teacher_id: parseInt(teacher_id),
          date: targetDate
        }
      }
    });

    let attendance;
    if (existing) {
      // Update existing
      attendance = await prisma.teacherAttendance.update({
        where: { id: existing.id },
        data: {
          check_in_time: check_in_time ? new Date(check_in_time) : existing.check_in_time,
          check_out_time: check_out_time ? new Date(check_out_time) : existing.check_out_time,
          status: status || existing.status,
          notes: notes !== undefined ? notes : existing.notes,
          recorded_by: recordedBy,
          updated_at: new Date()
        }
      });
    } else {
      // Create new
      attendance = await prisma.teacherAttendance.create({
        data: {
          teacher_id: parseInt(teacher_id),
          date: targetDate,
          check_in_time: check_in_time ? new Date(check_in_time) : null,
          check_out_time: check_out_time ? new Date(check_out_time) : null,
          status: status || 'present',
          notes,
          recorded_by: recordedBy,
          madrasa_id: madrasaId
        }
      });
    }

    res.json({
      success: true,
      message: 'Attendance সফলভাবে সংরক্ষিত হয়েছে',
      data: attendance
    });
  } catch (error) {
    console.error('Error marking attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Attendance সংরক্ষণ করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// PUT /api/teacher-attendance/:id - Principal updates attendance
router.put('/:id', adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      check_in_time,
      check_out_time,
      status,
      notes
    } = req.body;

    const madrasaId = req.user.madrasa_id;
    const recordedBy = req.user.id;

    const updated = await prisma.teacherAttendance.updateMany({
      where: {
        id: parseInt(id),
        madrasa_id: madrasaId
      },
      data: {
        check_in_time: check_in_time ? new Date(check_in_time) : undefined,
        check_out_time: check_out_time ? new Date(check_out_time) : undefined,
        status,
        notes,
        recorded_by: recordedBy,
        updated_at: new Date()
      }
    });

    if (updated.count === 0) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record পাওয়া যায়নি'
      });
    }

    res.json({
      success: true,
      message: 'Attendance সফলভাবে আপডেট হয়েছে'
    });
  } catch (error) {
    console.error('Error updating attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Attendance আপডেট করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// DELETE /api/teacher-attendance/:id - Principal deletes attendance
router.delete('/:id', adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;
    const madrasaId = req.user.madrasa_id;

    await prisma.teacherAttendance.deleteMany({
      where: {
        id: parseInt(id),
        madrasa_id: madrasaId
      }
    });

    res.json({
      success: true,
      message: 'Attendance সফলভাবে মুছে ফেলা হয়েছে'
    });
  } catch (error) {
    console.error('Error deleting attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Attendance মুছতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// GET /api/teacher-attendance/monthly-report - Get monthly report
router.get('/monthly-report', teacherOrHigher, async (req, res) => {
  try {
    const madrasaId = req.user.madrasa_id;
    const { month, year, teacher_id } = req.query;

    const currentDate = new Date();
    const targetMonth = month ? parseInt(month) : currentDate.getMonth() + 1;
    const targetYear = year ? parseInt(year) : currentDate.getFullYear();

    // Get first and last day of the month
    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0);

    const where = {
      madrasa_id: madrasaId,
      date: {
        gte: startDate,
        lte: endDate
      }
    };

    if (teacher_id) {
      where.teacher_id = parseInt(teacher_id);
    }

    const attendances = await prisma.teacherAttendance.findMany({
      where,
      orderBy: { date: 'asc' }
    });

    // Get all teachers
    const teacherWhere = {
      madrasa_id: madrasaId,
      role: 'teacher',
      is_active: true
    };

    if (teacher_id) {
      teacherWhere.id = parseInt(teacher_id);
    }

    const teachers = await prisma.user.findMany({
      where: teacherWhere,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true
      }
    });

    // Group attendances by teacher
    const report = teachers.map(teacher => {
      const teacherAttendances = attendances.filter(a => a.teacher_id === teacher.id);
      const presentDays = teacherAttendances.filter(a => a.status === 'present').length;
      const absentDays = teacherAttendances.filter(a => a.status === 'absent').length;
      const totalDays = teacherAttendances.length;

      return {
        teacher,
        attendances: teacherAttendances,
        stats: {
          total_days: totalDays,
          present_days: presentDays,
          absent_days: absentDays,
          attendance_percentage: totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(1) : 0
        }
      };
    });

    res.json({
      success: true,
      data: report,
      meta: {
        month: targetMonth,
        year: targetYear,
        total_teachers: teachers.length
      }
    });
  } catch (error) {
    console.error('Error fetching monthly report:', error);
    res.status(500).json({
      success: false,
      message: 'রিপোর্ট fetch করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

module.exports = router;

