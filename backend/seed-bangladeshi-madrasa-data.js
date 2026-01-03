const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function seedBangladeshiMadrasaData() {
  try {
    console.log('🌱 Seeding Bangladeshi Qawmi Madrasa data...\n');

    // Update existing madrasa with Bangladeshi data
    const madrasa = await prisma.madrasa.update({
      where: { id: 1 },
      data: {
        name: 'আল-জামিয়াতুল আহলিয়া দারুল উলুম মুঈনুল ইসলাম হাটহাজারী',
        address: 'হাটহাজারী, চট্টগ্রাম, বাংলাদেশ',
        phone: '০৩১-৭২১০০০',
        email: 'info@hattazari.com',
        website: 'https://www.hattazari.com',
        principal_name: 'মাওলানা আবুল কাসেম নোমানী',
        subscription_plan: 'enterprise',
        subscription_expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        sms_balance: 5000
      }
    });
    console.log('✅ Madrasa updated with Bangladeshi data');

    // Update users with Bangladeshi names
    await prisma.user.update({
      where: { id: 1 },
      data: {
        name: 'মাওলানা আবুল কাসেম নোমানী',
        email: 'principal@hattazari.com',
        phone: '০১৭১১১১১১১১'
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
    console.log('✅ Users updated with Bangladeshi names');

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
      },
      {
        name: 'মাওলানা আব্দুল মালেক কাসেমী',
        email: 'teacher3@hattazari.com',
        phone: '০১৭৬৬৬৬৬৬৬৬৬',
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
      },
      {
        name: 'আরবী দ্বিতীয়',
        description: 'আরবী ভাষা শিক্ষার দ্বিতীয় পর্যায়',
        teacher_id: 6,
        start_date: new Date('2025-01-01'),
        end_date: new Date('2025-12-31')
      },
      {
        name: 'ফিকহ প্রথম',
        description: 'ইসলামী আইন শিক্ষার প্রথম পর্যায়',
        teacher_id: 2,
        start_date: new Date('2025-01-01'),
        end_date: new Date('2025-12-31')
      },
      {
        name: 'ফিকহ দ্বিতীয়',
        description: 'ইসলামী আইন শিক্ষার দ্বিতীয় পর্যায়',
        teacher_id: 4,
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

    // Create subjects
    const subjects = [
      { name: 'কুরআন', description: 'কুরআন শিক্ষা' },
      { name: 'হাদিস', description: 'হাদিস শিক্ষা' },
      { name: 'ফিকহ', description: 'ইসলামী আইন শিক্ষা' },
      { name: 'আরবী', description: 'আরবী ভাষা শিক্ষা' },
      { name: 'বাংলা', description: 'বাংলা ভাষা শিক্ষা' },
      { name: 'ইংরেজি', description: 'ইংরেজি ভাষা শিক্ষা' },
      { name: 'গণিত', description: 'গণিত শিক্ষা' },
      { name: 'ইতিহাস', description: 'ইসলামী ইতিহাস শিক্ষা' }
    ];

    for (const subject of subjects) {
      await prisma.subject.create({
        data: {
          ...subject,
          class_id: Math.floor(Math.random() * 6) + 1,
          madrasa_id: 1,
          is_active: true
        }
      });
    }
    console.log('✅ Subjects created');

    // Create students
    const students = [
      {
        name: 'আব্দুল্লাহ আল মাহমুদ',
        email: 'student1@hattazari.com',
        phone: '০১৭৭৭৭৭৭৭৭৭৭',
        father_name: 'মাওলানা আব্দুর রহমান',
        mother_name: 'আমিনা খাতুন',
        village: 'হাটহাজারী',
        union: 'হাটহাজারী সদর',
        upozilla: 'হাটহাজারী',
        district: 'চট্টগ্রাম',
        gender: 'পুরুষ',
        age: 15
      },
      {
        name: 'মুহাম্মদ আব্দুল হাকিম',
        email: 'student2@hattazari.com',
        phone: '০১৭৮৮৮৮৮৮৮৮৮',
        father_name: 'মাওলানা আব্দুল করিম',
        mother_name: 'ফাতেমা খাতুন',
        village: 'ফটিকছড়ি',
        union: 'ফটিকছড়ি সদর',
        upozilla: 'ফটিকছড়ি',
        district: 'চট্টগ্রাম',
        gender: 'পুরুষ',
        age: 16
      },
      {
        name: 'আব্দুল মালেক আহমেদ',
        email: 'student3@hattazari.com',
        phone: '০১৭৯৯৯৯৯৯৯৯৯',
        father_name: 'মাওলানা আব্দুল হাই',
        mother_name: 'রোকসানা খাতুন',
        village: 'রাঙ্গুনিয়া',
        union: 'রাঙ্গুনিয়া সদর',
        upozilla: 'রাঙ্গুনিয়া',
        district: 'চট্টগ্রাম',
        gender: 'পুরুষ',
        age: 14
      },
      {
        name: 'ইব্রাহিম আল হাসান',
        email: 'student4@hattazari.com',
        phone: '০১৭০০০০০০০০০',
        father_name: 'মাওলানা আব্দুল্লাহ',
        mother_name: 'নাজমা খাতুন',
        village: 'সীতাকুণ্ড',
        union: 'সীতাকুণ্ড সদর',
        upozilla: 'সীতাকুণ্ড',
        district: 'চট্টগ্রাম',
        gender: 'পুরুষ',
        age: 17
      },
      {
        name: 'মুহাম্মদ আব্দুর রহমান',
        email: 'student5@hattazari.com',
        phone: '০১৭১১১১১১১১১',
        father_name: 'মাওলানা আব্দুল মালেক',
        mother_name: 'সালেহা খাতুন',
        village: 'পটিয়া',
        union: 'পটিয়া সদর',
        upozilla: 'পটিয়া',
        district: 'চট্টগ্রাম',
        gender: 'পুরুষ',
        age: 15
      }
    ];

    for (const student of students) {
      const hashedPassword = await bcrypt.hash('password', 10);
      await prisma.user.create({
        data: {
          ...student,
          password: hashedPassword,
          role: 'student',
          madrasa_id: 1,
          is_active: true
        }
      });
    }
    console.log('✅ Students created');

    // Create enrollments
    const enrollments = [
      { student_id: 4, class_id: 1 },
      { student_id: 5, class_id: 1 },
      { student_id: 6, class_id: 2 },
      { student_id: 7, class_id: 2 },
      { student_id: 8, class_id: 3 }
    ];

    for (const enrollment of enrollments) {
      await prisma.enrollment.create({
        data: {
          ...enrollment,
          enrolled_at: new Date(),
          is_active: true
        }
      });
    }
    console.log('✅ Enrollments created');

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
      },
      {
        name: 'মাওলানা আব্দুল করিম শায়খ',
        phone: '০১৭৩৪৫৬৭৮৯০',
        email: 'donor3@example.com',
        address: 'সিলেট, বাংলাদেশ',
        donation_amount: 75000,
        donation_date: new Date('2025-02-01'),
        notes: 'অনিয়মিত দান'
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

    // Create SMS templates
    const smsTemplates = [
      {
        name: 'দানের জন্য ধন্যবাদ',
        content: 'আপনার দানের জন্য {{madrasa_name}} এর পক্ষ থেকে আন্তরিক ধন্যবাদ। আল্লাহ আপনার দান কবুল করুন।',
        category: 'donation'
      },
      {
        name: 'উপস্থিতি নোটিশ',
        content: 'প্রিয় অভিভাবক, আপনার সন্তান {{student_name}} আজ {{date}} ক্লাসে উপস্থিত ছিল।',
        category: 'attendance'
      },
      {
        name: 'পরীক্ষার ফলাফল',
        content: 'প্রিয় অভিভাবক, {{student_name}} এর {{exam_name}} পরীক্ষার ফলাফল পাওয়া গেছে।',
        category: 'exam'
      },
      {
        name: 'সাধারণ নোটিশ',
        content: '{{madrasa_name}} এর পক্ষ থেকে জানানো যাচ্ছে যে {{message}}',
        category: 'general'
      }
    ];

    for (const template of smsTemplates) {
      await prisma.smsTemplate.create({
        data: {
          ...template,
          madrasa_id: 1,
          created_by: 1,
          is_active: true
        }
      });
    }
    console.log('✅ SMS Templates created');

    // Create income-expense categories
    const incomeCategories = [
      { name: 'দান', type: 'income', description: 'সাধারণ দান' },
      { name: 'মাসিক চাঁদা', type: 'income', description: 'অভিভাবকদের মাসিক চাঁদা' },
      { name: 'বিশেষ দান', type: 'income', description: 'বিশেষ অনুষ্ঠানের দান' }
    ];

    const expenseCategories = [
      { name: 'শিক্ষক বেতন', type: 'expense', description: 'শিক্ষকদের মাসিক বেতন' },
      { name: 'বিদ্যুৎ বিল', type: 'expense', description: 'মাসিক বিদ্যুৎ বিল' },
      { name: 'পানির বিল', type: 'expense', description: 'মাসিক পানির বিল' },
      { name: 'মেরামত খরচ', type: 'expense', description: 'ভবন মেরামতের খরচ' }
    ];

    for (const category of [...incomeCategories, ...expenseCategories]) {
      await prisma.incomeExpenseCategory.create({
        data: {
          ...category,
          madrasa_id: 1,
          is_active: true
        }
      });
    }
    console.log('✅ Income-Expense Categories created');

    // Create some income records
    const incomeRecords = [
      {
        category_id: 1,
        amount: 50000,
        description: 'মাসিক দান',
        date: new Date('2025-01-15'),
        created_by: 1
      },
      {
        category_id: 2,
        amount: 25000,
        description: 'অভিভাবকদের চাঁদা',
        date: new Date('2025-01-20'),
        created_by: 1
      }
    ];

    for (const income of incomeRecords) {
      await prisma.incomeExpense.create({
        data: {
          ...income,
          type: 'income',
          madrasa_id: 1
        }
      });
    }
    console.log('✅ Income records created');

    // Create some expense records
    const expenseRecords = [
      {
        category_id: 4,
        amount: 15000,
        description: 'শিক্ষক বেতন',
        date: new Date('2025-01-30'),
        created_by: 1
      },
      {
        category_id: 5,
        amount: 5000,
        description: 'বিদ্যুৎ বিল',
        date: new Date('2025-01-31'),
        created_by: 1
      }
    ];

    for (const expense of expenseRecords) {
      await prisma.incomeExpense.create({
        data: {
          ...expense,
          type: 'expense',
          madrasa_id: 1
        }
      });
    }
    console.log('✅ Expense records created');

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
        display_order: 1
      },
      {
        title: 'কুরআন শিক্ষা কক্ষ',
        image_url: '/images/quran-classroom.jpg',
        description: 'ছাত্রদের কুরআন মুখস্থ করার কক্ষ',
        display_order: 2
      },
      {
        title: 'হাদিস শিক্ষা কক্ষ',
        image_url: '/images/hadith-classroom.jpg',
        description: 'হাদিস শিক্ষার জন্য নির্ধারিত কক্ষ',
        display_order: 3
      }
    ];

    for (const image of galleryImages) {
      await prisma.landingPageGallery.create({
        data: {
          ...image,
          madrasa_id: 1,
          is_active: true
        }
      });
    }
    console.log('✅ Gallery images created');

    // Create announcements
    const announcements = [
      {
        title: 'রমজান মাসের বিশেষ কর্মসূচি',
        content: 'রমজান মাস উপলক্ষে বিশেষ তরবিয়তী কর্মসূচির আয়োজন করা হয়েছে। সবাইকে অংশগ্রহণের জন্য আমন্ত্রণ জানানো হচ্ছে।',
        published_date: new Date('2025-03-01'),
        is_active: true
      },
      {
        title: 'বার্ষিক পরীক্ষার সময়সূচি',
        content: '২০২৫ সালের বার্ষিক পরীক্ষার সময়সূচি প্রকাশ করা হয়েছে। সব ছাত্রদের সময়মতো পরীক্ষায় অংশগ্রহণের জন্য অনুরোধ করা হচ্ছে।',
        published_date: new Date('2025-02-15'),
        is_active: true
      }
    ];

    for (const announcement of announcements) {
      await prisma.landingPageAnnouncement.create({
        data: {
          ...announcement,
          madrasa_id: 1,
          is_active: true
        }
      });
    }
    console.log('✅ Announcements created');

    console.log('\n🎉 Bangladeshi Qawmi Madrasa data seeded successfully!');
    console.log('\n📊 Summary:');
    console.log('- Madrasa: আল-জামিয়াতুল আহলিয়া দারুল উলুম মুঈনুল ইসলাম হাটহাজারী');
    console.log('- Users: 8 (1 Principal, 4 Teachers, 3 Students)');
    console.log('- Classes: 6 (হিফজুল কুরআন, নাজেরা, আরবী প্রথম-দ্বিতীয়, ফিকহ প্রথম-দ্বিতীয়)');
    console.log('- Subjects: 8 (কুরআন, হাদিস, ফিকহ, আরবী, বাংলা, ইংরেজি, গণিত, ইতিহাস)');
    console.log('- Students: 5 enrolled in different classes');
    console.log('- Donors: 3 with donation records');
    console.log('- SMS Templates: 4 (দান, উপস্থিতি, পরীক্ষা, সাধারণ)');
    console.log('- Income-Expense: Categories and sample records');
    console.log('- Landing Page: Settings, Gallery, Announcements');

  } catch (error) {
    console.error('❌ Error seeding data:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

seedBangladeshiMadrasaData();
