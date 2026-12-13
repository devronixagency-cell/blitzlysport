const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrder,
  getOrdersBySession,
  getOrdersByCustomer,
  getAllOrders,
  getOrderStats,
  updateOrderStatus,
  addOrderNote,
  calculateTotals,
  testOrderCreation
} = require('../controllers/ClothingorderController');
const { protect } = require('../middleware/Clothingauth');

// Test endpoint
router.get('/test', testOrderCreation);

// Create new order
router.post('/create', createOrder);

// Get order by order number
router.get('/order/:orderNumber', getOrder);

// Get orders by session ID
router.get('/session/:sessionId', getOrdersBySession);

// Get orders by customer email
router.get('/customer/:customerEmail', protect, getOrdersByCustomer);

// Calculate totals
router.post('/calculate-totals', calculateTotals);

// Admin routes
router.get('/admin/all', protect, getAllOrders);
router.get('/admin/stats', protect, getOrderStats);
router.put('/admin/:orderId/status', protect, updateOrderStatus);
router.post('/admin/:orderId/notes', protect, addOrderNote);

module.exports = router;