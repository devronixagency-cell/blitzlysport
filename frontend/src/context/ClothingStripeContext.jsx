// src/context/ClothingStripeContext.jsx
import React, { createContext, useContext, useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import axios from 'axios';
import CLOTHING_API_ENDPOINTS from '../clothingadmin/config/clothingapi';

// ✅ Fixed: Use import.meta.env instead of process.env for Vite
const clothingStripePromise = loadStripe(
  import.meta.env.VITE_CLOTHING_STRIPE_PUBLISHABLE_KEY || 
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ||
  'pk_test_your_default_key_here'
);

const ClothingStripeContext = createContext();

export const useClothingStripe = () => {
  const context = useContext(ClothingStripeContext);
  if (!context) {
    throw new Error('useClothingStripe must be used within a ClothingStripeProvider');
  }
  return context;
};

// Also export as useStripe for compatibility
export const useStripe = useClothingStripe;

export const ClothingStripeProvider = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [paymentIntent, setPaymentIntent] = useState(null);

  // Create payment intent for clothing orders
const createClothingPaymentIntent = async (orderData) => {
  try {
    setLoading(true);
    setError(null);

    const response = await axios.post(
      CLOTHING_API_ENDPOINTS.STRIPE_CREATE_PAYMENT_INTENT,
      {
        ...orderData,
        currency: 'usd',
        metadata: {
          uType: 'clothing',
          ...orderData.metadata,
        }
      }
    );

    if (response.data.success) {
      setPaymentIntent(response.data.paymentIntent);
      return {
        success: true,
        clientSecret: response.data.clientSecret,
        paymentIntent: response.data.paymentIntent,
      };
    } else {
      throw new Error(response.data.message || 'Failed to create payment intent');
    }
  } catch (error) {
    const errorMessage = error.response?.data?.message || error.message || 'Payment setup failed';
    setError(errorMessage);
    return {
      success: false,
      error: errorMessage,
    };
  } finally {
    setLoading(false);
  }
};


  // Confirm payment for clothing orders
  const confirmClothingPayment = async (paymentIntentId, paymentMethodId) => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.post(
        CLOTHING_API_ENDPOINTS.STRIPE_CONFIRM_PAYMENT,
        {
          paymentIntentId,
          paymentMethodId
        }
      );

      if (response.data.success) {
        return {
          success: true,
          paymentIntent: response.data.paymentIntent,
          order: response.data.order
        };
      } else {
        throw new Error(response.data.message || 'Payment confirmation failed');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Payment confirmation failed';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };

  // Process clothing subscription payment
  const processClothingSubscription = async (subscriptionData) => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.post(
        `${CLOTHING_API_ENDPOINTS.STRIPE_CREATE_PAYMENT_INTENT}/subscription`,
        {
          ...subscriptionData,
          type: 'clothing_subscription'
        }
      );

      if (response.data.success) {
        return {
          success: true,
          subscription: response.data.subscription,
          clientSecret: response.data.clientSecret
        };
      } else {
        throw new Error(response.data.message || 'Subscription setup failed');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Subscription setup failed';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };

  // Refund clothing order
  const refundClothingOrder = async (paymentIntentId, amount = null) => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.post(
        `${CLOTHING_API_ENDPOINTS.STRIPE_CREATE_PAYMENT_INTENT}/refund`,
        {
          paymentIntentId,
          amount, // null for full refund
          reason: 'requested_by_customer'
        }
      );

      if (response.data.success) {
        return {
          success: true,
          refund: response.data.refund
        };
      } else {
        throw new Error(response.data.message || 'Refund failed');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Refund failed';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };

  // Get payment methods for clothing customers
  const getClothingPaymentMethods = async (customerId) => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(
        `${CLOTHING_API_ENDPOINTS.STRIPE_CREATE_PAYMENT_INTENT}/payment-methods/${customerId}`
      );

      if (response.data.success) {
        return {
          success: true,
          paymentMethods: response.data.paymentMethods
        };
      } else {
        throw new Error(response.data.message || 'Failed to fetch payment methods');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch payment methods';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };

  // Clear error
  const clearError = () => {
    setError(null);
  };

  // Calculate clothing-specific fees (shipping, tax, etc.)
  const calculateClothingFees = (subtotal, shippingAddress = {}, items = []) => {
    const taxRate = 0.08; // 8% tax rate for clothing
    const freeShippingThreshold = 75; // Free shipping over $75 for clothing
    
    let shippingFee = subtotal >= freeShippingThreshold ? 0 : 9.99;
    let tax = subtotal * taxRate;
    
    // Express shipping option for clothing
    const expressShippingFee = 19.99;
    
    return {
      subtotal: Number(subtotal) || 0,
      shippingFee: Number(shippingFee) || 0,
      expressShippingFee: Number(expressShippingFee) || 0,
      tax: Math.round(tax * 100) / 100,
      total: Math.round((subtotal + shippingFee + tax) * 100) / 100
    };
  };

  const value = {
    // Stripe instance
    stripePromise: clothingStripePromise,
    
    // State
    loading,
    error,
    paymentIntent,
    
    // Payment functions
    createPaymentIntent: createClothingPaymentIntent,
    confirmPayment: confirmClothingPayment,
    processSubscription: processClothingSubscription,
    refundOrder: refundClothingOrder,
    getPaymentMethods: getClothingPaymentMethods,
    
    // Helper functions
    calculateFees: calculateClothingFees,
    clearError,
    
    // Legacy support
    createClothingPaymentIntent,
    confirmClothingPayment
  };

  return (
    <ClothingStripeContext.Provider value={value}>
      {children}
    </ClothingStripeContext.Provider>
  );
};

// Default export
export default ClothingStripeContext;
