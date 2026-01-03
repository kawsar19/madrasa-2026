const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import database and routes
const { testConnection: testPrismaConnection, closePrisma } = require('./config/prisma');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const userPrismaRoutes = require('./routes/users-prisma');
const madrasaRoutes = require('./routes/madrasas');
const classRoutes = require('./routes/classes');
const subjectRoutes = require('./routes/subjects');
const subscriptionRoutes = require('./routes/subscriptions');
const teacherRoutes = require('./routes/teachers');
const studentRoutes = require('./routes/students');
const studentCsvRoutes = require('./routes/student-csv');
const employeeRoutes = require('./routes/employees');
const smsTemplateRoutes = require('./routes/sms-templates');
const donorRoutes = require('./routes/donors');
const smsRoutes = require('./routes/sms');
const smsBalanceRoutes = require('./routes/sms-balance');
const smsTemplateCategoryRoutes = require('./routes/sms-template-categories');
const attendanceRoutes = require('./routes/attendance');
const examRoutes = require('./routes/exams');
const examMarksRoutes = require('./routes/exam-marks');
const gradeSettingsRoutes = require('./routes/grade-settings');
const incomeExpenseRoutes = require('./routes/income-expense');
const teacherAttendanceRoutes = require('./routes/teacher-attendance');
const teacherLeavesRoutes = require('./routes/teacher-leaves');
const landingPageRoutes = require('./routes/landing-page');
const studentRemarksRoutes = require('./routes/student-remarks');
const examRoutineRoutes = require('./routes/exam-routines');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
process.on('SIGINT', async () => {
  await closePrisma();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await closePrisma();
  process.exit(0);
});
// CORS configuration
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  process.env.FRONTEND_URL,
  'https://madrasa-front.vercel.app', // Replace with your Vercel domain
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (profile pictures)
app.use('/uploads', express.static('uploads'));

// Basic route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Madrasa Backend Server!',
    status: 'Server is running successfully',
    timestamp: new Date().toISOString()
  });
});

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Server is healthy',
    uptime: process.uptime()
  });
});

// API routes
app.get('/api/hello', (req, res) => {
  res.json({
    message: 'Hello from API!',
    data: {
      server: 'madrasa-back',
      version: '1.0.0'
    }
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/users-prisma', userPrismaRoutes);
app.use('/api/madrasas', madrasaRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/students/csv', studentCsvRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/sms-templates', smsTemplateRoutes);
app.use('/api/sms-template-categories', smsTemplateCategoryRoutes);
app.use('/api/donors', donorRoutes);
app.use('/api/sms', smsRoutes);
app.use('/api/sms-balance', smsBalanceRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/exam-marks', examMarksRoutes);
app.use('/api/grade-settings', gradeSettingsRoutes);
app.use('/api/income-expense', incomeExpenseRoutes);
app.use('/api/teacher-attendance', teacherAttendanceRoutes);
app.use('/api/teacher-leaves', teacherLeavesRoutes);
app.use('/api/landing-page', landingPageRoutes);
app.use('/api/student-remarks', studentRemarksRoutes);
app.use('/api/exam-routines', examRoutineRoutes);
app.use('/api/faqs', require('./routes/faq'));

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// Initialize database and start server
const startServer = async () => {
  try {
    // Test Prisma database connection only
    const prismaConnected = await testPrismaConnection();
    
    if (prismaConnected) {
      // Start server
      app.listen(PORT, () => {
        console.log(`🚀 Server is running on http://localhost:${PORT}`);
        console.log(`📊 Health check available at http://localhost:${PORT}/health`);
        console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`🗄️  Database: PostgreSQL with Prisma ORM`);
        console.log(`📝 API Documentation:`);
        console.log(`   Auth: http://localhost:${PORT}/api/auth`);
        console.log(`   Users: http://localhost:${PORT}/api/users`);
        console.log(`   Madrasas: http://localhost:${PORT}/api/madrasas`);
        console.log(`   Classes: http://localhost:${PORT}/api/classes`);
        console.log(`   Subjects: http://localhost:${PORT}/api/subjects`);
        console.log(`   Subscriptions: http://localhost:${PORT}/api/subscriptions`);
        console.log(`   Teachers: http://localhost:${PORT}/api/teachers`);
        console.log(`   Students: http://localhost:${PORT}/api/students`);
        console.log(`   SMS Templates: http://localhost:${PORT}/api/sms-templates`);
        console.log(`   Donors: http://localhost:${PORT}/api/donors`);
        console.log(`   SMS: http://localhost:${PORT}/api/sms`);
        console.log(`   Exams: http://localhost:${PORT}/api/exams`);
        console.log(`\n💡 Prisma Commands:`);
        console.log(`   npm run db:migrate  - Run database migrations`);
        console.log(`   npm run db:generate - Generate Prisma client`);
        console.log(`   npm run db:studio   - Open Prisma Studio`);
        console.log(`   npm run db:seed     - Seed database with sample data`);
      });
    } else {
      console.error('❌ Failed to connect to database. Server not started.');
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Error starting server:', error.message);
    process.exit(1);
  }
};

startServer();

module.exports = app;
