const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken, authorize } = require('../middleware/auth');

// Get all leave requests (Principal can see all, Teachers see only their own)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { role, id: userId, madrasa_id } = req.user;
    const { status, teacher_id, page = 1, limit = 50 } = req.query;
    
    const skip = (page - 1) * limit;
    
    let where = {
      madrasa_id: madrasa_id
    };

    // Teachers can only see their own leaves
    if (role === 'teacher') {
      where.teacher_id = userId;
    } else if (teacher_id) {
      // Principal can filter by teacher
      where.teacher_id = parseInt(teacher_id);
    }

    if (status) {
      where.status = status;
    }

    const [leaves, total] = await Promise.all([
      prisma.teacherLeave.findMany({
        where,
        include: {
          teacher: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true
            }
          },
          reviewer: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: {
          created_at: 'desc'
        },
        skip: parseInt(skip),
        take: parseInt(limit)
      }),
      prisma.teacherLeave.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        leaves,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error fetching leave requests:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch leave requests'
    });
  }
});

// Get single leave request
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id: userId, role, madrasa_id } = req.user;
    const { id } = req.params;

    const leave = await prisma.teacherLeave.findFirst({
      where: {
        id: parseInt(id),
        madrasa_id: madrasa_id
      },
      include: {
        teacher: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        reviewer: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });

    if (!leave) {
      return res.status(404).json({
        success: false,
        error: 'Leave request not found'
      });
    }

    // Teachers can only view their own leaves
    if (role === 'teacher' && leave.teacher_id !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this leave request'
      });
    }

    res.json({
      success: true,
      data: leave
    });
  } catch (error) {
    console.error('Error fetching leave request:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch leave request'
    });
  }
});

// Create leave request (Teachers only)
router.post('/', authenticateToken, authorize('teacher'), async (req, res) => {
  try {
    const { id: userId, madrasa_id } = req.user;
    const { leave_type, start_date, end_date, reason } = req.body;

    // Validate required fields
    if (!start_date || !end_date || !reason) {
      return res.status(400).json({
        success: false,
        error: 'Start date, end date, and reason are required'
      });
    }

    // Calculate total days
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    const diffTime = Math.abs(endDate - startDate);
    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    // Validate dates
    if (startDate > endDate) {
      return res.status(400).json({
        success: false,
        error: 'Start date cannot be after end date'
      });
    }

    // Check for overlapping leaves
    const overlapping = await prisma.teacherLeave.findFirst({
      where: {
        teacher_id: userId,
        status: {
          in: ['pending', 'approved']
        },
        OR: [
          {
            AND: [
              { start_date: { lte: startDate } },
              { end_date: { gte: startDate } }
            ]
          },
          {
            AND: [
              { start_date: { lte: endDate } },
              { end_date: { gte: endDate } }
            ]
          },
          {
            AND: [
              { start_date: { gte: startDate } },
              { end_date: { lte: endDate } }
            ]
          }
        ]
      }
    });

    if (overlapping) {
      return res.status(400).json({
        success: false,
        error: 'You already have a leave request for this period'
      });
    }

    const leave = await prisma.teacherLeave.create({
      data: {
        teacher_id: userId,
        leave_type: leave_type || 'casual',
        start_date: startDate,
        end_date: endDate,
        total_days: totalDays,
        reason,
        status: 'pending',
        madrasa_id: madrasa_id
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
      message: 'Leave request submitted successfully',
      data: leave
    });
  } catch (error) {
    console.error('Error creating leave request:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create leave request'
    });
  }
});

