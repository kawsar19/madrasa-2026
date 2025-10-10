const { prisma } = require('../config/prisma');
const bcrypt = require('bcryptjs');

class User {
  // Create a new user
  static async create(userData) {
    const { name, email, password, role, phone, madrasa_id, age } = userData;
    
    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        phone,
        madrasa_id: madrasa_id ? parseInt(madrasa_id) : null,
        age: age ? parseInt(age) : null,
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
        is_active: true,
        created_at: true,
        updated_at: true
      }
    });
    
    return user;
  }

  // Get all users
  static async findAll() {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        is_active: true,
        created_at: true,
        updated_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    return users;
  }

  // Find user by ID
  static async findById(id) {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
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
      }
    });
    return user;
  }

  // Find user by email for authentication
  static async findByEmailForAuth(email) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        is_active: true,
        last_login_at: true,
        created_at: true,
        updated_at: true
      }
    });
    return user;
  }

  // Find user by email (without password)
  static async findByEmail(email) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        is_active: true,
        created_at: true,
        updated_at: true
      }
    });
    return user;
  }

  // Update user
  static async update(id, userData) {
    const { name, email, role, phone, madrasa_id, age, is_active } = userData;
    
    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: {
        name,
        email,
        role,
        phone,
        madrasa_id: madrasa_id ? parseInt(madrasa_id) : null,
        age: age ? parseInt(age) : null,
        is_active
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        is_active: true,
        created_at: true,
        updated_at: true
      }
    });
    
    return user;
  }

  // Delete user
  static async delete(id) {
    await prisma.user.delete({
      where: { id: parseInt(id) }
    });
    return true;
  }

  // Find users by role
  static async findByRole(role) {
    const users = await prisma.user.findMany({
      where: {
        role: role,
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
        is_active: true,
        created_at: true,
        updated_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    return users;
  }

  // Find users by madrasa
  static async findByMadrasa(madrasaId) {
    const users = await prisma.user.findMany({
      where: {
        madrasa_id: parseInt(madrasaId),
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
        is_active: true,
        created_at: true,
        updated_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    return users;
  }

  // Find users by role and madrasa
  static async findByRoleAndMadrasa(role, madrasaId) {
    const users = await prisma.user.findMany({
      where: {
        role: role,
        madrasa_id: parseInt(madrasaId),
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
        is_active: true,
        created_at: true,
        updated_at: true
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    return users;
  }

  // Deactivate user
  static async deactivate(id) {
    const user = await prisma.user.update({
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
        is_active: true,
        created_at: true,
        updated_at: true
      }
    });
    return user;
  }

  // Activate user
  static async activate(id) {
    const user = await prisma.user.update({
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
        is_active: true,
        created_at: true,
        updated_at: true
      }
    });
    return user;
  }

  // Update password
  static async updatePassword(id, newPassword) {
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    
    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: { password: hashedPassword },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        madrasa_id: true,
        age: true,
        is_active: true,
        created_at: true,
        updated_at: true
      }
    });
    return user;
  }

  // Update last login
  static async updateLastLogin(id) {
    await prisma.user.update({
      where: { id: parseInt(id) },
      data: { last_login_at: new Date() }
    });
    return true;
  }

  // Get user statistics for madrasa
  static async getStats(madrasaId) {
    const stats = await prisma.user.groupBy({
      by: ['role'],
      where: {
        madrasa_id: parseInt(madrasaId),
        is_active: true
      },
      _count: {
        id: true
      }
    });

    const totalUsers = await prisma.user.count({
      where: {
        madrasa_id: parseInt(madrasaId),
        is_active: true
      }
    });

    return {
      total_users: totalUsers,
      by_role: stats,
      madrasa_id: parseInt(madrasaId)
    };
  }

  // Verify password
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = User;