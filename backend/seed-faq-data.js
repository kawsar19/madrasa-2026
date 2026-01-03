const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedFAQData() {
  try {
    console.log('🌱 Starting FAQ data seeding...\n');

    // Get the madrasa
    const madrasa = await prisma.madrasa.findFirst();
    if (!madrasa) {
      console.log('❌ No madrasa found. Please run the main seed script first.');
      return;
    }

    console.log(`📚 Found madrasa: ${madrasa.name}`);

    // Sample FAQ data in Bengali
    const faqData = [
      {
        question: "মাদরাসায় ভর্তির যোগ্যতা কী?",
        answer: "আমাদের মাদরাসায় ভর্তির জন্য ন্যূনতম বয়স ৫ বছর এবং সর্বোচ্চ বয়স ১৮ বছর। শিক্ষার্থীকে বাংলা ও ইংরেজি ভাষার প্রাথমিক জ্ঞান থাকতে হবে। ভর্তি পরীক্ষায় উত্তীর্ণ হতে হবে।",
        category: "ভর্তি",
        display_order: 0,
        is_active: true
      },
      {
        question: "ভর্তি ফি কত?",
        answer: "ভর্তি ফি ৫,০০০ টাকা এবং মাসিক বেতন ১,৫০০ টাকা। তবে গরিব ও মেধাবী শিক্ষার্থীদের জন্য বিশেষ ছাড়ের ব্যবস্থা রয়েছে।",
        category: "ফি",
        display_order: 1,
        is_active: true
      },
      {
        question: "মাদরাসার শিক্ষা কার্যক্রম কখন শুরু হয়?",
        answer: "আমাদের মাদরাসার শিক্ষা কার্যক্রম জানুয়ারি মাসে শুরু হয়। ভর্তি প্রক্রিয়া ডিসেম্বর মাসে শুরু হয়।",
        category: "শিক্ষা কার্যক্রম",
        display_order: 2,
        is_active: true
      },
      {
        question: "কোন কোন ক্লাসে ভর্তি নেওয়া হয়?",
        answer: "আমরা নার্সারি থেকে দাওরায়ে হাদীস পর্যন্ত সব ক্লাসে ভর্তি নিয়ে থাকি। বিশেষ করে হিফজ, নাজেরা, দারসে নিজামী এবং দাওরায়ে হাদীস বিভাগে ভর্তি নেওয়া হয়।",
        category: "ভর্তি",
        display_order: 3,
        is_active: true
      },
      {
        question: "মাদরাসায় হোস্টেল সুবিধা আছে কি?",
        answer: "হ্যাঁ, আমাদের মাদরাসায় ছাত্রদের জন্য হোস্টেল সুবিধা রয়েছে। হোস্টেল ফি মাসিক ৩,০০০ টাকা। হোস্টেলে তিন বেলা খাবার, পড়ার রুম এবং অন্যান্য সুবিধা দেওয়া হয়।",
        category: "হোস্টেল",
        display_order: 4,
        is_active: true
      },
      {
        question: "পরীক্ষা কখন হয়?",
        answer: "আমাদের মাদরাসায় বছরে তিনটি পরীক্ষা হয় - মধ্যবর্তী পরীক্ষা (জুন), বার্ষিক পরীক্ষা (নভেম্বর) এবং বোর্ড পরীক্ষা (মার্চ)।",
        category: "পরীক্ষা",
        display_order: 5,
        is_active: true
      },
      {
        question: "মাদরাসায় কোন কোন বিষয় পড়ানো হয়?",
        answer: "আমরা কুরআন, হাদীস, ফিকহ, আরবি ব্যাকরণ, বাংলা, ইংরেজি, গণিত, বিজ্ঞান, ইতিহাস এবং ইসলামিক স্টাডিজ পড়াই।",
        category: "শিক্ষা কার্যক্রম",
        display_order: 6,
        is_active: true
      },
      {
        question: "মাদরাসার যোগাযোগের ঠিকানা কী?",
        answer: "আল-জামিয়াতুল আহলিয়া দারুল উলুম মুঈনুল ইসলাম হাটহাজারী, চট্টগ্রাম, বাংলাদেশ। ফোন: ০৩১-৭২১০০০, ইমেইল: info@hattazari.com",
        category: "যোগাযোগ",
        display_order: 7,
        is_active: true
      },
      {
        question: "মাদরাসায় ছুটির দিন কখন?",
        answer: "আমাদের মাদরাসায় শুক্রবার এবং সরকারি ছুটির দিনগুলোতে ছুটি থাকে। এছাড়া ঈদুল ফিতর, ঈদুল আযহা এবং অন্যান্য ইসলামিক উৎসবে ছুটি দেওয়া হয়।",
        category: "সাধারণ",
        display_order: 8,
        is_active: true
      },
      {
        question: "মাদরাসায় খেলাধুলার সুবিধা আছে কি?",
        answer: "হ্যাঁ, আমাদের মাদরাসায় ফুটবল, ক্রিকেট, ভলিবল এবং অন্যান্য খেলার সুবিধা রয়েছে। নিয়মিত খেলাধুলার আয়োজন করা হয়।",
        category: "সহশিক্ষা",
        display_order: 9,
        is_active: true
      }
    ];

    // Clear existing FAQs
    await prisma.faq.deleteMany({
      where: { madrasa_id: madrasa.id }
    });
    console.log('🗑️  Cleared existing FAQs');

    // Create FAQs
    for (const faq of faqData) {
      await prisma.faq.create({
        data: {
          ...faq,
          madrasa_id: madrasa.id
        }
      });
      console.log(`✅ Created FAQ: ${faq.question.substring(0, 50)}...`);
    }

    console.log(`\n🎉 Successfully created ${faqData.length} FAQs!`);
    console.log('\n📊 FAQ Categories:');
    const categories = [...new Set(faqData.map(faq => faq.category))];
    categories.forEach(category => {
      const count = faqData.filter(faq => faq.category === category).length;
      console.log(`   - ${category}: ${count} FAQs`);
    });

  } catch (error) {
    console.error('❌ Error seeding FAQ data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedFAQData();
