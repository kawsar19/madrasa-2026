const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, adminOrPrincipal } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Apply authentication middleware
router.use(authenticateToken);

// ==================== INCOME CATEGORIES ====================

// GET /api/income-expense/income-categories - Get all income categories
router.get('/income-categories', async (req, res) => {
  try {
    const madrasaId = req.user.madrasa_id;

    const categories = await prisma.incomeCategory.findMany({
      where: {
        madrasa_id: madrasaId,
        is_active: true
      },
      orderBy: { created_at: 'desc' }
    });

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Error fetching income categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch income categories',
      error: error.message
    });
  }
});

// POST /api/income-expense/income-categories - Create income category
router.post('/income-categories', adminOrPrincipal, async (req, res) => {
  try {
    const { name, description } = req.body;
    const madrasaId = req.user.madrasa_id;
    const createdBy = req.user.id;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    const category = await prisma.incomeCategory.create({
      data: {
        name,
        description,
        madrasa_id: madrasaId,
        created_by: createdBy
      }
    });

    res.status(201).json({
      success: true,
      message: 'Income category created successfully',
      data: category
    });
  } catch (error) {
    console.error('Error creating income category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create income category',
      error: error.message
    });
  }
});

// PUT /api/income-expense/income-categories/:id - Update income category
router.put('/income-categories/:id', adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const madrasaId = req.user.madrasa_id;

    const category = await prisma.incomeCategory.updateMany({
      where: {
        id: parseInt(id),
        madrasa_id: madrasaId
      },
      data: {
        name,
        description,
        updated_at: new Date()
      }
    });

    if (category.count === 0) {
      return res.status(404).json({
        success: false,
        message: 'Income category not found'
      });
    }

    res.json({
      success: true,
      message: 'Income category updated successfully'
    });
  } catch (error) {
    console.error('Error updating income category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update income category',
      error: error.message
    });
  }
});

// DELETE /api/income-expense/income-categories/:id - Delete income category
router.delete('/income-categories/:id', adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;
    const madrasaId = req.user.madrasa_id;

    await prisma.incomeCategory.updateMany({
      where: {
        id: parseInt(id),
        madrasa_id: madrasaId
      },
      data: {
        is_active: false
      }
    });

    res.json({
      success: true,
      message: 'Income category deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting income category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete income category',
      error: error.message
    });
  }
});

// ==================== EXPENSE CATEGORIES ====================

// GET /api/income-expense/expense-categories - Get all expense categories
router.get('/expense-categories', async (req, res) => {
  try {
    const madrasaId = req.user.madrasa_id;

    const categories = await prisma.expenseCategory.findMany({
      where: {
        madrasa_id: madrasaId,
        is_active: true
      },
      orderBy: { created_at: 'desc' }
    });

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Error fetching expense categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch expense categories',
      error: error.message
    });
  }
});

// POST /api/income-expense/expense-categories - Create expense category
router.post('/expense-categories', adminOrPrincipal, async (req, res) => {
  try {
    const { name, description } = req.body;
    const madrasaId = req.user.madrasa_id;
    const createdBy = req.user.id;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    const category = await prisma.expenseCategory.create({
      data: {
        name,
        description,
        madrasa_id: madrasaId,
        created_by: createdBy
      }
    });

    res.status(201).json({
      success: true,
      message: 'Expense category created successfully',
      data: category
    });
  } catch (error) {
    console.error('Error creating expense category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create expense category',
      error: error.message
    });
  }
});

// PUT /api/income-expense/expense-categories/:id - Update expense category
router.put('/expense-categories/:id', adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const madrasaId = req.user.madrasa_id;

    const category = await prisma.expenseCategory.updateMany({
      where: {
        id: parseInt(id),
        madrasa_id: madrasaId
      },
      data: {
        name,
        description,
        updated_at: new Date()
      }
    });

    if (category.count === 0) {
      return res.status(404).json({
        success: false,
        message: 'Expense category not found'
      });
    }

    res.json({
      success: true,
      message: 'Expense category updated successfully'
    });
  } catch (error) {
    console.error('Error updating expense category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update expense category',
      error: error.message
    });
  }
});

