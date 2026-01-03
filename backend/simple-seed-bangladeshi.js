const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function simpleSeedBangladeshi() {
  try {
    console.log('🌱 Seeding Bangladeshi Qawmi Madrasa data...\n');

    // Update madrasa with Bangladeshi data
    await prisma.madrasa.update({
      where: { id: 1 },
      data: {
        name: 'আল-জামিয়াতুল আহলিয়া দারুল উলুম মুঈনুল ইসলাম হাটহাজারী',
        address: 'হাটহাজারী, চট্টগ্রাম, বাংলাদেশ',
        phone: '০৩১-৭২১০০০',
        email: 'info@hattazari.com',
        website: 'https://www.hattazari.com',
        principal_name: 'মাওলানা আবুল কাসেম নোমানী'
      }
    });
    console.log('✅ Madrasa updated');

    // Update existing users
    await prisma.user.update({
      where: { id: 1 },
      data: {
        name: 'মাওলানা আবুল কাসেম নোমানী',
        email: 'principal@hattazari.com',
        phone: '০১৭১১১১১১১১১'
      }
    });

    await prisma.user.update({
      where: { id: 2 },
      data: {
        name: 'মাওলানা আব্দুল হালিম বুখারী',
        email: 'teacher@hattazari.com',
        phone: '০১৭২২২২২২২২২'
      }
    });

    await prisma.user.update({
      where: { id: 3 },
      data: {
        name: 'মাওলানা মুফতি আব্দুল মালেক',
        email: 'admin@hattazari.com',
        phone: '০১৭৩৩৩৩৩৩৩৩৩'
      }
    });
    console.log('✅ Users updated');

    // Create additional teachers
    const teachers = [
      {
        name: 'মাওলানা আব্দুল হাই মাদানী',
        email: 'teacher1@hattazari.com',
        phone: '০১৭৪৪৪৪৪৪৪৪৪',
        role: 'teacher'
      },
      {
        name: 'মাওলানা আব্দুল করিম শায়খ',
        email: 'teacher2@hattazari.com',
        phone: '০১৭৫৫৫৫৫৫৫৫৫',
        role: 'teacher'
      }
    ];

    for (const teacher of teachers) {
      const hashedPassword = await bcrypt.hash('password', 10);
      await prisma.user.create({
        data: {
          ...teacher,
          password: hashedPassword,
          madrasa_id: 1,
          is_active: true
        }
      });
    }
    console.log('✅ Additional teachers created');

    // Create classes
    const classes = [
      {
        name: 'হিফজুল কুরআন',
        description: 'কুরআন মুখস্থ করার ক্লাস',
        teacher_id: 2,
        start_date: new Date('2025-01-01'),
        end_date: new Date('2025-12-31')
      },
      {
        name: 'নাজেরা',
        description: 'কুরআন তেলাওয়াতের ক্লাস',
        teacher_id: 4,
        start_date: new Date('2025-01-01'),
        end_date: new Date('2025-12-31')
      },
      {
        name: 'আরবী প্রথম',
        description: 'আরবী ভাষা শিক্ষার প্রথম পর্যায়',
        teacher_id: 5,
        start_date: new Date('2025-01-01'),
        end_date: new Date('2025-12-31')
      }
    ];

    for (const classData of classes) {
      await prisma.class.create({
        data: {
          ...classData,
          madrasa_id: 1,
          is_active: true
        }
      });
    }
    console.log('✅ Classes created');

    // Create students
    const students = [
      {
        name: 'আব্দুল্লাহ আল মাহমুদ',
        email: 'student1@hattazari.com',
        phone: '০১৭৭৭৭৭৭৭৭৭৭',
        role: 'student'
      },
      {
        name: 'মুহাম্মদ আব্দুল হাকিম',
        email: 'student2@hattazari.com',
        phone: '০১৭৮৮৮৮৮৮৮৮৮',
        role: 'student'
      },
      {
        name: 'আব্দুল মালেক আহমেদ',
        email: 'student3@hattazari.com',
        phone: '০১৭৯৯৯৯৯৯৯৯৯',
        role: 'student'
      }
    ];

    for (const student of students) {
      const hashedPassword = await bcrypt.hash('password', 10);
      await prisma.user.create({
        data: {
          ...student,
          password: hashedPassword,
          madrasa_id: 1,
          is_active: true
        }
      });
    }
    console.log('✅ Students created');

    // Create donors
    const donors = [
      {
        name: 'মাওলানা আব্দুল কাদের চৌধুরী',
        phone: '০১৭১২৩৪৫৬৭৮',
        email: 'donor1@example.com',
        address: 'রাজশাহী, বাংলাদেশ',
        donation_amount: 50000,
        donation_date: new Date('2025-01-15'),
        notes: 'মাসিক দান'
      },
      {
        name: 'ড. আব্দুল হাই',
        phone: '০১৭২৩৪৫৬৭৮৯',
        email: 'donor2@example.com',
        address: 'ঢাকা, বাংলাদেশ',
        donation_amount: 100000,
        donation_date: new Date('2025-01-20'),
        notes: 'বিশেষ দান'
      }
    ];

    for (const donor of donors) {
      await prisma.donor.create({
        data: {
          ...donor,
          madrasa_id: 1,
          is_active: true
        }
      });
    }
    console.log('✅ Donors created');

    // Create income-expense categories
    const categories = [
      { name: 'দান', type: 'income', description: 'সাধারণ দান' },
      { name: 'মাসিক চাঁদা', type: 'income', description: 'অভিভাবকদের মাসিক চাঁদা' },
      { name: 'শিক্ষক বেতন', type: 'expense', description: 'শিক্ষকদের মাসিক বেতন' },
      { name: 'বিদ্যুৎ বিল', type: 'expense', description: 'মাসিক বিদ্যুৎ বিল' }
    ];

    for (const category of categories) {
      await prisma.incomeExpenseCategory.create({
        data: {
          ...category,
          madrasa_id: 1,
          is_active: true
        }
      });
    }
    console.log('✅ Income-Expense Categories created');

    // Create some income-expense records
    const records = [
      {
        type: 'income',
        category_id: 1,
        amount: 50000,
        description: 'মাসিক দান',
        date: new Date('2025-01-15'),
        madrasa_id: 1,
        created_by: 1
      },
      {
        type: 'expense',
        category_id: 3,
        amount: 15000,
        description: 'শিক্ষক বেতন',
        date: new Date('2025-01-30'),
        madrasa_id: 1,
        created_by: 1
      }
    ];

    for (const record of records) {
      await prisma.incomeExpense.create({
        data: record
      });
    }
    console.log('✅ Income-Expense records created');

    // Create landing page settings
    await prisma.landingPageSetting.create({
      data: {
        madrasa_id: 1,
        hero_title: 'আল-জামিয়াতুল আহলিয়া দারুল উলুম মুঈনুল ইসলাম হাটহাজারী',
        hero_subtitle: 'ইসলামী শিক্ষা ও সংস্কৃতির প্রাণকেন্দ্র',
        about_title: 'আমাদের সম্পর্কে',
        about_content: 'আল-জামিয়াতুল আহলিয়া দারুল উলুম মুঈনুল ইসলাম হাটহাজারী বাংলাদেশের একটি ঐতিহ্যবাহী কওমি মাদরাসা। এখানে ইসলামী শিক্ষা, কুরআন-হাদিস শিক্ষা এবং আরবী ভাষা শিক্ষা দেওয়া হয়।',
        contact_phone: '০৩১-৭২১০০০',
        contact_email: 'info@hattazari.com',
        contact_address: 'হাটহাজারী, চট্টগ্রাম, বাংলাদেশ',
        is_active: true
      }
    });
    console.log('✅ Landing page settings created');

    // Create gallery images
    const galleryImages = [
      {
        title: 'মাদরাসার মূল ভবন',
        image_url: '/images/madrasa-main-building.jpg',
        description: 'আল-জামিয়াতুল আহলিয়া দারুল উলুম মুঈনুল ইসলাম হাটহাজারীর মূল ভবন',
        display_order: 1,
        madrasa_id: 1,
        is_active: true
      },
      {
        title: 'কুরআন শিক্ষা কক্ষ',
        image_url: '/images/quran-classroom.jpg',
        description: 'ছাত্রদের কুরআন মুখস্থ করার কক্ষ',
        display_order: 2,
        madrasa_id: 1,
        is_active: true
      }
    ];

    for (const image of galleryImages) {
      await prisma.landingPageGallery.create({
        data: image
      });
    }
    console.log('✅ Gallery images created');

    // Create announcements
    const announcements = [
      {
        title: 'রমজান মাসের বিশেষ কর্মসূচি',
        content: 'রমজান মাস উপলক্ষে বিশেষ তরবিয়তী কর্মসূচির আয়োজন করা হয়েছে। সবাইকে অংশগ্রহণের জন্য আমন্ত্রণ জানানো হচ্ছে।',
        published_date: new Date('2025-03-01'),
        madrasa_id: 1,
        is_active: true
      }
    ];

    for (const announcement of announcements) {
      await prisma.landingPageAnnouncement.create({
        data: announcement
      });
    }
    console.log('✅ Announcements created');

    console.log('\n🎉 Bangladeshi Qawmi Madrasa data seeded successfully!');
    console.log('\n📊 Summary:');
    console.log('- Madrasa: আল-জামিয়াতুল আহলিয়া দারুল উলুম মুঈনুল ইসলাম হাটহাজারী');
    console.log('- Users: 6 (1 Principal, 3 Teachers, 2 Students)');
    console.log('- Classes: 3 (হিফজুল কুরআন, নাজেরা, আরবী প্রথম)');
    console.log('- Donors: 2 with donation records');
    console.log('- Income-Expense: Categories and sample records');
    console.log('- Landing Page: Settings, Gallery, Announcements');

  } catch (error) {
    console.error('❌ Error seeding data:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

simpleSeedBangladeshi();
