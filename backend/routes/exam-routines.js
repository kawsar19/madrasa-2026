const express = require('express');
const router = express.Router();
const { prisma } = require('../config/prisma');
const { authenticateToken } = require('../middleware/auth');

const includeRoutineRelations = {
  exam: {
    include: {
      examSubjects: {
        include: {
          subject: true,
        },
      },
    },
  },
  class: true,
  entries: {
    include: {
      subject: {
        include: {
          class: true,
        },
      },
    },
    orderBy: {
      order_index: 'asc',
    },
  },
};

const formatRoutineResponse = (routine) => ({
  ...routine,
  entries: routine.entries.map((entry) => ({
    ...entry,
    exam_date: entry.exam_date.toISOString().split('T')[0],
  })),
});

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { madrasa_id, exam_id, class_id } = req.query;
    const { role, madrasa_id: userMadrasaId } = req.user;

    const madrasaIdToQuery =
      role === 'super_admin' && madrasa_id ? parseInt(madrasa_id, 10) : userMadrasaId;

    if (!madrasaIdToQuery) {
      return res.status(400).json({
        success: false,
        message: 'মাদরাসা নির্ধারণ করা যায়নি',
      });
    }

    const whereClause = {
      madrasa_id: madrasaIdToQuery,
    };

    if (class_id) {
      whereClause.class_id = parseInt(class_id, 10);
    }

    if (exam_id) {
      whereClause.exam_id = parseInt(exam_id, 10);
    }

    const routines = await prisma.examRoutine.findMany({
      where: whereClause,
      include: includeRoutineRelations,
      orderBy: {
        updated_at: 'desc',
      },
    });

    res.json({
      success: true,
      data: routines.map(formatRoutineResponse),
    });
  } catch (error) {
    console.error('Error fetching exam routines:', error);
    res.status(500).json({
      success: false,
      message: 'রুটিন লোড করতে সমস্যা হয়েছে',
      error: error.message,
    });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const routineId = parseInt(req.params.id, 10);
    const { role, madrasa_id } = req.user;

    const routine = await prisma.examRoutine.findUnique({
      where: { id: routineId },
      include: includeRoutineRelations,
    });

    if (!routine) {
      return res.status(404).json({
        success: false,
        message: 'রুটিন পাওয়া যায়নি',
      });
    }

    if (role !== 'super_admin' && routine.madrasa_id !== madrasa_id) {
      return res.status(403).json({
        success: false,
        message: 'এই রুটিন দেখার অনুমতি আপনার নেই',
      });
    }

    res.json({
      success: true,
      data: formatRoutineResponse(routine),
    });
  } catch (error) {
    console.error('Error fetching exam routine:', error);
    res.status(500).json({
      success: false,
      message: 'রুটিন লোড করতে সমস্যা হয়েছে',
      error: error.message,
    });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { id: userId, role, madrasa_id: userMadrasaId } = req.user;
    const {
      madrasa_id,
      exam_id,
      class_id,
      title,
      note,
      entries,
    } = req.body;

    const madrasaId =
      role === 'super_admin' && madrasa_id
        ? parseInt(madrasa_id, 10)
        : userMadrasaId;

    if (!madrasaId) {
      return res.status(400).json({
        success: false,
        message: 'মাদরাসা নির্ধারণ করা যায়নি',
      });
    }

    if (!class_id || !title || !entries || !Array.isArray(entries) || entries.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'রুটিন সংরক্ষণ করতে ক্লাস, শিরোনাম এবং বিষয়ের তালিকা প্রয়োজন',
      });
    }

    const classId = parseInt(class_id, 10);
    const examId = exam_id ? parseInt(exam_id, 10) : null;

    const formattedEntries = entries.map((entry, index) => {
      if (
        !entry.subject_id ||
        !entry.exam_date ||
        !entry.start_time ||
        !entry.end_time
      ) {
        throw new Error('প্রতিটি সারির জন্য বিষয়, তারিখ এবং সময় প্রয়োজন');
      }

      return {
        subject_id: parseInt(entry.subject_id, 10),
        exam_date: new Date(entry.exam_date),
        start_time: entry.start_time,
        end_time: entry.end_time,
        order_index: entry.order_index ?? index + 1,
      };
    });

    const uniqueWhere = {
      madrasa_id_class_id_exam_id: {
        madrasa_id: madrasaId,
        class_id: classId,
        exam_id: examId,
      },
    };

    const existingRoutine = await prisma.examRoutine.findUnique({
      where: uniqueWhere,
      include: { entries: true },
    });

    let routine;

    if (existingRoutine) {
      routine = await prisma.examRoutine.update({
        where: { id: existingRoutine.id },
        data: {
          title,
          note,
          entries: {
            deleteMany: {},
            create: formattedEntries,
          },
        },
        include: includeRoutineRelations,
      });
    } else {
      routine = await prisma.examRoutine.create({
        data: {
          madrasa_id: madrasaId,
          exam_id: examId,
          class_id: classId,
          title,
          note,
          created_by: userId,
          entries: {
            create: formattedEntries,
          },
        },
        include: includeRoutineRelations,
      });
    }

    res.status(existingRoutine ? 200 : 201).json({
      success: true,
      message: existingRoutine ? 'রুটিন আপডেট করা হয়েছে' : 'রুটিন সংরক্ষণ করা হয়েছে',
      data: formatRoutineResponse(routine),
    });
  } catch (error) {
    console.error('Error saving exam routine:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'রুটিন সংরক্ষণ করতে সমস্যা হয়েছে',
    });
  }
});

module.exports = router;

