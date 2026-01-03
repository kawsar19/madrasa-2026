const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function seedMadrasaData() {
  try {
    console.log('🌱 Seeding complete madrasa data...\n');

    // Get or create madrasa
    let madrasa = await prisma.madrasa.findFirst();
    
    if (!madrasa) {
      console.log('Creating default madrasa...');
      madrasa = await prisma.madrasa.create({
        data: {
          name: 'আল-আমিন মাদরাসা',
          address: 'ঢাকা, বাংলাদেশ',
          phone: '01712345678',
          email: 'admin@alameen.edu.bd',
          principal_name: 'মাওলানা আব্দুল করিম',
          subscription_plan: 'premium',
          subscription_expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
          sms_balance: 1000
        }
      });
      console.log('✅ Madrasa created\n');
    }

    // Get or create principal
    let principal = await prisma.user.findFirst({
      where: { role: 'madrasa_principal', madrasa_id: madrasa.id }
    });

    if (!principal) {
      const hashedPassword = await bcrypt.hash('principal123', 10);
      principal = await prisma.user.create({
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
      console.log('✅ Principal created\n');
    }

    // ==================== CREATE CLASSES ====================
    console.log('📚 Creating Classes (1-10)...');
    const classNames = [
      'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5',
      'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'
    ];

    const classes = [];
    for (const className of classNames) {
      const existing = await prisma.class.findFirst({
        where: { name: className, madrasa_id: madrasa.id }
      });

      if (!existing) {
        const cls = await prisma.class.create({
          data: {
            name: className,
            description: `${className} এর শিক্ষার্থীদের জন্য`,
            madrasa_id: madrasa.id,
            is_active: true
          }
        });
        classes.push(cls);
        console.log(`✅ ${className} created`);
      } else {
        classes.push(existing);
        console.log(`⏭️  ${className} already exists`);
      }
    }

    // ==================== CREATE TEACHERS ====================
    console.log('\n👨‍🏫 Creating Teachers...');
    const teacherData = [
      { name: 'মাওলানা আব্দুল জলিল', email: 'jalil@alameen.edu.bd', phone: '01712345671' },
      { name: 'মাওলানা মুহাম্মদ আলী', email: 'ali@alameen.edu.bd', phone: '01712345672' },
      { name: 'মাওলানা সালেহ আহমেদ', email: 'saleh@alameen.edu.bd', phone: '01712345673' },
      { name: 'মাওলানা ইব্রাহিম খান', email: 'ibrahim@alameen.edu.bd', phone: '01712345674' },
      { name: 'মাওলানা ফারুক হোসেন', email: 'faruk@alameen.edu.bd', phone: '01712345675' },
    ];

    const teachers = [];
    const hashedTeacherPass = await bcrypt.hash('teacher123', 10);
    
    for (const teacher of teacherData) {
      const existing = await prisma.user.findUnique({ where: { email: teacher.email } });
      if (!existing) {
        const created = await prisma.user.create({
          data: {
            ...teacher,
            password: hashedTeacherPass,
            role: 'teacher',
            madrasa_id: madrasa.id,
            is_active: true
          }
        });
        teachers.push(created);
        console.log(`✅ ${teacher.name} created`);
      } else {
        teachers.push(existing);
        console.log(`⏭️  ${teacher.name} already exists`);
      }
    }

    // ==================== CREATE SUBJECTS ====================
    console.log('\n📖 Creating Subjects...');
    const subjectNames = [
      'কুরআন মাজীদ',
      'হাদীস শরীফ',
      'ফিকহ',
      'আকাইদ',
      'আরবি ব্যাকরণ',
      'বাংলা',
      'ইংরেজি',
      'গণিত',
      'ইসলামের ইতিহাস',
      'সীরাত'
    ];

    let subjectCount = 0;
    for (const cls of classes) {
      // Assign 5-7 random subjects to each class
      const numSubjects = 5 + Math.floor(Math.random() * 3);
      const shuffled = [...subjectNames].sort(() => 0.5 - Math.random());
      const selectedSubjects = shuffled.slice(0, numSubjects);

      for (const subjectName of selectedSubjects) {
        const existing = await prisma.subject.findFirst({
          where: {
            name: subjectName,
            class_id: cls.id,
            madrasa_id: madrasa.id
          }
        });

        if (!existing) {
          // Assign random teacher
          const randomTeacher = teachers[Math.floor(Math.random() * teachers.length)];
          
          await prisma.subject.create({
            data: {
              name: subjectName,
              description: `${cls.name} এর জন্য ${subjectName}`,
              class_id: cls.id,
              teacher_id: randomTeacher.id,
              madrasa_id: madrasa.id,
              is_active: true
            }
          });
          subjectCount++;
        }
      }
    }
    console.log(`✅ ${subjectCount} subjects created across all classes\n`);

    // ==================== CREATE STUDENTS ====================
    console.log('👨‍🎓 Creating Students...');
    const studentNames = [
      { name: 'মোঃ রহিম উদ্দিন', email: 'rahim@student.com', father: 'মোঃ করিম', village: 'রামপুর', district: 'ঢাকা' },
      { name: 'মোঃ করিম উল্লাহ', email: 'karim@student.com', father: 'মোঃ সালাম', village: 'শ্যামপুর', district: 'ঢাকা' },
      { name: 'আব্দুল্লাহ আল মামুন', email: 'mamun@student.com', father: 'মোঃ আলী', village: 'কাজীপাড়া', district: 'ঢাকা' },
      { name: 'মোঃ সাকিব হাসান', email: 'sakib@student.com', father: 'মোঃ হাসান', village: 'মিরপুর', district: 'ঢাকা' },
      { name: 'মোঃ তামিম ইকবাল', email: 'tamim@student.com', father: 'মোঃ ইকবাল', village: 'মগবাজার', district: 'ঢাকা' },
      { name: 'ফাতিমা আক্তার', email: 'fatima@student.com', father: 'মোঃ সিদ্দিক', village: 'গুলশান', district: 'ঢাকা' },
      { name: 'আয়েশা সিদ্দিকা', email: 'ayesha@student.com', father: 'মোঃ হাবিব', village: 'বনানী', district: 'ঢাকা' },
      { name: 'খাদিজা রহমান', email: 'khadija@student.com', father: 'মোঃ রহমান', village: 'উত্তরা', district: 'ঢাকা' },
      { name: 'মোঃ ইউসুফ আলী', email: 'yusuf@student.com', father: 'মোঃ আবু', village: 'সাভার', district: 'ঢাকা' },
      { name: 'মোঃ ইব্রাহিম খলিল', email: 'ibrahim@student.com', father: 'মোঃ খলিল', village: 'গাজীপুর', district: 'গাজীপুর' },
      { name: 'সুমাইয়া আক্তার', email: 'sumaiya@student.com', father: 'মোঃ আক্তার', village: 'টঙ্গী', district: 'গাজীপুর' },
      { name: 'মারিয়া আফরোজ', email: 'maria@student.com', father: 'মোঃ আফরোজ', village: 'কালিয়াকৈর', district: 'গাজীপুর' },
      { name: 'মোঃ হাফিজুর রহমান', email: 'hafiz@student.com', father: 'মোঃ রফিক', village: 'নরসিংদী', district: 'নরসিংদী' },
      { name: 'মোঃ তাহমিদ হাসান', email: 'tahmid@student.com', father: 'মোঃ হাসান', village: 'নারায়ণগঞ্জ', district: 'নারায়ণগঞ্জ' },
      { name: 'জান্নাতুল ফেরদৌস', email: 'jannatul@student.com', father: 'মোঃ ফারুক', village: 'মুন্সিগঞ্জ', district: 'মুন্সিগঞ্জ' },
    ];

    const hashedStudentPass = await bcrypt.hash('student123', 10);
    const students = [];

    for (let i = 0; i < studentNames.length; i++) {
      const studentInfo = studentNames[i];
      const existing = await prisma.user.findUnique({ where: { email: studentInfo.email } });
      
      if (!existing) {
        const student = await prisma.user.create({
          data: {
            name: studentInfo.name,
            email: studentInfo.email,
            password: hashedStudentPass,
            role: 'student',
            phone: `0171234${5680 + i}`,
            age: 12 + Math.floor(Math.random() * 6), // Age 12-17
            gender: studentInfo.name.includes('ফাতিমা') || studentInfo.name.includes('আয়েশা') || 
                    studentInfo.name.includes('খাদিজা') || studentInfo.name.includes('সুমাইয়া') || 
                    studentInfo.name.includes('মারিয়া') || studentInfo.name.includes('জান্নাতুল') 
                    ? 'female' : 'male',
            father_name: studentInfo.father,
            village: studentInfo.village,
            district: studentInfo.district,
            madrasa_id: madrasa.id,
            is_active: true
          }
        });
        students.push(student);
        console.log(`✅ ${studentInfo.name} created`);
      } else {
        students.push(existing);
        console.log(`⏭️  ${studentInfo.name} already exists`);
      }
    }

    // ==================== ENROLL STUDENTS ====================
    console.log('\n📝 Enrolling students in classes...');
    let enrollmentCount = 0;
    
    for (const student of students) {
      // Enroll each student in 1-2 random classes
      const numClasses = 1 + Math.floor(Math.random() * 2);
      const randomClasses = classes.sort(() => 0.5 - Math.random()).slice(0, numClasses);

      for (const cls of randomClasses) {
        const existing = await prisma.enrollment.findFirst({
          where: {
            student_id: student.id,
            class_id: cls.id
          }
        });

        if (!existing) {
          await prisma.enrollment.create({
            data: {
              student_id: student.id,
              class_id: cls.id,
              enrolled_at: new Date(),
              is_active: true
            }
          });
          enrollmentCount++;
        }
      }
    }
    console.log(`✅ ${enrollmentCount} enrollments created\n`);

    // ==================== ASSIGN TEACHERS TO CLASSES ====================
    console.log('🎓 Assigning teachers to classes...');
    let assignmentCount = 0;
    
    for (let i = 0; i < classes.length; i++) {
      const cls = classes[i];
      if (!cls.teacher_id) {
        const teacher = teachers[i % teachers.length];
        await prisma.class.update({
          where: { id: cls.id },
          data: { teacher_id: teacher.id }
        });
        assignmentCount++;
      }
    }
    console.log(`✅ ${assignmentCount} teachers assigned to classes\n`);

    // ==================== CREATE DONORS ====================
    console.log('💰 Creating Donors...');
    const donorData = [
      { name: 'আলহাজ্ব মোঃ সিরাজুল ইসলাম', phone: '01812345678', email: 'siraj@donor.com', amount: 50000 },
      { name: 'আলহাজ্ব ফারুক আহমেদ', phone: '01812345679', email: 'faruk@donor.com', amount: 30000 },
      { name: 'মোঃ শফিকুল ইসলাম', phone: '01812345680', email: 'shafiq@donor.com', amount: 20000 },
      { name: 'আব্দুর রহমান চৌধুরী', phone: '01812345681', email: 'rahman@donor.com', amount: 40000 },
      { name: 'হাজী আব্দুল মান্নান', phone: '01812345682', email: 'mannan@donor.com', amount: 25000 },
      { name: 'মোঃ নজরুল ইসলাম', phone: '01812345683', email: 'nazrul@donor.com', amount: 15000 },
      { name: 'আলহাজ্ব কামাল উদ্দিন', phone: '01812345684', email: 'kamal@donor.com', amount: 35000 },
    ];

    const donors = [];
    for (const donorInfo of donorData) {
      const existing = await prisma.donor.findFirst({
        where: { email: donorInfo.email, madrasa_id: madrasa.id }
      });

      if (!existing) {
        const donor = await prisma.donor.create({
          data: {
            name: donorInfo.name,
            phone: donorInfo.phone,
            email: donorInfo.email,
            donation_amount: donorInfo.amount,
            donation_date: new Date(),
            madrasa_id: madrasa.id,
            is_active: true
          }
        });
        donors.push(donor);
        console.log(`✅ ${donorInfo.name} created (৳${donorInfo.amount})`);
      } else {
        donors.push(existing);
        console.log(`⏭️  ${donorInfo.name} already exists`);
      }
    }

    // ==================== CREATE DONATION HISTORY ====================
    console.log('\n💵 Creating donation history...');
    let donationCount = 0;
    
    for (const donor of donors) {
      // Create 1-3 donation records for each donor
      const numDonations = 1 + Math.floor(Math.random() * 3);
      
      for (let i = 0; i < numDonations; i++) {
        const amount = 5000 + Math.floor(Math.random() * 20000);
        const daysAgo = Math.floor(Math.random() * 180); // Last 6 months
        const donationDate = new Date();
        donationDate.setDate(donationDate.getDate() - daysAgo);

        await prisma.donationHistory.create({
          data: {
            donor_id: donor.id,
            amount: amount,
            donation_date: donationDate,
            payment_method: ['নগদ', 'ব্যাংক', 'বিকাশ', 'নগদ'][Math.floor(Math.random() * 4)],
            receipt_number: `RC-${1000 + donationCount}`,
            notes: 'মাদরাসার উন্নয়নে দান',
            created_by: principal.id
          }
        });
        donationCount++;
      }
    }
    console.log(`✅ ${donationCount} donation records created\n`);

    // ==================== SUMMARY ====================
    console.log('\n📊 ========== SUMMARY ==========');
    console.log(`✅ Madrasa: ${madrasa.name}`);
    console.log(`✅ Classes: ${classes.length}`);
    console.log(`✅ Teachers: ${teachers.length}`);
    console.log(`✅ Students: ${students.length}`);
    console.log(`✅ Donors: ${donors.length}`);
    console.log(`✅ Subjects: ${subjectCount}+`);
    console.log(`✅ Enrollments: ${enrollmentCount}`);
    console.log(`✅ Donations: ${donationCount}`);
    console.log('================================\n');

    console.log('🎉 সব ডেটা সফলভাবে যুক্ত হয়েছে!');
    
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed function
seedMadrasaData()
  .then(() => {
    console.log('\n✨ Seeding completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seeding failed:', error);
    process.exit(1);
  });

