const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedIncomeExpenseCategories() {
  try {
    console.log('🌱 Seeding income-expense categories...');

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

    // Income Categories
    const incomeCategories = [
      {
        name: 'ছাত্র বেতন',
        description: 'শিক্ষার্থীদের কাছ থেকে প্রাপ্ত মাসিক বেতন',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'দান',
        description: 'দাতাদের কাছ থেকে প্রাপ্ত দান',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'সরকারি অনুদান',
        description: 'সরকার থেকে প্রাপ্ত আর্থিক সহায়তা',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'ভর্তি ফি',
        description: 'নতুন শিক্ষার্থী ভর্তির সময় প্রাপ্ত ফি',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'পরীক্ষা ফি',
        description: 'পরীক্ষার জন্য প্রাপ্ত ফি',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'বই বিক্রয়',
        description: 'বই ও শিক্ষা উপকরণ বিক্রয় থেকে আয়',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'ইজারা আয়',
        description: 'সম্পত্তি ভাড়া থেকে আয়',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'অন্যান্য আয়',
        description: 'অন্যান্য সকল প্রকার আয়',
        madrasa_id: madrasa.id,
        created_by: user.id
      }
    ];

    // Expense Categories
    const expenseCategories = [
      {
        name: 'শিক্ষক বেতন',
        description: 'শিক্ষকদের মাসিক বেতন',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'কর্মচারী বেতন',
        description: 'কর্মচারীদের মাসিক বেতন',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'বিদ্যুৎ বিল',
        description: 'মাসিক বিদ্যুৎ খরচ',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'পানি বিল',
        description: 'মাসিক পানি খরচ',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'ইন্টারনেট বিল',
        description: 'মাসিক ইন্টারনেট খরচ',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'রক্ষণাবেক্ষণ',
        description: 'ভবন ও সম্পত্তি রক্ষণাবেক্ষণ খরচ',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'স্টেশনারি',
        description: 'কাগজ, কলম, খাতা ইত্যাদি',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'খাবার খরচ',
        description: 'শিক্ষার্থী ও কর্মচারীদের খাবার',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'পরিবহন',
        description: 'যাতায়াত ও পরিবহন খরচ',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'বই ক্রয়',
        description: 'বই ও শিক্ষা উপকরণ ক্রয়',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'ফার্নিচার',
        description: 'আসবাবপত্র ক্রয় ও মেরামত',
        madrasa_id: madrasa.id,
        created_by: user.id
      },
      {
        name: 'অন্যান্য ব্যয়',
        description: 'অন্যান্য সকল প্রকার ব্যয়',
        madrasa_id: madrasa.id,
        created_by: user.id
      }
    ];

    // Insert income categories
    console.log('\n📊 Creating Income Categories...');
    for (const category of incomeCategories) {
      const existing = await prisma.incomeCategory.findFirst({
        where: {
          name: category.name,
          madrasa_id: category.madrasa_id
        }
      });

      if (!existing) {
        await prisma.incomeCategory.create({ data: category });
        console.log(`✅ Created: ${category.name}`);
      } else {
        console.log(`⏭️  Already exists: ${category.name}`);
      }
    }

    // Insert expense categories
    console.log('\n💸 Creating Expense Categories...');
    for (const category of expenseCategories) {
      const existing = await prisma.expenseCategory.findFirst({
        where: {
          name: category.name,
          madrasa_id: category.madrasa_id
        }
      });

      if (!existing) {
        await prisma.expenseCategory.create({ data: category });
        console.log(`✅ Created: ${category.name}`);
      } else {
        console.log(`⏭️  Already exists: ${category.name}`);
      }
    }

    console.log('\n✨ Income-Expense categories seeding completed!');
    console.log(`📊 Income Categories: ${incomeCategories.length}`);
    console.log(`💸 Expense Categories: ${expenseCategories.length}`);
    
  } catch (error) {
    console.error('❌ Error seeding categories:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedIncomeExpenseCategories()
  .then(() => {
    console.log('\n🎉 Seeding process completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seeding process failed:', error);
    process.exit(1);
  });

