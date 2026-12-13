// backend/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/ClothingUser');

// Generate JWT Token
const generateToken = (userId, expiresIn = '7d') => {
  try {
    return jwt.sign(
      { userId },
      process.env.JWT_SECRET,
      { 
        expiresIn: expiresIn,
        algorithm: 'HS256'
      }
    );
  } catch (error) {
    console.error('Token generation error:', error);
    throw new Error('Failed to generate token');
  }
};

// Verify JWT Token
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw error;
  }
};

// Protect middleware
const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Handle both 'userId' and 'id' from different token formats
    const userId = decoded.userId || decoded.id;
    const user = await User.findById(userId).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account has been deactivated'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error during authentication'
    });
  }
};

// Admin Auth Middleware
const adminAuth = async (req, res, next) => {
  try {
    await protect(req, res, () => {
      if (req.user && req.user.role === 'admin') {
        next();
      } else {
        res.status(403).json({
          success: false,
          message: 'Access denied. Admin privileges required.'
        });
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error during admin authentication.'
    });
  }
};

module.exports = {
  generateToken,
  verifyToken,
  protect,
  adminAuth
};
