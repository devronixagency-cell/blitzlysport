// src/context/ClothingAuthContext.jsx
import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import CLOTHING_API_ENDPOINTS from '../clothingadmin/config/clothingapi';

const ClothingAuthContext = createContext();

const initialState = {
  user: null,
  token: localStorage.getItem('clothingUserToken'),
  isAuthenticated: false,
  loading: true,
  error: null,
};

const clothingAuthReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload,
      };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        error: null,
      };
    case 'LOGOUT':
      return {
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        loading: false,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(clothingAuthReducer, initialState);
  const isInitialized = useRef(false);

  // Logout function
  const logout = useCallback(() => {
    localStorage.removeItem('clothingUserToken');
    // Clear clothing-specific axios headers
    delete axios.defaults.headers.common['X-Clothing-Authorization'];
    dispatch({ type: 'LOGOUT' });
  }, []);

  // Initialize authentication
  useEffect(() => {
    const initializeClothingAuth = async () => {
      const token = localStorage.getItem('clothingUserToken');
      
      if (token) {
        axios.defaults.headers.common['X-Clothing-Authorization'] = `Bearer ${token}`;
        
        try {
          const response = await axios.get(CLOTHING_API_ENDPOINTS.USER_PROFILE, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          if (response.data.success) {
            dispatch({
              type: 'LOGIN_SUCCESS',
              payload: {
                user: response.data.user,
                token: token,
              },
            });
          } else {
            logout();
          }
        } catch (error) {
          console.error('Clothing auth initialization error:', error);
          if (error.response?.status === 401) {
            logout();
          } else {
            dispatch({ type: 'SET_LOADING', payload: false });
          }
        }
      } else {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
      
      isInitialized.current = true;
    };

    if (!isInitialized.current) {
      initializeClothingAuth();
    }
  }, [logout]);

  // Set up axios interceptor for clothing API
  useEffect(() => {
    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        // Only handle clothing API unauthorized errors
        if (
          error.response?.status === 401 && 
          state.token && 
          isInitialized.current &&
          error.config?.url?.includes('/api/clothing')
        ) {
          logout();
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [logout, state.token]);

  const login = async (email, password) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const response = await axios.post(CLOTHING_API_ENDPOINTS.USER_LOGIN, {
        email,
        password,
      });

      if (response.data.success) {
        const { token, user } = response.data;
        localStorage.setItem('clothingUserToken', token);
        axios.defaults.headers.common['X-Clothing-Authorization'] = `Bearer ${token}`;
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: { user, token },
        });
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Clothing login failed';
      dispatch({ type: 'SET_ERROR', payload: message });
      return {
        success: false,
        message,
        requiresVerification: error.response?.data?.requiresVerification,
        email: error.response?.data?.email,
      };
    }
  };

  const register = async (userData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const response = await axios.post(CLOTHING_API_ENDPOINTS.USER_SIGNUP, userData);

      if (response.data.success) {
        dispatch({ type: 'SET_LOADING', payload: false });
        return {
          success: true,
          message: response.data.message,
          email: response.data.data?.email,
        };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Clothing registration failed';
      dispatch({ type: 'SET_ERROR', payload: message });
      return { success: false, message };
    }
  };

  const verifyEmail = async (email, otp) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const response = await axios.post(CLOTHING_API_ENDPOINTS.USER_VERIFY_EMAIL, {
        email,
        otp,
      });

      console.log('Full Clothing API Response:', response.data); // Debug log

      if (response.data.success) {
        // Handle both possible data structures
        let user, token;
        
        if (response.data.data) {
          // New structure with nested data
          user = response.data.data.user;
          token = response.data.data.token;
        } else {
          // Fallback for direct structure
          user = response.data.user;
          token = response.data.token;
        }

        if (!user || !token) {
          throw new Error('Invalid response structure: missing user or token');
        }

        localStorage.setItem('clothingUserToken', token);
        axios.defaults.headers.common['X-Clothing-Authorization'] = `Bearer ${token}`;
        
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: { user, token },
        });
        
        return { success: true, message: response.data.message };
      }
    } catch (error) {
      console.error('Clothing verify email error:', error);
      const message = error.response?.data?.message || 'Clothing verification failed';
      dispatch({ type: 'SET_ERROR', payload: message });
      return { success: false, message };
    }
  };

  const resendOTP = async (email, type = 'email_verification') => {
    try {
      // Create a resend OTP endpoint for clothing
      const response = await axios.post(`${CLOTHING_API_ENDPOINTS.USER_VERIFY_EMAIL}/resend`, {
        email,
        type,
      });
      return {
        success: response.data.success,
        message: response.data.message,
      };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to resend clothing OTP';
      return { success: false, message };
    }
  };

  const forgotPassword = async (email) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const response = await axios.post(CLOTHING_API_ENDPOINTS.USER_FORGOT_PASSWORD, {
        email,
      });
      
      dispatch({ type: 'SET_LOADING', payload: false });
      return {
        success: response.data.success,
        message: response.data.message,
      };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send clothing reset code';
      dispatch({ type: 'SET_ERROR', payload: message });
      return { success: false, message };
    }
  };

  const resetPassword = async (email, otp, newPassword, confirmPassword) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const response = await axios.post(CLOTHING_API_ENDPOINTS.USER_RESET_PASSWORD, {
        email,
        otp,
        newPassword,
        confirmPassword,
      });
      
      dispatch({ type: 'SET_LOADING', payload: false });
      return {
        success: response.data.success,
        message: response.data.message,
      };
    } catch (error) {
      const message = error.response?.data?.message || 'Clothing password reset failed';
      dispatch({ type: 'SET_ERROR', payload: message });
      return { success: false, message };
    }
  };

  const updateUser = useCallback((userData) => {
    dispatch({ type: 'UPDATE_USER', payload: userData });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const value = {
    ...state,
    login,
    register,
    verifyEmail,
    resendOTP,
    forgotPassword,
    resetPassword,
    logout,
    updateUser,
    clearError,
  };

  return <ClothingAuthContext.Provider value={value}>{children}</ClothingAuthContext.Provider>;
};

export const useClothingAuth = () => {
  const context = useContext(ClothingAuthContext);
  if (!context) {
    throw new Error('useClothingAuth must be used within a ClothingAuthProvider');
  }
  return context;
};

// Also export as useAuth for compatibility with ClothingNavbar
export const useAuth = useClothingAuth;

export default ClothingAuthContext;
