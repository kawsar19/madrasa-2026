const { PrismaClient } = require('@prisma/client');

// Create a single instance of PrismaClient
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

// Mask password in DATABASE_URL for safe logging
const maskDatabaseUrl = (rawUrl) => {
  try {
    const url = new URL(rawUrl);
    if (url.password) {
      url.password = '****';
    }
    return url.toString();
  } catch {
    return 'invalid-database-url';
  }
};

// Test database connection
const testConnection = async () => {
  try {
    await prisma.$connect();
    const rawUrl = process.env.DATABASE_URL || '';
    const url = (() => {
      try {
        return new URL(rawUrl);
      } catch {
        return null;
      }
    })();
    const host = url?.hostname || 'unknown-host';
    const dbName = url?.pathname?.replace(/^\//, '') || 'unknown-db';
    const isLocal = host === 'localhost' || host === '127.0.0.1';
    console.log('✅ Prisma Database connected successfully');
    console.log(`🔌 DB target: ${isLocal ? 'local' : 'remote'} | host=${host} | db=${dbName}`);
    console.log(`🔒 DATABASE_URL: ${maskDatabaseUrl(rawUrl)}`);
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
