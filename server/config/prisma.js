const { PrismaClient } = require('@prisma/client');

// Create a single instance of PrismaClient
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

// Test database connection
const testConnection = async () => {
  try {
    await prisma.$connect();
    console.log('✅ Prisma Database connected successfully');
    return true;
  } catch (err) {
    console.error('❌ Prisma Database connection error:', err.message);
    return false;
  }
};

// Graceful shutdown
const closePrisma = async () => {
  try {
    await prisma.$disconnect();
    console.log('✅ Prisma connection closed');
  } catch (err) {
    console.error('❌ Error closing Prisma connection:', err.message);
  }
};

// Handle process termination
process.on('beforeExit', async () => {
  await closePrisma();
});

process.on('SIGINT', async () => {
  await closePrisma();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await closePrisma();
  process.exit(0);
});

module.exports = {
  prisma,
  testConnection,
  closePrisma
};
