const axios = require('axios');

class SMSService {
  constructor() {
    // QuickSMS API Configuration
    this.baseURL = 'https://quicksmsapp.com/Api/sms/campaign_api';
    this.apiKey = process.env.QUICKSMS_API_KEY || 'b36e8a3b93569fbc72a9a01b287b1d45';
  }

  /**
   * Send SMS to a single recipient
   * @param {string} mobile - Mobile number (with or without country code)
   * @param {string} message - SMS message content
   * @returns {Promise<Object>} Response from SMS API
   */
  async sendSMS(mobile, message) {
    try {
      // Ensure mobile number starts with 880 (Bangladesh country code)
      let formattedMobile = mobile.replace(/\D/g, ''); // Remove non-digits
      
      // Add Bangladesh country code if not present
      if (!formattedMobile.startsWith('880')) {
        if (formattedMobile.startsWith('0')) {
          formattedMobile = '880' + formattedMobile.substring(1);
        } else if (formattedMobile.startsWith('1')) {
          formattedMobile = '880' + formattedMobile;
        } else {
          formattedMobile = '880' + formattedMobile;
        }
      }

      // Build API URL
      const url = `${this.baseURL}?quick_api=${this.apiKey}&mobile=${formattedMobile}&msg=${encodeURIComponent(message)}`;

      // Send request to QuickSMS API
      const response = await axios.get(url, {
        timeout: 10000 // 10 seconds timeout
      });

      // Parse response
      const result = response.data;
      
      return {
        success: result.status === 0 || result.status === '0',
        status: result.status,
        message: result.sms,
        mobile: formattedMobile,
        statusText: this.getStatusText(result.status)
      };
    } catch (error) {
      console.error('SMS sending error:', error.message);
      
      return {
        success: false,
        status: -1,
        message: 'API_ERROR',
        mobile: mobile,
        statusText: 'API connection failed',
        error: error.message
      };
    }
  }

  /**
   * Send SMS to multiple recipients
   * @param {Array<string>} mobiles - Array of mobile numbers
   * @param {string} message - SMS message content
   * @returns {Promise<Array>} Array of results for each recipient
   */
  async sendBulkSMS(mobiles, message) {
    const results = [];
    
    for (const mobile of mobiles) {
      const result = await this.sendSMS(mobile, message);
      results.push({
        mobile,
        ...result
      });
      
      // Add small delay between requests to avoid rate limiting
      await this.delay(100); // 100ms delay
    }
    
    return results;
  }

  /**
   * Send SMS to donors
   * @param {Array<Object>} donors - Array of donor objects with phone property
   * @param {string} message - SMS message content (with variables)
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Summary of sent messages
   */
  async sendToDonors(donors, message, options = {}) {
    const results = [];
    let successCount = 0;
    let failureCount = 0;

    for (const donor of donors) {
      if (!donor.phone) {
        results.push({
          donor_id: donor.id,
          donor_name: donor.name,
          mobile: null,
          success: false,
          status: -2,
          message: 'NO_PHONE',
          statusText: 'Phone number not available'
        });
        failureCount++;
        continue;
      }

      // Replace variables for this specific donor
      const personalizedMessage = this.replaceVariables(message, {
        name: donor.name,
        donor_name: donor.name,
        amount: donor.donation_amount || '',
        donation_amount: donor.donation_amount || '',
        phone: donor.phone,
        madrasa_name: donor.madrasa?.name || options.madrasa_name || '',
        date: donor.donation_date || new Date().toLocaleDateString('bn-BD'),
        donation_date: donor.donation_date || new Date().toLocaleDateString('bn-BD'),
        receipt_number: donor.receipt_number || '',
        ...options.variables
      });

      const result = await this.sendSMS(donor.phone, personalizedMessage);
      
      results.push({
        donor_id: donor.id,
        donor_name: donor.name,
        personalized_message: personalizedMessage,
        ...result
      });

      if (result.success) {
        successCount++;
      } else {
        failureCount++;
      }

      // Add delay between messages
      await this.delay(options.delay || 100);
    }

    return {
      total: donors.length,
      success: successCount,
      failed: failureCount,
      results
    };
  }

  /**
   * Send SMS to students
   * @param {Array<Object>} students - Array of student objects with phone property
   * @param {string} message - SMS message content
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} Summary of sent messages
   */
  async sendToStudents(students, message, options = {}) {
    const results = [];
    let successCount = 0;
    let failureCount = 0;

    for (const student of students) {
      if (!student.phone) {
        results.push({
          student_id: student.id,
          student_name: student.name,
          mobile: null,
          success: false,
          status: -2,
          message: 'NO_PHONE',
          statusText: 'Phone number not available'
        });
        failureCount++;
        continue;
      }

      const result = await this.sendSMS(student.phone, message);
      
      results.push({
        student_id: student.id,
        student_name: student.name,
        ...result
      });

      if (result.success) {
        successCount++;
      } else {
        failureCount++;
      }

      // Add delay between messages
      await this.delay(options.delay || 100);
    }

    return {
      total: students.length,
      success: successCount,
      failed: failureCount,
      results
    };
  }

  /**
   * Get human-readable status text
   * @param {number|string} status - Status code from API
   * @returns {string} Status description
   */
  getStatusText(status) {
    const statusMap = {
      '0': 'Delivered successfully',
      '1': 'Rejected - Invalid API key or mobile number',
      '2': 'Time expired - Package time has expired',
      '3': 'Insufficient SMS - Not enough SMS balance',
      '4': 'Pending - Request is being processed',
      '-1': 'API Error - Failed to connect to SMS service',
      '-2': 'No phone number available'
    };

    return statusMap[String(status)] || 'Unknown status';
  }

  /**
   * Replace template variables in message
   * @param {string} template - Message template
   * @param {Object} variables - Variables to replace
   * @returns {string} Processed message
   */
  replaceVariables(template, variables) {
    let message = template;
    
    // Replace common variables (supports both {var} and {{var}} syntax)
    const replacements = {
      'name': variables.name || variables.donor_name || variables.student_name || '',
      'donor_name': variables.name || variables.donor_name || '',
      'student_name': variables.name || variables.student_name || '',
      'amount': variables.amount || variables.donation_amount || '',
      'date': variables.date || variables.donation_date || new Date().toLocaleDateString('bn-BD'),
      'madrasa': variables.madrasa_name || '',
      'madrasa_name': variables.madrasa_name || '',
      'phone': variables.phone || '',
      'class': variables.class_name || '',
      'class_name': variables.class_name || '',
      'receipt_no': variables.receipt_number || variables.receipt_no || '',
      'receipt_number': variables.receipt_number || '',
      'payment_method': variables.payment_method || ''
    };

    // Replace both {{variable}} and {variable} syntax
    for (const [key, value] of Object.entries(replacements)) {
      // Replace {{variable}}
      message = message.replace(new RegExp(`{{${key}}}`, 'g'), value);
      // Replace {variable}
      message = message.replace(new RegExp(`{${key}}`, 'g'), value);
    }

    return message;
  }

  /**
   * Utility function to add delay
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise}
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Validate mobile number
   * @param {string} mobile - Mobile number to validate
   * @returns {boolean} Whether the number is valid
   */
  isValidMobile(mobile) {
    if (!mobile) return false;
    
    // Remove non-digits
    const cleaned = mobile.replace(/\D/g, '');
    
    // Bangladesh mobile numbers are 11 digits (starting with 01) or 13 digits (with country code 880)
    return cleaned.length === 11 || cleaned.length === 13;
  }
}

module.exports = new SMSService();

