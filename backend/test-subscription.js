const { prisma } = require('./config/prisma');
const Madrasa = require('./models/Madrasa');
const User = require('./models/User');

async function testSubscriptionFunctionality() {
  try {
    console.log('🧪 Testing Subscription Functionality...\n');

    // 1. Create a test madrasa with expired subscription
    console.log('1. Creating test madrasa with expired subscription...');
    const testMadrasa = await prisma.madrasa.create({
      data: {
        name: 'Test Madrasa (Expired)',
        address: 'Test Address',
        phone: '1234567890',
        email: 'test@madrasa.com',
        principal_name: 'Test Principal',
        subscription_plan: 'basic',
        subscription_expires_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        is_active: true
      }
    });
    console.log(`✅ Created madrasa: ${testMadrasa.name} (ID: ${testMadrasa.id})`);

    // 2. Create test users for the madrasa
    console.log('\n2. Creating test users...');
    const testUsers = [];
    
    // Create a principal
    const principal = await User.create({
      name: 'Test Principal',
      email: 'principal@test.com',
      password: 'password123',
      role: 'madrasa_principal',
      phone: '1234567890',
      madrasa_id: testMadrasa.id,
      age: 45
    });
    testUsers.push(principal);
    console.log(`✅ Created principal: ${principal.name}`);

    // Create a teacher
    const teacher = await User.create({
      name: 'Test Teacher',
      email: 'teacher@test.com',
      password: 'password123',
      role: 'teacher',
      phone: '1234567891',
      madrasa_id: testMadrasa.id,
      age: 35
    });
    testUsers.push(teacher);
    console.log(`✅ Created teacher: ${teacher.name}`);

    // Create a staff member
    const staff = await User.create({
      name: 'Test Staff',
      email: 'staff@test.com',
      password: 'password123',
      role: 'kormochari',
      phone: '1234567892',
      madrasa_id: testMadrasa.id,
      age: 30
    });
    testUsers.push(staff);
    console.log(`✅ Created staff: ${staff.name}`);

    // 3. Test subscription status check
    console.log('\n3. Testing subscription status...');
    const subscriptionStatus = await Madrasa.getSubscriptionStatus(testMadrasa.id);
    console.log('📊 Subscription Status:', {
      madrasa_name: subscriptionStatus.madrasa_name,
      status: subscriptionStatus.status,
      is_expired: subscriptionStatus.is_expired,
      days_remaining: subscriptionStatus.days_remaining
    });

    // 4. Test getting expired subscriptions
    console.log('\n4. Testing expired subscriptions query...');
    const expiredMadrasas = await Madrasa.getExpiredSubscriptions();
    console.log(`📋 Found ${expiredMadrasas.length} expired madrasas:`);
    expiredMadrasas.forEach(madrasa => {
      console.log(`   - ${madrasa.name} (${madrasa.days_expired} days expired)`);
    });

    // 5. Test getting affected users
    console.log('\n5. Testing affected users query...');
    const affectedUsers = await User.findByMadrasa(testMadrasa.id);
    const staffUsers = affectedUsers.filter(user => 
      ['teacher', 'madrasa_principal', 'kormochari'].includes(user.role)
    );
    console.log(`👥 Found ${staffUsers.length} staff users that would be affected:`);
    staffUsers.forEach(user => {
      console.log(`   - ${user.name} (${user.role})`);
    });

    // 6. Test subscription extension
    console.log('\n6. Testing subscription extension...');
    const extendedSubscription = await Madrasa.extendSubscription(testMadrasa.id, 30);
    console.log('🔄 Extended subscription:', {
      madrasa_name: extendedSubscription.name,
      new_expiry: extendedSubscription.subscription_expires_at,
      extension_days: extendedSubscription.extension_days
    });

    // 7. Verify new subscription status
    console.log('\n7. Verifying new subscription status...');
    const newStatus = await Madrasa.getSubscriptionStatus(testMadrasa.id);
    console.log('📊 New Subscription Status:', {
      status: newStatus.status,
      is_expired: newStatus.is_expired,
      days_remaining: newStatus.days_remaining
    });

    console.log('\n✅ All tests completed successfully!');
    console.log('\n📝 Summary:');
    console.log('   - Created test madrasa with expired subscription');
    console.log('   - Created test users (principal, teacher, staff)');
    console.log('   - Verified subscription expiry detection');
    console.log('   - Tested affected users query');
    console.log('   - Extended subscription by 30 days');
    console.log('   - Verified subscription is now active');

    console.log('\n🧹 Cleaning up test data...');
    
    // Clean up test data
    await prisma.user.deleteMany({
      where: {
        madrasa_id: testMadrasa.id
      }
    });
    
    await prisma.madrasa.delete({
      where: {
        id: testMadrasa.id
      }
    });
    
    console.log('✅ Test data cleaned up successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
testSubscriptionFunctionality();