// DELETE /api/income-expense/expense-categories/:id - Delete expense category
router.delete('/expense-categories/:id', adminOrPrincipal, async (req, res) => {
  try {
    const { id } = req.params;
    const madrasaId = req.user.madrasa_id;

    await prisma.expenseCategory.updateMany({
      where: {
        id: parseInt(id),
        madrasa_id: madrasaId
      },
      data: {
        is_active: false
      }
    });

    res.json({
      success: true,
      message: 'Expense category deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting expense category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete expense category',
      error: error.message
    });
  }
});

// ==================== INCOMES ====================

// GET /api/income-expense/incomes - Get all incomes
router.get('/incomes', async (req, res) => {
  try {
    const madrasaId = req.user.madrasa_id;
    const { category_id, start_date, end_date, page = 1, limit = 10 } = req.query;

    const where = {
      madrasa_id: madrasaId
    };

    if (category_id) {
      where.category_id = parseInt(category_id);
    }

    if (start_date && end_date) {
      where.date = {
        gte: new Date(start_date),
        lte: new Date(end_date)
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const [incomes, total] = await Promise.all([
      prisma.income.findMany({
        where,
        include: {
          category: true
        },
        skip,
        take,
        orderBy: { date: 'desc' }
      }),
      prisma.income.count({ where })
    ]);

    res.json({
      success: true,
      data: incomes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching incomes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch incomes',
      error: error.message
    });
  }
});

// POST /api/income-expense/incomes - Create income
router.post('/incomes', async (req, res) => {
  try {
    const {
      title,
      description,
      amount,
      category_id,
      date,
      payment_method,
      receipt_number,
      reference
    } = req.body;

    const madrasaId = req.user.madrasa_id;
    const createdBy = req.user.id;

    if (!title || !amount || !category_id || !date) {
      return res.status(400).json({
        success: false,
        message: 'Title, amount, category, and date are required'
      });
    }

    const income = await prisma.income.create({
      data: {
        title,
        description,
        amount: parseFloat(amount),
        category_id: parseInt(category_id),
        date: new Date(date),
        payment_method,
        receipt_number,
        reference,
        madrasa_id: madrasaId,
        created_by: createdBy
      },
      include: {
        category: true
      }
    });

    res.status(201).json({
      success: true,
      message: 'Income added successfully',
      data: income
    });
  } catch (error) {
    console.error('Error creating income:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create income',
      error: error.message
    });
  }
});

// PUT /api/income-expense/incomes/:id - Update income
router.put('/incomes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      amount,
      category_id,
      date,
      payment_method,
      receipt_number,
      reference
    } = req.body;

    const madrasaId = req.user.madrasa_id;

    const income = await prisma.income.updateMany({
      where: {
        id: parseInt(id),
        madrasa_id: madrasaId
      },
      data: {
        title,
        description,
        amount: parseFloat(amount),
        category_id: parseInt(category_id),
        date: new Date(date),
        payment_method,
        receipt_number,
        reference,
        updated_at: new Date()
      }
    });

    if (income.count === 0) {
      return res.status(404).json({
        success: false,
        message: 'Income not found'
      });
    }

    res.json({
      success: true,
      message: 'Income updated successfully'
    });
  } catch (error) {
    console.error('Error updating income:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update income',
      error: error.message
    });
  }
});

// DELETE /api/income-expense/incomes/:id - Delete income
router.delete('/incomes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const madrasaId = req.user.madrasa_id;

    await prisma.income.deleteMany({
      where: {
        id: parseInt(id),
        madrasa_id: madrasaId
      }
    });

    res.json({
      success: true,
      message: 'Income deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting income:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete income',
      error: error.message
    });
  }
});

// ==================== EXPENSES ====================

