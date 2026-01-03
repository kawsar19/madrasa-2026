const express = require('express');
const { body, validationResult } = require('express-validator');
const { prisma } = require('../config/prisma');
const { authenticateToken, teacherOrHigher } = require('../middleware/auth');
const router = express.Router();

// Helper function to check madrasa access
const checkMadrasaAccess = (req, madrasa_id) => {
  if (req.user.role === 'super_admin') {
    return true;
  }
  return req.user.madrasa_id === parseInt(madrasa_id);
};

// POST /api/attendance/take - Take attendance for a class on a specific date
router.post('/take', authenticateToken, teacherOrHigher, async (req, res) => {
  try {
    console.log('Attendance request body:', req.body);
    
    const { class_id, date, attendance } = req.body;
    
    // Manual validation
    if (!class_id || !date || !attendance || !Array.isArray(attendance)) {
      return res.status(400).json({
        success: false,
        message: 'class_id, date, and attendance array are required'
      });
    }

    const marked_by = req.user.id;
    const madrasa_id = req.user.madrasa_id;

    // Verify class exists and user has access
    const classData = await prisma.class.findUnique({
      where: { id: parseInt(class_id) }
    });

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    if (!checkMadrasaAccess(req, classData.madrasa_id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    // Get all enrolled students for this class
    const enrolledStudents = await prisma.enrollment.findMany({
      where: {
        class_id: parseInt(class_id),
        is_active: true
      },
      select: {
        student_id: true
      }
    });

    const enrolledStudentIds = new Set(enrolledStudents.map(e => e.student_id));
    console.log('Enrolled student IDs in class:', Array.from(enrolledStudentIds));
    
    // Process attendance records
    const attendanceRecords = [];
    const errors = [];
    
    // Parse date in Bangladesh timezone (UTC+6)
    // Format: "2025-10-09" should be treated as October 9 midnight in Bangladesh
    const attendanceDate = new Date(date + 'T00:00:00.000Z');

    console.log('Processing attendance for date:', attendanceDate);
    console.log('Total records to process:', attendance.length);

    for (const record of attendance) {
      const { student_id, status, notes } = record;

      // Validate status
      if (!['present', 'absent', 'late', 'leave'].includes(status)) {
        const error = `Invalid status '${status}' for student ${student_id}`;
        console.log(error);
        errors.push(error);
        continue;
      }

      // Check if student is enrolled in this class
      if (!enrolledStudentIds.has(parseInt(student_id))) {
        const error = `Student ${student_id} is not enrolled in class ${class_id}`;
        console.log(error);
        errors.push(error);
        continue;
      }

      try {
        // Check if attendance already exists for this student on this date
        const existing = await prisma.attendance.findFirst({
          where: {
            student_id: parseInt(student_id),
            class_id: parseInt(class_id),
            date: attendanceDate
          }
        });

        if (existing) {
          // Update existing attendance
          const updated = await prisma.attendance.update({
            where: { id: existing.id },
            data: {
              status,
              notes: notes && notes.trim() ? notes.trim() : null,
              marked_by
            }
          });
          attendanceRecords.push(updated);
          console.log('Updated attendance for student:', student_id);
        } else {
          // Create new attendance record
          const created = await prisma.attendance.create({
            data: {
              student_id: parseInt(student_id),
              class_id: parseInt(class_id),
              date: attendanceDate,
              status,
              notes: notes && notes.trim() ? notes.trim() : null,
              marked_by,
              madrasa_id
            }
          });
          attendanceRecords.push(created);
          console.log('Created attendance for student:', student_id);
        }
      } catch (recordError) {
        const error = `Error processing attendance for student ${student_id}: ${recordError.message}`;
        console.error(error);
        errors.push(error);
        // Continue with other students
      }
    }

    console.log('Successfully processed', attendanceRecords.length, 'attendance records');
    if (errors.length > 0) {
      console.log('Errors encountered:', errors);
    }

    // Return response with errors if any
    const response = {
      success: attendanceRecords.length > 0,
      message: attendanceRecords.length > 0 
        ? `Attendance recorded successfully for ${attendanceRecords.length} student(s)` 
        : 'No attendance records were saved',
      data: {
        total_students: attendanceRecords.length,
        total_attempted: attendance.length,
        date: date, // Return original date string to avoid timezone issues
        class_id: parseInt(class_id)
      }
    };

    if (errors.length > 0) {
      response.errors = errors;
      response.message += `. ${errors.length} error(s) occurred`;
    }

    res.json(response);
  } catch (error) {
    console.error('Error taking attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Error taking attendance',
      error: error.message
    });
  }
});

// GET /api/attendance/view - View attendance for a class and month
router.get('/view', authenticateToken, async (req, res) => {
  try {
    const { class_id, month, year } = req.query;

    if (!class_id || !month || !year) {
      return res.status(400).json({
        success: false,
        message: 'class_id, month, and year are required'
      });
    }

    // Verify class exists and user has access
    const classData = await prisma.class.findUnique({
      where: { id: parseInt(class_id) },
      include: {
        enrollments: {
          where: { is_active: true },
          include: {
            student: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true
              }
            }
          }
        }
      }
    });

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    if (!checkMadrasaAccess(req, classData.madrasa_id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    // Get attendance records for the month
    const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
    const endDate = new Date(parseInt(year), parseInt(month), 0);

    const attendanceRecords = await prisma.attendance.findMany({
      where: {
        class_id: parseInt(class_id),
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      orderBy: {
        date: 'asc'
      }
    });

    // Get enrolled students
    const students = classData.enrollments.map(e => e.student);

    // Format attendance records to include date as YYYY-MM-DD string (without timezone shift)
    const formattedAttendance = attendanceRecords.map(record => {
      const d = new Date(record.date);
      // Use UTC methods to avoid timezone conversion
      const year = d.getUTCFullYear();
      const month = String(d.getUTCMonth() + 1).padStart(2, '0');
      const day = String(d.getUTCDate()).padStart(2, '0');
      return {
        ...record,
        date: `${year}-${month}-${day}` // Format as YYYY-MM-DD using UTC
      };
    });

    // Calculate statistics
    const stats = {
      total_students: students.length,
      total_days: endDate.getDate(),
      present_count: attendanceRecords.filter(r => r.status === 'present').length,
      absent_count: attendanceRecords.filter(r => r.status === 'absent').length,
      late_count: attendanceRecords.filter(r => r.status === 'late').length,
      leave_count: attendanceRecords.filter(r => r.status === 'leave').length
    };

    res.json({
      success: true,
      data: {
        class: {
          id: classData.id,
          name: classData.name
        },
        students,
        attendance: formattedAttendance,
        month: parseInt(month),
        year: parseInt(year),
        stats
      }
    });
  } catch (error) {
    console.error('Error viewing attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Error viewing attendance',
      error: error.message
    });
  }
});

// GET /api/attendance/class/:classId - Get attendance for a class (with optional date)
router.get('/class/:classId', authenticateToken, async (req, res) => {
  try {
    const { classId } = req.params;
    const { date } = req.query; // Get date from query parameter
    
    // Parse date in Bangladesh timezone (UTC+6)
    let targetDate;
    if (date) {
      // Parse YYYY-MM-DD and treat as Bangladesh date
      targetDate = new Date(date + 'T00:00:00.000Z');
    } else {
      // Get current date in Bangladesh (UTC+6)
      const now = new Date();
      const bdOffset = 6 * 60; // Bangladesh is UTC+6 (360 minutes ahead)
      const bdTime = new Date(now.getTime() + bdOffset * 60 * 1000);
      const year = bdTime.getUTCFullYear();
      const month = String(bdTime.getUTCMonth() + 1).padStart(2, '0');
      const day = String(bdTime.getUTCDate()).padStart(2, '0');
      const bdDateString = `${year}-${month}-${day}`;
      targetDate = new Date(bdDateString + 'T00:00:00.000Z');
    }

    // Verify class exists and user has access
    const classData = await prisma.class.findUnique({
      where: { id: parseInt(classId) },
      include: {
        madrasa: true
      }
    });

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'ক্লাস পাওয়া যায়নি'
      });
    }

    // Check if user has access to this class
    if (req.user.role !== 'super_admin' && req.user.madrasa_id !== classData.madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'আপনার এই ক্লাসের অ্যাক্সেস নেই'
      });
    }

    // Get attendance for the specified date (24 hour window in BD time)
    const nextDay = new Date(targetDate.getTime() + 24 * 60 * 60 * 1000);

    const attendance = await prisma.attendance.findMany({
      where: {
        class_id: parseInt(classId),
        date: {
          gte: targetDate,
          lt: nextDay
        }
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        }
      },
      orderBy: {
        student: {
          name: 'asc'
        }
      }
    });

    res.json({
      success: true,
      data: attendance
    });
  } catch (error) {
    console.error('Error fetching class attendance:', error);
    res.status(500).json({
      success: false,
      message: 'উপস্থিতি লোড করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// GET /api/attendance/class/:classId/today - Get today's attendance for a class
router.get('/class/:classId/today', authenticateToken, async (req, res) => {
  try {
    const { classId } = req.params;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Verify class exists and user has access
    const classData = await prisma.class.findUnique({
      where: { id: parseInt(classId) },
      include: {
        enrollments: {
          where: { is_active: true },
          include: {
            student: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                father_name: true
              }
            }
          }
        }
      }
    });

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }

    if (!checkMadrasaAccess(req, classData.madrasa_id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied - different madrasa context'
      });
    }

    // Get today's attendance
    const attendanceRecords = await prisma.attendance.findMany({
      where: {
        class_id: parseInt(classId),
        date: today
      }
    });

    // Create a map of student_id to attendance
    const attendanceMap = {};
    attendanceRecords.forEach(record => {
      attendanceMap[record.student_id] = record;
    });

    // Combine students with their attendance
    const studentsWithAttendance = classData.enrollments.map(enrollment => ({
      ...enrollment.student,
      attendance: attendanceMap[enrollment.student_id] || null
    }));

    res.json({
      success: true,
      data: {
        class: {
          id: classData.id,
          name: classData.name
        },
        students: studentsWithAttendance,
        date: today,
        has_attendance: attendanceRecords.length > 0
      }
    });
  } catch (error) {
    console.error('Error fetching today attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching today attendance',
      error: error.message
    });
  }
});

