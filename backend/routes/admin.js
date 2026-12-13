const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { generateOTP } = require('../utils/generateOTP');
const { protect, adminAuth } = require('../middleware/auth');
const {
  authLimiter,
  loginAccountLimiter,
  loginIpLimiter,
  otpLimiter,
} = require('../middleware/rateLimiters');
const {
  loginBodySchema,
  validateBody,
} = require('../middleware/requestValidation');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @route   POST /api/admin/signup
// @desc    Register new admin
// @access  Public
router.post('/signup', authLimiter, async (req, res) => {
  if (process.env.NODE_ENV !== 'development') {
    return res.status(404).json({
      success: false,
      message: 'Admin self-registration is disabled',
    });
  }

  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    // Check if admin already exists
    const adminExists = await Admin.findOne({ email });
    if (adminExists) {
      return res.status(400).json({
        success: false,
        message: 'Admin with this email already exists',
      });
    }

    // Generate 6-digit OTP
    const otp = generateOTP(6);
    const otpExpiry = Date.now() + 10 * 60 * 1000; // 10 minutes

    // Create admin - Set isVerified to true for development
    const admin = await Admin.create({
      name,
      email,
      password,
      verificationToken: otp,
      verificationTokenExpiry: otpExpiry,
      isVerified: process.env.NODE_ENV === 'development' ? true : false,
    });

    // Send verification email in production
    if (process.env.NODE_ENV !== 'development') {
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #333; text-align: center;">Verify Your Admin Account</h2>
          <p>Hi ${name},</p>
          <p>Thank you for registering as an admin. Your verification code is:</p>
          <div style="background-color: #f4f4f4; padding: 15px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 10px; margin: 20px 0; border-radius: 5px; color: #007bff;">
            ${otp}
          </div>
          <p>This code will expire in 10 minutes.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <p>Best regards,<br>BLITZLY Team</p>
        </div>
      `;

      try {
        await sendEmail({
          to: email,
          subject: `${otp} is your verification code`,
          html: emailHtml,
        });
      } catch (emailError) {
        console.error('Email sending failed:', emailError);
      }
    }

    res.status(201).json({
      success: true,
      message: process.env.NODE_ENV === 'development' 
        ? 'Registration successful. You can now login (email verification skipped in development).'
        : 'Registration successful. Please check your email for the 6-digit verification code.',
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// @route   POST /api/admin/verify-email
// @desc    Verify admin email
// @access  Public
router.post('/verify-email', otpLimiter, async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and verification code',
      });
    }

    const admin = await Admin.findOne({
      email: email.toLowerCase(),
      verificationToken: otp,
      verificationTokenExpiry: { $gt: Date.now() },
    });

    if (!admin) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification code',
      });
    }

    admin.isVerified = true;
    admin.verificationToken = undefined;
    admin.verificationTokenExpiry = undefined;
    await admin.save();

    res.json({
      success: true,
      message: 'Email verified successfully. You can now login.',
    });
  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during verification',
    });
  }
});

// @route   POST /api/admin/resend-otp
// @desc    Resend verification OTP
// @access  Public
router.post('/resend-otp', otpLimiter, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email',
      });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found',
      });
    }

    if (admin.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email is already verified',
      });
    }

    // Generate new OTP
    const otp = generateOTP(6);
    const otpExpiry = Date.now() + 10 * 60 * 1000; // 10 minutes

    admin.verificationToken = otp;
    admin.verificationTokenExpiry = otpExpiry;
    await admin.save();

    // Send email
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #333; text-align: center;">Verify Your Admin Account</h2>
        <p>Hi ${admin.name},</p>
        <p>Your new verification code is:</p>
        <div style="background-color: #f4f4f4; padding: 15px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 10px; margin: 20px 0; border-radius: 5px; color: #007bff;">
          ${otp}
        </div>
        <p>This code will expire in 10 minutes.</p>
        <p>Best regards,<br>BLITZLY Team</p>
      </div>
    `;

    try {
      await sendEmail({
        to: admin.email,
        subject: `${otp} is your verification code`,
        html: emailHtml,
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
    }

    res.json({
      success: true,
      message: 'Verification code resent successfully.',
    });
  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during resending code',
    });
  }
});

