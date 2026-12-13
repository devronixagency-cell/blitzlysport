const Cart = require('../models/ClothingCart');
const Product = require('../models/ClothingProduct');
const { v4: uuidv4 } = require('uuid');

// Get cart by session ID
const getCart = async (req, res) => {
  try {
    let { sessionId } = req.params;
    
    if (!sessionId || sessionId === 'undefined') {
      return res.json({
        success: true,
        cart: {
          items: [],
          totalItems: 0,
          totalPrice: 0
        }
      });
    }

    let cart = await Cart.findOne({ sessionId }).populate('items.product');
    
    if (!cart) {
      cart = {
        items: [],
        totalItems: 0,
        totalPrice: 0
      };
    } else {
      // Calculate totals if not already calculated
      const totalItems = cart.items.reduce((total, item) => total + (item.quantity || 0), 0);
      const totalPrice = cart.items.reduce((total, item) => total + ((item.price || 0) * (item.quantity || 0)), 0);
      
      cart.totalItems = totalItems;
      cart.totalPrice = totalPrice;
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
    let { sessionId } = req.body;
    const { productId, quantity, size, color } = req.body;

    // Generate session ID if not provided
    if (!sessionId) {
      sessionId = uuidv4();
    }

    // Get product details
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if size is available
    const sizeObj = product.sizes.find(s => s.size === size);
    if (!sizeObj) {
      return res.status(400).json({
        success: false,
        message: 'Selected size not available'
      });
    }

    // Check stock availability
    if (sizeObj.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock available'
      });
    }

    // Find or create cart
    let cart = await Cart.findOne({ sessionId });
    if (!cart) {
      cart = new Cart({ sessionId, items: [] });
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(item => 
      item.product.toString() === productId && 
      item.size === size && 
      item.color === color
    );

    if (existingItemIndex > -1) {
      // Update existing item quantity
      const newQuantity = cart.items[existingItemIndex].quantity + quantity;
      
      // Check if new quantity exceeds stock
      if (newQuantity > sizeObj.stock) {
        return res.status(400).json({
          success: false,
          message: `Only ${sizeObj.stock} items available in stock`
        });
      }
      
      cart.items[existingItemIndex].quantity = newQuantity;
    } else {
      // Add new item to cart
      cart.items.push({
        product: productId,
        quantity,
        size,
        color,
        price: product.price
      });
    }

    await cart.save();
    
    // Populate product details for response
    await cart.populate('items.product');

    // Calculate totals
    const totalItems = cart.items.reduce((total, item) => total + (item.quantity || 0), 0);
    const totalPrice = cart.items.reduce((total, item) => total + ((item.price || 0) * (item.quantity || 0)), 0);

    res.json({
      success: true,
      message: 'Item added to cart successfully',
      cart: {
        ...cart.toObject(),
        totalItems,
        totalPrice
      },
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

    if (quantity <= 0) {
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
    const sizeObj = product.sizes.find(s => s.size === cart.items[itemIndex].size);
    
    if (quantity > sizeObj.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${sizeObj.stock} items available in stock`
      });
    }

    cart.items[itemIndex].quantity = quantity;
    await cart.save();
    await cart.populate('items.product');

    // Calculate totals
    const totalItems = cart.items.reduce((total, item) => total + (item.quantity || 0), 0);
    const totalPrice = cart.items.reduce((total, item) => total + ((item.price || 0) * (item.quantity || 0)), 0);

    res.json({
      success: true,
      message: 'Cart updated successfully',
      cart: {
        ...cart.toObject(),
        totalItems,
        totalPrice
      }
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

    const cart = await Cart.findOne({ sessionId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    cart.items = cart.items.filter(item => item._id.toString() !== itemId);
    await cart.save();
    await cart.populate('items.product');

    // Calculate totals
    const totalItems = cart.items.reduce((total, item) => total + (item.quantity || 0), 0);
    const totalPrice = cart.items.reduce((total, item) => total + ((item.price || 0) * (item.quantity || 0)), 0);

    res.json({
      success: true,
      message: 'Item removed from cart',
      cart: {
        ...cart.toObject(),
        totalItems,
        totalPrice
      }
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
    const { sessionId } = req.params;

    await Cart.findOneAndDelete({ sessionId });

    res.json({
      success: true,
      message: 'Cart cleared successfully'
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

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
};