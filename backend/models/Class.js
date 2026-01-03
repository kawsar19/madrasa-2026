const { prisma } = require('../config/prisma');

class Class {
  // Create a new class
  static async create(classData) {
    const { name, description, teacher_id, madrasa_id, start_date, end_date, is_past_class } = classData;
    
    const classObj = await prisma.class.create({
      data: {
        name,
        description,
        teacher_id: teacher_id ? parseInt(teacher_id) : null,
        madrasa_id: parseInt(madrasa_id),
        start_date: start_date ? new Date(start_date) : null,
        end_date: end_date ? new Date(end_date) : null,
        is_past_class: is_past_class !== undefined ? is_past_class : false,
        is_active: true
      }
    });
    
    return classObj;
  }

  // Get all classes
  static async findAll() {
    const classes = await prisma.class.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        teacher_id: true,
        madrasa_id: true,
        start_date: true,
        end_date: true,
        is_past_class: true,
        is_active: true,
        created_at: true,
        updated_at: true,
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
    
    return classes;
  }

  // Find class by ID
  static async findById(id) {
    const classObj = await prisma.class.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true,
        description: true,
        teacher_id: true,
        madrasa_id: true,
        start_date: true,
        end_date: true,
        is_past_class: true,
        is_active: true,
        created_at: true,
        updated_at: true,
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
    
    return classObj;
  }

  // Update class
  static async update(id, classData) {
    const { name, description, teacher_id, start_date, end_date, is_past_class, is_active } = classData;
    
    const updateData = {
      name,
      description,
      teacher_id: teacher_id ? parseInt(teacher_id) : null,
      is_active
    };

    if (start_date !== undefined) {
      updateData.start_date = start_date ? new Date(start_date) : null;
    }
    if (end_date !== undefined) {
      updateData.end_date = end_date ? new Date(end_date) : null;
    }
    if (is_past_class !== undefined) {
      updateData.is_past_class = is_past_class;
    }
    
    const classObj = await prisma.class.update({
      where: { id: parseInt(id) },
      data: updateData
    });
    
    return classObj;
  }

  // Delete class
  static async delete(id) {
    await prisma.class.delete({
      where: { id: parseInt(id) }
    });
    
    return true;
  }