// @route   POST /api/admin/login
// @desc    Login admin
// @access  Public
router.post(
  '/login',
  loginIpLimiter,
  validateBody(loginBodySchema),
  loginAccountLimiter,
  async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
        },
      );
    }

    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // For development, allow login without email verification
    if (process.env.NODE_ENV !== 'development' && !admin.isVerified) {
      return res.status(401).json({
        success: false,
        message: 'Please verify your email before logging in',
      });
    }

    const isPasswordMatch = await admin.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    const token = generateToken(admin._id);

    res.json({
      success: true,
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role || 'admin'
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
    });
  }
});

// @route   GET /api/admin/profile
// @desc    Get admin profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  res.json({
    success: true,
    admin: req.user,
  });
});

// =======================
// DASHBOARD STATS ROUTES
// =======================

// @route   GET /api/admin/dashboard/stats
// @desc    Get dashboard statistics
// @access  Private
router.get('/dashboard/stats', protect, async (req, res) => {
  try {
    // Get basic counts
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalCustomers = await User.countDocuments();
    
    // Get revenue data
    const revenueData = await Order.aggregate([
      {
        $match: {
          paymentStatus: 'paid'
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: { $ifNull: ['$totals.total', '$total'] } },
          monthlyRevenue: {
            $sum: {
              $cond: [
                {
                  $gte: [
                    '$createdAt',
                    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
                  ]
                },
                { $ifNull: ['$totals.total', '$total'] },
                0
              ]
            }
          },
          yearlyRevenue: {
            $sum: {
              $cond: [
                {
                  $gte: [
                    '$createdAt',
                    new Date(new Date().getFullYear(), 0, 1)
                  ]
                },
                { $ifNull: ['$totals.total', '$total'] },
                0
              ]
            }
          }
        }
      }
    ]);

    // Get order status counts
    const orderStats = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get recent orders
    const recentOrders = await Order.find()
      .populate('items.product', 'title')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('orderNumber customerEmail status createdAt totals total');

    // Get recent products
    const recentProducts = await Product.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status createdAt price');

    // Get low stock products
    const lowStockProducts = await Product.aggregate([
      {
        $addFields: {
          totalStock: { $sum: '$sizes.stock' }
        }
      },
      {
        $match: {
          totalStock: { $lt: 10 }
        }
      },
      {
        $limit: 5
      }
    ]);

    const revenue = revenueData[0] || { totalRevenue: 0, monthlyRevenue: 0, yearlyRevenue: 0 };
    const orderStatusCounts = orderStats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {});

    // Calculate growth (mock calculation for now)
    const incomeGrowth = Math.floor(Math.random() * 30) + 5; // 5-35% growth

    const stats = {
      totalProducts,
      totalOrders,
      totalCustomers,
      totalRevenue: revenue.totalRevenue,
      monthlyIncome: revenue.monthlyRevenue,
      yearlyIncome: revenue.yearlyRevenue,
      incomeGrowth,
      activeProducts: await Product.countDocuments({ isActive: true }),
      pendingOrders: (orderStatusCounts.pending || 0) + (orderStatusCounts.confirmed || 0),
      completedOrders: orderStatusCounts.delivered || 0,
      lowStockCount: lowStockProducts.length,
      recentOrders: recentOrders.map(order => ({
        id: order._id,
        orderNumber: order.orderNumber,
        customer: order.customerEmail,
        status: order.status,
        total: order.totals?.total || order.total || 0,
        createdAt: order.createdAt
      })),
      recentProducts: recentProducts.map(product => ({
        id: product._id,
        title: product.title,
        status: product.status,
        createdAt: product.createdAt
      })),
      lowStockItems: lowStockProducts
    };

    res.json({ success: true, stats });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard stats'
    });
  }
});

