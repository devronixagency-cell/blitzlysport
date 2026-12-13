const express = require("express");
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} = require("../controllers/ClothingcartController");

// Get cart by session ID
router.get("/:sessionId", getCart);

// Add item to cart
router.post("/add", addToCart);

// Update cart item quantity
router.put("/update", updateCartItem);

// Remove item from cart
router.delete("/remove", removeFromCart);

// Clear entire cart
router.delete("/clear/:sessionId", clearCart);

module.exports = router;
