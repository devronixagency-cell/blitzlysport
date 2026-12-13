import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import axios from 'axios';

const CartContext = createContext();

// Fixed environment variable for Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

// Initial state
const initialState = {
  cart: {
    items: [],
    totalItems: 0,
    totalPrice: 0
  },
  loading: false,
  error: null,
  sessionId: null,
  initialized: false
};

// Action types
const CART_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_CART: 'SET_CART',
  SET_SESSION_ID: 'SET_SESSION_ID',
  CLEAR_CART: 'CLEAR_CART',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_INITIALIZED: 'SET_INITIALIZED',
  UPDATE_ITEM_LOADING: 'UPDATE_ITEM_LOADING'
};

// Reducer function
const cartReducer = (state, action) => {
  switch (action.type) {
    case CART_ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload };
    
    case CART_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, loading: false };
    
    case CART_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };
    
    case CART_ACTIONS.SET_CART:
      return { 
        ...state, 
        cart: action.payload || { items: [], totalItems: 0, totalPrice: 0 }, 
        loading: false, 
        error: null 
      };
    
    case CART_ACTIONS.SET_SESSION_ID:
      return { ...state, sessionId: action.payload };
    
    case CART_ACTIONS.SET_INITIALIZED:
      return { ...state, initialized: action.payload };
    
    case CART_ACTIONS.CLEAR_CART:
      return { 
        ...state, 
        cart: { items: [], totalItems: 0, totalPrice: 0 },
        loading: false,
        error: null
      };
    
    case CART_ACTIONS.UPDATE_ITEM_LOADING:
      return {
        ...state,
        itemLoadingStates: {
          ...state.itemLoadingStates,
          [action.payload.itemId]: action.payload.loading
        }
      };
    
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Generate or get session ID
  const initializeSession = useCallback(() => {
    let sessionId = localStorage.getItem('cart_session_id');
    if (!sessionId) {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('cart_session_id', sessionId);
    }
    dispatch({ type: CART_ACTIONS.SET_SESSION_ID, payload: sessionId });
    return sessionId;
  }, []);

  // Initialize session and fetch cart on mount
  useEffect(() => {
    const sessionId = initializeSession();
    fetchCart(sessionId);
  }, [initializeSession]);

  // Fetch cart data
  const fetchCart = async (sessionId = state.sessionId) => {
    if (!sessionId) return;

    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      
      const response = await axios.get(`${API_BASE_URL}/api/cart/${sessionId}`);
      
      if (response.data.success) {
        dispatch({ type: CART_ACTIONS.SET_CART, payload: response.data.cart });
      } else {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: response.data.message });
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
      const errorMessage = error.response?.data?.message || 'Failed to fetch cart';
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: errorMessage });
    } finally {
      dispatch({ type: CART_ACTIONS.SET_INITIALIZED, payload: true });
    }
  };

  // Add item to cart - FIXED: Accept individual parameters
  const addToCart = async (
    productIdOrOptions,
    quantity = 1,
    size = null,
    color = null,
    replaceExisting = false
  ) => {
    if (!state.sessionId) {
      return { success: false, message: 'Session not initialized' };
    }

    // Handle both object and individual parameter formats
    let productId, finalQuantity, finalSize, finalColor, shouldReplaceExisting;
    
    if (typeof productIdOrOptions === 'object' && productIdOrOptions !== null) {
      // Object format: addToCart({ productId, quantity, size, color })
      productId = productIdOrOptions.productId;
      finalQuantity = productIdOrOptions.quantity || 1;
      finalSize = productIdOrOptions.size || null;
      finalColor = productIdOrOptions.color || null;
      shouldReplaceExisting = Boolean(productIdOrOptions.replaceExisting);
    } else {
      // Individual parameters format: addToCart(productId, quantity, size, color)
      productId = productIdOrOptions;
      finalQuantity = quantity;
      finalSize = size;
      finalColor = color;
      shouldReplaceExisting = replaceExisting;
    }

    // Validation
    if (!productId) {
      return { success: false, message: 'Product ID is required' };
    }

    if (finalQuantity < 1) {
      return { success: false, message: 'Quantity must be at least 1' };
    }

    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      dispatch({ type: CART_ACTIONS.CLEAR_ERROR });
      
      console.log('Adding to cart:', { 
        sessionId: state.sessionId, 
        productId, 
        quantity: finalQuantity, 
        size: finalSize, 
        color: finalColor,
        replaceExisting: shouldReplaceExisting
      });
      
      const response = await axios.post(`${API_BASE_URL}/api/cart/add`, {
        sessionId: state.sessionId,
        productId,
        quantity: finalQuantity,
        size: finalSize,
        color: finalColor
      });

      console.log('Add to cart response:', response.data);

      if (response.data.success) {
        dispatch({ type: CART_ACTIONS.SET_CART, payload: response.data.cart });
        
        // Update session ID if new one was generated
        if (response.data.sessionId && response.data.sessionId !== state.sessionId) {
          localStorage.setItem('cart_session_id', response.data.sessionId);
          dispatch({ type: CART_ACTIONS.SET_SESSION_ID, payload: response.data.sessionId });
        }
        
        return { success: true, message: response.data.message || 'Item added to cart successfully' };
      } else {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: response.data.message });
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      const message = error.response?.data?.message || 'Failed to add item to cart';
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: message });
      return { success: false, message };
    }
  };

  // Update cart item quantity
  const updateCartItem = async (itemId, quantity) => {
    if (!state.sessionId) {
      return { success: false, message: 'Session not initialized' };
    }

    if (quantity < 0) {
      return { success: false, message: 'Invalid quantity' };
    }

    // If quantity is 0, remove the item
    if (quantity === 0) {
      return removeFromCart(itemId);
    }

    try {
      dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
      dispatch({ type: CART_ACTIONS.CLEAR_ERROR });
      
      const response = await axios.put(`${API_BASE_URL}/api/cart/update`, {
        sessionId: state.sessionId,
        itemId,
        quantity
      });

      if (response.data.success) {
        dispatch({ type: CART_ACTIONS.SET_CART, payload: response.data.cart });
        return { success: true, message: response.data.message };
      } else {
        dispatch({ type: CART_ACTIONS.SET_ERROR, payload: response.data.message });
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('Error updating cart:', error);
      const message = error.response?.data?.message || 'Failed to update cart';
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: message });
      return { success: false, message };
    }
  };

  // Remove item from cart - FIXED: Proper data structure
  const removeFromCart = async (itemId) => {
  if (!state.sessionId) {
    return { success: false, message: 'Session not initialized' };
  }

  try {
    dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
    dispatch({ type: CART_ACTIONS.CLEAR_ERROR });

    // FIX: Send both sessionId and itemId in the request body
    const response = await axios.delete(`${API_BASE_URL}/api/cart/remove`, {
      data: { sessionId: state.sessionId, itemId }
    });

    if (response.data.success) {
      dispatch({ type: CART_ACTIONS.SET_CART, payload: response.data.cart });
      return { success: true, message: response.data.message };
    } else {
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: response.data.message });
      return { success: false, message: response.data.message };
    }
  } catch (error) {
    console.error('Error removing from cart:', error);
    const message = error.response?.data?.message || 'Failed to remove item';
    dispatch({ type: CART_ACTIONS.SET_ERROR, payload: message });
    return { success: false, message };
  }
};


  // Clear entire cart - FIXED: Proper URL and data structure
