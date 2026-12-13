const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const Admin = require("../models/ClothingAdmin");
const { generateOTP } = require("../utils/generateOTP");
const sendEmail = require("../utils/sendEmail");
const { protect } = require("../middleware/Clothingauth");
const Order = require("../models/ClothingOrder");
const Product = require("../models/ClothingProduct");
const User = require("../models/ClothingUser");
const Category = require("../models/ClothingCategory");
const {
  authLimiter,
  loginAccountLimiter,
  loginIpLimiter,
  otpLimiter,
} = require("../middleware/rateLimiters");
const {
  loginBodySchema,
  validateBody,
} = require("../middleware/requestValidation");

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "fallback-secret", {
    expiresIn: "30d",
  });
};

// @route   POST /api/clothing-admin/signup
// @desc    Register new clothing admin
// @access  Public
router.post("/signup", authLimiter, async (req, res) => {
  if (process.env.NODE_ENV !== "development") {
    return res.status(404).json({
      success: false,
      message: "Admin self-registration is disabled",
    });
  }

  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Check if admin already exists
    const adminExists = await Admin.findOne({ email: email.toLowerCase() });
    if (adminExists) {
      return res.status(400).json({
        success: false,
        message: "Clothing admin with this email already exists",
      });
    }

    // Generate 6-digit OTP
    const otp = generateOTP(6);
    const otpExpiry = Date.now() + 10 * 60 * 1000; // 10 minutes

    // Create clothing admin - Set isVerified to true for development
    const admin = await Admin.create({
      name,
      email: email.toLowerCase(),
      password,
      verificationToken: otp,
      verificationTokenExpiry: otpExpiry,
      isVerified: process.env.NODE_ENV === "development" ? true : false,
      role: "clothing-admin",
    });

    console.log("Clothing Admin created successfully:", admin.email);

    // Try to send verification email (skip in development)
    if (process.env.NODE_ENV !== "development") {
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #667eea; text-align: center;">Verify Your Clothing Admin Account</h2>
          <p>Hi ${name},</p>
          <p>Thank you for registering as a clothing admin. Your verification code is:</p>
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 15px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 10px; margin: 20px 0; border-radius: 5px; color: white;">
            ${otp}
          </div>
          <p>This code will expire in 10 minutes.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <p>Best regards,<br>Fashion Store Team</p>
        </div>
      `;

      try {
        if (sendEmail) {
          await sendEmail({
            to: email,
            subject: `${otp} is your verification code`,
            html: emailHtml,
          });
          console.log("Verification email sent successfully");
        }
      } catch (emailError) {
        console.error("Email sending failed:", emailError);
      }
    }

    res.status(201).json({
      success: true,
      message:
        process.env.NODE_ENV === "development"
          ? "Clothing admin registration successful. You can now login (email verification skipped in development)."
          : "Clothing admin registration successful. Please check your email for the 6-digit verification code.",
    });
  } catch (error) {
    console.error("Clothing Admin Signup error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during clothing admin registration",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// @route   POST /api/clothing-admin/login
// @desc    Login clothing admin
// @access  Public
router.post(
  "/login",
  loginIpLimiter,
  validateBody(loginBodySchema),
  loginAccountLimiter,
  async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
        },
      );
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() }).select(
      "+password",
    );
    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // For development, allow login without email verification
    if (process.env.NODE_ENV !== "development" && !admin.isVerified) {
      return res.status(401).json({
        success: false,
        message: "Please verify your email before logging in",
      });
    }

    const isPasswordMatch = await admin.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = generateToken(admin._id);

    res.json({
      success: true,
      message: "Login successful",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role || "clothing-admin",
      },
    });
  } catch (error) {
    console.error("Clothing Admin Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
});

// @route   POST /api/clothing-admin/verify-email
// @desc    Verify clothing admin email
// @access  Public
router.post("/verify-email", otpLimiter, async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and verification code",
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
        message: "Invalid or expired verification code",
      });
    }

    admin.isVerified = true;
    admin.verificationToken = undefined;
    admin.verificationTokenExpiry = undefined;
    await admin.save();

    res.json({
      success: true,
      message: "Email verified successfully. You can now login.",
    });
  } catch (error) {
    console.error("Verification error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during verification",
    });
  }
});

// @route   POST /api/clothing-admin/resend-otp
// @desc    Resend verification OTP for clothing admin
// @access  Public
router.post("/resend-otp", otpLimiter, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please provide email",
      });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Clothing admin not found",
      });
    }

    if (admin.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified",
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
        <h2 style="color: #667eea; text-align: center;">Verify Your Clothing Admin Account</h2>
        <p>Hi ${admin.name},</p>
        <p>Your new verification code is:</p>
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 15px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 10px; margin: 20px 0; border-radius: 5px; color: white;">
          ${otp}
        </div>
        <p>This code will expire in 10 minutes.</p>
        <p>Best regards,<br>Fashion Store Team</p>
      </div>
    `;

    try {
      await sendEmail({
        to: admin.email,
        subject: `${otp} is your verification code`,
        html: emailHtml,
      });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
    }

    res.json({
      success: true,
      message: "Verification code resent successfully.",
    });
  } catch (error) {
    console.error("Resend OTP error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during resending code",
    });
  }
});

