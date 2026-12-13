const Cart = require('../models/Cart');
const Product = require('../models/Product');
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

// Get cart by session ID
const getCart = async (req, res) => {
  try {
    let { sessionId } = req.params;
    
    // Handle undefined or invalid session ID
    if (!sessionId || sessionId === 'undefined' || sessionId === 'null') {
      return res.json({
        success: true,
        cart: {
          items: [],
          totalItems: 0,
          totalPrice: 0
        }
      });
    }

    let cart = await Cart.findOne({ sessionId }).populate({
      path: 'items.product',
      select: 'title price comparePrice images sku isActive sizes category parentCategory',
      populate: { path: 'category', select: 'name' }
    });
    
    if (!cart) {
      // Return empty cart structure
      return res.json({
        success: true,
        cart: {
          sessionId,
          items: [],
          totalItems: 0,
          totalPrice: 0
        }
      });
    }

    // Filter out inactive products or products that no longer exist
    const validItems = cart.items.filter(item => 
      item.product && item.product.isActive
    );

    // Update cart if items were filtered out
    if (validItems.length !== cart.items.length) {
      cart.items = validItems;
      await cart.save();
    }

    res.json({
      success: true,
      cart
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get cart',
      error: error.message
    });
  }
};

// Add item to cart
const addToCart = async (req, res) => {
  try {
    let {
      sessionId,
      productId,
      quantity = 1,
      size,
      color,
      replaceExisting = false,
    } = req.body;

    console.log('Received cart request:', {
      sessionId,
      productId,
      quantity,
      size,
      color,
      replaceExisting,
    });

    // Validate required fields
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID format'
      });
    }

    // Generate session ID if not provided or invalid
    if (!sessionId || sessionId === 'undefined' || sessionId === 'null') {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Validate quantity
    if (quantity < 1 || !Number.isInteger(quantity)) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive integer'
      });
    }

    // Get product details
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if product is active
    if (!product.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Product is not available'
      });
    }

    // Validate size if provided
    let sizeObj = null;
    if (size) {
      sizeObj = product.sizes.find(s => s.size === size);
      if (!sizeObj) {
        return res.status(400).json({
          success: false,
          message: 'Selected size is not available'
        });
      }

      // Check stock availability
      if (sizeObj.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${sizeObj.stock} items available in stock for size ${size}`
        });
      }
    }

    // Find or create cart
    let cart = await Cart.findOne({ sessionId });
    if (!cart) {
      cart = new Cart({ 
        sessionId, 
        items: [],
        totalItems: 0,
        totalPrice: 0
      });
    }

    if (replaceExisting === true) {
      cart.items = [];
    }

    // Check if item already exists in cart with same product, size, and color
    const existingItemIndex = cart.items.findIndex(item => 
      item.product.toString() === productId && 
      item.size === size && 
      item.color === color
    );

    if (existingItemIndex > -1) {
      // Update existing item quantity
      const newQuantity = cart.items[existingItemIndex].quantity + quantity;
      
      // Check if new quantity exceeds stock (if size is provided)
      if (sizeObj && newQuantity > sizeObj.stock) {
        return res.status(400).json({
          success: false,
          message: `Only ${sizeObj.stock} items available in stock for size ${size}. Current cart has ${cart.items[existingItemIndex].quantity} items.`
        });
      }
      
      cart.items[existingItemIndex].quantity = newQuantity;
    } else {
      // Add new item to cart
      cart.items.push({
        product: productId,
        quantity,
        size: size || null,
        color: color || null,
        price: product.price
      });
    }

    // Save cart (pre-save middleware will calculate totals)
    await cart.save();
    
    // Populate product details for response
    await cart.populate({
      path: 'items.product',
      select: 'title price comparePrice images sku isActive sizes category parentCategory',
      populate: { path: 'category', select: 'name' }
    });

    console.log('Cart saved successfully:', cart);

    res.json({
      success: true,
      message: 'Item added to cart successfully',
      cart,
      sessionId
    });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add item to cart',
      error: error.message
    });
  }
};

// Update cart item quantity
const updateCartItem = async (req, res) => {
  try {
    const { sessionId, itemId, quantity } = req.body;

    // Validate inputs
    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Session ID is required'
      });
    }

    if (!itemId) {
      return res.status(400).json({
        success: false,
        message: 'Item ID is required'
      });
    }

    if (!quantity || quantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid quantity is required'
      });
    }

    // If quantity is 0, remove the item
    if (quantity === 0) {
      return removeFromCart(req, res);
    }

    const cart = await Cart.findOne({ sessionId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    const itemIndex = cart.items.findIndex(item => item._id.toString() === itemId);
    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart'
      });
    }

    // Get product to check stock
    const product = await Product.findById(cart.items[itemIndex].product);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check stock if size is specified
    if (cart.items[itemIndex].size) {
      const sizeObj = product.sizes.find(s => s.size === cart.items[itemIndex].size);
      if (!sizeObj) {
        return res.status(400).json({
          success: false,
          message: 'Selected size is no longer available'
        });
      }

      if (quantity > sizeObj.stock) {
        return res.status(400).json({
          success: false,
          message: `Only ${sizeObj.stock} items available in stock for size ${cart.items[itemIndex].size}`
        });
      }
    }

    // Update quantity
    cart.items[itemIndex].quantity = quantity;
    
    // Save cart (pre-save middleware will calculate totals)
    await cart.save();
    
    await cart.populate({
      path: 'items.product',
      select: 'title price comparePrice images sku isActive sizes category parentCategory',
      populate: { path: 'category', select: 'name' }
    });

    res.json({
      success: true,
      message: 'Cart updated successfully',
      cart
    });
  } catch (error) {
    console.error('Update cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update cart',
      error: error.message
    });
  }
};

// Remove item from cart
const removeFromCart = async (req, res) => {
  try {
    const { sessionId, itemId } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Session ID is required'
      });
    }

    if (!itemId) {
      return res.status(400).json({
        success: false,
        message: 'Item ID is required'
      });
    }

    const cart = await Cart.findOne({ sessionId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    const originalItemsLength = cart.items.length;
    cart.items = cart.items.filter(item => item._id.toString() !== itemId);
    
    // Check if item was actually removed
    if (cart.items.length === originalItemsLength) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart'
      });
    }

    // Save cart (pre-save middleware will calculate totals)
    await cart.save();
    
    await cart.populate({
      path: 'items.product',
      select: 'title price comparePrice images sku isActive sizes category parentCategory',
      populate: { path: 'category', select: 'name' }
    });

    res.json({
      success: true,
      message: 'Item removed from cart successfully',
      cart
    });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove item from cart',
      error: error.message
    });
  }
};

// Clear entire cart
const clearCart = async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'Session ID is required'
      });
    }

    const result = await Cart.findOneAndDelete({ sessionId });
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    res.json({
      success: true,
      message: 'Cart cleared successfully',
      cart: {
        sessionId,
        items: [],
        totalItems: 0,
        totalPrice: 0
      }
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear cart',
      error: error.message
    });
  }
};

// Get cart count for a session
const getCartCount = async (req, res) => {
  try {
    const { sessionId } = req.params;

    if (!sessionId || sessionId === 'undefined' || sessionId === 'null') {
      return res.json({
        success: true,
        count: 0
      });
    }

    const cart = await Cart.findOne({ sessionId });
    const count = cart ? cart.totalItems : 0;

    res.json({
      success: true,
      count
    });
  } catch (error) {
    console.error('Get cart count error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get cart count',
      error: error.message
    });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  getCartCount
};