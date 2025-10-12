const { prisma } = require('../config/prisma');

class Madrasa {
  // Create a new madrasa
  static async create(madrasaData) {
    const { name, address, phone, email, website, principal_name, subscription_plan } = madrasaData;
    
    const madrasa = await prisma.madrasa.create({
      data: {
        name,
        address,
        phone,
        email,
        website,
        principal_name,
        subscription_plan: subscription_plan || 'basic',
        is_active: true
      }
    });
    
    return madrasa;
  }

  // Get all madrasas
  static async findAll() {
    const madrasas = await prisma.madrasa.findMany({
      select: {
        id: true,
        name: true,
        address: true,
        phone: true,
        email: true,
        website: true,
        principal_name: true,
        slug: true,
        custom_domain: true,
        domain_verified: true,
        is_active: true,
        subscription_plan: true,
        subscription_expires_at: true,
        sms_balance: true,
        created_at: true,
        updated_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    
    return madrasas;
  }

  // Find madrasa by ID
  static async findById(id) {
    const madrasa = await prisma.madrasa.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true,
        address: true,
        phone: true,
        email: true,
        website: true,
        principal_name: true,
        slug: true,
        custom_domain: true,
        domain_verified: true,
        is_active: true,
        subscription_plan: true,
        subscription_expires_at: true,
        sms_balance: true,
        created_at: true,
        updated_at: true
      }
    });
    
    return madrasa;
  }

  // Update madrasa
  static async update(id, madrasaData) {
    const { name, address, phone, email, website, principal_name, subscription_plan, is_active, slug, custom_domain } = madrasaData;
    
    const updateData = {
      name,
      address,
      phone,
      email,
      website,
      principal_name,
      subscription_plan,
      is_active
    };
    
    // Only super_admin can update slug and custom_domain
    if (slug !== undefined) {
      updateData.slug = slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    }
    if (custom_domain !== undefined) {
      updateData.custom_domain = custom_domain || null;
    }
    
    const madrasa = await prisma.madrasa.update({
      where: { id: parseInt(id) },
      data: updateData
    });
    
    return madrasa;
  }

  // Delete madrasa
  static async delete(id) {
    await prisma.madrasa.delete({
      where: { id: parseInt(id) }
    });
    
    return true;
  }

  // Deactivate madrasa
  static async deactivate(id) {
    const madrasa = await prisma.madrasa.update({
      where: { id: parseInt(id) },
      data: { is_active: false }
    });
    
    return madrasa;
  }

  // Activate madrasa
  static async activate(id) {
    const madrasa = await prisma.madrasa.update({
      where: { id: parseInt(id) },
      data: { is_active: true }
    });
    
    return madrasa;
  }

