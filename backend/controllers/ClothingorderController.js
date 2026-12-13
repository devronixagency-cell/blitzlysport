// backend/controllers/ClothingorderController.js
const Order = require('../models/ClothingOrder');
const Cart = require('../models/ClothingCart');
const Product = require('../models/ClothingProduct');
const {
  createPaidOrder,
  loadCartPricing,
  verifyStripePayment,
} = require('../services/orderFulfillment');
const getStripeClient = require('../services/stripeClient');
const publicOrderSummary = require('../utils/publicOrderSummary');

// Create new order
const createOrder = async (req, res) => {
  try {
    const { sessionId, shippingAddress, notes, paymentIntentId } = req.body;
    if (
      typeof paymentIntentId !== 'string' ||
      !paymentIntentId.startsWith('pi_') ||
      typeof sessionId !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'A verified Stripe payment and cart session are required.'
      });
    }

    const paymentIntent =
      await getStripeClient().paymentIntents.retrieve(paymentIntentId);
    const { order } = await createPaidOrder({
      OrderModel: Order,
      CartModel: Cart,
      ProductModel: Product,
      paymentId: paymentIntent.id,
      paymentMethod: 'stripe',
      sessionId,
      shippingAddress,
      notes,
      verifyPayment: (expectedTotalCents, expectedCartFingerprint) =>
        verifyStripePayment(
          paymentIntent,
          sessionId,
          expectedTotalCents,
          expectedCartFingerprint,
        ),
    });

    res.status(200).json({
      success: true,
      message: 'Order created successfully',
      order: {
        orderNumber: order.orderNumber,
        total: order.total,
        status: order.status,
        _id: order._id
      }
    });
  } catch (error) {
    const status = error.statusCode || 500;
    if (status === 500) {
      console.error('Clothing order creation failed:', error.name || 'Error');
    }
    res.status(status).json({
      success: false,
      message: status === 500 ? 'Failed to create order.' : error.message
    });
  }
};

// Add a utility function to clean up cart with invalid products
const cleanupCart = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const cart = await Cart.findOne({ sessionId }).populate('items.product');
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    // Filter out items with null products
    const validItems = cart.items.filter(item => item.product !== null);
    
    if (validItems.length !== cart.items.length) {
      cart.items = validItems;
      
      // Recalculate total price
      cart.totalPrice = validItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      cart.totalItems = validItems.reduce((sum, item) => sum + item.quantity, 0);
      
      await cart.save();
      
      console.log(`Cleaned up cart: removed ${cart.items.length - validItems.length} invalid items`);
    }

    res.json({
      success: true,
      message: 'Cart cleaned up successfully',
      cart
    });
  } catch (error) {
    console.error('Cleanup cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cleanup cart',
      error: error.message
    });
  }
};

// Get order by order number
const getOrder = async (req, res) => {
  try {
    const { orderNumber } = req.params;

    const order = await Order.findOne({ orderNumber });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      order: publicOrderSummary(order)
    });
  } catch (error) {
    console.error('Get clothing order failed:', error.name || 'Error');
    res.status(500).json({
      success: false,
      message: 'Failed to get order'
    });
  }
};

// Get orders by session ID
const getOrdersBySession = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const orders = await Order.find({ sessionId }).sort({ createdAt: -1 });

    res.json({
      success: true,
      orders: orders.map(publicOrderSummary)
    });
  } catch (error) {
    console.error('Get clothing orders failed:', error.name || 'Error');
    res.status(500).json({
      success: false,
      message: 'Failed to get orders'
    });
  }
};

// Get orders by customer email (for dashboard)
const getOrdersByCustomer = async (req, res) => {
  try {
    const { customerEmail } = req.params;

    const orders = await Order.find({ customerEmail: customerEmail.toLowerCase() })
      .populate('items.product')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      orders
    });
  } catch (error) {
    console.error('Get customer orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get orders',
      error: error.message
    });
  }
};

// Admin: Get all orders with pagination and filtering
const getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;
    const search = req.query.search;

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

    const orders = await Order.find(query)
      .populate('items.product')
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
    console.error('Get all orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get orders',
      error: error.message
    });
  }
};

// Admin: Get order statistics
const getOrderStats = async (req, res) => {
  try {
    const [total, pending, confirmed, shipped, delivered, cancelled] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: 'pending' }),
      Order.countDocuments({ status: 'confirmed' }),
      Order.countDocuments({ status: 'shipped' }),
      Order.countDocuments({ status: 'delivered' }),
      Order.countDocuments({ status: 'cancelled' })
    ]);

    // Calculate total revenue
    const revenueResult = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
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
        totalRevenue
      }
    });
  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get order statistics',
      error: error.message
    });
  }
};

// Update order status (admin function)
const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, paymentStatus, trackingNumber } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (trackingNumber) order.trackingNumber = trackingNumber;

    await order.save();

    res.json({
      success: true,
      message: 'Order updated successfully',
      order
    });
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update order',
      error: error.message
    });
  }
};

// Add order note (admin function)
const addOrderNote = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { note, addedBy } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    order.notes.push({
      content: note,
      addedBy: addedBy || 'Admin'
    });

    await order.save();

    res.json({
      success: true,
      message: 'Note added successfully',
      order
    });
  } catch (error) {
    console.error('Add order note error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add note',
      error: error.message
    });
  }
};

// Calculate shipping and tax
const calculateTotals = async (req, res) => {
  try {
    const { totals } = await loadCartPricing({
      CartModel: Cart,
      ProductModel: Product,
      sessionId: req.body.sessionId,
    });

    res.json({
      success: true,
      totals: {
        subtotal: totals.subtotalCents / 100,
        shipping: totals.shippingCents / 100,
        tax: totals.taxCents / 100,
        total: totals.totalCents / 100,
      }
    });
  } catch (error) {
    const status = error.statusCode || 500;
    if (status === 500) {
      console.error('Calculate clothing order totals failed:', error.name || 'Error');
    }
    res.status(status).json({
      success: false,
      message: status === 500 ? 'Failed to calculate totals.' : error.message
    });
  }
};

// Test endpoint to verify order creation
const testOrderCreation = async (req, res) => {
  try {
    console.log('Testing order creation...');
    
    // Test database connection
    const Order = require('../models/ClothingOrder');
    const Cart = require('../models/ClothingCart');
    const Product = require('../models/ClothingProduct');
    
    // Check if models are working
    const orderCount = await Order.countDocuments();
    const cartCount = await Cart.countDocuments();
    const productCount = await Product.countDocuments();
    
    console.log('Database counts:', { orderCount, cartCount, productCount });
    
    res.json({
      success: true,
      message: 'Order creation test successful',
      counts: { orderCount, cartCount, productCount }
    });
  } catch (error) {
    console.error('Test order creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Test failed',
      error: error.message
    });
  }
};

module.exports = {
  createOrder,
  getOrder,
  getOrdersBySession,
  getOrdersByCustomer,
  getAllOrders,
  getOrderStats,
  updateOrderStatus,
  addOrderNote,
  calculateTotals,
  testOrderCreation,
  cleanupCart
};