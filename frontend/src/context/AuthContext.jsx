// src/context/AuthContext.jsx
import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import api from '../utils/api';

const AuthContext = createContext();

const initialState = {
  user: null,
  token: localStorage.getItem('userToken'),
  isAuthenticated: false,
  loading: true,
  error: null,
};

const authReducer = (state, action) => {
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
  const [state, dispatch] = useReducer(authReducer, initialState);
  const isInitialized = useRef(false);

  // Logout function
  const logout = useCallback(() => {
    localStorage.removeItem('userToken');
    delete axios.defaults.headers.common['Authorization'];
    dispatch({ type: 'LOGOUT' });
  }, []);

  // Initialize authentication
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('userToken');
      
      if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        try {
          const response = await api.get('/api/auth/me');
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
          console.error('Auth initialization error:', error);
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
      initializeAuth();
    }
  }, [logout]);

  // Set up axios interceptor
  useEffect(() => {
    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401 && state.token && isInitialized.current) {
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

      const response = await api.post('/api/auth/login', {
        email,
        password,
      });

      if (response.data.success) {
        const { token, user } = response.data;
        localStorage.setItem('userToken', token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: { user, token },
        });
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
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

      const response = await api.post('/api/auth/register', userData);

      if (response.data.success) {
        dispatch({ type: 'SET_LOADING', payload: false });
        return {
          success: true,
          message: response.data.message,
          email: response.data.data?.email,
        };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      dispatch({ type: 'SET_ERROR', payload: message });
      return { success: false, message };
    }
  };

  const verifyEmail = async (email, otp) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const response = await api.post('/api/auth/verify-email', {
        email,
        otp,
      });

      console.log('Full API Response:', response.data); // Debug log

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

        localStorage.setItem('userToken', token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: { user, token },
        });
        
        return { success: true, message: response.data.message };
      }
    } catch (error) {
      console.error('Verify email error:', error);
      const message = error.response?.data?.message || 'Verification failed';
      dispatch({ type: 'SET_ERROR', payload: message });
      return { success: false, message };
    }
  };

  const resendOTP = async (email, type = 'email_verification') => {
    try {
      const response = await api.post('/api/auth/resend-otp', {
        email,
        type,
      });
      return {
        success: response.data.success,
        message: response.data.message,
      };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to resend OTP';
      return { success: false, message };
    }
  };

  const forgotPassword = async (email) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const response = await api.post('/api/auth/forgot-password', {
        email,
      });
      
      dispatch({ type: 'SET_LOADING', payload: false });
      return {
        success: response.data.success,
        message: response.data.message,
      };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send reset code';
      dispatch({ type: 'SET_ERROR', payload: message });
      return { success: false, message };
    }
  };

  const resetPassword = async (email, otp, newPassword, confirmPassword) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'CLEAR_ERROR' });

      const response = await api.post('/api/auth/reset-password', {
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
      const message = error.response?.data?.message || 'Password reset failed';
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

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
