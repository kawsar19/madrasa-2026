const { prisma } = require('../config/prisma');

class Donor {
  // Create a new donor
  static async create(donorData) {
    const { 
      name, 
      phone, 
      email, 
      address, 
      donation_amount,
      donation_date,
      notes,
      madrasa_id
    } = donorData;
    
    const donor = await prisma.donor.create({
      data: {
        name,
        phone,
        email,
        address,
        donation_amount: donation_amount ? parseFloat(donation_amount) : 0,
        donation_date: donation_date ? new Date(donation_date) : null,
        notes,
        madrasa_id: parseInt(madrasa_id),
        is_active: true
      },
      include: {
        madrasa: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
    
    return donor;
  }

  // Get all donors with pagination and filters
  static async findAll(options = {}) {
    const { 
      page = 1, 
      limit = 10, 
      madrasa_id = null,
      search = null
    } = options;

    // Build where clause
    const where = {
      is_active: true
    };

    if (madrasa_id) {
      where.madrasa_id = parseInt(madrasa_id);
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;
    const take = parseInt(limit);

    // Get total count
    const totalCount = await prisma.donor.count({ where });

    // Get donors
    const donors = await prisma.donor.findMany({
      where,
      skip,
      take,
      include: {
        madrasa: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    return {
      donors,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(totalCount / limit)
      }
    };
  }

  // Find donors by madrasa
  static async findByMadrasa(madrasaId, options = {}) {
    return this.findAll({ ...options, madrasa_id: madrasaId });
  }

  // Search donors
  static async search(searchTerm, madrasaId = null, options = {}) {
    return this.findAll({ ...options, madrasa_id: madrasaId, search: searchTerm });
  }

  // Find donor by ID
  static async findById(id) {
    const donor = await prisma.donor.findUnique({
      where: { id: parseInt(id) },
      include: {
        madrasa: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
    
    return donor;
  }

  // Update donor
  static async update(id, donorData) {
    const { 
      name, 
      phone, 
      email, 
      address, 
      donation_amount,
      donation_date,
      notes,
      is_active
    } = donorData;

    const updateData = {};
    
    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (email !== undefined) updateData.email = email;
    if (address !== undefined) updateData.address = address;
    if (donation_amount !== undefined) updateData.donation_amount = parseFloat(donation_amount);
    if (donation_date !== undefined) updateData.donation_date = donation_date ? new Date(donation_date) : null;
    if (notes !== undefined) updateData.notes = notes;
    if (is_active !== undefined) updateData.is_active = is_active;

    const donor = await prisma.donor.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        madrasa: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
    
    return donor;
  }

  // Delete donor
  static async delete(id) {
    await prisma.donor.delete({
      where: { id: parseInt(id) }
    });
    
    return true;
  }

  // Activate donor
  static async activate(id) {
    return this.update(id, { is_active: true });
  }

  // Deactivate donor
  static async deactivate(id) {
    return this.update(id, { is_active: false });
  }

  // Get donor statistics for a madrasa
  static async getStats(madrasaId = null) {
    const where = madrasaId ? { madrasa_id: parseInt(madrasaId) } : {};
    
    const totalDonors = await prisma.donor.count({
      where: { ...where, is_active: true }
    });
    
    const totalDonations = await prisma.donor.aggregate({
      where: { ...where, is_active: true },
      _sum: {
        donation_amount: true
      }
    });

    const averageDonation = await prisma.donor.aggregate({
      where: { ...where, is_active: true },
      _avg: {
        donation_amount: true
      }
    });

    return {
      total_donors: totalDonors,
      total_donations: totalDonations._sum.donation_amount || 0,
      average_donation: averageDonation._avg.donation_amount || 0
    };
  }
}

module.exports = Donor;

