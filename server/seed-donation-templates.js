const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedDonationTemplates() {
  try {
    console.log('🌱 Seeding donation SMS templates...');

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

    const donationTemplates = [
      {
        name: 'দান গ্রহণের কৃতজ্ঞতা',
        content: 'আসসালামু আলাইকুম {donor_name} সাহেব। আপনার {amount} টাকার দান {madrasa_name} এর পক্ষ থেকে কৃতজ্ঞতার সাথে গ্রহণ করা হয়েছে। আল্লাহ আপনার দানকে কবুল করুন। রসিদ নং: {receipt_no}',
        category: 'donation',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'দান স্মারক',
        content: 'প্রিয় {name} সাহেব, {madrasa_name} এ আপনার সর্বশেষ দান {amount} টাকা ({date})। আপনার নেক দানের জন্য আল্লাহ আপনাকে উত্তম প্রতিদান দিন। জাজাকাল্লাহ খাইরান।',
        category: 'donation',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'মাসিক দানের অনুরোধ',
        content: 'আসসালামু আলাইকুম {donor_name} সাহেব। {madrasa_name} এর শিক্ষার্থীদের জন্য আপনার নিয়মিত সহায়তা অত্যন্ত গুরুত্বপূর্ণ। এই মাসের দান প্রদানের অনুরোধ রইল। আল্লাহ আপনাকে উত্তম প্রতিদান দিন।',
        category: 'donation',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'দানের রসিদ',
        content: 'আসসালামু আলাইকুম। {madrasa_name} এর পক্ষ থেকে {donor_name} সাহেবকে ধন্যবাদ। দানের পরিমাণ: {amount} টাকা, তারিখ: {date}, রসিদ নং: {receipt_no}, পেমেন্ট: {payment_method}। জাজাকাল্লাহ।',
        category: 'donation',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'বার্ষিক দানের স্মারক',
        content: 'মুহতারাম {name} সাহেব, {madrasa_name} এ আপনার গত বছরের মোট দান {amount} টাকা। আপনার এই মহৎ অবদানের জন্য মাদরাসা পরিবার কৃতজ্ঞ। আল্লাহ আপনাকে দুনিয়া ও আখিরাতে কল্যাণ দান করুন।',
        category: 'donation',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'জরুরি সহায়তা প্রয়োজন',
        content: 'আসসালামু আলাইকুম {donor_name} সাহেব। {madrasa_name} এর জরুরি খরচ মেটাতে আপনার সহযোগিতা প্রয়োজন। আল্লাহর সন্তুষ্টির জন্য আপনার সাধ্যমত সহায়তা করুন। যোগাযোগ: {phone}',
        category: 'donation',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'ঈদ উপহার দানের অনুরোধ',
        content: 'প্রিয় {name} সাহেব, আসন্ন ঈদ উপলক্ষে {madrasa_name} এর দরিদ্র শিক্ষার্থীদের জন্য আপনার দান আমাদের প্রত্যাশা। আল্লাহ আপনার পরিবারে বরকত দিন। জাজাকাল্লাহ খাইরান।',
        category: 'donation',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'সাদাকায়ে জারিয়ার দাওয়াত',
        content: 'আসসালামু আলাইকুম। {madrasa_name} এ শিক্ষার্থীদের শিক্ষা ব্যবস্থা উন্নয়নে আপনার দান সাদাকায়ে জারিয়া হিসেবে অব্যাহত থাকবে। আল্লাহর রাহে দান করার সুযোগ গ্রহণ করুন।',
        category: 'donation',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'রমজান মাসের বিশেষ দান',
        content: 'মুবারক রমজান মাসে {madrasa_name} এর শিক্ষার্থীদের ইফতার ও শিক্ষা উপকরণের জন্য {donor_name} সাহেবের দান প্রত্যাশিত। আল্লাহ আপনার রোজা ও দানকে কবুল করুন।',
        category: 'donation',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      },
      {
        name: 'দরিদ্র শিক্ষার্থী সহায়তা',
        content: 'প্রিয় দাতা {name}, {madrasa_name} এ অসচ্ছল শিক্ষার্থীদের বই-খাতা ও শিক্ষা উপকরণের জন্য আপনার সহায়তা অপরিহার্য। আল্লাহর রাহে দান করে সওয়াব অর্জন করুন। ফোন: {phone}',
        category: 'donation',
        madrasa_id: madrasa.id,
        created_by: user.id,
        is_active: true
      }
    ];

    // Insert templates
    for (const template of donationTemplates) {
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

    console.log('✨ Donation SMS templates seeding completed!');
    console.log(`📊 Total templates: ${donationTemplates.length}`);
    
  } catch (error) {
    console.error('❌ Error seeding donation templates:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedDonationTemplates()
  .then(() => {
    console.log('🎉 Seeding process completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seeding process failed:', error);
    process.exit(1);
  });