const clearCart = async () => {
  if (!state.sessionId) {
    return { success: false, message: 'Session not initialized' };
  }

  try {
    dispatch({ type: CART_ACTIONS.SET_LOADING, payload: true });
    dispatch({ type: CART_ACTIONS.CLEAR_ERROR });

    const response = await axios.delete(`${API_BASE_URL}/api/cart/clear`, {
      data: { sessionId: state.sessionId }
    });

    if (response.data.success) {
      dispatch({ type: CART_ACTIONS.CLEAR_CART });
      return { success: true, message: response.data.message };
    } else {
      dispatch({ type: CART_ACTIONS.SET_ERROR, payload: response.data.message });
      return { success: false, message: response.data.message };
    }
  } catch (error) {
    console.error('Error clearing cart:', error);
    const message = error.response?.data?.message || 'Failed to clear cart';
    dispatch({ type: CART_ACTIONS.SET_ERROR, payload: message });
    return { success: false, message };
  }
};


  // Utility functions
  const getCartItemCount = () => {
    return state.cart.totalItems || 0;
  };

  const getCartTotal = () => {
    return state.cart.totalPrice || 0;
  };

  const isInCart = (productId, size = null, color = null) => {
    return state.cart.items.some(item => 
      item.product?._id === productId && 
      item.size === size && 
      item.color === color
    );
  };

  const getItemQuantity = (productId, size = null, color = null) => {
    const item = state.cart.items.find(item => 
      item.product?._id === productId && 
      item.size === size && 
      item.color === color
    );
    return item ? item.quantity : 0;
  };

  const getCartItem = (productId, size = null, color = null) => {
    return state.cart.items.find(item => 
      item.product?._id === productId && 
      item.size === size && 
      item.color === color
    );
  };

  const isEmpty = () => {
    return !state.cart.items || state.cart.items.length === 0;
  };

  const clearError = () => {
    dispatch({ type: CART_ACTIONS.CLEAR_ERROR });
  };

  // Refresh cart data
  const refreshCart = () => {
    if (state.sessionId) {
      fetchCart(state.sessionId);
    }
  };

  const value = {
    // State
    cart: state.cart,
    loading: state.loading,
    error: state.error,
    sessionId: state.sessionId,
    initialized: state.initialized,
    
    // Actions
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    fetchCart: refreshCart,
    clearError,
    
    // Utilities
    getCartItemCount,
    getCartTotal,
    isInCart,
    getItemQuantity,
    getCartItem,
    isEmpty
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export default CartContext;