const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  try {
    // Create default madrasa
    const madrasa = await prisma.madrasa.upsert({
      where: { id: 1 },
      update: {},
      create: {
        id: 1,
        name: 'Default Madrasa',
        address: '123 Islamic Street, Dhaka',
        phone: '1234567890',
        email: 'admin@defaultmadrasa.com',
        website: 'https://defaultmadrasa.com',
        principal_name: 'Maulana Abdul Rahman',
        subscription_plan: 'premium'
      }
    });

    console.log('✅ Default madrasa created:', madrasa.name);

    // Hash password for default users
    const hashedPassword = await bcrypt.hash('admin123', 12);
    // Create super admin user
    const superAdmin = await prisma.user.upsert({
      where: { email: 'superadmin@madrasa.com' },
      update: {},
      create: {
        name: 'Super Admin',
        email: 'superadmin@madrasa.com',
        password: hashedPassword,
        role: 'super_admin',
        phone: '01700000001',
        madrasa_id: madrasa.id,
        age: 35,
        is_active: true
      }
    });

    console.log('✅ Super admin created:', superAdmin.name);

    // Create madrasa principal
    const principal = await prisma.user.upsert({
      where: { email: 'principal@defaultmadrasa.com' },
      update: {},
      create: {
        name: 'Maulana Abdul Rahman',
        email: 'principal@defaultmadrasa.com',
        password: hashedPassword,
        role: 'madrasa_principal',
        phone: '01700000002',
        madrasa_id: madrasa.id,
        age: 45,
        is_active: true
      }
    });

    console.log('✅ Principal created:', principal.name);

    // Create teacher
    const teacher = await prisma.user.upsert({
      where: { email: 'teacher@defaultmadrasa.com' },
      update: {},
      create: {
        name: 'Maulana Muhammad Ali',
        email: 'teacher@defaultmadrasa.com',
        password: hashedPassword,
        role: 'teacher',
        phone: '01700000003',
        madrasa_id: madrasa.id,
        age: 40,
        is_active: true,
        has_edit_permission: true,
        father_name: 'Abdul Karim',
        mother_name: 'Fatima Begum',
        village: 'Dhanmondi',
        union: 'Dhanmondi Union',
        upozilla: 'Dhanmondi',
        district: 'Dhaka',
        gender: 'Male'
      }
    });

    console.log('✅ Teacher created:', teacher.name);

    // Create employee (staff)
    const employee = await prisma.user.upsert({
      where: { email: 'employee@defaultmadrasa.com' },
      update: {},
      create: {
        name: 'Abdul Karim',
        email: 'employee@defaultmadrasa.com',
        password: hashedPassword,
        role: 'employee',
        phone: '01700000004',
        madrasa_id: madrasa.id,
        age: 38,
        designation: 'অফিস সহায়ক',
        is_active: true
      }
    });

    console.log('✅ Employee created:', employee.name);

    // Create sample students
    const students = [
      {
        name: 'Ahmad Ali',
        email: 'ahmad.ali@student.com',
        phone: '01700000005',
        age: 15
      },
      {
        name: 'Fatima Khatun',
        email: 'fatima.khatun@student.com',
        phone: '01700000006',
        age: 14
      },
      {
        name: 'Ibrahim Hossain',
        email: 'ibrahim.hossain@student.com',
        phone: '01700000007',
        age: 16
      }
    ];

    for (const studentData of students) {
      const student = await prisma.user.upsert({
        where: { email: studentData.email },
        update: {},
        create: {
          name: studentData.name,
          email: studentData.email,
          password: hashedPassword,
          role: 'student',
          phone: studentData.phone,
          madrasa_id: madrasa.id,
          age: studentData.age,
          is_active: true
        }
      });
      console.log('✅ Student created:', student.name);
    }

    // Create sample class
    const class1 = await prisma.class.upsert({
      where: { id: 1 },
      update: {},
      create: {
        name: 'Alim 1st Year',
        description: 'First year Alim course for advanced Islamic studies',
        teacher_id: teacher.id,
        madrasa_id: madrasa.id,
        is_active: true
      }
    });

    console.log('✅ Class created:', class1.name);

    // Create sample subjects
    const subjects = [
      {
        name: 'Quran Tafseer',
        description: 'In-depth study of Quranic interpretation',
        teacher_id: teacher.id
      },
      {
        name: 'Hadith Studies',
        description: 'Study of Prophetic traditions',
        teacher_id: teacher.id
      },
      {
        name: 'Fiqh',
        description: 'Islamic jurisprudence',
        teacher_id: teacher.id
      }
    ];

    for (const subjectData of subjects) {
      const subject = await prisma.subject.create({
        data: {
          name: subjectData.name,
          description: subjectData.description,
          class_id: class1.id,
          teacher_id: subjectData.teacher_id,
          madrasa_id: madrasa.id,
          is_active: true
        }
      });
      console.log('✅ Subject created:', subject.name);
    }

    // Get all students for enrollment
    const allStudents = await prisma.user.findMany({
      where: {
        role: 'student',
        madrasa_id: madrasa.id
      }
    });

    // Enroll students in the class
    for (const student of allStudents) {
      await prisma.enrollment.upsert({
        where: {
          student_id_class_id: {
            student_id: student.id,
            class_id: class1.id
          }
        },
        update: {},
        create: {
          student_id: student.id,
          class_id: class1.id,
          is_active: true
        }
      });
      console.log('✅ Student enrolled:', student.name);
    }

    // Create sample SMS templates
    const smsTemplates = [
      {
        name: 'Attendance Alert',
        content: 'Dear parent, your child was absent today. Please contact the madrasa for more information.',
        category: 'attendance'
      },
      {
        name: 'Exam Reminder',
        content: 'Reminder: Your child has an exam tomorrow. Please ensure they are prepared and arrive on time.',
        category: 'exam'
      },
      {
        name: 'Fee Payment Reminder',
        content: 'Dear parent, please pay the monthly fee by the end of this week. Contact office for details.',
        category: 'fee'
      },
      {
        name: 'Holiday Notice',
        content: 'Madrasa will be closed tomorrow due to public holiday. Classes will resume the day after.',
        category: 'general'
      },
      {
        name: 'Emergency Notice',
        content: 'URGENT: Madrasa will close early today due to weather conditions. Please pick up your child.',
        category: 'emergency'
      },
      {
        name: 'Parent Meeting',
        content: 'Parent-teacher meeting scheduled for next week. Please confirm your attendance.',
        category: 'meeting'
      },
      {
        name: 'Result Published',
        content: 'Exam results are now available. Please visit the madrasa office to collect your child\'s result.',
        category: 'result'
      },
      {
        name: 'New Admission',
        content: 'Welcome to our madrasa! Classes will start from next Monday. Please bring required documents.',
        category: 'admission'
      }
    ];

    for (const templateData of smsTemplates) {
      const template = await prisma.smsTemplate.create({
        data: {
          name: templateData.name,
          content: templateData.content,
          category: templateData.category,
          madrasa_id: madrasa.id,
          created_by: principal.id,
          is_active: true
        }
      });
      console.log('✅ SMS Template created:', template.name);
    }

    console.log('🎉 Database seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