// GET /api/attendance/my-attendance - Get attendance records for the logged-in student
router.get('/my-attendance', authenticateToken, async (req, res) => {
  try {
    // Only allow students to access this endpoint
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'Access denied - only students can view their own attendance'
      });
    }

    const { month, year } = req.query;
    const studentId = req.user.id;

    // Default to current month/year if not provided
    const currentDate = new Date();
    const targetMonth = month ? parseInt(month) : currentDate.getMonth() + 1;
    const targetYear = year ? parseInt(year) : currentDate.getFullYear();

    // Get student's enrolled classes
    const enrollments = await prisma.enrollment.findMany({
      where: {
        student_id: studentId,
        is_active: true
      },
      include: {
        class: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (enrollments.length === 0) {
      return res.json({
        success: true,
        data: [],
        message: 'No enrolled classes found'
      });
    }

    // Get attendance records for all enrolled classes
    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0);

    const attendanceRecords = await prisma.attendance.findMany({
      where: {
        student_id: studentId,
        date: {
          gte: startDate,
          lte: endDate
        }
      },
      include: {
        class: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        date: 'desc'
      }
    });

    // Format the response
    const formattedRecords = attendanceRecords.map(record => ({
      id: record.id,
      date: record.date.toISOString().split('T')[0], // YYYY-MM-DD format
      status: record.status,
      notes: record.notes,
      class_name: record.class.name,
      class_id: record.class.id
    }));

    res.json({
      success: true,
      data: formattedRecords,
      meta: {
        month: targetMonth,
        year: targetYear,
        total_records: formattedRecords.length
      }
    });

  } catch (error) {
    console.error('Error fetching student attendance:', error);
    res.status(500).json({
      success: false,
      message: 'উপস্থিতির তথ্য লোড করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

module.exports = router;