  // Get madrasa with statistics
  static async findByIdWithStats(id) {
    const madrasa = await prisma.madrasa.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true,
        address: true,
        phone: true,
        email: true,
        website: true,
        principal_name: true,
        is_active: true,
        subscription_plan: true,
        subscription_expires_at: true,
        created_at: true,
        updated_at: true,
        users: {
          where: { is_active: true },
          select: {
            id: true,
            role: true
          }
        },
        classes: {
          where: { is_active: true },
          select: {
            id: true
          }
        }
      }
    });

    if (!madrasa) return null;

    // Calculate statistics
    const totalUsers = madrasa.users.length;
    const totalStudents = madrasa.users.filter(u => u.role === 'student').length;
    const totalTeachers = madrasa.users.filter(u => u.role === 'teacher').length;
    const totalStaff = madrasa.users.filter(u => u.role === 'kormochari').length;
    const totalClasses = madrasa.classes.length;

    // Get enrollment count
    const enrollmentCount = await prisma.enrollment.count({
      where: {
        class: {
          madrasa_id: parseInt(id)
        },
        is_active: true
      }
    });

    return {
      ...madrasa,
      statistics: {
        total_users: totalUsers,
        total_students: totalStudents,
        total_teachers: totalTeachers,
        total_staff: totalStaff,
        total_classes: totalClasses,
        total_enrollments: enrollmentCount
      }
    };
  }

  // Get madrasa with detailed statistics
  static async getDetailedStats(id) {
    const madrasa = await prisma.madrasa.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true
      }
    });

    if (!madrasa) return null;

    // Get user statistics
    const userStats = await prisma.user.groupBy({
      by: ['role'],
      where: {
        madrasa_id: parseInt(id),
        is_active: true
      },
      _count: {
        id: true
      }
    });

    // Get class statistics
    const classStats = await prisma.class.aggregate({
      where: {
        madrasa_id: parseInt(id),
        is_active: true
      },
      _count: {
        id: true
      },
      _avg: {
        max_students: true
      }
    });

    // Get subject statistics
    const subjectStats = await prisma.subject.aggregate({
      where: {
        madrasa_id: parseInt(id)
      },
      _count: {
        id: true
      },
      _avg: {
        credits: true
      }
    });

    // Get enrollment statistics
    const enrollmentStats = await prisma.enrollment.count({
      where: {
        class: {
          madrasa_id: parseInt(id)
        },
        is_active: true
      }
    });

    return {
      madrasa_id: parseInt(id),
      madrasa_name: madrasa.name,
      users: {
        by_role: userStats,
        total: userStats.reduce((sum, stat) => sum + stat._count.id, 0)
      },
      classes: {
        total: classStats._count.id,
        avg_max_students: classStats._avg.max_students || 0
      },
      subjects: {
        total: subjectStats._count.id,
        avg_credits: subjectStats._avg.credits || 0
      },
      enrollments: {
        total: enrollmentStats
      }
    };
  }

  // Get subscription analytics (for super admin)
  static async getSubscriptionAnalytics() {
    const analytics = await prisma.madrasa.groupBy({
      by: ['subscription_plan'],
      _count: {
        id: true
      }
    });

    const totalMadrasas = await prisma.madrasa.count();
    const activeMadrasas = await prisma.madrasa.count({
      where: { is_active: true }
    });

    const recentMadrasas = await prisma.madrasa.count({
      where: {
        created_at: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
        }
      }
    });

    return {
      total_madrasas: totalMadrasas,
      active_madrasas: activeMadrasas,
      recent_madrasas: recentMadrasas,
      subscription_breakdown: analytics,
      inactive_madrasas: totalMadrasas - activeMadrasas
    };
  }

  // Get dashboard data for a specific madrasa
  static async getDashboardData(madrasaId) {
    const madrasa = await prisma.madrasa.findUnique({
      where: { id: parseInt(madrasaId) },
      select: {
        id: true,
        name: true,
        address: true,
        subscription_plan: true,
        created_at: true,
        users: {
          where: { is_active: true },
          select: {
            id: true,
            role: true,
            created_at: true
          }
        },
        classes: {
          where: { is_active: true },
          select: {
            id: true,
            name: true,
            created_at: true
          }
        },
        subjects: {
          select: {
            id: true,
            name: true,
            is_active: true,
            created_at: true
          }
        }
      }
    });

    if (!madrasa) return null;

    // Calculate statistics
    const userStats = madrasa.users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {});

    const totalUsers = madrasa.users.length;
    const totalClasses = madrasa.classes.length;
    const totalSubjects = madrasa.subjects.length;
    const activeSubjects = madrasa.subjects.filter(s => s.is_active).length;

    // Get recent activity (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    const recentUsers = madrasa.users.filter(user => 
      new Date(user.created_at) >= thirtyDaysAgo
    ).length;

    const recentClasses = madrasa.classes.filter(cls => 
      new Date(cls.created_at) >= thirtyDaysAgo
    ).length;

    const recentSubjects = madrasa.subjects.filter(subject => 
      new Date(subject.created_at) >= thirtyDaysAgo
    ).length;

    return {
      madrasa: {
        id: madrasa.id,
        name: madrasa.name,
        address: madrasa.address,
        subscription_plan: madrasa.subscription_plan,
        created_at: madrasa.created_at
      },
      statistics: {
        users: {
          total: totalUsers,
          by_role: userStats,
          recent: recentUsers
        },
        classes: {
          total: totalClasses,
          recent: recentClasses
        },
        subjects: {
          total: totalSubjects,
          active: activeSubjects,
          recent: recentSubjects
        }
      },
      recent_activity: {
        new_users: recentUsers,
        new_classes: recentClasses,
        new_subjects: recentSubjects
      }
    };
  }

  // Search madrasas
  static async search(query) {
    const madrasas = await prisma.madrasa.findMany({
      where: {
        OR: [
          {
            name: {
              contains: query,
              mode: 'insensitive'
            }
          },
          {
            address: {
              contains: query,
              mode: 'insensitive'
            }
          },
          {
            principal_name: {
              contains: query,
              mode: 'insensitive'
            }
          }
        ]
      },
      select: {
        id: true,
        name: true,
        address: true,
        phone: true,
        email: true,
        website: true,
        principal_name: true,
        is_active: true,
        subscription_plan: true,
        subscription_expires_at: true,
        sms_balance: true,
        created_at: true,
        updated_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    
    return madrasas;
  }

  // Update subscription dates
  static async updateSubscriptionDates(id, subscriptionData) {
    const { subscription_start_date, subscription_end_date, subscription_plan } = subscriptionData;
    
    const madrasa = await prisma.madrasa.update({
      where: { id: parseInt(id) },
      data: {
        subscription_plan,
        subscription_expires_at: subscription_end_date ? new Date(subscription_end_date) : null,
        // Add subscription_start_date field if it exists in schema
        // subscription_start_date: subscription_start_date ? new Date(subscription_start_date) : null,
      },
      select: {
        id: true,
        name: true,
        subscription_plan: true,
        subscription_expires_at: true,
        updated_at: true
      }
    });
    
    return madrasa;
  }

  // Get subscription status
  static async getSubscriptionStatus(id) {
    const madrasa = await prisma.madrasa.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true,
        subscription_plan: true,
        subscription_expires_at: true,
        created_at: true
      }
    });

    if (!madrasa) return null;

    const now = new Date();
    const expiresAt = madrasa.subscription_expires_at;
    
    let status = 'active';
    let daysRemaining = null;
    let isExpired = false;

    if (expiresAt) {
      daysRemaining = Math.ceil((expiresAt - now) / (1000 * 60 * 60 * 24));
      
      if (now > expiresAt) {
        status = 'expired';
        isExpired = true;
      } else if (daysRemaining <= 7) {
        status = 'expiring_soon';
      }
    }

    return {
      madrasa_id: madrasa.id,
      madrasa_name: madrasa.name,
      subscription_plan: madrasa.subscription_plan,
      subscription_expires_at: madrasa.subscription_expires_at,
      status,
      days_remaining: daysRemaining,
      is_expired: isExpired,
      created_at: madrasa.created_at
    };
  }

  // Get all expiring subscriptions
  static async getExpiringSubscriptions(days = 7) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    const expiringMadrasas = await prisma.madrasa.findMany({
      where: {
        subscription_expires_at: {
          lte: futureDate,
          gte: new Date() // Not yet expired
        },
        is_active: true
      },
      select: {
        id: true,
        name: true,
        email: true,
        subscription_plan: true,
        subscription_expires_at: true
      },
      orderBy: {
        subscription_expires_at: 'asc'
      }
    });

    // Add days remaining calculation
    const madrasasWithDaysRemaining = expiringMadrasas.map(madrasa => {
      const now = new Date();
      const daysRemaining = Math.ceil((madrasa.subscription_expires_at - now) / (1000 * 60 * 60 * 24));
      
      return {
        ...madrasa,
        days_remaining: daysRemaining,
        status: daysRemaining <= 0 ? 'expired' : 'expiring_soon'
      };
    });

    return madrasasWithDaysRemaining;
  }

  // Get expired subscriptions
  static async getExpiredSubscriptions() {
    const expiredMadrasas = await prisma.madrasa.findMany({
      where: {
        subscription_expires_at: {
          lt: new Date()
        },
        is_active: true
      },
      select: {
        id: true,
        name: true,
        email: true,
        subscription_plan: true,
        subscription_expires_at: true
      },
      orderBy: {
        subscription_expires_at: 'desc'
      }
    });

    // Add days expired calculation
    const madrasasWithDaysExpired = expiredMadrasas.map(madrasa => {
      const now = new Date();
      const daysExpired = Math.ceil((now - madrasa.subscription_expires_at) / (1000 * 60 * 60 * 24));
      
      return {
        ...madrasa,
        days_expired: daysExpired,
        status: 'expired'
      };
    });

    return madrasasWithDaysExpired;
  }

  // Extend subscription
  static async extendSubscription(id, extensionDays) {
    const madrasa = await prisma.madrasa.findUnique({
      where: { id: parseInt(id) },
      select: {
        subscription_expires_at: true
      }
    });

    if (!madrasa) {
      throw new Error('Madrasa not found');
    }

    let newExpiryDate;
    if (madrasa.subscription_expires_at) {
      newExpiryDate = new Date(madrasa.subscription_expires_at);
      newExpiryDate.setDate(newExpiryDate.getDate() + extensionDays);
    } else {
      newExpiryDate = new Date();
      newExpiryDate.setDate(newExpiryDate.getDate() + extensionDays);
    }

    const updatedMadrasa = await prisma.madrasa.update({
      where: { id: parseInt(id) },
      data: {
        subscription_expires_at: newExpiryDate
      },
      select: {
        id: true,
        name: true,
        subscription_plan: true,
        subscription_expires_at: true,
        updated_at: true
      }
    });

    return {
      ...updatedMadrasa,
      extension_days: extensionDays,
      message: `Subscription extended by ${extensionDays} days`
    };
  }
}

module.exports = Madrasa;