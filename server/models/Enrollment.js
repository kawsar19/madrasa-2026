const { prisma } = require('../config/prisma');

class Enrollment {
  // Create a new enrollment
  static async create(enrollmentData) {
    const { student_id, class_id, enrolled_at } = enrollmentData;
    
    const enrollment = await prisma.enrollment.create({
      data: {
        student_id: parseInt(student_id),
        class_id: parseInt(class_id),
        enrolled_at: enrolled_at || new Date(),
        is_active: true
      }
    });
    
    return enrollment;
  }

  // Get all enrollments
  static async findAll() {
    const enrollments = await prisma.enrollment.findMany({
      select: {
        id: true,
        student_id: true,
        class_id: true,
        enrolled_at: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true
          }
        },
        class: {
          select: {
            id: true,
            name: true,
            description: true,
            max_students: true,
            madrasa: {
              select: {
                id: true,
                name: true,
                address: true
              }
            }
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    
    return enrollments;
  }

  // Find enrollment by ID
  static async findById(id) {
    const enrollment = await prisma.enrollment.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        student_id: true,
        class_id: true,
        enrolled_at: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true
          }
        },
        class: {
          select: {
            id: true,
            name: true,
            description: true,
            max_students: true,
            madrasa: {
              select: {
                id: true,
                name: true,
                address: true
              }
            }
          }
        }
      }
    });
    
    return enrollment;
  }

  // Find enrollment by student and class
  static async findByStudentAndClass(studentId, classId) {
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        student_id: parseInt(studentId),
        class_id: parseInt(classId)
      },
      select: {
        id: true,
        student_id: true,
        class_id: true,
        enrolled_at: true,
        is_active: true,
        created_at: true,
        updated_at: true
      }
    });
    
    return enrollment;
  }

  // Update enrollment
  static async update(id, enrollmentData) {
    const { enrolled_at, is_active } = enrollmentData;
    
    const enrollment = await prisma.enrollment.update({
      where: { id: parseInt(id) },
      data: {
        enrolled_at,
        is_active
      }
    });
    
    return enrollment;
  }

  // Delete enrollment
  static async delete(id) {
    await prisma.enrollment.delete({
      where: { id: parseInt(id) }
    });
    
    return true;
  }

  // Find enrollments by student
  static async findByStudent(studentId) {
    const enrollments = await prisma.enrollment.findMany({
      where: {
        student_id: parseInt(studentId),
        is_active: true
      },
      select: {
        id: true,
        student_id: true,
        class_id: true,
        enrolled_at: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        class: {
          select: {
            id: true,
            name: true,
            description: true,
            max_students: true,
            madrasa: {
              select: {
                id: true,
                name: true,
                address: true
              }
            }
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    
    return enrollments;
  }

  // Find enrollments by class
  static async findByClass(classId) {
    const enrollments = await prisma.enrollment.findMany({
      where: {
        class_id: parseInt(classId),
        is_active: true
      },
      select: {
        id: true,
        student_id: true,
        class_id: true,
        enrolled_at: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    
    return enrollments;
  }

  // Find enrollments by madrasa
  static async findByMadrasa(madrasaId) {
    const enrollments = await prisma.enrollment.findMany({
      where: {
        class: {
          madrasa_id: parseInt(madrasaId)
        },
        is_active: true
      },
      select: {
        id: true,
        student_id: true,
        class_id: true,
        enrolled_at: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        student: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true
          }
        },
        class: {
          select: {
            id: true,
            name: true,
            description: true,
            max_students: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    
    return enrollments;
  }

  // Deactivate enrollment
  static async deactivate(id) {
    const enrollment = await prisma.enrollment.update({
      where: { id: parseInt(id) },
      data: { is_active: false }
    });
    
    return enrollment;
  }

  // Activate enrollment
  static async activate(id) {
    const enrollment = await prisma.enrollment.update({
      where: { id: parseInt(id) },
      data: { is_active: true }
    });
    
    return enrollment;
  }

  // Get enrollment statistics for madrasa
  static async getStats(madrasaId) {
    const totalEnrollments = await prisma.enrollment.count({
      where: {
        class: {
          madrasa_id: parseInt(madrasaId)
        },
        is_active: true
      }
    });

    const enrollmentsByClass = await prisma.enrollment.groupBy({
      by: ['class_id'],
      where: {
        class: {
          madrasa_id: parseInt(madrasaId)
        },
        is_active: true
      },
      _count: {
        id: true
      }
    });

    return {
      total_enrollments: totalEnrollments,
      enrollments_by_class: enrollmentsByClass,
      madrasa_id: parseInt(madrasaId)
    };
  }

  // Check if student is enrolled in class
  static async isStudentEnrolled(studentId, classId) {
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        student_id: parseInt(studentId),
        class_id: parseInt(classId),
        is_active: true
      }
    });
    
    return !!enrollment;
  }

  // Get enrollment count for class
  static async getClassEnrollmentCount(classId) {
    const count = await prisma.enrollment.count({
      where: {
        class_id: parseInt(classId),
        is_active: true
      }
    });
    
    return count;
  }
}

module.exports = Enrollment;