// GET /api/income-expense/expenses - Get all expenses
router.get('/expenses', async (req, res) => {
  try {
    const madrasaId = req.user.madrasa_id;
    const { category_id, start_date, end_date, page = 1, limit = 10 } = req.query;

    const where = {
      madrasa_id: madrasaId
    };

    if (category_id) {
      where.category_id = parseInt(category_id);
    }

    if (start_date && end_date) {
      where.date = {
        gte: new Date(start_date),
        lte: new Date(end_date)
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        include: {
          category: true
        },
        skip,
        take,
        orderBy: { date: 'desc' }
      }),
      prisma.expense.count({ where })
    ]);

    res.json({
      success: true,
      data: expenses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching expenses:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch expenses',
      error: error.message
    });
  }
});

// POST /api/income-expense/expenses - Create expense
router.post('/expenses', async (req, res) => {
  try {
    const {
      title,
      description,
      amount,
      category_id,
      date,
      payment_method,
      voucher_number,
      vendor_name,
      reference
    } = req.body;

    const madrasaId = req.user.madrasa_id;
    const createdBy = req.user.id;

    if (!title || !amount || !category_id || !date) {
      return res.status(400).json({
        success: false,
        message: 'Title, amount, category, and date are required'
      });
    }

    const expense = await prisma.expense.create({
      data: {
        title,
        description,
        amount: parseFloat(amount),
        category_id: parseInt(category_id),
        date: new Date(date),
        payment_method,
        voucher_number,
        vendor_name,
        reference,
        madrasa_id: madrasaId,
        created_by: createdBy
      },
      include: {
        category: true
      }
    });

    res.status(201).json({
      success: true,
      message: 'Expense added successfully',
      data: expense
    });
  } catch (error) {
    console.error('Error creating expense:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create expense',
      error: error.message
    });
  }
});

// PUT /api/income-expense/expenses/:id - Update expense
router.put('/expenses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      amount,
      category_id,
      date,
      payment_method,
      voucher_number,
      vendor_name,
      reference
    } = req.body;

    const madrasaId = req.user.madrasa_id;

    const expense = await prisma.expense.updateMany({
      where: {
        id: parseInt(id),
        madrasa_id: madrasaId
      },
      data: {
        title,
        description,
        amount: parseFloat(amount),
        category_id: parseInt(category_id),
        date: new Date(date),
        payment_method,
        voucher_number,
        vendor_name,
        reference,
        updated_at: new Date()
      }
    });

    if (expense.count === 0) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    res.json({
      success: true,
      message: 'Expense updated successfully'
    });
  } catch (error) {
    console.error('Error updating expense:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update expense',
      error: error.message
    });
  }
});

// DELETE /api/income-expense/expenses/:id - Delete expense
router.delete('/expenses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const madrasaId = req.user.madrasa_id;

    await prisma.expense.deleteMany({
      where: {
        id: parseInt(id),
        madrasa_id: madrasaId
      }
    });

    res.json({
      success: true,
      message: 'Expense deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting expense:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete expense',
      error: error.message
    });
  }
});

// ==================== STATISTICS ====================

// GET /api/income-expense/stats - Get income-expense statistics
router.get('/stats', async (req, res) => {
  try {
    const madrasaId = req.user.madrasa_id;
    const { start_date, end_date } = req.query;

    const where = {
      madrasa_id: madrasaId
    };

    if (start_date && end_date) {
      where.date = {
        gte: new Date(start_date),
        lte: new Date(end_date)
      };
    }

    const [
      totalIncome,
      totalExpense,
      incomeByCategory,
      expenseByCategory
    ] = await Promise.all([
      prisma.income.aggregate({
        where,
        _sum: { amount: true }
      }),
      prisma.expense.aggregate({
        where,
        _sum: { amount: true }
      }),
      prisma.income.groupBy({
        by: ['category_id'],
        where,
        _sum: { amount: true }
      }),
      prisma.expense.groupBy({
        by: ['category_id'],
        where,
        _sum: { amount: true }
      })
    ]);

    const balance = (parseFloat(totalIncome._sum.amount || 0) - parseFloat(totalExpense._sum.amount || 0));

    res.json({
      success: true,
      data: {
        total_income: parseFloat(totalIncome._sum.amount || 0),
        total_expense: parseFloat(totalExpense._sum.amount || 0),
        balance: balance,
        income_by_category: incomeByCategory,
        expense_by_category: expenseByCategory
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: error.message
    });
  }
});

module.exports = router;