// Update leave request (Teachers can only update their own pending leaves)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id: userId, role, madrasa_id } = req.user;
    const { id } = req.params;
    const { leave_type, start_date, end_date, reason } = req.body;

    const leave = await prisma.teacherLeave.findFirst({
      where: {
        id: parseInt(id),
        madrasa_id: madrasa_id
      }
    });

    if (!leave) {
      return res.status(404).json({
        success: false,
        error: 'Leave request not found'
      });
    }

    // Only teachers can update their own pending leaves
    if (role === 'teacher' && leave.teacher_id !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this leave request'
      });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({
        success: false,
        error: 'Only pending leave requests can be updated'
      });
    }

    let updateData = {};
    
    if (leave_type) updateData.leave_type = leave_type;
    if (reason) updateData.reason = reason;
    
    if (start_date || end_date) {
      const startDate = start_date ? new Date(start_date) : leave.start_date;
      const endDate = end_date ? new Date(end_date) : leave.end_date;
      
      const diffTime = Math.abs(endDate - startDate);
      const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

      updateData.start_date = startDate;
      updateData.end_date = endDate;
      updateData.total_days = totalDays;
    }

    const updated = await prisma.teacherLeave.update({
      where: { id: parseInt(id) },
      data: updateData,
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
      message: 'Leave request updated successfully',
      data: updated
    });
  } catch (error) {
    console.error('Error updating leave request:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update leave request'
    });
  }
});

// Cancel leave request (Teachers can cancel their own pending/approved leaves)
router.patch('/:id/cancel', authenticateToken, authorize('teacher'), async (req, res) => {
  try {
    const { id: userId, madrasa_id } = req.user;
    const { id } = req.params;

    const leave = await prisma.teacherLeave.findFirst({
      where: {
        id: parseInt(id),
        teacher_id: userId,
        madrasa_id: madrasa_id
      }
    });

    if (!leave) {
      return res.status(404).json({
        success: false,
        error: 'Leave request not found'
      });
    }

    if (leave.status === 'cancelled' || leave.status === 'rejected') {
      return res.status(400).json({
        success: false,
        error: 'This leave request cannot be cancelled'
      });
    }

    const updated = await prisma.teacherLeave.update({
      where: { id: parseInt(id) },
      data: {
        status: 'cancelled'
      }
    });

    res.json({
      success: true,
      message: 'Leave request cancelled successfully',
      data: updated
    });
  } catch (error) {
    console.error('Error cancelling leave request:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to cancel leave request'
    });
  }
});

// Review leave request (Principal only)
router.patch('/:id/review', authenticateToken, authorize('madrasa_principal'), async (req, res) => {
  try {
    const { id: userId, madrasa_id } = req.user;
    const { id } = req.params;
    const { status, review_notes } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Status must be either approved or rejected'
      });
    }

    const leave = await prisma.teacherLeave.findFirst({
      where: {
        id: parseInt(id),
        madrasa_id: madrasa_id
      }
    });

    if (!leave) {
      return res.status(404).json({
        success: false,
        error: 'Leave request not found'
      });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({
        success: false,
        error: 'Only pending leave requests can be reviewed'
      });
    }

    const updated = await prisma.teacherLeave.update({
      where: { id: parseInt(id) },
      data: {
        status,
        reviewed_by: userId,
        reviewed_at: new Date(),
        review_notes: review_notes || null
      },
      include: {
        teacher: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        reviewer: {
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
      message: `Leave request ${status} successfully`,
      data: updated
    });
  } catch (error) {
    console.error('Error reviewing leave request:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to review leave request'
    });
  }
});

// Get leave statistics (for teachers - their stats, for principal - all stats)
router.get('/stats/summary', authenticateToken, async (req, res) => {
  try {
    const { id: userId, role, madrasa_id } = req.user;

    let where = { madrasa_id };
    
    if (role === 'teacher') {
      where.teacher_id = userId;
    }

    const [pending, approved, rejected, cancelled, totalDays] = await Promise.all([
      prisma.teacherLeave.count({ where: { ...where, status: 'pending' } }),
      prisma.teacherLeave.count({ where: { ...where, status: 'approved' } }),
      prisma.teacherLeave.count({ where: { ...where, status: 'rejected' } }),
      prisma.teacherLeave.count({ where: { ...where, status: 'cancelled' } }),
      prisma.teacherLeave.aggregate({
        where: { ...where, status: 'approved' },
        _sum: { total_days: true }
      })
    ]);

    res.json({
      success: true,
      data: {
        pending,
        approved,
        rejected,
        cancelled,
        total_approved_days: totalDays._sum.total_days || 0
      }
    });
  } catch (error) {
    console.error('Error fetching leave statistics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch leave statistics'
    });
  }
});

module.exports = router;

