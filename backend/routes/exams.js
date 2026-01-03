const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');

// Get all exams for a madrasa
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { madrasa_id } = req.query;
    const { role, madrasa_id: userMadrasaId } = req.user;

    // Verify authorization
    const madrasaIdToQuery = role === 'super_admin' && madrasa_id ? parseInt(madrasa_id) : userMadrasaId;

    if (!madrasaIdToQuery) {
      return res.status(400).json({
        success: false,
        message: 'মাদরাসা ID প্রয়োজন'
      });
    }

    const exams = await prisma.exam.findMany({
      where: {
        madrasa_id: madrasaIdToQuery,
        is_active: true
      },
      include: {
        examSubjects: {
          include: {
            subject: {
              include: {
                class: true
              }
            }
          }
        },
        _count: {
          select: {
            results: true
          }
        }
      },
      orderBy: {
        start_date: 'desc'
      }
    });

    res.json({
      success: true,
      data: exams
    });
  } catch (error) {
    console.error('Error fetching exams:', error);
    res.status(500).json({
      success: false,
      message: 'পরীক্ষা তালিকা লোড করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// Get single exam by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { role, madrasa_id } = req.user;

    const exam = await prisma.exam.findUnique({
      where: { id: parseInt(id) },
      include: {
        examSubjects: {
          include: {
            subject: {
              include: {
                class: true
              }
            }
          }
        },
        results: {
          include: {
            student: true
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

    // Verify authorization
    if (role !== 'super_admin' && exam.madrasa_id !== madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'আপনার এই পরীক্ষা দেখার অনুমতি নেই'
      });
    }

    res.json({
      success: true,
      data: exam
    });
  } catch (error) {
    console.error('Error fetching exam:', error);
    res.status(500).json({
      success: false,
      message: 'পরীক্ষা লোড করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// Create new exam
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      name,
      description,
      exam_type,
      subject_ids, // Array of subject IDs (can be from multiple classes)
      start_date,
      end_date,
      total_marks,
      pass_marks
    } = req.body;

    const { id: userId, madrasa_id, role } = req.user;

    // Validate required fields
    if (!name || !subject_ids || !Array.isArray(subject_ids) || subject_ids.length === 0 || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'সকল প্রয়োজনীয় তথ্য প্রদান করুন। অন্তত একটি বিষয় নির্বাচন করুন।'
      });
    }

    // Verify all subjects exist and belong to user's madrasa
    const subjects = await prisma.subject.findMany({
      where: {
        id: { in: subject_ids.map(id => parseInt(id)) },
        madrasa_id: role === 'super_admin' ? undefined : madrasa_id
      }
    });

    if (subjects.length !== subject_ids.length) {
      return res.status(404).json({
        success: false,
        message: 'সকল বিষয় পাওয়া যায়নি অথবা আপনার মাদরাসার নয়'
      });
    }

    // Get madrasa_id from the first subject
    const subjectMadrasaId = subjects[0].madrasa_id;

    // Create exam with subjects
    const exam = await prisma.exam.create({
      data: {
        name,
        description,
        exam_type,
        madrasa_id: subjectMadrasaId,
        start_date: new Date(start_date),
        end_date: new Date(end_date),
        total_marks: total_marks ? parseInt(total_marks) : 100,
        pass_marks: pass_marks ? parseInt(pass_marks) : 40,
        created_by: userId,
        is_active: true,
        examSubjects: {
          create: subject_ids.map(subject_id => ({
            subject_id: parseInt(subject_id)
          }))
        }
      },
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

    res.status(201).json({
      success: true,
      message: 'পরীক্ষা সফলভাবে তৈরি করা হয়েছে',
      data: exam
    });
  } catch (error) {
    console.error('Error creating exam:', error);
    res.status(500).json({
      success: false,
      message: 'পরীক্ষা তৈরি করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// Update exam
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      exam_type,
      start_date,
      end_date,
      total_marks,
      pass_marks,
      is_active
    } = req.body;

    const { role, madrasa_id } = req.user;

    // Check if exam exists
    const existingExam = await prisma.exam.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existingExam) {
      return res.status(404).json({
        success: false,
        message: 'পরীক্ষা পাওয়া যায়নি'
      });
    }

    // Verify authorization
    if (role !== 'super_admin' && existingExam.madrasa_id !== madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'আপনার এই পরীক্ষা সম্পাদনা করার অনুমতি নেই'
      });
    }

    const exam = await prisma.exam.update({
      where: { id: parseInt(id) },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(exam_type && { exam_type }),
        ...(start_date && { start_date: new Date(start_date) }),
        ...(end_date && { end_date: new Date(end_date) }),
        ...(total_marks && { total_marks: parseInt(total_marks) }),
        ...(pass_marks && { pass_marks: parseInt(pass_marks) }),
        ...(is_active !== undefined && { is_active })
      },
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

    res.json({
      success: true,
      message: 'পরীক্ষা সফলভাবে আপডেট করা হয়েছে',
      data: exam
    });
  } catch (error) {
    console.error('Error updating exam:', error);
    res.status(500).json({
      success: false,
      message: 'পরীক্ষা আপডেট করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// Delete exam
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { role, madrasa_id } = req.user;

    // Check if exam exists
    const existingExam = await prisma.exam.findUnique({
      where: { id: parseInt(id) },
      include: {
        _count: {
          select: {
            results: true
          }
        }
      }
    });

    if (!existingExam) {
      return res.status(404).json({
        success: false,
        message: 'পরীক্ষা পাওয়া যায়নি'
      });
    }

    // Verify authorization
    if (role !== 'super_admin' && existingExam.madrasa_id !== madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'আপনার এই পরীক্ষা মুছে ফেলার অনুমতি নেই'
      });
    }

    // Check if exam has results
    if (existingExam._count.results > 0) {
      return res.status(400).json({
        success: false,
        message: 'এই পরীক্ষায় ফলাফল আছে, তাই মুছে ফেলা যাবে না। আপনি পরীক্ষাটি নিষ্ক্রিয় করতে পারেন।'
      });
    }

    await prisma.exam.delete({
      where: { id: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'পরীক্ষা সফলভাবে মুছে ফেলা হয়েছে'
    });
  } catch (error) {
    console.error('Error deleting exam:', error);
    res.status(500).json({
      success: false,
      message: 'পরীক্ষা মুছে ফেলতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// Get exam statistics
router.get('/stats/summary', authenticateToken, async (req, res) => {
  try {
    const { madrasa_id } = req.query;
    const { role, madrasa_id: userMadrasaId } = req.user;

    const madrasaIdToQuery = role === 'super_admin' && madrasa_id ? parseInt(madrasa_id) : userMadrasaId;

    if (!madrasaIdToQuery) {
      return res.status(400).json({
        success: false,
        message: 'মাদরাসা ID প্রয়োজন'
      });
    }

    const now = new Date();

    const [totalExams, upcomingExams, ongoingExams, completedExams] = await Promise.all([
      prisma.exam.count({
        where: {
          madrasa_id: madrasaIdToQuery,
          is_active: true
        }
      }),
      prisma.exam.count({
        where: {
          madrasa_id: madrasaIdToQuery,
          is_active: true,
          start_date: {
            gt: now
          }
        }
      }),
      prisma.exam.count({
        where: {
          madrasa_id: madrasaIdToQuery,
          is_active: true,
          start_date: {
            lte: now
          },
          end_date: {
            gte: now
          }
        }
      }),
      prisma.exam.count({
        where: {
          madrasa_id: madrasaIdToQuery,
          is_active: true,
          end_date: {
            lt: now
          }
        }
      })
    ]);

    res.json({
      success: true,
      data: {
        total_exams: totalExams,
        upcoming_exams: upcomingExams,
        ongoing_exams: ongoingExams,
        completed_exams: completedExams
      }
    });
  } catch (error) {
    console.error('Error fetching exam stats:', error);
    res.status(500).json({
      success: false,
      message: 'পরীক্ষার পরিসংখ্যান লোড করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

// Generate Admit Cards for an exam
router.get('/:id/admit-cards', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { role, madrasa_id } = req.user;

    // Get exam with all details
    const exam = await prisma.exam.findUnique({
      where: { id: parseInt(id) },
      include: {
        examSubjects: {
          include: {
            subject: {
              include: {
                class: {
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
                            profile_picture: true,
                            father_name: true,
                            mother_name: true,
                            village: true
                          }
                        }
                      }
                    }
                  }
                }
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

    // Verify authorization
    if (role !== 'super_admin' && exam.madrasa_id !== madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'আপনার এই পরীক্ষার admit card দেখার অনুমতি নেই'
      });
    }

    // Get unique students from all classes
    const studentSet = new Set();
    const studentsData = [];

    exam.examSubjects.forEach(examSubject => {
      examSubject.subject.class.enrollments.forEach(enrollment => {
        if (!studentSet.has(enrollment.student.id)) {
          studentSet.add(enrollment.student.id);
          studentsData.push({
            student: enrollment.student,
            classes: []
          });
        }
      });
    });

    // Add class and subject info to each student
    exam.examSubjects.forEach(examSubject => {
      examSubject.subject.class.enrollments.forEach(enrollment => {
        const studentData = studentsData.find(s => s.student.id === enrollment.student.id);
        if (studentData) {
          const existingClass = studentData.classes.find(c => c.id === examSubject.subject.class.id);
          if (!existingClass) {
            studentData.classes.push({
              id: examSubject.subject.class.id,
              name: examSubject.subject.class.name,
              subjects: [examSubject.subject.name]
            });
          } else {
            if (!existingClass.subjects.includes(examSubject.subject.name)) {
              existingClass.subjects.push(examSubject.subject.name);
            }
          }
        }
      });
    });

    res.json({
      success: true,
      data: {
        exam: {
          id: exam.id,
          name: exam.name,
          exam_type: exam.exam_type,
          start_date: exam.start_date,
          end_date: exam.end_date,
          total_marks: exam.total_marks,
          pass_marks: exam.pass_marks
        },
        students: studentsData
      }
    });
  } catch (error) {
    console.error('Error generating admit cards:', error);
    res.status(500).json({
      success: false,
      message: 'Admit card তৈরি করতে সমস্যা হয়েছে',
      error: error.message
    });
  }
});

module.exports = router;
