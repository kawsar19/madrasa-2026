const { prisma } = require('../config/prisma');

class DonationHistory {
  // Create a new donation record
  static async create(donationData) {
    const { 
      donor_id,
      amount,
      donation_date,
      payment_method,
      receipt_number,
      notes,
      created_by
    } = donationData;
    
    const donation = await prisma.donationHistory.create({
      data: {
        donor_id: parseInt(donor_id),
        amount: parseFloat(amount),
        donation_date: donation_date ? new Date(donation_date) : new Date(),
        payment_method,
        receipt_number,
        notes,
        created_by: created_by ? parseInt(created_by) : null
      },
      include: {
        donor: {
          select: {
            id: true,
            name: true,
            madrasa_id: true
          }
        }
      }
    });

    // Update donor's total amount and last donation date
    await this.updateDonorTotals(donor_id);
    
    return donation;
  }

  // Get all donation history for a donor
  static async findByDonor(donorId, options = {}) {
    const {
      page = 1,
      limit = 10
    } = options;

    const skip = (page - 1) * limit;
    const take = parseInt(limit);

    const where = {
      donor_id: parseInt(donorId)
    };

    const totalCount = await prisma.donationHistory.count({ where });

    const donations = await prisma.donationHistory.findMany({
      where,
      skip,
      take,
      orderBy: {
        donation_date: 'desc'
      },
      include: {
        donor: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    return {
      donations,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(totalCount / limit)
      }
    };
  }

  // Get all donation history for a madrasa
  static async findByMadrasa(madrasaId, options = {}) {
    const {
      page = 1,
      limit = 10,
      donor_id = null
    } = options;

    const skip = (page - 1) * limit;
    const take = parseInt(limit);

    const where = {
      donor: {
        madrasa_id: parseInt(madrasaId)
      }
    };

    if (donor_id) {
      where.donor_id = parseInt(donor_id);
    }

    const totalCount = await prisma.donationHistory.count({ where });

    const donations = await prisma.donationHistory.findMany({
      where,
      skip,
      take,
      orderBy: {
        donation_date: 'desc'
      },
      include: {
        donor: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true
          }
        }
      }
    });

    return {
      donations,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(totalCount / limit)
      }
    };
  }

  // Find donation by ID
  static async findById(id) {
    const donation = await prisma.donationHistory.findUnique({
      where: { id: parseInt(id) },
      include: {
        donor: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            address: true,
            madrasa_id: true
          }
        }
      }
    });
    
    return donation;
  }

  // Update donation record
  static async update(id, donationData) {
    const { 
      amount,
      donation_date,
      payment_method,
      receipt_number,
      notes
    } = donationData;

    const updateData = {};
    
    if (amount !== undefined) updateData.amount = parseFloat(amount);
    if (donation_date !== undefined) updateData.donation_date = new Date(donation_date);
    if (payment_method !== undefined) updateData.payment_method = payment_method;
    if (receipt_number !== undefined) updateData.receipt_number = receipt_number;
    if (notes !== undefined) updateData.notes = notes;

    const donation = await prisma.donationHistory.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        donor: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    // Recalculate donor totals
    await this.updateDonorTotals(donation.donor_id);
    
    return donation;
  }

  // Delete donation record
  static async delete(id) {
    const donation = await prisma.donationHistory.findUnique({
      where: { id: parseInt(id) }
    });

    if (!donation) {
      throw new Error('Donation not found');
    }

    await prisma.donationHistory.delete({
      where: { id: parseInt(id) }
    });

    // Recalculate donor totals
    await this.updateDonorTotals(donation.donor_id);
    
    return true;
  }

  // Update donor's total donation amount and last donation date
  static async updateDonorTotals(donorId) {
    const aggregations = await prisma.donationHistory.aggregate({
      where: { donor_id: parseInt(donorId) },
      _sum: {
        amount: true
      }
    });

    const lastDonation = await prisma.donationHistory.findFirst({
      where: { donor_id: parseInt(donorId) },
      orderBy: {
        donation_date: 'desc'
      }
    });

    await prisma.donor.update({
      where: { id: parseInt(donorId) },
      data: {
        donation_amount: aggregations._sum.amount || 0,
        donation_date: lastDonation ? lastDonation.donation_date : null
      }
    });

    return true;
  }

  // Get statistics for a donor
  static async getDonorStats(donorId) {
    const totalDonations = await prisma.donationHistory.count({
      where: { donor_id: parseInt(donorId) }
    });

    const aggregations = await prisma.donationHistory.aggregate({
      where: { donor_id: parseInt(donorId) },
      _sum: {
        amount: true
      },
      _avg: {
        amount: true
      }
    });

    const lastDonation = await prisma.donationHistory.findFirst({
      where: { donor_id: parseInt(donorId) },
      orderBy: {
        donation_date: 'desc'
      }
    });

    return {
      total_donations: totalDonations,
      total_amount: aggregations._sum.amount || 0,
      average_amount: aggregations._avg.amount || 0,
      last_donation_date: lastDonation ? lastDonation.donation_date : null,
      last_donation_amount: lastDonation ? lastDonation.amount : 0
    };
  }

  // Get statistics for a madrasa
  static async getMadrasaStats(madrasaId) {
    const totalDonations = await prisma.donationHistory.count({
      where: {
        donor: {
          madrasa_id: parseInt(madrasaId)
        }
      }
    });

    const aggregations = await prisma.donationHistory.aggregate({
      where: {
        donor: {
          madrasa_id: parseInt(madrasaId)
        }
      },
      _sum: {
        amount: true
      },
      _avg: {
        amount: true
      }
    });

    return {
      total_donations: totalDonations,
      total_amount: aggregations._sum.amount || 0,
      average_amount: aggregations._avg.amount || 0
    };
  }

  // Get monthly donation statistics
  static async getMonthlyStats(madrasaId, year) {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59);

    const donations = await prisma.donationHistory.findMany({
      where: {
        donor: {
          madrasa_id: parseInt(madrasaId)
        },
        donation_date: {
          gte: startDate,
          lte: endDate
        }
      },
      select: {
        amount: true,
        donation_date: true
      }
    });

    // Group by month
    const monthlyStats = {};
    donations.forEach(donation => {
      const month = donation.donation_date.getMonth() + 1; // 1-12
      if (!monthlyStats[month]) {
        monthlyStats[month] = {
          month,
          count: 0,
          total: 0
        };
      }
      monthlyStats[month].count++;
      monthlyStats[month].total += parseFloat(donation.amount);
    });

    return Object.values(monthlyStats);
  }
}

module.exports = DonationHistory;

