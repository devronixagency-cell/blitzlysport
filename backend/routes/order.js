const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrder,
  getOrdersBySession,
  updateOrderStatus,
  calculateTotals
} = require('../controllers/orderController');
const { protect, adminAuth } = require('../middleware/auth');

// Create new order
router.post('/create', createOrder);

// Get order by order number
router.get('/:orderNumber', getOrder);

// Get orders by session ID
router.get('/session/:sessionId', getOrdersBySession);

// Update order status (admin function)
router.put('/:orderNumber/status', protect, adminAuth, updateOrderStatus);

// Calculate shipping and tax
router.post('/calculate-totals', calculateTotals);

module.exports = router;