const { prisma } = require('../config/prisma');
const bcrypt = require('bcryptjs');

class Student {
  // Create a new student
  static async create(studentData) {
    const { 
      name, 
      email, 
      password, 
      phone, 
      madrasa_id, 
      age,
      father_name,
      mother_name,
      village,
      union,
      upozilla,
      district,
      gender,
      birth_certificate_number
    } = studentData;
    
    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    const student = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'student',
        phone,
        madrasa_id: madrasa_id ? parseInt(madrasa_id) : null,
        age: age ? parseInt(age) : null,
        father_name,
        mother_name,
        village,
        union,
        upozilla,
        district,
        gender,
        birth_certificate_number,
        is_active: true
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        profile_picture: true,
        father_name: true,
        mother_name: true,
        village: true,
        union: true,
        upozilla: true,
        district: true,
        gender: true,
        birth_certificate_number: true,
        is_active: true,
        created_at: true,
        updated_at: true
      }
    });
    
    return student;
  }

  // Get all students with pagination and filters
  static async findAll(options = {}) {
    const { 
      page = 1, 
      limit = 10, 
      class_id = null, 
      madrasa_id = null,
      gender = null,
      district = null
    } = options;

    // Build where clause
    const where = {
      role: 'student',
      is_active: true
    };

    if (madrasa_id) {
      where.madrasa_id = parseInt(madrasa_id);
    }

    if (gender) {
      where.gender = gender;
    }

    if (district) {
      where.district = district;
    }

    // If class filter is provided, filter by enrollment
    if (class_id) {
      where.enrollments = {
        some: {
          class_id: parseInt(class_id),
          is_active: true
        }
      };
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const [students, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          phone: true,
          madrasa_id: true,
          age: true,
          profile_picture: true,
          father_name: true,
          mother_name: true,
          village: true,
          union: true,
          upozilla: true,
          district: true,
          gender: true,
          birth_certificate_number: true,
          is_active: true,
          created_at: true,
          updated_at: true,
          madrasa: {
            select: {
              id: true,
              name: true,
              address: true
            }
          },
          enrollments: {
            where: {
              is_active: true
            },
            select: {
              id: true,
              enrolled_at: true,
              is_active: true,
              class: {
                select: {
                  id: true,
                  name: true,
                  description: true
                }
              }
            }
          }
        },
        orderBy: {
          created_at: 'desc'
        }
      }),
      prisma.user.count({ where })
    ]);

    return {
      students,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    };
  }

  // Find student by email
  static async findByEmail(email) {
    const student = await prisma.user.findFirst({
      where: { 
        email,
        role: 'student'
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        profile_picture: true,
        father_name: true,
        mother_name: true,
        village: true,
        union: true,
        upozilla: true,
        district: true,
        gender: true,
        birth_certificate_number: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        madrasa: {
          select: {
            id: true,
            name: true,
            address: true
          }
        },
        enrollments: {
          where: {
            is_active: true
          },
          select: {
            id: true,
            enrolled_at: true,
            is_active: true,
            class: {
              select: {
                id: true,
                name: true,
                description: true
              }
            }
          }
        }
      }
    });
    return student;
  }

  // Find student by ID
  static async findById(id) {
    const student = await prisma.user.findFirst({
      where: { 
        id: parseInt(id),
        role: 'student'
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        profile_picture: true,
        father_name: true,
        mother_name: true,
        village: true,
        union: true,
        upozilla: true,
        district: true,
        gender: true,
        birth_certificate_number: true,
        is_active: true,
        created_at: true,
        updated_at: true,
        madrasa: {
          select: {
            id: true,
            name: true,
            address: true
          }
        },
        enrollments: {
          select: {
            id: true,
            enrolled_at: true,
            is_active: true,
            class: {
              select: {
                id: true,
                name: true,
                description: true
              }
            }
          }
        }
      }
    });
    return student;
  }

  // Find students by madrasa with pagination and filters
  static async findByMadrasa(madrasaId, options = {}) {
    const { 
      page = 1, 
      limit = 10, 
      class_id = null,
      gender = null,
      district = null
    } = options;

    // Build where clause
    const where = {
      role: 'student',
      madrasa_id: parseInt(madrasaId),
      is_active: true
    };

    if (gender) {
      where.gender = gender;
    }

    if (district) {
      where.district = district;
    }

    // If class filter is provided, filter by enrollment
    if (class_id) {
      where.enrollments = {
        some: {
          class_id: parseInt(class_id),
          is_active: true
        }
      };
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const [students, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          phone: true,
          madrasa_id: true,
          age: true,
          profile_picture: true,
          father_name: true,
          mother_name: true,
          village: true,
          union: true,
          upozilla: true,
          district: true,
          gender: true,
          birth_certificate_number: true,
          is_active: true,
          created_at: true,
          updated_at: true,
          madrasa: {
            select: {
              id: true,
              name: true,
              address: true
            }
          },
          enrollments: {
            where: {
              is_active: true
            },
            select: {
              id: true,
              enrolled_at: true,
              is_active: true,
              class: {
                select: {
                  id: true,
                  name: true,
                  description: true
                }
              }
            }
          }
        },
        orderBy: {
          created_at: 'desc'
        }
      }),
      prisma.user.count({ where })
    ]);

    return {
      students,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    };
  }

  // Update student
  static async update(id, studentData) {
    const { 
      name, 
      email, 
      phone, 
      madrasa_id, 
      age,
      father_name,
      mother_name,
      village,
      union,
      upozilla,
      district,
      gender,
      birth_certificate_number,
      is_active,
      password
    } = studentData;
    
    // Build update object - only include fields that are actually provided
    const updateData = {};
    
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (madrasa_id !== undefined) updateData.madrasa_id = parseInt(madrasa_id);
    if (age !== undefined) updateData.age = age ? parseInt(age) : null;
    if (father_name !== undefined) updateData.father_name = father_name;
    if (mother_name !== undefined) updateData.mother_name = mother_name;
    if (village !== undefined) updateData.village = village;
    if (union !== undefined) updateData.union = union;
    if (upozilla !== undefined) updateData.upozilla = upozilla;
    if (district !== undefined) updateData.district = district;
    if (gender !== undefined) updateData.gender = gender;
    if (birth_certificate_number !== undefined) updateData.birth_certificate_number = birth_certificate_number;
    if (is_active !== undefined) updateData.is_active = is_active;
    
    // Only update password if provided
    if (password !== undefined && password.trim()) {
      const bcrypt = require('bcryptjs');
      updateData.password = await bcrypt.hash(password, 10);
    }
    
    const student = await prisma.user.update({
      where: { id: parseInt(id) },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        profile_picture: true,
        father_name: true,
        mother_name: true,
        village: true,
        union: true,
        upozilla: true,
        district: true,
        gender: true,
        birth_certificate_number: true,
        is_active: true,
        created_at: true,
        updated_at: true
      }
    });
    
    return student;
  }

  // Delete student
  static async delete(id) {
    await prisma.user.delete({
      where: { id: parseInt(id) }
    });
    return true;
  }

  // Deactivate student
  static async deactivate(id) {
    const student = await prisma.user.update({
      where: { id: parseInt(id) },
      data: { is_active: false },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        profile_picture: true,
        father_name: true,
        mother_name: true,
        village: true,
        union: true,
        upozilla: true,
        district: true,
        gender: true,
        birth_certificate_number: true,
        is_active: true,
        created_at: true,
        updated_at: true
      }
    });
    return student;
  }

  // Activate student
  static async activate(id) {
    const student = await prisma.user.update({
      where: { id: parseInt(id) },
      data: { is_active: true },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        profile_picture: true,
        father_name: true,
        mother_name: true,
        village: true,
        union: true,
        upozilla: true,
        district: true,
        gender: true,
        birth_certificate_number: true,
        is_active: true,
        created_at: true,
        updated_at: true
      }
    });
    return student;
  }

  // Enroll student in class
  static async enrollInClass(studentId, classId) {
    // Check if student is already enrolled
    const existingEnrollment = await prisma.enrollment.findFirst({
      where: {
        student_id: parseInt(studentId),
        class_id: parseInt(classId),
        is_active: true
      }
    });

    if (existingEnrollment) {
      throw new Error('Student is already enrolled in this class');
    }

    // Get student info
    const student = await prisma.user.findUnique({
      where: { id: parseInt(studentId) },
      select: {
        id: true,
        name: true,
        madrasa_id: true,
        is_active: true
      }
    });

    if (!student) {
      throw new Error('Student not found');
    }

    if (!student.is_active) {
      throw new Error('Cannot enroll an inactive student');
    }

    if (!student.madrasa_id) {
      throw new Error('Student must be assigned to a madrasa before enrollment');
    }

    // Check if class exists
    const classInfo = await prisma.class.findUnique({
      where: { id: parseInt(classId) },
      select: {
        id: true,
        name: true,
        madrasa_id: true,
        is_active: true
      }
    });

    if (!classInfo) {
      throw new Error('Class not found');
    }

    if (!classInfo.is_active) {
      throw new Error('Cannot enroll in an inactive class');
    }

    // SECURITY: Ensure student and class belong to the same madrasa
    if (student.madrasa_id !== classInfo.madrasa_id) {
      throw new Error('Cannot enroll student in a class from a different madrasa');
    }

    // Create enrollment
    const enrollment = await prisma.enrollment.create({
      data: {
        student_id: parseInt(studentId),
        class_id: parseInt(classId),
        enrolled_at: new Date(),
        is_active: true
      },
      select: {
        id: true,
        student_id: true,
        class_id: true,
        enrolled_at: true,
        is_active: true,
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
            name: true,
            description: true
          }
        }
      }
    });

    return enrollment;
  }

  // Get student enrollments
  static async getEnrollments(studentId) {
    const enrollments = await prisma.enrollment.findMany({
      where: {
        student_id: parseInt(studentId),
        is_active: true
      },
      select: {
        id: true,
        class_id: true,
        enrolled_at: true,
        is_active: true,
        class: {
          select: {
            id: true,
            name: true,
            description: true,
            max_students: true,
            madrasa: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: {
        enrolled_at: 'desc'
      }
    });

    return enrollments;
  }

  // Get student statistics
  static async getStats(madrasaId = null) {
    const whereClause = {
      role: 'student',
      is_active: true
    };

    if (madrasaId) {
      whereClause.madrasa_id = parseInt(madrasaId);
    }

    const totalStudents = await prisma.user.count({
      where: whereClause
    });

    const studentsByGender = await prisma.user.groupBy({
      by: ['gender'],
      where: whereClause,
      _count: {
        id: true
      }
    });

    const studentsByDistrict = await prisma.user.groupBy({
      by: ['district'],
      where: whereClause,
      _count: {
        id: true
      }
    });

    return {
      total_students: totalStudents,
      by_gender: studentsByGender,
      by_district: studentsByDistrict,
      madrasa_id: madrasaId
    };
  }

  // Search students with pagination and filters
  static async search(searchTerm, madrasaId = null, options = {}) {
    const { 
      page = 1, 
      limit = 10, 
      class_id = null,
      gender = null,
      district = null
    } = options;

    const whereClause = {
      role: 'student',
      is_active: true,
      OR: [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { email: { contains: searchTerm, mode: 'insensitive' } },
        { phone: { contains: searchTerm, mode: 'insensitive' } },
        { father_name: { contains: searchTerm, mode: 'insensitive' } },
        { mother_name: { contains: searchTerm, mode: 'insensitive' } },
        { village: { contains: searchTerm, mode: 'insensitive' } },
        { union: { contains: searchTerm, mode: 'insensitive' } },
        { upozilla: { contains: searchTerm, mode: 'insensitive' } },
        { district: { contains: searchTerm, mode: 'insensitive' } },
        { birth_certificate_number: { contains: searchTerm, mode: 'insensitive' } }
      ]
    };

    if (madrasaId) {
      whereClause.madrasa_id = parseInt(madrasaId);
    }

    if (gender) {
      whereClause.gender = gender;
    }

    if (district) {
      whereClause.district = district;
    }

    // If class filter is provided, filter by enrollment
    if (class_id) {
      whereClause.enrollments = {
        some: {
          class_id: parseInt(class_id),
          is_active: true
        }
      };
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const [students, total] = await Promise.all([
      prisma.user.findMany({
        where: whereClause,
        skip,
        take,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          phone: true,
          madrasa_id: true,
          age: true,
          profile_picture: true,
          father_name: true,
          mother_name: true,
          village: true,
          union: true,
          upozilla: true,
          district: true,
          gender: true,
          birth_certificate_number: true,
          is_active: true,
          created_at: true,
          updated_at: true,
          madrasa: {
            select: {
              id: true,
              name: true,
              address: true
            }
          },
          enrollments: {
            where: {
              is_active: true
            },
            select: {
              id: true,
              enrolled_at: true,
              is_active: true,
              class: {
                select: {
                  id: true,
                  name: true,
                  description: true
                }
              }
            }
          }
        },
        orderBy: {
          created_at: 'desc'
        }
      }),
      prisma.user.count({ where: whereClause })
    ]);

    return {
      students,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    };
  }
}

module.exports = Student;
