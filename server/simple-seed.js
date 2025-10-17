const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function simpleSeed() {
  try {
    console.log('🌱 Creating basic seed data...\n');

    // Create madrasa
    const madrasa = await prisma.madrasa.create({
      data: {
        name: 'আল-আমিন মাদরাসা',
        address: 'ঢাকা, বাংলাদেশ',
        phone: '01712345678',
        email: 'admin@alameen.edu.bd',
        principal_name: 'মাওলানা আব্দুল করিম',
        subscription_plan: 'premium',
        subscription_expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        sms_balance: 1000
      }
    });
    console.log('✅ Madrasa created');

    // Create principal
    const hashedPassword = await bcrypt.hash('principal123', 10);
    const principal = await prisma.user.create({
      data: {
        name: 'মাওলানা আব্দুল করিম',
        email: 'principal@alameen.edu.bd',
        password: hashedPassword,
        role: 'madrasa_principal',
        phone: '01712345678',
        madrasa_id: madrasa.id,
        is_active: true
      }
    });
    console.log('✅ Principal created');

    // Create teacher
    const teacherPassword = await bcrypt.hash('teacher123', 10);
    const teacher = await prisma.user.create({
      data: {
        name: 'মাওলানা আব্দুল হক',
        email: 'teacher@alameen.edu.bd',
        password: teacherPassword,
        role: 'teacher',
        phone: '01712345679',
        madrasa_id: madrasa.id,
        is_active: true
      }
    });
    console.log('✅ Teacher created');

    // Create super admin
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.create({
      data: {
        name: 'সুপার অ্যাডমিন',
        email: 'admin@madrasa.com',
        password: adminPassword,
        role: 'super_admin',
        phone: '01712345670',
        is_active: true
      }
    });
    console.log('✅ Super Admin created');

    console.log('\n🎉 Seed data created successfully!');
    console.log('\nLogin Credentials:');
    console.log('Principal: principal@alameen.edu.bd / principal123');
    console.log('Teacher: teacher@alameen.edu.bd / teacher123');
    console.log('Super Admin: admin@madrasa.com / admin123');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

simpleSeed();
