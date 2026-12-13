// backend/routes/Clothinguser.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const User = require('../models/ClothingUser');
const Order = require('../models/ClothingOrder');
const { protect } = require('../middleware/ClothingauthMiddleware');
const createDiskUploadValidator = require('../middleware/validatedDiskUpload');
const { extensionForMime, getDeclaredKind } = require('../utils/fileSignatures');

// Multer configuration for profile picture upload
const uploadBasePath = (process.env.BASE_UPLOAD_PATH || '').trim() || path.join(__dirname, '..');
const uploadPath = path.join(uploadBasePath, 'uploads', 'users');
const MAX_PROFILE_IMAGE_SIZE = 5 * 1024 * 1024;
fs.mkdirSync(uploadPath, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadPath);
  },
  filename: (_req, file, cb) => {
    cb(null, `user-${crypto.randomBytes(16).toString('hex')}${extensionForMime(file.mimetype)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_PROFILE_IMAGE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (getDeclaredKind(file.mimetype) === 'image' && extensionForMime(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Please upload a supported image file'), false);
    }
  }
});
const validateProfileImage = createDiskUploadValidator({
  allowedKinds: ['image'],
  kindForField: () => 'image',
  maxImageBytes: MAX_PROFILE_IMAGE_SIZE,
});
const parseProfileUpload = (req, res, next) => {
  upload.single('profilePicture')(req, res, (error) => {
    if (error) {
      error.statusCode = 400;
      return next(error);
    }
    next();
  });
};

// @desc    Get user profile
// @route   GET /api/user/profile
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching profile',
      error: error.message
    });
  }
});

// @desc    Update user profile
// @route   PUT /api/user/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const allowedFields = [
      'firstName', 'lastName', 'phone', 'dateOfBirth',
      'gender', 'preferences'
    ];

    const updates = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
});

// @desc    Upload profile picture
// @route   POST /api/user/profile-picture
router.post('/profile-picture', protect, parseProfileUpload, validateProfileImage, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image file'
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      await fs.promises.unlink(req.file.path);
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { profilePicture: `uploads/users/${req.file.filename}` },
      { new: true }
    ).select('-password');

    if (user.profilePicture) {
      const oldImagePath = path.resolve(uploadBasePath, user.profilePicture);
      const relativePath = path.relative(uploadPath, oldImagePath);
      if (relativePath && !relativePath.startsWith('..') && !path.isAbsolute(relativePath)) {
        await fs.promises.unlink(oldImagePath).catch((error) => {
          if (error.code !== 'ENOENT') {
            console.error('Old clothing profile image cleanup failed:', error.name || 'Error');
          }
        });
      }
    }

    res.json({
      success: true,
      message: 'Profile picture updated successfully',
      profilePicture: updatedUser.profilePicture
    });
  } catch (error) {
    console.error('Upload profile picture error:', error);
    if (req.file?.path) {
      await fs.promises.unlink(req.file.path).catch((cleanupError) => {
        if (cleanupError.code !== 'ENOENT') {
          console.error('New clothing profile image cleanup failed:', cleanupError.name || 'Error');
        }
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error uploading profile picture',
      error: error.message
    });
  }
});

// @desc    Get user addresses
// @route   GET /api/user/addresses
router.get('/addresses', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('addresses');
    res.json({
      success: true,
      addresses: user.addresses
    });
  } catch (error) {
    console.error('Get addresses error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching addresses',
      error: error.message
    });
  }
});

// @desc    Add new address
// @route   POST /api/user/addresses
router.post('/addresses', protect, async (req, res) => {
  try {
    const {
      type, firstName, lastName, address, city,
      state, zipCode, country, phone, isDefault
    } = req.body;

    if (!firstName || !lastName || !address || !city || !state || !zipCode || !phone) {
      return res.status(400).json({
        success: false,
        message: 'All address fields are required'
      });
    }

    const user = await User.findById(req.user.id);

    if (isDefault) {
      user.addresses.forEach(addr => {
        addr.isDefault = false;
      });
    }

    user.addresses.push({
      type: type || 'home',
      firstName,
      lastName,
      address,
      city,
      state,
      zipCode,
      country: country || 'United States',
      phone,
      isDefault: isDefault || user.addresses.length === 0
    });

    await user.save();

    res.json({
      success: true,
      message: 'Address added successfully',
      addresses: user.addresses
    });
  } catch (error) {
    console.error('Add address error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding address',
      error: error.message
    });
  }
});

// @desc    Update address
// @route   PUT /api/user/addresses/:addressId
router.put('/addresses/:addressId', protect, async (req, res) => {
  try {
    const { addressId } = req.params;
    const updates = req.body;

    const user = await User.findById(req.user.id);
    const address = user.addresses.id(addressId);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    if (updates.isDefault) {
      user.addresses.forEach(addr => {
        addr.isDefault = false;
      });
    }

    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        address[key] = updates[key];
      }
    });

    await user.save();

    res.json({
      success: true,
      message: 'Address updated successfully',
      addresses: user.addresses
    });
  } catch (error) {
    console.error('Update address error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating address',
      error: error.message
    });
  }
});

// @desc    Delete address
// @route   DELETE /api/user/addresses/:addressId
router.delete('/addresses/:addressId', protect, async (req, res) => {
  try {
    const { addressId } = req.params;

    const user = await User.findById(req.user.id);
    const address = user.addresses.id(addressId);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    const wasDefault = address.isDefault;
    user.addresses.pull(addressId);

    if (wasDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Address deleted successfully',
      addresses: user.addresses
    });
  } catch (error) {
    console.error('Delete address error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting address',
      error: error.message
    });
  }
});

// @desc    Get dashboard stats
// @route   GET /api/user/dashboard-stats
router.get('/dashboard-stats', protect, async (req, res) => {
  try {
    const userEmail = req.user.email;

    // Get all orders for the user
    const orders = await Order.find({ customerEmail: userEmail })
      .populate('items.product', 'title images price');

    // Calculate stats
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(order => 
      ['pending', 'confirmed', 'processing'].includes(order.status)
    ).length;
    const completedOrders = orders.filter(order => order.status === 'delivered').length;
    const totalSpent = orders.reduce((sum, order) => sum + (order.total || 0), 0);

    // Get recent orders (last 5)
    const recentOrders = orders
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    res.json({
      success: true,
      stats: {
        totalOrders,
        pendingOrders,
        completedOrders,
        totalSpent
      },
      recentOrders
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard stats',
      error: error.message
    });
  }
});

// @desc    Get user orders
// @route   GET /api/user/orders
router.get('/orders', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;

    let query = { customerEmail: req.user.email };

    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('items.product', 'title images price')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      orders,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message
    });
  }
});

// @desc    Get single order
// @route   GET /api/user/orders/:orderId
router.get('/orders/:orderId', protect, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.orderId,
      customerEmail: req.user.email
    }).populate('items.product', 'title images price description');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order',
      error: error.message
    });
  }
});

// @desc    Get orders by customer (for dashboard - alternative endpoint)
// @route   GET /api/user/customer-orders
router.get('/customer-orders', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const status = req.query.status;

    let query = { 
      $or: [
        { customerEmail: req.user.email },
        { customerId: req.user.id }
      ]
    };

    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('items.product', 'title images price')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(query);

    // Calculate stats
    const allOrders = await Order.find({
      $or: [
        { customerEmail: req.user.email },
        { customerId: req.user.id }
      ]
    });

    const stats = {
      totalOrders: allOrders.length,
      pendingOrders: allOrders.filter(order => 
        ['pending', 'confirmed', 'processing'].includes(order.status)
      ).length,
      completedOrders: allOrders.filter(order => order.status === 'delivered').length,
      totalSpent: allOrders.reduce((sum, order) => sum + (order.total || 0), 0)
    };

    res.json({
      success: true,
      orders,
      stats,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    console.error('Get customer orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message
    });
  }
});

// @desc    Cancel order
// @route   PUT /api/user/orders/:orderId/cancel
router.put('/orders/:orderId/cancel', protect, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.orderId,
      $or: [
        { customerEmail: req.user.email },
        { customerId: req.user.id }
      ]
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled at this stage'
      });
    }

    order.status = 'cancelled';
    await order.save();

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      order
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling order',
      error: error.message
    });
  }
});

// @desc    Change password
// @route   PUT /api/user/change-password
router.put('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'All password fields are required'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New passwords do not match'
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long'
      });
    }

    const user = await User.findById(req.user.id).select('+password');
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error changing password',
      error: error.message
    });
  }
});

// @desc    Get user activity/order history for dashboard
// @route   GET /api/user/activity
router.get('/activity', protect, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    // Get recent orders
    const recentOrders = await Order.find({
      $or: [
        { customerEmail: req.user.email },
        { customerId: req.user.id }
      ]
    })
    .populate('items.product', 'title images price')
    .sort({ createdAt: -1 })
    .limit(limit);

    // Format activity data
    const activities = recentOrders.map(order => ({
      id: order._id,
      type: 'order',
      title: `Order #${order.orderNumber}`,
      description: `${order.items.length} item${order.items.length !== 1 ? 's' : ''} - $${order.total.toFixed(2)}`,
      status: order.status,
      date: order.createdAt,
      orderNumber: order.orderNumber
    }));

    res.json({
      success: true,
      activities
    });
  } catch (error) {
    console.error('Get user activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user activity',
      error: error.message
    });
  }
});

module.exports = router;
