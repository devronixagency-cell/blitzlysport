// src/context/ClothingCartContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const CartContext = createContext();
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({
    items: [],
    totalItems: 0,
    totalPrice: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Generate or get session ID
  const getSessionId = useCallback(() => {
    let sessionId = localStorage.getItem('clothing_cart_session');
    if (!sessionId) {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('clothing_cart_session', sessionId);
    }
    return sessionId;
  }, []);


  // Fetch cart from server
  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const sessionId = getSessionId();
      console.log('Fetching cart for session:', sessionId);
      
      const response = await axios.get(`${API_BASE_URL}/api/clothing-cart/${sessionId}`);
      
      console.log('Fetch cart response:', response.data);
      
      if (response.data.success) {
        // Filter out items with null products
        const validItems = (response.data.cart?.items || []).filter(item =>
          item && item.product && item.product._id
        );

        // Set all item prices to 0
        validItems.forEach(item => item.price = 0);

        const totalItems = validItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
        const totalPrice = validItems.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 0)), 0);

        console.log('Setting cart state:', { validItems, totalItems, totalPrice });
        
        setCart({
          ...response.data.cart,
          items: validItems,
          totalItems,
          totalPrice
        });
      } else {
        setCart({ items: [], totalItems: 0, totalPrice: 0 });
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
      setError('Failed to load cart');
      setCart({ items: [], totalItems: 0, totalPrice: 0 });
    } finally {
      setLoading(false);
    }
  }, [getSessionId]);

  // Add item to cart
  const addToCart = async (productId, quantity = 1, size, color, price) => {
    try {
      if (!productId || !size || !color) {
        return { success: false, message: 'Missing required product information' };
      }

      // Set price to 0 for all products
      price = 0;

      console.log('Adding to cart:', { productId, quantity, size, color, price });

      const sessionId = getSessionId();
      const response = await axios.post(`${API_BASE_URL}/api/clothing-cart/add`, {
        sessionId,
        productId,
        quantity: Math.max(1, quantity),
        size,
        color,
        price
      });

      console.log('Add to cart response:', response.data);

      if (response.data.success) {
        // Update session ID if returned from server
        if (response.data.sessionId) {
          localStorage.setItem('clothing_cart_session', response.data.sessionId);
        }
        
        // Filter out items with null products before setting state
        const validItems = (response.data.cart?.items || []).filter(item => 
          item && item.product && item.product._id
        );
        
        const totalItems = validItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
        const totalPrice = validItems.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 0)), 0);
        
        console.log('Updated cart state:', { validItems, totalItems, totalPrice });
        
        setCart({
          ...response.data.cart,
          items: validItems,
          totalItems,
          totalPrice
        });
        
        return { success: true, message: 'Item added to cart successfully!' };
      } else {
        return { success: false, message: response.data.message || 'Failed to add item to cart' };
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to add item to cart' 
      };
    }
  };

  // Update cart item quantity
  const updateCartItem = async (itemId, quantity) => {
    try {
      if (!itemId || quantity < 1) {
        return { success: false, message: 'Invalid item or quantity' };
      }

      const sessionId = getSessionId();
      const response = await axios.put(`${API_BASE_URL}/api/clothing-cart/update`, {
        sessionId,
        itemId,
        quantity: Math.max(1, quantity)
      });

      if (response.data.success) {
        // Filter out items with null products
        const validItems = (response.data.cart?.items || []).filter(item => 
          item && item.product && item.product._id
        );
        
        const totalItems = validItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
        const totalPrice = validItems.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 0)), 0);
        
        setCart({
          ...response.data.cart,
          items: validItems,
          totalItems,
          totalPrice
        });
        
        return { success: true };
      } else {
        return { success: false, message: response.data.message || 'Failed to update item' };
      }
    } catch (error) {
      console.error('Error updating cart item:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to update item' 
      };
    }
  };

  // Remove item from cart
  const removeFromCart = async (itemId) => {
    try {
      if (!itemId) {
        return { success: false, message: 'Item ID is required' };
      }

      const sessionId = getSessionId();
      const response = await axios.delete(`${API_BASE_URL}/api/clothing-cart/remove`, {
        data: { sessionId, itemId }
      });

      if (response.data.success) {
        // Filter out items with null products
        const validItems = (response.data.cart?.items || []).filter(item => 
          item && item.product && item.product._id
        );
        
        const totalItems = validItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
        const totalPrice = validItems.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 0)), 0);
        
        setCart({
          ...response.data.cart,
          items: validItems,
          totalItems,
          totalPrice
        });
        
        return { success: true };
      } else {
        return { success: false, message: response.data.message || 'Failed to remove item' };
      }
    } catch (error) {
      console.error('Error removing from cart:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to remove item' 
      };
    }
  };

  // Clear entire cart
  const clearCart = async () => {
    try {
      const sessionId = getSessionId();
      const response = await axios.delete(`${API_BASE_URL}/api/clothing-cart/clear/${sessionId}`);

      if (response.data.success) {
        setCart({ items: [], totalItems: 0, totalPrice: 0 });
        return { success: true };
      } else {
        return { success: false, message: response.data.message || 'Failed to clear cart' };
      }
    } catch (error) {
      console.error('Error clearing cart:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to clear cart' 
      };
    }
  };

  // Get cart item count for a specific product/variant
  const getCartItemQuantity = (productId, size, color) => {
    if (!productId || !size || !color || !cart.items) return 0;
    
    const item = cart.items.find(item => 
      item && 
      item.product && 
      item.product._id && 
      item.product._id === productId && 
      item.size === size && 
      item.color === color
    );
    return item ? item.quantity || 0 : 0;
  };

  // Check if item exists in cart
  const isInCart = (productId, size, color) => {
    if (!productId || !size || !color || !cart.items) return false;
    
    return cart.items.some(item => 
      item && 
      item.product && 
      item.product._id && 
      item.product._id === productId && 
      item.size === size && 
      item.color === color
    );
  };

  // Clear error
  const clearError = () => {
    setError(null);
  };

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const value = {
    cart,
    sessionId: getSessionId(),
    loading,
    error,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    getCartItemQuantity,
    isInCart,
    refreshCart: fetchCart,
    clearError
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};