// @route   GET /api/admin/dashboard/realtime
// @desc    Get real-time dashboard data
// @access  Private
router.get('/dashboard/realtime', protect, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const activeUsers = await User.countDocuments({
      lastActive: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    });
    
    const todaySales = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: today },
          paymentStatus: 'paid'
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: { $ifNull: ['$totals.total', '$total'] } }
        }
      }
    ]);

    const todayOrders = await Order.countDocuments({
      createdAt: { $gte: today }
    });

    const conversionRate = 3.2; // Mock conversion rate

    res.json({
      success: true,
      stats: {
        activeUsers,
        todaySales: todaySales[0]?.total || 0,
        todayOrders,
        conversionRate
      }
    });
  } catch (error) {
    console.error('Realtime stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch realtime stats'
    });
  }
});

// Monthly sales data for charts
router.get('/dashboard/monthly-sales', protect, async (req, res) => {
  try {
    const currentYear = new Date().getFullYear();
    const monthlySales = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(currentYear, 0, 1),
            $lt: new Date(currentYear + 1, 0, 1)
          },
          paymentStatus: 'paid'
        }
      },
      {
        $group: {
          _id: { $month: '$createdAt' },
          totalSales: { 
            $sum: { 
              $ifNull: ['$totals.total', '$total'] 
            }
          },
          orderCount: { $sum: 1 }
        }
      },
      {
        $sort: { '_id': 1 }
      }
    ]);
    
    // Fill in missing months with 0
    const salesData = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      sales: 0,
      orders: 0
    }));
    
    monthlySales.forEach(item => {
      salesData[item._id - 1] = {
        month: item._id,
        sales: parseFloat(item.totalSales.toFixed(2)),
        orders: item.orderCount
      };
    });
    
    res.json({ success: true, salesData });
    
  } catch (error) {
    console.error('Monthly sales error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch monthly sales data' 
    });
  }
});

// ===============
// ORDERS ROUTES
// ===============

// Get all orders with pagination and filtering
router.get('/orders', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 100;
    const status = req.query.status;
    const search = req.query.search;
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;

    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { customerEmail: { $regex: search, $options: 'i' } },
        { 'shippingAddress.firstName': { $regex: search, $options: 'i' } },
        { 'shippingAddress.lastName': { $regex: search, $options: 'i' } }
      ];
    }

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const orders = await Order.find(query)
      .populate({ path: 'items.product', select: 'title images', strictPopulate: false })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      orders,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Orders fetch error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get order statistics
