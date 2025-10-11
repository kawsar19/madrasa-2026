const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');

// ==================== GET MARKS DATA FOR AN EXAM ====================
// GET /api/exam-marks/:examId
// Returns: exam details, students list, subjects list, and existing marks
router.get('/:examId', authenticateToken, async (req, res) => {
  try {
    const examId = parseInt(req.params.examId);
    const { role, madrasa_id: userMadrasaId } = req.user;

    // Get exam with its subjects
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: {
        examSubjects: {
          include: {
            subject: {
              include: {
                class: true
              }
            }
          }
        }
      }
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'পরীক্ষা পাওয়া যায়নি'
      });
    }

    // Verify access
    if (role !== 'super_admin' && exam.madrasa_id !== userMadrasaId) {
      return res.status(403).json({
        success: false,
        message: 'আপনার এই পরীক্ষার তথ্য দেখার অনুমতি নেই'
      });
    }

    // Get madrasa info
    const madrasa = await prisma.madrasa.findUnique({
      where: { id: exam.madrasa_id },
      select: {
        id: true,
        name: true,
        address: true
      }
    });

    // Get grade settings
    const gradeSettings = await prisma.gradeSetting.findMany({
      where: {
        madrasa_id: exam.madrasa_id,
        is_active: true
      },
      orderBy: {
        display_order: 'asc'
      }
    });

    // Get unique class IDs from exam subjects
    const classIds = [...new Set(exam.examSubjects.map(es => es.subject.class_id))];

    // Get all students from these classes
    const students = await prisma.enrollment.findMany({
      where: {
        class_id: { in: classIds },
        is_active: true
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        class: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: [
        { class_id: 'asc' },
        { student: { name: 'asc' } }
      ]
    });

    // Get all existing marks for this exam
    const existingMarks = await prisma.examResult.findMany({
      where: {
        exam_id: examId
      }
    });

    // Create a map for easy lookup: `${studentId}_${subjectId}` => marks data
    const marksMap = {};
    existingMarks.forEach(mark => {
      const key = `${mark.student_id}_${mark.subject_id}`;
      marksMap[key] = {
        id: mark.id,
        obtained_marks: mark.obtained_marks.toString(),
        grade: mark.grade,
        is_absent: mark.is_absent,
        remarks: mark.remarks
      };
    });

    res.json({
      success: true,
      data: {
        madrasa: {
          id: madrasa.id,
          name: madrasa.name,
          address: madrasa.address
        },
        exam: {
          id: exam.id,
          name: exam.name,
          exam_type: exam.exam_type,
          total_marks: exam.total_marks,
          pass_marks: exam.pass_marks,
          start_date: exam.start_date,
          end_date: exam.end_date
        },
        subjects: exam.examSubjects.map(es => ({
          id: es.subject.id,
          name: es.subject.name,
          class_id: es.subject.class_id,
          class_name: es.subject.class.name
        })),
        students: students.map(enrollment => ({
          id: enrollment.student.id,
          name: enrollment.student.name,
          email: enrollment.student.email,
          class_id: enrollment.class_id,
          class_name: enrollment.class.name
        })),
        marksMap,
        gradeSettings: gradeSettings.map(gs => ({
          id: gs.id,
          grade_name: gs.grade_name,
          min_percentage: gs.min_percentage.toString(),
          max_percentage: gs.max_percentage.toString(),
          grade_point: gs.grade_point ? gs.grade_point.toString() : null,
          display_order: gs.display_order
        }))
      }
    });

  } catch (error) {
    console.error('Error fetching exam marks data:', error);
    res.status(500).json({
      success: false,
      message: 'তথ্য লোড করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// ==================== SAVE/UPDATE MARKS ====================
// POST /api/exam-marks/save
// Body: { examId, marks: [{ studentId, subjectId, obtainedMarks, isAbsent, remarks }] }
router.post('/save', authenticateToken, async (req, res) => {
  try {
    const { examId, marks } = req.body;
    const userId = req.user.id;
    const { role, madrasa_id: userMadrasaId } = req.user;

    if (!examId || !marks || !Array.isArray(marks)) {
      return res.status(400).json({
        success: false,
        message: 'সঠিক তথ্য প্রদান করুন'
      });
    }

    // Verify exam exists and user has access
    const exam = await prisma.exam.findUnique({
      where: { id: parseInt(examId) }
    });

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'পরীক্ষা পাওয়া যায়নি'
      });
    }

    if (role !== 'super_admin' && exam.madrasa_id !== userMadrasaId) {
      return res.status(403).json({
        success: false,
        message: 'আপনার এই পরীক্ষার নম্বর দেওয়ার অনুমতি নেই'
      });
    }

    // Get grade settings for this madrasa
    const gradeSettings = await prisma.gradeSetting.findMany({
      where: {
        madrasa_id: exam.madrasa_id,
        is_active: true
      },
      orderBy: {
        display_order: 'asc'
      }
    });

    // Calculate grade based on marks and grade settings
    const calculateGrade = (marks, totalMarks) => {
      const percentage = (marks / totalMarks) * 100;
      
      // If no grade settings, use default
      if (gradeSettings.length === 0) {
        if (percentage >= 80) return 'A+';
        if (percentage >= 70) return 'A';
        if (percentage >= 60) return 'B';
        if (percentage >= 50) return 'C';
        if (percentage >= 40) return 'D';
        return 'F';
      }

      // Use custom grade settings
      for (const setting of gradeSettings) {
        const minPer = parseFloat(setting.min_percentage.toString());
        const maxPer = parseFloat(setting.max_percentage.toString());
        if (percentage >= minPer && percentage <= maxPer) {
          return setting.grade_name;
        }
      }
      
      return 'F'; // Default if no match
    };

    // Process each mark entry
    const savedMarks = [];
    for (const mark of marks) {
      const { studentId, subjectId, obtainedMarks, isAbsent, remarks } = mark;

      // Skip if no marks and not marked as absent
      if (!obtainedMarks && !isAbsent) {
        continue;
      }

      const marksValue = isAbsent ? 0 : parseFloat(obtainedMarks);
      const grade = isAbsent ? 'F' : calculateGrade(marksValue, exam.total_marks);

      // Upsert the mark
      const savedMark = await prisma.examResult.upsert({
        where: {
          exam_id_student_id_subject_id: {
            exam_id: parseInt(examId),
            student_id: parseInt(studentId),
            subject_id: parseInt(subjectId)
          }
        },
        update: {
          obtained_marks: marksValue,
          grade: grade,
          is_absent: isAbsent || false,
          remarks: remarks || null,
          created_by: userId
        },
        create: {
          exam_id: parseInt(examId),
          student_id: parseInt(studentId),
          subject_id: parseInt(subjectId),
          obtained_marks: marksValue,
          grade: grade,
          is_absent: isAbsent || false,
          remarks: remarks || null,
          created_by: userId
        }
      });

      savedMarks.push(savedMark);
    }

    res.json({
      success: true,
      message: `${savedMarks.length}টি নম্বর সফলভাবে সংরক্ষণ করা হয়েছে`,
      data: {
        saved_count: savedMarks.length
      }
    });

  } catch (error) {
    console.error('Error saving exam marks:', error);
    res.status(500).json({
      success: false,
      message: 'নম্বর সংরক্ষণ করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// ==================== DELETE MARK ====================
// DELETE /api/exam-marks/:id
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const markId = parseInt(req.params.id);
    const { role, madrasa_id: userMadrasaId } = req.user;

    // Get the mark with exam info
    const mark = await prisma.examResult.findUnique({
      where: { id: markId },
      include: {
        exam: true
      }
    });

    if (!mark) {
      return res.status(404).json({
        success: false,
        message: 'নম্বর পাওয়া যায়নি'
      });
    }

    // Verify access
    if (role !== 'super_admin' && mark.exam.madrasa_id !== userMadrasaId) {
      return res.status(403).json({
        success: false,
        message: 'আপনার এই নম্বর মুছে ফেলার অনুমতি নেই'
      });
    }

    await prisma.examResult.delete({
      where: { id: markId }
    });

    res.json({
      success: true,
      message: 'নম্বর মুছে ফেলা হয়েছে'
    });

  } catch (error) {
    console.error('Error deleting mark:', error);
    res.status(500).json({
      success: false,
      message: 'নম্বর মুছে ফেলতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

module.exports = router;

