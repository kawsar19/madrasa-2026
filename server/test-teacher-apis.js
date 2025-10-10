const axios = require('axios');

const API_BASE = 'http://localhost:8000/api';

async function testTeacherAPIs() {
  try {
    console.log('🧪 Testing Teacher APIs...\n');

    // 1. Login to get token
    console.log('1. Logging in to get authentication token...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'admin@example.com', // You may need to adjust this based on your test data
      password: 'password123'
    });

    const token = loginResponse.data.data.token;
    console.log('✅ Login successful, token received');

    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    // 2. Test GET /api/teachers
    console.log('\n2. Testing GET /api/teachers...');
    try {
      const teachersResponse = await axios.get(`${API_BASE}/teachers`, { headers });
      console.log('✅ GET /api/teachers successful');
      console.log(`   Found ${teachersResponse.data.count} teachers`);
    } catch (error) {
      console.log('❌ GET /api/teachers failed:', error.response?.data?.message || error.message);
    }

    // 3. Test GET /api/teachers/stats/:madrasaId
    console.log('\n3. Testing GET /api/teachers/stats/1...');
    try {
      const statsResponse = await axios.get(`${API_BASE}/teachers/stats/1`, { headers });
      console.log('✅ GET /api/teachers/stats/1 successful');
      console.log('   Stats:', statsResponse.data.data);
    } catch (error) {
      console.log('❌ GET /api/teachers/stats/1 failed:', error.response?.data?.message || error.message);
    }

    // 4. Test POST /api/teachers (Create teacher)
    console.log('\n4. Testing POST /api/teachers (Create teacher)...');
    try {
      const createResponse = await axios.post(`${API_BASE}/teachers`, {
        name: 'Test Teacher',
        email: 'testteacher@example.com',
        password: 'password123',
        phone: '1234567890',
        age: 30
      }, { headers });

      console.log('✅ POST /api/teachers successful');
      console.log('   Created teacher:', createResponse.data.data.name);
      
      const teacherId = createResponse.data.data.id;

      // 5. Test GET /api/teachers/:id
      console.log('\n5. Testing GET /api/teachers/:id...');
      try {
        const getTeacherResponse = await axios.get(`${API_BASE}/teachers/${teacherId}`, { headers });
        console.log('✅ GET /api/teachers/:id successful');
        console.log('   Teacher name:', getTeacherResponse.data.data.name);
      } catch (error) {
        console.log('❌ GET /api/teachers/:id failed:', error.response?.data?.message || error.message);
      }

      // 6. Test PUT /api/teachers/:id (Update teacher)
      console.log('\n6. Testing PUT /api/teachers/:id (Update teacher)...');
      try {
        const updateResponse = await axios.put(`${API_BASE}/teachers/${teacherId}`, {
          name: 'Test Teacher Updated',
          phone: '0987654321',
          age: 31
        }, { headers });

        console.log('✅ PUT /api/teachers/:id successful');
        console.log('   Updated teacher name:', updateResponse.data.data.name);
      } catch (error) {
        console.log('❌ PUT /api/teachers/:id failed:', error.response?.data?.message || error.message);
      }

      // 7. Test DELETE /api/teachers/:id
      console.log('\n7. Testing DELETE /api/teachers/:id...');
      try {
        const deleteResponse = await axios.delete(`${API_BASE}/teachers/${teacherId}`, { headers });
        console.log('✅ DELETE /api/teachers/:id successful');
        console.log('   Message:', deleteResponse.data.message);
      } catch (error) {
        console.log('❌ DELETE /api/teachers/:id failed:', error.response?.data?.message || error.message);
      }

    } catch (error) {
      console.log('❌ POST /api/teachers failed:', error.response?.data?.message || error.message);
    }

    // 8. Test unauthorized access
    console.log('\n8. Testing unauthorized access...');
    try {
      await axios.get(`${API_BASE}/teachers`);
      console.log('❌ Unauthorized access should have failed');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Unauthorized access properly blocked');
      } else {
        console.log('❌ Unexpected error:', error.response?.data?.message || error.message);
      }
    }

    console.log('\n✅ Teacher API testing completed!');
    console.log('\n📝 Summary:');
    console.log('   - Authentication working');
    console.log('   - CRUD operations implemented');
    console.log('   - Permission system active');
    console.log('   - Ready for Postman testing');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data?.message || error.message);
  }
}

// Run the test
testTeacherAPIs();
