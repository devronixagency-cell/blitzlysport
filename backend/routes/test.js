const express = require('express');
const router = express.Router();
const { sendAdminOrderNotification, sendCustomerOrderConfirmation, verifyEmailConfig } = require('../services/emailService');

// Test email configuration
router.get('/email-config', async (req, res) => {
  try {
    const isConfigValid = await verifyEmailConfig();
    
    res.json({
      success: isConfigValid,
      message: isConfigValid ? 'Email configuration is working' : 'Email configuration has issues',
      config: {
        adminEmail: process.env.ADMIN_EMAIL || 'webguru879@gmail.com',
        emailFrom: process.env.EMAIL_FROM || 'webguru879@gmail.com',
        hasPassword: !!(process.env.ADMIN_EMAIL_PASSWORD || 'tcei kfas lkxq')
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking email configuration',
      error: error.message
    });
  }
});

// Test email sending
router.post('/test-email', async (req, res) => {
  try {
    console.log('🧪 Starting email test...');

    // Test email configuration first
    const isConfigValid = await verifyEmailConfig();
    if (!isConfigValid) {
      return res.status(500).json({
        success: false,
        message: 'Email configuration is invalid. Please check your credentials.'
      });
    }

    // Mock order data for testing
    const testOrder = {
      orderNumber: 'TEST-' + Date.now(),
      createdAt: new Date(),
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentMethod: 'stripe',
      customerId: null,
      customerEmail: req.body.testEmail || 'test@example.com', // Allow custom test email
      shippingAddress: {
        firstName: 'John',
        lastName: 'Doe',
        email: req.body.testEmail || 'test@example.com',
        phone: '+1 (555) 123-4567',
        address: '123 Test Street, Apt 4B',
        city: 'Test City',
        state: 'CA',
        zipCode: '12345',
        country: 'United States'
      },
      items: [
        {
          title: 'Premium Test Product',
          quantity: 2,
          price: 29.99,
          total: 59.98,
          size: 'Large',
          color: 'Blue',
          image: 'https://via.placeholder.com/300x300/007bff/ffffff?text=Test+Product'
        },
        {
          title: 'Another Test Item',
          quantity: 1,
          price: 49.99,
          total: 49.99,
          size: 'Medium',
          color: 'Red',
          image: 'https://via.placeholder.com/300x300/dc3545/ffffff?text=Test+Item'
        }
      ],
      subtotal: 109.97,
      shipping: 0, // Free shipping
      tax: 8.80,
      total: 118.77,
      notes: 'This is a test order to verify email functionality. Please handle with care and include extra bubble wrap for fragile items.'
    };

    console.log('📧 Test order created:', testOrder.orderNumber);

    const results = {};

    // Test admin notification
    try {
      console.log('📧 Testing admin notification...');
      results.admin = await sendAdminOrderNotification(testOrder);
      console.log('✅ Admin email test result:', results.admin);
    } catch (adminError) {
      console.error('❌ Admin email test failed:', adminError);
      results.admin = { success: false, error: adminError.message };
    }

    // Test customer confirmation
    try {
      console.log('📧 Testing customer confirmation...');
      results.customer = await sendCustomerOrderConfirmation(testOrder);
      console.log('✅ Customer email test result:', results.customer);
    } catch (customerError) {
      console.error('❌ Customer email test failed:', customerError);
      results.customer = { success: false, error: customerError.message };
    }

    const overallSuccess = results.admin.success && results.customer.success;

    res.json({
      success: overallSuccess,
      message: overallSuccess ? 
        'All test emails sent successfully! Check your inbox.' : 
        'Some emails failed to send. Check the results for details.',
      results: results,
      testOrder: {
        orderNumber: testOrder.orderNumber,
        customerEmail: testOrder.customerEmail,
        adminEmail: process.env.ADMIN_EMAIL || 'webguru879@gmail.com',
        total: `$${testOrder.total.toFixed(2)}`,
        itemCount: testOrder.items.length
      },
      emailConfig: {
        adminEmail: process.env.ADMIN_EMAIL || 'webguru879@gmail.com',
        emailFrom: process.env.EMAIL_FROM || process.env.ADMIN_EMAIL || 'webguru879@gmail.com'
      }
    });

  } catch (error) {
    console.error('❌ Test email error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send test emails',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

module.exports = router;