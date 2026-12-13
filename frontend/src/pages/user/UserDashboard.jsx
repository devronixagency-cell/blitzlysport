// src/pages/user/UserDashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import axios from 'axios';

// Fixed environment variable for Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const UserDashboard = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalSpent: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { user, token, isAuthenticated } = useAuth();
  const location = useLocation();
  const welcomeMessage = location.state?.message;

  useEffect(() => {
    if (isAuthenticated && user && token) {
      fetchDashboardData();
    } else if (!isAuthenticated) {
      setLoading(false);
      setError('Please log in to view your dashboard');
    }
  }, [user, token, isAuthenticated]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      const config = {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      };

      const response = await axios.get(`${API_BASE_URL}/api/user/dashboard-stats`, config);

      if (response.data.success) {
        setStats(response.data.stats);
        setRecentOrders(response.data.recentOrders || []);
      } else {
        throw new Error(response.data.message || 'Failed to fetch dashboard data');
      }
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      if (error.response?.status === 401) {
        setError('Please log in to view your dashboard');
      } else {
        setError(error.response?.data?.message || 'Failed to load dashboard data');
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f59e0b',
      confirmed: '#10b981',
      processing: '#3b82f6',
      shipped: '#6366f1',
      delivered: '#059669',
      cancelled: '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingContainer}>
          <motion.div
            style={styles.spinner}
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <p style={styles.loadingText}>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div style={styles.container}>
        <motion.div 
          style={styles.errorState}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div style={styles.errorIcon}>🔐</div>
          <h1 style={styles.errorTitle}>Access Required</h1>
          <p style={styles.errorText}>Please sign in to access your dashboard</p>
          <Link to="/user/login" style={styles.loginButton}>
            Sign In
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.wrapper}>
        {/* Header */}
        <motion.div 
          style={styles.header}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div style={styles.welcomeSection}>
            <div style={styles.avatarContainer}>
              <div style={styles.avatar}>
                {user?.profilePicture ? (
                  <img 
                    src={`${API_BASE_URL}/${user.profilePicture}`} 
                    alt="Profile" 
                    style={styles.avatarImage}
                  />
                ) : (
                  <span style={styles.avatarText}>
                    {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                  </span>
                )}
              </div>
            </div>
            <div style={styles.welcomeContent}>
              <h1 style={styles.welcomeTitle}>Welcome back, {user?.firstName}!</h1>
              <p style={styles.welcomeSubtitle}>Here's an overview of your account</p>
              {welcomeMessage && (
                <motion.div 
                  style={styles.successMessage}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  {welcomeMessage}
                </motion.div>
              )}
            </div>
          </div>
          <div style={styles.headerActions}>
            <Link to="/shop" style={styles.primaryButton}>
              Continue Shopping
            </Link>
            <Link to="/user/orders" style={styles.secondaryButton}>
              My Orders
            </Link>
          </div>
        </motion.div>

        {/* Error Alert */}
        {error && (
          <motion.div 
            style={styles.errorAlert}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <span>⚠️</span>
            <span>{error}</span>
            <button onClick={fetchDashboardData} style={styles.retryButton}>
              Retry
            </button>
          </motion.div>
        )}

        {/* Stats Grid */}
        <motion.div 
          style={styles.statsSection}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <h2 style={styles.sectionTitle}>Account Statistics</h2>
          <div style={styles.statsGrid}>
            <motion.div 
              style={styles.statCard}
              whileHover={{ y: -5 }}
              transition={{ duration: 0.2 }}
            >
              <div style={styles.statIcon}>📊</div>
              <div style={styles.statValue}>{stats.totalOrders}</div>
              <div style={styles.statLabel}>Total Orders</div>
            </motion.div>
            
            <motion.div 
              style={styles.statCard}
              whileHover={{ y: -5 }}
              transition={{ duration: 0.2 }}
            >
              <div style={styles.statIcon}>⏳</div>
              <div style={styles.statValue}>{stats.pendingOrders}</div>
              <div style={styles.statLabel}>Pending Orders</div>
            </motion.div>
            
            <motion.div 
              style={styles.statCard}
              whileHover={{ y: -5 }}
              transition={{ duration: 0.2 }}
            >
              <div style={styles.statIcon}>✅</div>
              <div style={styles.statValue}>{stats.completedOrders}</div>
              <div style={styles.statLabel}>Completed Orders</div>
            </motion.div>
            
            <motion.div 
              style={styles.statCard}
              whileHover={{ y: -5 }}
              transition={{ duration: 0.2 }}
            >
              <div style={styles.statIcon}>💰</div>
              <div style={styles.statValue}>${stats.totalSpent.toFixed(2)}</div>
              <div style={styles.statLabel}>Total Spent</div>
            </motion.div>
          </div>
        </motion.div>

        {/* Recent Orders */}
        <motion.div 
          style={styles.ordersSection}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>Recent Orders</h2>
              <p style={styles.sectionSubtitle}>Your latest purchase activity</p>
            </div>
            <Link to="/user/orders" style={styles.viewAllLink}>
              View All →
            </Link>
          </div>
          
          {recentOrders.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>🛍️</div>
              <h3 style={styles.emptyTitle}>No orders yet</h3>
              <p style={styles.emptyText}>Start shopping to see your orders here</p>
              <Link to="/shop" style={styles.primaryButton}>
                Start Shopping
              </Link>
            </div>
          ) : (
            <div style={styles.ordersGrid}>
              {recentOrders.map((order, index) => (
                <motion.div 
                  key={order._id} 
                  style={styles.orderCard}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  whileHover={{ y: -3 }}
                >
                  <div style={styles.orderHeader}>
                    <div>
                      <div style={styles.orderNumber}>#{order.orderNumber}</div>
                      <div style={styles.orderDate}>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div 
                      style={{
                        ...styles.orderStatus,
                        backgroundColor: getStatusColor(order.status)
                      }}
                    >
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </div>
                  </div>
                  
                  <div style={styles.orderDetails}>
                    <span style={styles.orderItems}>
                      {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''}
                    </span>
                    <span style={styles.orderTotal}>${(order.total || 0).toFixed(2)}</span>
                  </div>
                  
                  <Link 
                    to={`/user/orders/${order._id}`} 
                    style={styles.viewOrderButton}
                  >
                    View Details
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

// Professional Styles
const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#ffffff',
    fontFamily: '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: '#111827',
  },

  wrapper: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '32px 24px',
  },

  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '24px',
  },

  spinner: {
    width: '48px',
    height: '48px',
    border: '4px solid #f3f4f6',
    borderTop: '4px solid #111827',
    borderRadius: '50%',
  },

  loadingText: {
    fontSize: '16px',
    color: '#6b7280',
    margin: 0,
  },

  errorState: {
    textAlign: 'center',
    padding: '80px 32px',
    maxWidth: '480px',
    margin: '0 auto',
  },

  errorIcon: {
    fontSize: '64px',
    marginBottom: '24px',
  },

  errorTitle: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#111827',
    margin: '0 0 16px 0',
  },

  errorText: {
    fontSize: '16px',
    color: '#6b7280',
    margin: '0 0 32px 0',
    lineHeight: '1.5',
  },

  loginButton: {
    display: 'inline-block',
    backgroundColor: '#111827',
    color: '#ffffff',
    textDecoration: 'none',
    padding: '16px 32px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    transition: 'all 0.2s ease-in-out',
  },

  header: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '32px',
    marginBottom: '32px',
    border: '1px solid #e5e7eb',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
  },

  welcomeSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    marginBottom: '24px',
  },

  avatarContainer: {
    flexShrink: 0,
  },

  avatar: {
    width: '72px',
    height: '72px',
    borderRadius: '12px',
    backgroundColor: '#111827',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  avatarImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },

  avatarText: {
    color: '#ffffff',
    fontSize: '24px',
    fontWeight: '600',
  },

  welcomeContent: {
    flex: 1,
  },

  welcomeTitle: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#111827',
    margin: '0 0 8px 0',
    lineHeight: '1.2',
  },

  welcomeSubtitle: {
    fontSize: '16px',
    color: '#6b7280',
    margin: 0,
    lineHeight: '1.5',
  },

  successMessage: {
    backgroundColor: '#f0f9ff',
    border: '1px solid #0ea5e9',
    color: '#0369a1',
    padding: '12px 16px',
    borderRadius: '8px',
    marginTop: '16px',
    fontSize: '14px',
    fontWeight: '500',
  },

  headerActions: {
    display: 'flex',
    gap: '16px',
  },

  primaryButton: {
    backgroundColor: '#111827',
    color: '#ffffff',
    textDecoration: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.2s ease-in-out',
  },

  secondaryButton: {
    backgroundColor: 'transparent',
    color: '#111827',
    textDecoration: 'none',
    padding: '12px 24px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    border: '1px solid #e5e7eb',
    transition: 'all 0.2s ease-in-out',
  },

  errorAlert: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#dc2626',
    padding: '16px',
    borderRadius: '8px',
    marginBottom: '24px',
    fontSize: '14px',
  },

  retryButton: {
    backgroundColor: '#dc2626',
    color: '#ffffff',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    marginLeft: 'auto',
  },

  statsSection: {
    marginBottom: '48px',
  },

  sectionTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#111827',
    margin: '0 0 24px 0',
  },

  sectionSubtitle: {
    fontSize: '14px',
    color: '#6b7280',
    margin: 0,
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '24px',
  },

  statCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    padding: '24px',
    textAlign: 'center',
    transition: 'all 0.2s ease-in-out',
    cursor: 'default',
  },

  statIcon: {
    fontSize: '32px',
    marginBottom: '16px',
  },

  statValue: {
    fontSize: '36px',
    fontWeight: '700',
    color: '#111827',
    margin: '0 0 8px 0',
    lineHeight: '1',
  },

  statLabel: {
    fontSize: '14px',
    color: '#6b7280',
    fontWeight: '500',
    margin: 0,
  },

  ordersSection: {
    backgroundColor: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    overflow: 'hidden',
  },

  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px 32px',
    borderBottom: '1px solid #e5e7eb',
  },

  viewAllLink: {
    color: '#111827',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'color 0.2s ease-in-out',
  },

  emptyState: {
    textAlign: 'center',
    padding: '64px 32px',
  },

  emptyIcon: {
    fontSize: '48px',
    marginBottom: '24px',
  },

  emptyTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#111827',
    margin: '0 0 8px 0',
  },

  emptyText: {
    fontSize: '16px',
    color: '#6b7280',
    margin: '0 0 32px 0',
    lineHeight: '1.5',
  },

  ordersGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '24px',
    padding: '32px',
  },

  orderCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '20px',
    transition: 'all 0.2s ease-in-out',
  },

  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px',
  },

  orderNumber: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#111827',
    marginBottom: '4px',
  },

  orderDate: {
    fontSize: '14px',
    color: '#6b7280',
  },

  orderStatus: {
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    color: '#ffffff',
  },

  orderDetails: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    padding: '12px',
    backgroundColor: '#f9fafb',
    borderRadius: '6px',
  },

  orderItems: {
    fontSize: '14px',
    color: '#6b7280',
  },

  orderTotal: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#111827',
  },

  viewOrderButton: {
    display: 'block',
    width: '100%',
    backgroundColor: '#111827',
    color: '#ffffff',
    textDecoration: 'none',
    padding: '12px',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '600',
    textAlign: 'center',
    transition: 'all 0.2s ease-in-out',
  },

  // Responsive styles
  '@media (max-width: 768px)': {
    wrapper: {
      padding: '24px 16px',
    },
    
    header: {
      padding: '24px',
    },

    welcomeSection: {
      flexDirection: 'column',
      textAlign: 'center',
      gap: '16px',
    },

    welcomeTitle: {
      fontSize: '28px',
    },

    headerActions: {
      flexDirection: 'column',
      width: '100%',
    },

    primaryButton: {
      textAlign: 'center',
    },

    secondaryButton: {
      textAlign: 'center',
    },

    statsGrid: {
      gridTemplateColumns: '1fr',
      gap: '16px',
    },

    sectionHeader: {
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: '16px',
      padding: '20px 24px',
    },

    ordersGrid: {
      gridTemplateColumns: '1fr',
      padding: '24px',
      gap: '16px',
    },

    emptyState: {
      padding: '48px 24px',
    },
  },
};

export default UserDashboard;