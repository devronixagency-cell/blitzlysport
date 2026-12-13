// backend/controllers/orderController.js
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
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
      console.error('Create order failed:', error.name || 'Error');
    }
    res.status(status).json({
      success: false,
      message: status === 500 ? 'Failed to create order.' : error.message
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
    console.error('Get order failed:', error.name || 'Error');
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
    console.error('Get orders failed:', error.name || 'Error');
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

    const orders = await Order.find({ customerEmail })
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

// Update order status (admin function)
const updateOrderStatus = async (req, res) => {
  try {
    const { orderNumber } = req.params;
    const { status, paymentStatus, trackingNumber } = req.body;

    const order = await Order.findOne({ orderNumber });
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
      console.error('Calculate order totals failed:', error.name || 'Error');
    }
    res.status(status).json({
      success: false,
      message: status === 500 ? 'Failed to calculate totals.' : error.message
    });
  }
};

module.exports = {
  createOrder,
  getOrder,
  getOrdersBySession,
  getOrdersByCustomer,
  updateOrderStatus,
  calculateTotals
};
