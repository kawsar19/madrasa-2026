const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedStudentTemplates() {
  try {
    console.log('🌱 Seeding student SMS templates...');

    // Get the first madrasa
    const madrasa = await prisma.madrasa.findFirst();
    if (!madrasa) {
      console.log('❌ No madrasa found. Please create a madrasa first.');
      return;
    }

    // Get a principal or super admin user
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { role: 'super_admin' },
          { role: 'madrasa_principal' }
        ]
      }
    });

    if (!user) {
      console.log('❌ No admin user found. Please create an admin user first.');
      return;
    }

    const studentTemplates = [
      {
        name: 'ভর্তি স্বাগতম',
        content: 'আসসালামু আলাইকুম {name}। {madrasa} এ আপনাকে স্বাগতম। আপনার ক্লাস: {class}। নিয়মিত উপস্থিত থাকার অনুরোধ রইল। যোগাযোগ: {phone}',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'পরীক্ষার সময়সূচী',
        content: 'প্রিয় {name}, {madrasa} এর {class} ক্লাসের পরীক্ষা {date} তারিখে অনুষ্ঠিত হবে। সময়মত উপস্থিত থাকুন। শুভকামনা রইল।',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'উপস্থিতি অনুস্মারক',
        content: 'প্রিয় {name}, গত কয়েক দিন আপনার উপস্থিতি নেই। নিয়মিত ক্লাসে উপস্থিত হওয়ার জন্য অনুরোধ করা হলো। {madrasa} - {class}',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'ছুটির বিজ্ঞপ্তি',
        content: 'আসসালামু আলাইকুম। {madrasa} {date} তারিখে ছুটি থাকবে। পরবর্তী ক্লাস {next_date} তারিখে হবে। ধন্যবাদ।',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'পরীক্ষার ফলাফল প্রকাশ',
        content: 'প্রিয় {name}, {madrasa} এর {class} ক্লাসের পরীক্ষার ফলাফল প্রকাশিত হয়েছে। ফলাফল জানতে মাদরাসায় যোগাযোগ করুন।',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'বেতন পরিশোধের অনুরোধ',
        content: 'প্রিয় {name}, এই মাসের বেতন পরিশোধ করা হয়নি। যত দ্রুত সম্ভব বেতন পরিশোধের জন্য অনুরোধ করা হলো। {madrasa} - {class}',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'অভিভাবক সভার আমন্ত্রণ',
        content: 'আসসালামু আলাইকুম। {madrasa} এর অভিভাবক সভা {date} তারিখে অনুষ্ঠিত হবে। {name} এর অভিভাবকদের উপস্থিত থাকার অনুরোধ রইল।',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'শিক্ষা সফরের বিজ্ঞপ্তি',
        content: 'প্রিয় {name}, {madrasa} এর {class} ক্লাসের শিক্ষা সফর {date} তারিখে অনুষ্ঠিত হবে। অভিভাবকের সম্মতি নিয়ে অংশগ্রহণ করুন।',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'পুরস্কার বিতরণী',
        content: 'অভিনন্দন {name}! {madrasa} এর পুরস্কার বিতরণী অনুষ্ঠানে আপনার উপস্থিতি কাম্য। তারিখ: {date}। শুভেচ্ছা রইল।',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'বার্ষিক পরীক্ষা প্রস্তুতি',
        content: 'প্রিয় {name}, বার্ষিক পরীক্ষা {date} তারিখে শুরু হবে। ভালো প্রস্তুতি নিন। {madrasa} আপনার সফলতা কামনা করে। শুভকামনা!',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'ক্লাস সময় পরিবর্তন',
        content: 'আসসালামু আলাইকুম {name}। {madrasa} এর {class} ক্লাসের সময় পরিবর্তন করা হয়েছে। নতুন সময়: {time}। নিয়মিত উপস্থিত থাকুন।',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'বিশেষ ক্লাস আয়োজন',
        content: 'প্রিয় {name}, {madrasa} এর {class} ক্লাসের জন্য বিশেষ ক্লাস {date} তারিখে হবে। বিষয়: {subject}। উপস্থিত থাকুন।',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'ওয়াজ মাহফিলের আমন্ত্রণ',
        content: 'আসসালামু আলাইকুম। {madrasa} এর বার্ষিক ওয়াজ মাহফিল {date} তারিখে অনুষ্ঠিত হবে। {name} সহ সকল শিক্ষার্থী ও অভিভাবকদের উপস্থিতি কাম্য।',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'বই বিতরণ',
        content: 'প্রিয় {name}, {madrasa} এর নতুন সেমিস্টারের বই বিতরণ {date} তারিখে হবে। {class} ক্লাসের শিক্ষার্থীরা উপস্থিত থাকুন।',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'প্রতিযোগিতায় অংশগ্রহণ',
        content: 'প্রিয় {name}, {madrasa} আন্তঃমাদরাসা প্রতিযোগিতায় অংশ নিচ্ছে। আপনার অংশগ্রহণ প্রত্যাশিত। তারিখ: {date}। শুভকামনা!',
        category: 'student',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      }
    ];

    // Insert templates
    for (const template of studentTemplates) {
      const existing = await prisma.smsTemplate.findFirst({
        where: {
          name: template.name,
          madrasa_id: template.madrasa_id
        }
      });

      if (!existing) {
        await prisma.smsTemplate.create({
          data: template
        });
        console.log(`✅ Created template: ${template.name}`);
      } else {
        console.log(`⏭️  Template already exists: ${template.name}`);
      }
    }

    console.log('✨ Student SMS templates seeding completed!');
    console.log(`📊 Total templates: ${studentTemplates.length}`);
    
  } catch (error) {
    console.error('❌ Error seeding student templates:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedStudentTemplates()
  .then(() => {
    console.log('🎉 Seeding process completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seeding process failed:', error);
    process.exit(1);
  });