router.get('/orders/stats', protect, async (req, res) => {
  try {
    const stats = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalRevenue: { 
            $sum: { 
              $cond: [
                { $eq: ['$paymentStatus', 'paid'] },
                { $ifNull: ['$totals.total', '$total'] },
                0
              ]
            }
          }
        }
      }
    ]);

    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      {
        $match: { paymentStatus: 'paid' }
      },
      { 
        $group: { 
          _id: null, 
          total: { $sum: { $ifNull: ['$totals.total', '$total'] } }
        }
      }
    ]);

    const formattedStats = {
      total: totalOrders,
      pending: stats.find(s => s._id === 'pending')?.count || 0,
      confirmed: stats.find(s => s._id === 'confirmed')?.count || 0,
      processing: stats.find(s => s._id === 'processing')?.count || 0,
      shipped: stats.find(s => s._id === 'shipped')?.count || 0,
      delivered: stats.find(s => s._id === 'delivered')?.count || 0,
      cancelled: stats.find(s => s._id === 'cancelled')?.count || 0,
      returned: stats.find(s => s._id === 'returned')?.count || 0,
      totalRevenue: totalRevenue[0]?.total || 0
    };

    res.json({ success: true, stats: formattedStats });
  } catch (error) {
    console.error('Order stats error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update order status
router.put('/orders/:id/status', protect, async (req, res) => {
  try {
    const { status, sendNotification, trackingNumber } = req.body;
    
    console.log('Update order status request:', {
      orderId: req.params.id,
      status,
      sendNotification,
      trackingNumber,
      user: req.user ? req.user.name : 'No user'
    });

    // Ensure user has a name (fallback)
    const adminName = req.user?.name || req.user?.email?.split('@')[0] || 'Admin';
    
    const updateData = { 
      status, 
      updatedAt: new Date(),
      $push: {
        statusHistory: {
          status,
          date: new Date(),
          updatedBy: adminName
        }
      }
    };

    if (trackingNumber) {
      updateData.trackingNumber = trackingNumber;
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('items.product');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    console.log('Order updated successfully:', order.orderNumber);

    // Send email notification if requested
    if (sendNotification && order.customerEmail) {
      try {
        console.log('Sending email notification to:', order.customerEmail);
        
        const emailHtml = generateOrderStatusEmail(order, status, trackingNumber);

        await sendEmail({
          to: order.customerEmail,
          subject: `Order Status Update - BLITZLY Order #${order.orderNumber}`,
          html: emailHtml
        });

        console.log('Email notification sent successfully');
      } catch (emailError) {
        console.error('Email notification error:', emailError);
        // Don't fail the request if email fails
      }
    }

    res.json({ 
      success: true, 
      order,
      message: `Order status updated successfully${sendNotification ? ' and notification sent' : ''}`
    });

  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update order status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Add note to order
router.post('/orders/:id/notes', protect, async (req, res) => {
  try {
    const { note } = req.body;
    
    if (!note || !note.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Note content is required'
      });
    }

    // Ensure user has a name (fallback)
    const adminName = req.user?.name || req.user?.email?.split('@')[0] || 'Admin';
    
    const newNote = {
      content: note.trim(),
      addedBy: adminName,
      createdAt: new Date()
    };

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        $push: { notes: newNote }
      },
      { new: true }
    ).populate('items.product');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({ 
      success: true, 
      note: newNote, 
      order,
      message: 'Note added successfully'
    });
  } catch (error) {
    console.error('Add order note error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to add note',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   POST /api/admin/orders/:id/email/preview
// @desc    Preview email before sending
// @access  Private
router.post('/orders/:id/email/preview', protect, async (req, res) => {
  try {
    const { type } = req.body;
    const order = await Order.findById(req.params.id).populate('items.product');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    let subject, html;

    switch (type) {
      case 'status_update':
        subject = `Order Status Update - BLITZLY Order #${order.orderNumber}`;
        html = generateOrderStatusEmail(order, order.status, order.trackingNumber);
        break;
      case 'tracking_info':
        subject = `Tracking Information - BLITZLY Order #${order.orderNumber}`;
        html = generateTrackingEmail(order);
        break;
      case 'order_confirmation':
        subject = `Order Confirmation - BLITZLY Order #${order.orderNumber}`;
        html = generateOrderConfirmationEmail(order);
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid email type'
        });
    }

    res.json({
      success: true,
      preview: { subject, html }
    });
  } catch (error) {
    console.error('Email preview error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/admin/orders/:id/email/send
// @desc    Send order email
// @access  Private
router.post('/orders/:id/email/send', protect, async (req, res) => {
  try {
    const { type, customMessage } = req.body;
    
    const order = await Order.findById(req.params.id).populate('items.product');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (!order.customerEmail) {
      return res.status(400).json({
        success: false,
        message: 'No customer email found for this order'
      });
    }

    let subject, html;

    switch (type) {
      case 'status_update':
        subject = `Order Status Update - BLITZLY Order #${order.orderNumber}`;
        html = generateOrderStatusEmail(order, order.status, order.trackingNumber, customMessage);
        break;
        
      case 'tracking_info':
        subject = `Tracking Information - BLITZLY Order #${order.orderNumber}`;
        html = generateTrackingEmail(order, customMessage);
        break;
        
      case 'order_confirmation':
        subject = `Order Confirmation - BLITZLY Order #${order.orderNumber}`;
        html = generateOrderConfirmationEmail(order, customMessage);
        break;
        
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid email type. Use: status_update, tracking_info, or order_confirmation'
        });
    }

    await sendEmail({
      to: order.customerEmail,
      subject,
      html
    });

    res.json({
      success: true,
      message: `${type.replace('_', ' ')} email sent successfully to ${order.customerEmail}`
    });
    
  } catch (error) {
    console.error('Send email error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send email',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Export orders
router.get('/orders/export', protect, async (req, res) => {
  try {
    const { format = 'csv', status, search, startDate, endDate } = req.query;
    
    let query = {};
    
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { customerEmail: { $regex: search, $options: 'i' } }
      ];
    }
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const orders = await Order.find(query).populate('items.product');
    
    if (format === 'csv') {
      const csv = convertToCSV(orders);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="orders.csv"');
      res.send(csv);
    } else {
      res.json({ success: true, orders });
    }
  } catch (error) {
    console.error('Export orders error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ===============
// CUSTOMERS ROUTES
// ===============

// Get all customers with pagination and filtering
router.get('/customers', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search;

    let query = {};
    
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const customers = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    // Add order statistics for each customer
    const customersWithStats = await Promise.all(customers.map(async (customer) => {
      const orderStats = await Order.aggregate([
        { $match: { customerEmail: customer.email } },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalSpent: { $sum: { $ifNull: ['$totals.total', '$total'] } },
            lastOrderDate: { $max: '$createdAt' }
          }
        }
      ]);

      return {
        ...customer.toObject(),
        orderStats: orderStats[0] || { totalOrders: 0, totalSpent: 0, lastOrderDate: null }
      };
    }));

    res.json({
      success: true,
      customers: customersWithStats,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Customers fetch error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get customer details with order history
router.get('/customers/:id', protect, async (req, res) => {
  try {
    const customer = await User.findById(req.params.id).select('-password');
    
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    const orders = await Order.find({ customerEmail: customer.email })
      .populate('items.product', 'title images')
      .sort({ createdAt: -1 });

    const orderStats = await Order.aggregate([
      { $match: { customerEmail: customer.email } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: { $ifNull: ['$totals.total', '$total'] } },
          avgOrderValue: { $avg: { $ifNull: ['$totals.total', '$total'] } }
        }
      }
    ]);

    res.json({
      success: true,
      customer: {
        ...customer.toObject(),
        orders,
        orderStats: orderStats[0] || { totalOrders: 0, totalSpent: 0, avgOrderValue: 0 }
      }
    });
  } catch (error) {
    console.error('Customer details error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ===============
// PRODUCTS ROUTES
// ===============

// Get all products with pagination and filtering
router.get('/products', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search;
    const category = req.query.category;
    const status = req.query.status;

    let query = {};
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (category) {
      query.category = category;
    }
    
    if (status) {
      query.isActive = status === 'active';
    }

    const products = await Product.find(query)
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Product.countDocuments(query);

    res.json({
      success: true,
      products,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Products fetch error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ===============
// CATEGORIES ROUTES
// ===============

// Get all categories grouped by parent
router.get('/categories', protect, async (req, res) => {
  try {
    const categories = await Category.find().sort({ parentCategory: 1, name: 1 });
    
    const groupedCategories = categories.reduce((acc, category) => {
      if (!acc[category.parentCategory]) {
        acc[category.parentCategory] = [];
      }
      acc[category.parentCategory].push(category);
      return acc;
    }, {});

    res.json({
      success: true,
      categories: groupedCategories
    });
  } catch (error) {
    console.error('Categories fetch error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ===============
// HELPER FUNCTIONS
// ===============

// Helper function to generate order status email HTML
function generateOrderStatusEmail(order, status, trackingNumber = '', customMessage = '') {
  const statusColors = {
    pending: '#f59e0b',
    confirmed: '#3b82f6',
    processing: '#8b5cf6',
    shipped: '#06b6d4',
    delivered: '#10b981',
    cancelled: '#ef4444',
    returned: '#f97316'
  };

  const statusIcons = {
    pending: '⏳',
    confirmed: '✅',
    processing: '⚙️',
    shipped: '🚚',
    delivered: '📦',
    cancelled: '❌',
    returned: '↩️'
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Order Status Update - BLITZLY</title>
        <style>
            body { font-family: 'Arial', sans-serif; margin: 0; padding: 0; background-color: #f8f9fa; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; }
            .header { background: linear-gradient(135deg, #000000 0%, #333333 100%); color: white; padding: 30px; text-align: center; }
            .logo { font-size: 2.5rem; font-weight: bold; margin-bottom: 10px; }
            .header-text { font-size: 1.2rem; opacity: 0.9; }
            .content { padding: 30px; }
            .status-banner { 
                background-color: ${statusColors[status] || '#6b7280'}; 
                color: white; 
                padding: 20px; 
                border-radius: 10px; 
                text-align: center; 
                margin-bottom: 30px;
                font-size: 1.3rem;
                font-weight: bold;
            }
            .order-details { background-color: #f8f9fa; padding: 20px; border-radius: 10px; margin-bottom: 30px; }
            .detail-row { display: flex; justify-content: space-between; margin-bottom: 10px; }
            .detail-label { font-weight: bold; color: #333; }
            .detail-value { color: #666; }
            .tracking-info { 
                background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%); 
                color: white; 
                padding: 20px; 
                border-radius: 10px; 
                text-align: center; 
                margin-bottom: 30px;
            }
            .tracking-number { 
                font-size: 1.5rem; 
                font-weight: bold; 
                background: rgba(255,255,255,0.2); 
                padding: 10px 20px; 
                border-radius: 5px; 
                display: inline-block; 
                margin-top: 10px;
                letter-spacing: 2px;
            }
            .custom-message { 
                background-color: #e3f2fd; 
                border-left: 4px solid #2196f3; 
                padding: 20px; 
                margin: 20px 0; 
                border-radius: 0 10px 10px 0;
            }
            .footer { background-color: #333; color: white; padding: 30px; text-align: center; }
            .footer-links { margin: 20px 0; }
            .footer-links a { color: #ffffff; text-decoration: none; margin: 0 15px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="logo">BLITZLY</div>
                <div class="header-text">Premium Fashion & Lifestyle</div>
            </div>

            <div class="content">
                <h1>Hello ${order.shippingAddress?.firstName || 'Valued Customer'}! 👋</h1>
                
                <p>We have an exciting update about your recent order with BLITZLY.</p>

                <div class="status-banner">
                    ${statusIcons[status] || '📋'} Your order is now: ${status.toUpperCase()}
                </div>

                <div class="order-details">
                    <h3>📋 Order Details</h3>
                    <div class="detail-row">
                        <span class="detail-label">Order Number:</span>
                        <span class="detail-value">#${order.orderNumber}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Order Date:</span>
                        <span class="detail-value">${new Date(order.createdAt).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Total Amount:</span>
                        <span class="detail-value">$${(order.totals?.total || order.total || 0).toFixed(2)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Items:</span>
                        <span class="detail-value">${order.items?.length || 0} item(s)</span>
                    </div>
                </div>

                ${trackingNumber ? `
                    <div class="tracking-info">
                        <h3>📦 Track Your Package</h3>
                        <p>Your order has been shipped! You can track your package using the tracking number below:</p>
                        <div class="tracking-number">${trackingNumber}</div>
                        <p style="margin-top: 15px; opacity: 0.9;">Keep this number handy for tracking updates!</p>
                    </div>
                ` : ''}

                ${customMessage ? `
                    <div class="custom-message">
                        <h3>💬 Message from BLITZLY:</h3>
                        <p>${customMessage}</p>
                    </div>
                ` : ''}

                ${status === 'confirmed' ? `
                    <div style="background: #f0f9ff; padding: 20px; border-radius: 10px; margin: 20px 0;">
                        <h3 style="color: #0369a1;">✅ Order Confirmed!</h3>
                        <p>Great news! We've confirmed your order and it's now being prepared for shipment. You'll receive another update once your items are on their way.</p>
                    </div>
                ` : ''}
                
                ${status === 'processing' ? `
                    <div style="background: #faf5ff; padding: 20px; border-radius: 10px; margin: 20px 0;">
                        <h3 style="color: #7c3aed;">⚙️ Order Processing</h3>
                        <p>Your order is currently being processed by our fulfillment team. We're carefully preparing your items to ensure they arrive in perfect condition.</p>
                    </div>
                ` : ''}
                
                ${status === 'shipped' ? `
                    <div style="background: #ecfdf5; padding: 20px; border-radius: 10px; margin: 20px 0;">
                        <h3 style="color: #059669;">🚚 Order Shipped!</h3>
                        <p>Exciting news! Your order is on its way to you. You should receive it within the next 3-5 business days.</p>
                    </div>
                ` : ''}
                
                ${status === 'delivered' ? `
                    <div style="background: #f0fdf4; padding: 20px; border-radius: 10px; margin: 20px 0;">
                        <h3 style="color: #16a34a;">📦 Order Delivered!</h3>
                        <p>Your order has been successfully delivered! We hope you love your new items from BLITZLY. If you have any issues, please don't hesitate to contact us.</p>
                        <p style="margin-top: 15px;"><strong>Enjoy your purchase and thank you for choosing BLITZLY! 🎉</strong></p>
                    </div>
                ` : ''}

                <div style="margin-top: 40px; padding-top: 30px; border-top: 2px solid #f1f5f9; text-align: center;">
                    <h3>Need Help? 🤝</h3>
                    <p>If you have any questions about your order, feel free to reach out to our customer support team.</p>
                    <p>
                        📧 Email: <a href="mailto:support@blitzly.com" style="color: #2563eb;">support@blitzly.com</a><br>
                        📞 Phone: 1-800-BLITZLY<br>
                        🕒 Hours: Monday - Friday, 9AM - 6PM EST
                    </p>
                </div>
            </div>

            <div class="footer">
                <div class="footer-links">
                    <a href="#">Track Order</a>
                    <a href="#">Contact Support</a>
                    <a href="#">Return Policy</a>
                    <a href="#">FAQ</a>
                </div>
                
                <p style="margin-top: 20px; opacity: 0.8; font-size: 0.9rem;">
                    © ${new Date().getFullYear()} BLITZLY. All rights reserved.<br>
                    Fast Fashion, Faster Delivery - That's the BLITZLY Promise!
                </p>
                
                <p style="margin-top: 15px; font-size: 0.8rem; opacity: 0.6;">
                    This email was sent to ${order.customerEmail}. If you no longer wish to receive these emails, 
                    you can <a href="#" style="color: #ffffff;">unsubscribe here</a>.
                </p>
            </div>
        </div>
    </body>
    </html>
  `;
}

// Helper function to generate tracking email
function generateTrackingEmail(order, customMessage = '') {
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Your Order is On the Way! - BLITZLY</title>
        <style>
            body { font-family: 'Arial', sans-serif; margin: 0; padding: 0; background-color: #f8f9fa; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; }
            .header { background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%); color: white; padding: 30px; text-align: center; }
            .logo { font-size: 2.5rem; font-weight: bold; margin-bottom: 10px; }
            .content { padding: 30px; }
            .tracking-hero { 
                background: linear-gradient(135deg, #10b981 0%, #059669 100%); 
                color: white; 
                padding: 30px; 
                border-radius: 15px; 
                text-align: center; 
                margin-bottom: 30px;
            }
            .tracking-number { 
                font-size: 1.8rem; 
                font-weight: bold; 
                background: rgba(255,255,255,0.2); 
                padding: 15px 25px; 
                border-radius: 10px; 
                display: inline-block; 
                margin: 15px 0;
                letter-spacing: 3px;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="logo">BLITZLY</div>
                <div>📦 Package Update</div>
            </div>

            <div class="content">
                <div class="tracking-hero">
                    <h1>🚚 Your Order is On the Way!</h1>
                    <p>Order #${order.orderNumber} has been shipped and is heading to your doorstep!</p>
                    ${order.trackingNumber ? `
                        <div class="tracking-number">${order.trackingNumber}</div>
                        <p>Use this tracking number to monitor your package's journey</p>
                    ` : ''}
                </div>

                ${customMessage ? `
                    <div style="background: #f0f9ff; border-left: 4px solid #2563eb; padding: 20px; margin: 20px 0; border-radius: 0 10px 10px 0;">
                        <h3>💬 Special Message:</h3>
                        <p>${customMessage}</p>
                    </div>
                ` : ''}

                <p>Hello ${order.shippingAddress?.firstName || 'Valued Customer'}!</p>
                <p>Great news! Your BLITZLY order is now on its way to you. You can expect delivery within the next 3-5 business days.</p>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="#" style="background: #2563eb; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold;">Track Your Package 📍</a>
                </div>
            </div>
        </div>
    </body>
    </html>
  `;
}

// Helper function to generate order confirmation email
function generateOrderConfirmationEmail(order, customMessage = '') {
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Order Confirmation - BLITZLY</title>
    </head>
    <body style="font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f8f9fa;">
        <div style="max-width: 600px; margin: 0 auto; background-color: white;">
            <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center;">
                <div style="font-size: 2.5rem; font-weight: bold; margin-bottom: 10px;">BLITZLY</div>
                <div>✅ Order Confirmed!</div>
            </div>

            <div style="padding: 30px;">
                <h1>Thank you for your order! 🎉</h1>
                <p>Hello ${order.shippingAddress?.firstName || 'Valued Customer'},</p>
                <p>We've received your order and are excited to get your items ready for shipment!</p>

                <div style="background: #f0fdf4; border-left: 4px solid #16a34a; padding: 20px; margin: 20px 0; border-radius: 0 10px 10px 0;">
                    <h3>📋 Order Summary</h3>
                    <p><strong>Order Number:</strong> #${order.orderNumber}</p>
                    <p><strong>Total Amount:</strong> $${(order.totals?.total || order.total || 0).toFixed(2)}</p>
                    <p><strong>Items:</strong> ${order.items?.length || 0} item(s)</p>
                </div>

                ${customMessage ? `
                    <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 0 10px 10px 0;">
                        <h3>💬 Special Message:</h3>
                        <p>${customMessage}</p>
                    </div>
                ` : ''}

                <p>You'll receive another email with tracking information once your order ships.</p>
                <p>Thank you for choosing BLITZLY! 🚀</p>
            </div>
        </div>
    </body>
    </html>
  `;
}

// Helper function to convert orders to CSV
function convertToCSV(orders) {
  const headers = [
    'Order Number',
    'Customer Email',
    'Customer Name',
    'Status',
    'Payment Status',
    'Total Amount',
    'Order Date',
    'Items Count'
  ];

  const csvContent = [
    headers.join(','),
    ...orders.map(order => [
      order.orderNumber,
      order.customerEmail,
      `${order.shippingAddress?.firstName || ''} ${order.shippingAddress?.lastName || ''}`.trim(),
      order.status,
      order.paymentStatus,
      order.totals?.total || order.total || 0,
      new Date(order.createdAt).toLocaleDateString(),
      order.items?.length || 0
    ].join(','))
  ].join('\n');

  return csvContent;
}

module.exports = router;