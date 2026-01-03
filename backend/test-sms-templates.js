const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:3000/api';
const TEST_TOKEN = 'YOUR_JWT_TOKEN_HERE'; // Replace with actual JWT token from login

// Test data
const testTemplate = {
  name: 'Attendance Reminder',
  content: 'Dear parent, your child was absent today. Please contact the madrasa for more information.',
  category: 'attendance'
};

const updatedTemplate = {
  name: 'Updated Attendance Reminder',
  content: 'Dear parent, your child was absent today. Please contact us for details.',
  category: 'attendance'
};

// Helper function to make authenticated requests
const makeRequest = async (method, url, data = null) => {
  try {
    const config = {
      method,
      url: `${BASE_URL}${url}`,
      headers: {
        'Authorization': `Bearer ${TEST_TOKEN}`,
        'Content-Type': 'application/json'
      }
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return response.data;
  } catch (error) {
    console.error(`Error in ${method} ${url}:`, error.response?.data || error.message);
    throw error;
  }
};

// Test functions
const testCreateTemplate = async () => {
  console.log('\n🧪 Testing CREATE SMS Template...');
  try {
    const result = await makeRequest('POST', '/sms-templates', testTemplate);
    console.log('✅ Template created successfully:', result.data);
    return result.data.id;
  } catch (error) {
    console.log('❌ Failed to create template');
    return null;
  }
};

const testGetAllTemplates = async () => {
  console.log('\n🧪 Testing GET ALL SMS Templates...');
  try {
    const result = await makeRequest('GET', '/sms-templates');
    console.log('✅ Templates fetched successfully:', result.data.length, 'templates found');
    return result.data;
  } catch (error) {
    console.log('❌ Failed to fetch templates');
    return [];
  }
};

const testGetTemplateById = async (templateId) => {
  console.log('\n🧪 Testing GET SMS Template by ID...');
  try {
    const result = await makeRequest('GET', `/sms-templates/${templateId}`);
    console.log('✅ Template fetched successfully:', result.data);
    return result.data;
  } catch (error) {
    console.log('❌ Failed to fetch template by ID');
    return null;
  }
};

const testUpdateTemplate = async (templateId) => {
  console.log('\n🧪 Testing UPDATE SMS Template...');
  try {
    const result = await makeRequest('PUT', `/sms-templates/${templateId}`, updatedTemplate);
    console.log('✅ Template updated successfully:', result.data);
    return result.data;
  } catch (error) {
    console.log('❌ Failed to update template');
    return null;
  }
};

const testGetCategories = async () => {
  console.log('\n🧪 Testing GET Categories...');
  try {
    const result = await makeRequest('GET', '/sms-templates/categories');
    console.log('✅ Categories fetched successfully:', result.data);
    return result.data;
  } catch (error) {
    console.log('❌ Failed to fetch categories');
    return [];
  }
};

const testDuplicateTemplate = async (templateId) => {
  console.log('\n🧪 Testing DUPLICATE SMS Template...');
  try {
    const result = await makeRequest('POST', `/sms-templates/${templateId}/duplicate`, {
      name: 'Duplicated Template'
    });
    console.log('✅ Template duplicated successfully:', result.data);
    return result.data.id;
  } catch (error) {
    console.log('❌ Failed to duplicate template');
    return null;
  }
};

const testDeleteTemplate = async (templateId) => {
  console.log('\n🧪 Testing DELETE SMS Template...');
  try {
    const result = await makeRequest('DELETE', `/sms-templates/${templateId}`);
    console.log('✅ Template deleted successfully:', result.message);
    return true;
  } catch (error) {
    console.log('❌ Failed to delete template');
    return false;
  }
};

const testSearchTemplates = async () => {
  console.log('\n🧪 Testing SEARCH SMS Templates...');
  try {
    const result = await makeRequest('GET', '/sms-templates?search=attendance');
    console.log('✅ Search completed successfully:', result.data.length, 'templates found');
    return result.data;
  } catch (error) {
    console.log('❌ Failed to search templates');
    return [];
  }
};

const testFilterByCategory = async () => {
  console.log('\n🧪 Testing FILTER by Category...');
  try {
    const result = await makeRequest('GET', '/sms-templates?category=attendance');
    console.log('✅ Filter by category completed successfully:', result.data.length, 'templates found');
    return result.data;
  } catch (error) {
    console.log('❌ Failed to filter by category');
    return [];
  }
};

const testPagination = async () => {
  console.log('\n🧪 Testing PAGINATION...');
  try {
    const result = await makeRequest('GET', '/sms-templates?page=1&limit=5');
    console.log('✅ Pagination test completed successfully:');
    console.log('   - Templates:', result.data.length);
    console.log('   - Total:', result.pagination.total);
    console.log('   - Pages:', result.pagination.pages);
    return result.data;
  } catch (error) {
    console.log('❌ Failed to test pagination');
    return [];
  }
};

// Main test function
const runAllTests = async () => {
  console.log('🚀 Starting SMS Template API Tests...');
  console.log('📝 Note: Make sure to replace TEST_TOKEN with a valid JWT token');
  
  if (TEST_TOKEN === 'YOUR_JWT_TOKEN_HERE') {
    console.log('⚠️  Please update TEST_TOKEN with a valid JWT token from login');
    return;
  }

  try {
    // Test basic CRUD operations
    const templateId = await testCreateTemplate();
    if (!templateId) return;

    await testGetAllTemplates();
    await testGetTemplateById(templateId);
    await testUpdateTemplate(templateId);
    await testGetCategories();
    
    // Test advanced features
    await testSearchTemplates();
    await testFilterByCategory();
    await testPagination();
    
    // Test duplicate and delete
    const duplicateId = await testDuplicateTemplate(templateId);
    if (duplicateId) {
      await testDeleteTemplate(duplicateId);
    }
    
    console.log('\n🎉 All tests completed!');
    console.log('\n📋 API Endpoints Summary:');
    console.log('   GET    /api/sms-templates              - Get all templates');
    console.log('   GET    /api/sms-templates/:id          - Get template by ID');
    console.log('   POST   /api/sms-templates              - Create new template');
    console.log('   PUT    /api/sms-templates/:id          - Update template');
    console.log('   DELETE /api/sms-templates/:id          - Delete template');
    console.log('   GET    /api/sms-templates/categories   - Get all categories');
    console.log('   POST   /api/sms-templates/:id/duplicate - Duplicate template');
    console.log('\n🔍 Query Parameters:');
    console.log('   ?category=attendance  - Filter by category');
    console.log('   ?search=keyword       - Search in name/content');
    console.log('   ?page=1&limit=10      - Pagination');
    
  } catch (error) {
    console.error('❌ Test suite failed:', error.message);
  }
};

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests();
}

module.exports = {
  runAllTests,
  testCreateTemplate,
  testGetAllTemplates,
  testGetTemplateById,
  testUpdateTemplate,
  testDeleteTemplate,
  testGetCategories,
  testDuplicateTemplate,
  testSearchTemplates,
  testFilterByCategory,
  testPagination
};