// @route   GET /api/clothing-admin/profile
// @desc    Get clothing admin profile
// @access  Private
router.get("/profile", protect, async (req, res) => {
  try {
    res.json({
      success: true,
      admin: req.admin,
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching profile",
    });
  }
});

// @route   GET /api/clothing-admin/dashboard/stats
// @desc    Get clothing admin dashboard statistics
// @access  Private
router.get("/dashboard/stats", protect, async (req, res) => {
  try {
    console.log("Fetching dashboard stats...");

    // Get basic stats
    const [totalProducts, totalOrders, totalCustomers] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments(),
    ]);

    console.log("Basic counts:", {
      totalProducts,
      totalOrders,
      totalCustomers,
    });

    // Get total revenue with better error handling
    let totalRevenue = 0;
    try {
      const revenueResult = await Order.aggregate([
        { $match: { status: { $ne: "cancelled" } } },
        {
          $group: {
            _id: null,
            total: {
              $sum: {
                $ifNull: ["$total", 0],
              },
            },
          },
        },
      ]);

      totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;
    } catch (revenueError) {
      console.error("Revenue calculation error:", revenueError);
    }

    // Get recent orders with populated data
    let recentOrders = [];
    try {
      recentOrders = await Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("items.product", "title price images")
        .select(
          "orderNumber total status createdAt customerEmail shippingAddress items",
        )
        .lean();
    } catch (ordersError) {
      console.error("Recent orders fetch error:", ordersError);
    }

    // Get category stats
    let categoryStats = {};
    try {
      const categories = await Category.find().lean();
      for (const category of categories) {
        const productCount = await Product.countDocuments({
          category: category._id,
        });
        categoryStats[category.name] = productCount;
      }
    } catch (categoryError) {
      console.error("Category stats error:", categoryError);
    }

    // Get status-wise order counts
    let ordersByStatus = {};
    try {
      const statusCounts = await Order.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]);

      statusCounts.forEach((item) => {
        ordersByStatus[item._id] = item.count;
      });
    } catch (statusError) {
      console.error("Order status stats error:", statusError);
    }

    // Get low stock products
    let lowStockProducts = [];
    try {
      lowStockProducts = await Product.find({
        $or: [{ "sizes.stock": { $lte: 5 } }, { totalStock: { $lte: 5 } }],
      })
        .select("title images.main sizes totalStock")
        .limit(10)
        .lean();
    } catch (stockError) {
      console.error("Low stock products error:", stockError);
    }

    const stats = {
      totalProducts,
      totalOrders,
      totalCustomers,
      totalRevenue,
      ordersByStatus: {
        pending: ordersByStatus.pending || 0,
        confirmed: ordersByStatus.confirmed || 0,
        shipped: ordersByStatus.shipped || 0,
        delivered: ordersByStatus.delivered || 0,
        cancelled: ordersByStatus.cancelled || 0,
      },
      categoryStats,
      lowStockProducts,
      recentOrders,
    };

    console.log("Final stats:", stats);

    res.json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching dashboard statistics",
      stats: {
        totalProducts: 0,
        totalOrders: 0,
        totalCustomers: 0,
        totalRevenue: 0,
        ordersByStatus: {
          pending: 0,
          confirmed: 0,
          shipped: 0,
          delivered: 0,
          cancelled: 0,
        },
        categoryStats: {},
        lowStockProducts: [],
        recentOrders: [],
      },
    });
  }
});

