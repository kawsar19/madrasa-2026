const { prisma } = require('../config/prisma');

class Subject {
  // Create a new subject
  static async create(subjectData) {
    const { name, description, class_id, teacher_id, madrasa_id } = subjectData;
    
    const subject = await prisma.subject.create({
      data: {
        name,
        description,
        class_id: class_id ? parseInt(class_id) : null,
        teacher_id: teacher_id ? parseInt(teacher_id) : null,
        madrasa_id: parseInt(madrasa_id),
        is_active: true
      }
    });
    
    return subject;
  }

  // Get all subjects
  static async findAll() {
    const subjects = await prisma.subject.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        class_id: true,
        teacher_id: true,
        madrasa_id: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        class: {
          select: {
            id: true,
            name: true
          }
        },
        teacher: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        madrasa: {
          select: {
            id: true,
            name: true,
            address: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    
    return subjects;
  }

  // Find subject by ID
  static async findById(id) {
    const subject = await prisma.subject.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true,
        description: true,
        class_id: true,
        teacher_id: true,
        madrasa_id: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        class: {
          select: {
            id: true,
            name: true
          }
        },
        teacher: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        madrasa: {
          select: {
            id: true,
            name: true,
            address: true
          }
        }
      }
    });
    
    return subject;
  }

  // Update subject
  static async update(id, subjectData) {
    const { name, description, class_id, teacher_id, is_active } = subjectData;
    
    const subject = await prisma.subject.update({
      where: { id: parseInt(id) },
      data: {
        name,
        description,
        class_id: class_id ? parseInt(class_id) : null,
        teacher_id: teacher_id ? parseInt(teacher_id) : null,
        is_active
      }
    });
    
    return subject;
  }

  // Delete subject
  static async delete(id) {
    await prisma.subject.delete({
      where: { id: parseInt(id) }
    });
    
    return true;
  }

  // Find subjects by madrasa
  static async findByMadrasa(madrasaId) {
    const subjects = await prisma.subject.findMany({
      where: {
        madrasa_id: parseInt(madrasaId)
      },
      select: {
        id: true,
        name: true,
        description: true,
        class_id: true,
        teacher_id: true,
        madrasa_id: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        class: {
          select: {
            id: true,
            name: true
          }
        },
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
    
    return subjects;
  }

  // Find subjects by class
  static async findByClass(classId) {
    const subjects = await prisma.subject.findMany({
      where: {
        class_id: parseInt(classId),
        is_active: true
      },
      select: {
        id: true,
        name: true,
        description: true,
        class_id: true,
        teacher_id: true,
        madrasa_id: true,
        is_active: true,
        created_at: true,
        updated_at: true,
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
    
    return subjects;
  }

  // Find subjects by teacher
  static async findByTeacher(teacherId) {
    const subjects = await prisma.subject.findMany({
      where: {
        teacher_id: parseInt(teacherId),
        is_active: true
      },
      select: {
        id: true,
        name: true,
        description: true,
        class_id: true,
        teacher_id: true,
        madrasa_id: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        class: {
          select: {
            id: true,
            name: true
          }
        },
        madrasa: {
          select: {
            id: true,
            name: true,
            address: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    
    return subjects;
  }

  // Deactivate subject
  static async deactivate(id) {
    const subject = await prisma.subject.update({
      where: { id: parseInt(id) },
      data: { is_active: false }
    });
    
    return subject;
  }

  // Activate subject
  static async activate(id) {
    const subject = await prisma.subject.update({
      where: { id: parseInt(id) },
      data: { is_active: true }
    });
    
    return subject;
  }

  // Get subject statistics for madrasa
  static async getStats(madrasaId) {
    const stats = await prisma.subject.aggregate({
      where: {
        madrasa_id: parseInt(madrasaId)
      },
      _count: {
        id: true
      },
      _avg: {
        credits: true
      }
    });

    const activeSubjects = await prisma.subject.count({
      where: {
        madrasa_id: parseInt(madrasaId),
        is_active: true
      }
    });

    const subjectsWithTeachers = await prisma.subject.count({
      where: {
        madrasa_id: parseInt(madrasaId),
        teacher_id: {
          not: null
        }
      }
    });

    return {
      total_subjects: stats._count.id,
      active_subjects: activeSubjects,
      avg_credits: stats._avg.credits || 0,
      subjects_with_teachers: subjectsWithTeachers,
      madrasa_id: parseInt(madrasaId)
    };
  }

  // Get madrasa statistics (alias for getStats)
  static async getMadrasaStats(madrasaId) {
    return await this.getStats(madrasaId);
  }

  // Search subjects
  static async search(madrasaId, query) {
    const subjects = await prisma.subject.findMany({
      where: {
        madrasa_id: parseInt(madrasaId),
        OR: [
          {
            name: {
              contains: query,
              mode: 'insensitive'
            }
          },
          {
            description: {
              contains: query,
              mode: 'insensitive'
            }
          }
        ]
      },
      select: {
        id: true,
        name: true,
        description: true,
        class_id: true,
        teacher_id: true,
        madrasa_id: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        class: {
          select: {
            id: true,
            name: true
          }
        },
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
    
    return subjects;
  }
}

module.exports = Subject;