  // Find classes by madrasa
  static async findByMadrasa(madrasaId) {
    const classes = await prisma.class.findMany({
      where: {
        madrasa_id: parseInt(madrasaId),
        is_active: true
      },
      select: {
        id: true,
        name: true,
        description: true,
        teacher_id: true,
        madrasa_id: true,
        start_date: true,
        end_date: true,
        is_past_class: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        teacher: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        _count: {
          select: {
            enrollments: true,
            subjects: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    
    // Format the response to include counts
    const formattedClasses = classes.map(cls => ({
      ...cls,
      teacher_name: cls.teacher?.name,
      enrolled_students: cls._count.enrollments,
      total_subjects: cls._count.subjects,
      _count: undefined // Remove _count from response
    }));
    
    return formattedClasses;
  }

  // Find classes by teacher
  static async findByTeacher(teacherId) {
    const classes = await prisma.class.findMany({
      where: {
        teacher_id: parseInt(teacherId),
        is_active: true
      },
      select: {
        id: true,
        name: true,
        description: true,
        teacher_id: true,
        madrasa_id: true,
        start_date: true,
        end_date: true,
        is_past_class: true,
        is_active: true,
        created_at: true,
        updated_at: true,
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
    
    return classes;
  }

  // Get class with enrollment count
  static async findByIdWithEnrollments(id) {
    const classObj = await prisma.class.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true,
        description: true,
        teacher_id: true,
        madrasa_id: true,
        start_date: true,
        end_date: true,
        is_past_class: true,
        is_active: true,
        created_at: true,
        updated_at: true,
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
        },
        enrollments: {
          where: { is_active: true },
          select: {
            id: true,
            student_id: true,
            student: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        }
      }
    });

    if (!classObj) return null;

    return {
      ...classObj,
      enrolled_students: classObj.enrollments.length
    };
  }

  // Get classes by madrasa with enrollment counts
  static async findByMadrasaWithEnrollments(madrasaId) {
    const classes = await prisma.class.findMany({
      where: {
        madrasa_id: parseInt(madrasaId),
        is_active: true
      },
      select: {
        id: true,
        name: true,
        description: true,
        teacher_id: true,
        madrasa_id: true,
        start_date: true,
        end_date: true,
        is_past_class: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        teacher: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        enrollments: {
          where: { is_active: true },
          select: {
            id: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    return classes.map(cls => ({
      ...cls,
      enrolled_students: cls.enrollments.length
    }));
  }

  // Deactivate class
  static async deactivate(id) {
    const classObj = await prisma.class.update({
      where: { id: parseInt(id) },
      data: { is_active: false }
    });
    
    return classObj;
  }

  // Activate class
  static async activate(id) {
    const classObj = await prisma.class.update({
      where: { id: parseInt(id) },
      data: { is_active: true }
    });
    
    return classObj;
  }

  // Get class statistics for madrasa
  static async getStats(madrasaId) {
    const stats = await prisma.class.aggregate({
      where: {
        madrasa_id: parseInt(madrasaId),
        is_active: true
      },
      _count: {
        id: true
      }
    });

    const classesWithTeachers = await prisma.class.count({
      where: {
        madrasa_id: parseInt(madrasaId),
        is_active: true,
        teacher_id: {
          not: null
        }
      }
    });

    const pastClasses = await prisma.class.count({
      where: {
        madrasa_id: parseInt(madrasaId),
        is_past_class: true
      }
    });

    const currentClasses = await prisma.class.count({
      where: {
        madrasa_id: parseInt(madrasaId),
        is_past_class: false,
        is_active: true
      }
    });

    return {
      total_classes: stats._count.id,
      classes_with_teachers: classesWithTeachers,
      past_classes: pastClasses,
      current_classes: currentClasses,
      madrasa_id: parseInt(madrasaId)
    };
  }

  // Search classes
  static async search(madrasaId, query) {
    const classes = await prisma.class.findMany({
      where: {
        madrasa_id: parseInt(madrasaId),
        is_active: true,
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
        teacher_id: true,
        madrasa_id: true,
        start_date: true,
        end_date: true,
        is_past_class: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        teacher: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        _count: {
          select: {
            enrollments: true,
            subjects: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    
    // Format the response to include counts
    const formattedClasses = classes.map(cls => ({
      ...cls,
      teacher_name: cls.teacher?.name,
      enrolled_students: cls._count.enrollments,
      total_subjects: cls._count.subjects,
      _count: undefined // Remove _count from response
    }));
    
    return formattedClasses;
  }

  // Get madrasa statistics (alias for getStats)
  static async getMadrasaStats(madrasaId) {
    return await this.getStats(madrasaId);
  }

  // Find class with enrolled students
  static async findByIdWithStudents(id) {
    // First get the class to know its madrasa_id
    const classInfo = await prisma.class.findUnique({
      where: { id: parseInt(id) },
      select: { madrasa_id: true }
    });

    if (!classInfo) return null;

    // Then get full class data with filtered enrollments
    const classObj = await prisma.class.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true,
        description: true,
        teacher_id: true,
        madrasa_id: true,
        start_date: true,
        end_date: true,
        is_past_class: true,
        is_active: true,
        created_at: true,
        updated_at: true,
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
        },
        enrollments: {
          where: { 
            is_active: true,
            // SECURITY: Only include students from the same madrasa
            // Note: We include both active and inactive students in enrollment list
            // but filter out students with NULL madrasa_id
            student: {
              madrasa_id: classInfo.madrasa_id
            }
          },
          select: {
            id: true,
            student_id: true,
            enrolled_at: true,
            student: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                father_name: true,
                madrasa_id: true,
                is_active: true
              }
            }
          }
        }
      }
    });

    if (!classObj) return null;

    return {
      ...classObj,
      enrolled_students: classObj.enrollments.length
    };
  }

  // Get enrollment count (removed max_students logic)
  static async getEnrollmentCount(id) {
    const classObj = await prisma.class.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true,
        start_date: true,
        end_date: true,
        is_past_class: true,
        enrollments: {
          where: { is_active: true },
          select: {
            id: true
          }
        }
      }
    });

    if (!classObj) return null;

    const enrolledCount = classObj.enrollments.length;

    return {
      class_id: classObj.id,
      class_name: classObj.name,
      enrolled_students: enrolledCount
    };
  }

  // Assign teacher to class
  static async assignTeacher(id, teacherId) {
    const classObj = await prisma.class.update({
      where: { id: parseInt(id) },
      data: { teacher_id: parseInt(teacherId) },
      select: {
        id: true,
        name: true,
        description: true,
        teacher_id: true,
        madrasa_id: true,
        start_date: true,
        end_date: true,
        is_past_class: true,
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
      }
    });
    
    return classObj;
  }
}

module.exports = Class;