// @route   GET /api/clothing-admin/dashboard/overview
// @desc    Get dashboard overview data
// @access  Private
router.get("/dashboard/overview", protect, async (req, res) => {
  try {
    // Get comprehensive stats
    const [
      totalProducts,
      totalOrders,
      totalCustomers,
      activeProducts,
      featuredProducts,
    ] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments(),
      Product.countDocuments({ isActive: { $ne: false } }),
      Product.countDocuments({ isFeatured: true }),
    ]);

    // Get revenue
    const revenueResult = await Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: null, total: { $sum: { $ifNull: ["$total", 0] } } } },
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // Get recent orders
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("items.product", "title price")
      .select("orderNumber total status createdAt customerEmail")
      .lean();

    // Get recent products
    const recentProducts = await Product.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("category", "name")
      .select("title price images.main createdAt isActive")
      .lean();

    // Get monthly sales data (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlySales = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          status: { $ne: "cancelled" },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          total: { $sum: { $ifNull: ["$total", 0] } },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // ✅ Send response properly
    res.json({
      success: true,
      stats: {
        totalProducts,
        totalOrders,
        totalCustomers,
        totalRevenue,
        activeProducts,
        featuredProducts,
        recentOrders,
        recentProducts,
        monthlySales,
      },
    });
  } catch (error) {
    console.error("Dashboard overview error:", error);
    res.status(500).json({
      success: false,
      stats: {
        totalProducts: 0,
        totalOrders: 0,
        totalCustomers: 0,
        totalRevenue: 0,
        activeProducts: 0,
        featuredProducts: 0,
        recentOrders: [],
        recentProducts: [],
        monthlySales: [],
      },
      message: "Error fetching dashboard overview",
    });
  }
});

// @route   GET /api/clothing-admin/health
// @desc    Health check for clothing admin
// @access  Public
router.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Clothing Admin API is running",
    timestamp: new Date().toISOString(),
    service: "clothing-admin",
  });
});

// Get all orders with pagination and filtering
router.get("/orders", protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;
    const search = req.query.search;

    let query = {};

    if (status && status !== "") {
      query.status = status;
    }

    if (search && search.trim() !== "") {
      query.$or = [
        { orderNumber: { $regex: search, $options: "i" } },
        { customerEmail: { $regex: search, $options: "i" } },
        { "shippingAddress.firstName": { $regex: search, $options: "i" } },
        { "shippingAddress.lastName": { $regex: search, $options: "i" } },
      ];
    }

    const orders = await Order.find(query)
      .populate("items.product", "title price images")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Order.countDocuments(query);

    res.json({
      success: true,
      orders,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
      orders: [],
      total: 0,
      totalPages: 0,
      currentPage: 1,
    });
  }
});

// Get order statistics
router.get("/orders/stats", protect, async (req, res) => {
  try {
    const [total, pending, confirmed, shipped, delivered, cancelled] =
      await Promise.all([
        Order.countDocuments(),
        Order.countDocuments({ status: "pending" }),
        Order.countDocuments({ status: "confirmed" }),
        Order.countDocuments({ status: "shipped" }),
        Order.countDocuments({ status: "delivered" }),
        Order.countDocuments({ status: "cancelled" }),
      ]);

    // Calculate total revenue
    const revenueResult = await Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    res.json({
      success: true,
      stats: {
        total,
        pending,
        confirmed,
        shipped,
        delivered,
        cancelled,
        totalRevenue,
      },
    });
  } catch (error) {
    console.error("Get order stats error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
      stats: {
        total: 0,
        pending: 0,
        confirmed: 0,
        shipped: 0,
        delivered: 0,
        cancelled: 0,
        totalRevenue: 0,
      },
    });
  }
});

// Update order status
router.put("/orders/:id/status", protect, async (req, res) => {
  try {
    const { status, paymentStatus, trackingNumber } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        status,
        paymentStatus,
        trackingNumber,
        updatedAt: new Date(),
      },
      { new: true },
    ).populate("items.product");

    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    res.json({ success: true, order });
  } catch (error) {
    console.error("Update order error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add order note
router.post("/orders/:id/notes", protect, async (req, res) => {
  try {
    const { note } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    if (!order.notes) {
      order.notes = [];
    }

    order.notes.push({
      content: note,
      addedBy: req.admin.name || "Admin",
      createdAt: new Date(),
    });

    await order.save();

    res.json({ success: true, order });
  } catch (error) {
    console.error("Add order note error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all users/customers
router.get("/customers", protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search;

    let query = {};

    if (search && search.trim() !== "") {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const customers = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await User.countDocuments(query);

    // Get order counts for each customer
    const customersWithOrderCounts = await Promise.all(
      customers.map(async (customer) => {
        const orderCount = await Order.countDocuments({
          customerEmail: customer.email,
        });
        const totalSpent = await Order.aggregate([
          {
            $match: {
              customerEmail: customer.email,
              status: { $ne: "cancelled" },
            },
          },
          { $group: { _id: null, total: { $sum: "$total" } } },
        ]);

        return {
          ...customer,
          orderCount,
          totalSpent: totalSpent.length > 0 ? totalSpent[0].total : 0,
        };
      }),
    );

    res.json({
      success: true,
      customers: customersWithOrderCounts,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    console.error("Get customers error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
      customers: [],
      total: 0,
      totalPages: 0,
      currentPage: 1,
    });
  }
});

module.exports = router;
