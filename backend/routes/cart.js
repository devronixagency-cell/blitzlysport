const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  getCartCount
} = require('../controllers/cartController');

// Get cart by session ID
router.get('/:sessionId', getCart);

// Get cart item count
router.get('/count/:sessionId', getCartCount);

// Add item to cart
router.post('/add', addToCart);

// Update cart item quantity
router.put('/update', updateCartItem);

// Remove item from cart
router.delete('/remove', removeFromCart);

// Clear entire cart
router.delete('/clear', clearCart);

module.exports = router;