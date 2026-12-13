import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const ClothingDashboardHome = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalRevenue: 0,
    activeProducts: 0,
    featuredProducts: 0,
    recentOrders: [],
    recentProducts: [],
    monthlySales: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const token = localStorage.getItem('clothingAdminToken');
      
      if (!token) {
        navigate('/clothing-admin/login');
        return;
      }

      console.log('Fetching dashboard data...');
      
      // Try to fetch from both endpoints for better compatibility
      let response;
      try {
        response = await axios.get(`${API_BASE_URL}/api/clothing-admin/dashboard/overview`, {
          headers: {
            Authorization: `Bearer ${token}`
          },
          timeout: 10000
        });
      } catch (overviewError) {
        console.warn('Overview endpoint failed, trying stats endpoint:', overviewError.message);
        // Fallback to stats endpoint
        response = await axios.get(`${API_BASE_URL}/api/clothing-admin/dashboard/stats`, {
          headers: {
            Authorization: `Bearer ${token}`
          },
          timeout: 10000
        });
      }

      console.log('Dashboard response:', response.data);

      if (response.data.success) {
        // Handle different response structures
        const data = response.data.data || response.data.stats || response.data;
        
        // Ensure all required fields exist with default values
        const processedStats = {
          totalProducts: data.totalProducts || 0,
          totalOrders: data.totalOrders || 0,
          totalCustomers: data.totalCustomers || 0,
          totalRevenue: data.totalRevenue || 0,
          activeProducts: data.activeProducts || 0,
          featuredProducts: data.featuredProducts || 0,
          recentOrders: Array.isArray(data.recentOrders) ? data.recentOrders : [],
          recentProducts: Array.isArray(data.recentProducts) ? data.recentProducts : [],
          monthlySales: Array.isArray(data.monthlySales) ? data.monthlySales : []
        };
        
        console.log('Processed stats:', processedStats);
        setStats(processedStats);
      } else {
        throw new Error(response.data.message || 'Failed to fetch dashboard data');
      }
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      
      if (error.response?.status === 401) {
        localStorage.removeItem('clothingAdminToken');
        navigate('/clothing-admin/login');
      } else {
        setError(error.message || 'Failed to load dashboard data');
        // Keep default stats on error
        setStats(prevStats => ({
          totalProducts: 0,
          totalOrders: 0,
          totalCustomers: 0,
          totalRevenue: 0,
          activeProducts: 0,
          featuredProducts: 0,
          recentOrders: [],
          recentProducts: [],
          monthlySales: [],
          ...prevStats
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  // Render loading state
  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>Loading fashion dashboard overview...</p>
      </div>
    );
  }

  // Render error state with retry option
  if (error) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorIcon}>⚠️</div>
        <h3>Error Loading Dashboard</h3>
        <p>{error}</p>
        <div style={styles.errorActions}>
          <button onClick={fetchDashboardData} style={styles.retryButton}>
            🔄 Retry
          </button>
          <button onClick={() => navigate('/clothing-admin/dashboard')} style={styles.backButton}>
            🏠 Back to Main Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Ensure stats object exists and has default values before using
  const safeStats = {
    totalProducts: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalRevenue: 0,
    activeProducts: 0,
    featuredProducts: 0,
    recentOrders: [],
    recentProducts: [],
    monthlySales: [],
    ...stats // Override with actual stats if they exist
  };

  const overviewCards = [
    {
      title: 'Fashion Products',
      value: safeStats.totalProducts || 0,
      icon: '👔',
      color: '#3b82f6',
      bgColor: '#eff6ff',
      description: 'Total fashion items',
      link: '/clothing-admin/products'
    },
    {
      title: 'Customer Orders',
      value: safeStats.totalOrders || 0,
      icon: '🛍️',
      color: '#8b5cf6',
      bgColor: '#f5f3ff',
      description: 'Total orders received',
      link: '/clothing-admin/orders'
    },
    {
      title: 'Fashion Customers',
      value: safeStats.totalCustomers || 0,
      icon: '👥',
      color: '#10b981',
      bgColor: '#ecfdf5',
      description: 'Registered users',
      link: '/clothing-admin/customers'
    },
    {
      title: 'Total Revenue',
      value: `$${(safeStats.totalRevenue || 0).toLocaleString()}`,
      icon: '💰',
      color: '#f59e0b',
      bgColor: '#fffbeb',
      description: 'Fashion sales revenue',
      link: '/clothing-admin/analytics'
    }
  ];

  const quickAccessItems = [
    { title: 'Manage Fashion Categories', icon: '🏷️', path: '/clothing-admin/categories', color: '#8b5cf6' },
    { title: 'Add New Product', icon: '➕', path: '/clothing-admin/products', color: '#3b82f6' },
    { title: 'View All Orders', icon: '📋', path: '/clothing-admin/orders', color: '#10b981' },
   
  ];

  return (
    <div style={styles.container}>
      {/* Header Section */}
      <div style={styles.headerSection}>
        <div style={styles.headerContent}>
          <h1 style={styles.mainTitle}>BLITZLY Clothing Panel</h1>
          <p style={styles.mainSubtitle}>Complete dashboard for your clothing business management</p>
        </div>
        <div style={styles.headerActions}>
          <button 
            onClick={fetchDashboardData}
            style={styles.refreshButton}
            title="Refresh Data"
          >
            <span style={styles.buttonIcon}>🔄</span>
            Refresh
          </button>
          <button 
            onClick={() => navigate('/clothing-admin/products')}
            style={styles.primaryButton}
          >
            <span style={styles.buttonIcon}>➕</span>
            Add New Product
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div style={styles.statsContainer}>
        <h2 style={styles.sectionTitle}>📊 Business Statistics</h2>
        <div style={styles.statsGrid}>
          {overviewCards.map((card, index) => (
            <div 
              key={index} 
              style={styles.overviewCard}
              onClick={() => navigate(card.link)}
            >
              <div style={styles.cardHeader}>
                <div style={{...styles.cardIcon, backgroundColor: card.bgColor, color: card.color}}>
                  {card.icon}
                </div>
                <div style={styles.cardTrend}>
                  <span style={styles.trendPositive}>↗️ +5%</span>
                </div>
              </div>
              <div style={styles.cardContent}>
                <h3 style={styles.cardValue}>{card.value}</h3>
                <p style={styles.cardTitle}>{card.title}</p>
                <span style={styles.cardDescription}>{card.description}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Access Grid */}
      <div style={styles.quickAccessContainer}>
        <h2 style={styles.sectionTitle}>🚀 Quick Access</h2>
        <div style={styles.quickAccessGrid}>
          {quickAccessItems.map((item, index) => (
            <Link
              key={index}
              to={item.path}
              style={{...styles.quickAccessCard, borderTop: `4px solid ${item.color}`}}
            >
              <div style={styles.quickAccessHeader}>
                <div style={{...styles.quickAccessIcon, color: item.color}}>
                  {item.icon}
                </div>
                <div style={styles.quickAccessArrow}>→</div>
              </div>
              <h3 style={styles.quickAccessTitle}>{item.title}</h3>
            </Link>
          ))}
        </div>
      </div>

      {/* Management Sections */}
      <div style={styles.managementGrid}>
        {/* Recent Orders */}
        <div style={styles.managementSection}>
          <div style={styles.managementHeader}>
            <h3 style={styles.managementTitle}>
              <span style={styles.managementIcon}>🛍️</span>
              Recent Orders
            </h3>
            <Link to="/clothing-admin/orders" style={styles.viewAllLink}>View All</Link>
          </div>
          <div style={styles.recentOrdersList}>
            {safeStats.recentOrders && safeStats.recentOrders.length > 0 ? (
              safeStats.recentOrders.slice(0, 5).map((order, index) => (
                <div key={order._id || index} style={styles.orderItem}>
                  <div style={styles.orderInfo}>
                    <div style={styles.orderNumber}>#{order.orderNumber || `ORDER-${index + 1}`}</div>
                    <div style={styles.orderCustomer}>{order.customerEmail || 'N/A'}</div>
                  </div>
                  <div style={styles.orderDetails}>
                    <div style={styles.orderAmount}>${(order.total || 0).toFixed(2)}</div>
                    <div style={{
                      ...styles.orderStatus,
                      backgroundColor: getStatusColor(order.status || 'pending'),
                      color: '#ffffff'
                    }}>
                      {order.status || 'pending'}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div style={styles.noData}>
                <div style={styles.noDataIcon}>📋</div>
                <p>No recent orders</p>
                <button 
                  onClick={() => navigate('/clothing-admin/orders')}
                  style={styles.noDataButton}
                >
                  View All Orders
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Recent Products */}
        <div style={styles.managementSection}>
          <div style={styles.managementHeader}>
            <h3 style={styles.managementTitle}>
              <span style={styles.managementIcon}>👔</span>
              Recent Products
            </h3>
            <Link to="/clothing-admin/products" style={styles.viewAllLink}>View All</Link>
          </div>
          <div style={styles.recentProductsList}>
            {safeStats.recentProducts && safeStats.recentProducts.length > 0 ? (
              safeStats.recentProducts.slice(0, 5).map((product, index) => (
                <div key={product._id || index} style={styles.productItem}>
                  <div style={styles.productImage}>
                    {product.images?.main ? (
                      <img 
                        src={product.images.main.startsWith('http') ? product.images.main : `${API_BASE_URL}/${product.images.main}`}
                        alt={product.title}
                        style={styles.productImg}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.parentNode.innerHTML = '<div style="font-size: 16px; color: #9ca3af;">📦</div>';
                        }}
                      />
                    ) : (
                      <div style={styles.productPlaceholder}>📦</div>
                    )}
                  </div>
                  <div style={styles.productInfo}>
                    <div style={styles.productTitle}>{product.title || 'Untitled Product'}</div>
                    <div style={styles.productCategory}>{product.category?.name || 'No Category'}</div>
                  </div>
                  <div style={styles.productPrice}>${(product.price || 0).toFixed(2)}</div>
                </div>
              ))
            ) : (
              <div style={styles.noData}>
                <div style={styles.noDataIcon}>👔</div>
                <p>No recent products</p>
                <button 
                  onClick={() => navigate('/clothing-admin/products')}
                  style={styles.noDataButton}
                >
                  Add Product
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div style={styles.performanceSection}>
        <h2 style={styles.sectionTitle}>📈 Performance Metrics</h2>
        <div style={styles.metricsGrid}>
          <div style={styles.metricCard}>
            <div style={styles.metricHeader}>
              <span style={styles.metricIcon}>✅</span>
              <h4 style={styles.metricTitle}>Active Products</h4>
            </div>
            <div style={styles.metricValue}>{safeStats.activeProducts || 0}</div>
            <div style={styles.metricTrend}>Currently visible</div>
          </div>
          <div style={styles.metricCard}>
            <div style={styles.metricHeader}>
              <span style={styles.metricIcon}>⭐</span>
              <h4 style={styles.metricTitle}>Featured Products</h4>
            </div>
            <div style={styles.metricValue}>{safeStats.featuredProducts || 0}</div>
            <div style={styles.metricTrend}>Homepage highlights</div>
          </div>
          <div style={styles.metricCard}>
            <div style={styles.metricHeader}>
              <span style={styles.metricIcon}>📊</span>
              <h4 style={styles.metricTitle}>Avg Order Value</h4>
            </div>
            <div style={styles.metricValue}>
              ${safeStats.totalOrders > 0 ? (safeStats.totalRevenue / safeStats.totalOrders).toFixed(2) : '0.00'}
            </div>
            <div style={styles.metricTrend}>Per order average</div>
          </div>
          <div style={styles.metricCard}>
            <div style={styles.metricHeader}>
              <span style={styles.metricIcon}>👥</span>
              <h4 style={styles.metricTitle}>Customer Growth</h4>
            </div>
            <div style={styles.metricValue}>+12%</div>
            <div style={styles.metricTrend}>This month</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper functions
const getStatusColor = (status) => {
  const colors = {
    pending: '#f59e0b',
    confirmed: '#3b82f6',
    shipped: '#8b5cf6',
    delivered: '#10b981',
    cancelled: '#ef4444'
  };
  return colors[status] || '#6b7280';
};

const styles = {
  container: {
    padding: '0',
    backgroundColor: '#f8fafc'
  },

  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '400px',
    gap: '20px',
    color: '#666666'
  },

  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #e5e7eb',
    borderTop: '4px solid #667eea',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },

  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '400px',
    gap: '20px',
    textAlign: 'center',
    padding: '40px',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    margin: '20px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
  },

  errorIcon: {
    fontSize: '48px'
  },

  errorActions: {
    display: 'flex',
    gap: '12px',
    marginTop: '20px'
  },

  retryButton: {
    padding: '12px 24px',
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'background-color 0.2s'
  },

  backButton: {
    padding: '12px 24px',
    backgroundColor: '#6b7280',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'background-color 0.2s'
  },

  headerSection: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '32px',
    padding: '24px',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    border: '1px solid #e5e7eb'
  },

  headerContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },

  mainTitle: {
    margin: 0,
    fontSize: '32px',
    fontWeight: '800',
    color: '#1a1a1a',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    lineHeight: '1.2'
  },

  mainSubtitle: {
    margin: 0,
    fontSize: '16px',
    color: '#666666'
  },

  headerActions: {
    display: 'flex',
    gap: '12px'
  },

  refreshButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '14px 20px',
    backgroundColor: '#f8fafc',
    color: '#374151',
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },

  primaryButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '14px 24px',
    backgroundColor: '#1a1a1a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },

  buttonIcon: {
    fontSize: '16px'
  },

  sectionTitle: {
    margin: '0 0 24px 0',
    fontSize: '24px',
    fontWeight: '700',
    color: '#1a1a1a'
  },

  statsContainer: {
    marginBottom: '32px'
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '24px'
  },

  overviewCard: {
    padding: '24px',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
    border: '1px solid #e5e7eb',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    cursor: 'pointer'
  },

  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px'
  },

  cardIcon: {
    width: '56px',
    height: '56px',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '26px',
    fontWeight: '600'
  },

  cardTrend: {
    display: 'flex',
    alignItems: 'center'
  },

  trendPositive: {
    fontSize: '14px',
    color: '#10b981',
    fontWeight: '600',
    padding: '4px 8px',
    backgroundColor: '#ecfdf5',
    borderRadius: '8px'
  },

  cardContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },

  cardValue: {
    margin: 0,
    fontSize: '36px',
    fontWeight: '900',
    color: '#1a1a1a',
    lineHeight: '1'
  },

  cardTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: '600',
    color: '#374151'
  },

  cardDescription: {
    fontSize: '14px',
    color: '#6b7280'
  },

  quickAccessContainer: {
    marginBottom: '32px'
  },

  quickAccessGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '20px'
  },

  quickAccessCard: {
    display: 'block',
    padding: '24px',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    textDecoration: 'none',
    color: 'inherit',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    border: '1px solid #e5e7eb',
    transition: 'all 0.3s ease'
  },

  quickAccessHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px'
  },

  quickAccessIcon: {
    fontSize: '32px',
    fontWeight: '600'
  },

  quickAccessArrow: {
    fontSize: '20px',
    color: '#d1d5db',
    transition: 'all 0.3s ease'
  },

  quickAccessTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: '600',
    color: '#1a1a1a'
  },

  managementGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '24px',
    marginBottom: '32px'
  },

  managementSection: {
    padding: '24px',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    border: '1px solid #e5e7eb'
  },

  managementHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    paddingBottom: '16px',
    borderBottom: '1px solid #f3f4f6'
  },

  managementTitle: {
    margin: 0,
    fontSize: '20px',
    fontWeight: '700',
    color: '#1a1a1a',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },

  managementIcon: {
    fontSize: '20px'
  },

  viewAllLink: {
    fontSize: '14px',
    color: '#667eea',
    textDecoration: 'none',
    fontWeight: '600',
    padding: '8px 16px',
    borderRadius: '8px',
    transition: 'background-color 0.2s ease'
  },

  recentOrdersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },

  orderItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    backgroundColor: '#f8fafc',
    borderRadius: '10px'
  },

  orderInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },

  orderNumber: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1a1a1a'
  },

  orderCustomer: {
    fontSize: '12px',
    color: '#6b7280'
  },

  orderDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    alignItems: 'flex-end'
  },

  orderAmount: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1a1a1a'
  },

  orderStatus: {
    fontSize: '10px',
    fontWeight: '500',
    padding: '2px 6px',
    borderRadius: '4px',
    textTransform: 'uppercase'
  },

  recentProductsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },

  productItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    backgroundColor: '#f8fafc',
    borderRadius: '10px'
  },

  productImage: {
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    overflow: 'hidden',
    backgroundColor: '#e5e7eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },

  productImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },

  productPlaceholder: {
    fontSize: '16px',
    color: '#9ca3af'
  },

  productInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },

  productTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1a1a1a'
  },

  productCategory: {
    fontSize: '12px',
    color: '#6b7280'
  },

  productPrice: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1a1a1a'
  },

  noData: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px',
    color: '#9ca3af',
    gap: '16px'
  },

  noDataIcon: {
    fontSize: '48px'
  },

  noDataButton: {
    padding: '8px 16px',
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500'
  },

  performanceSection: {
    marginBottom: '32px'
  },

  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px'
  },

  metricCard: {
    padding: '20px',
    backgroundColor: '#ffffff',
    borderRadius: '14px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
    border: '1px solid #e5e7eb'
  },

  metricHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px'
  },

  metricIcon: {
    fontSize: '20px'
  },

  metricTitle: {
    margin: 0,
    fontSize: '16px',
    fontWeight: '600',
    color: '#374151'
  },

  metricValue: {
    fontSize: '28px',
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: '4px'
  },

  metricTrend: {
    fontSize: '13px',
    color: '#6b7280',
    fontWeight: '500'
  }
};

// Add CSS animation
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);

export default ClothingDashboardHome;