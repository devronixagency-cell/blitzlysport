// src/pages/user/UserOrders.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

// Fixed environment variable for Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const UserOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const { user, token, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Enhanced getImageUrl function for order items
  const getImageUrl = (item) => {
    try {
      if (!item) return '/placeholder-image.jpg';

      let imageSource = null;
      
      // Check different possible image locations
      if (item.product && item.product.images && item.product.images.main) {
        imageSource = item.product.images.main;
      } else if (item.images && item.images.main) {
        imageSource = item.images.main;
      } else if (item.image) {
        imageSource = item.image;
      } else if (item.productImage) {
        imageSource = item.productImage;
      } else if (item.mainImage) {
        imageSource = item.mainImage;
      }

      if (!imageSource) return '/placeholder-image.jpg';

      // Handle Cloudinary format (object with url property)
      if (typeof imageSource === 'object' && imageSource.url) {
        return imageSource.url;
      }
      
      // Handle direct string URL
      if (typeof imageSource === 'string') {
        // If it's already a complete URL
        if (imageSource.startsWith('http://') || imageSource.startsWith('https://')) {
          return imageSource;
        }
        
        // If it's a Cloudinary URL without protocol
        if (imageSource.includes('cloudinary.com') || imageSource.includes('res.cloudinary.com')) {
          return imageSource.startsWith('//') ? `https:${imageSource}` : imageSource;
        }
        
        // If it's a local file path
        if (imageSource.startsWith('uploads/')) {
          const baseUrl = process.env.NODE_ENV === 'production' ? `${API_BASE_URL}` : 'http://localhost:5001';
          return `${baseUrl}/${imageSource}`;
        }
        
        // If it's just a filename
        const baseUrl = process.env.NODE_ENV === 'production' ? `${API_BASE_URL}` : 'http://localhost:5001';
        return `${baseUrl}/uploads/products/${imageSource}`;
      }
      
      return '/placeholder-image.jpg';
      
    } catch (error) {
      console.error('Error getting image URL:', error);
      return '/placeholder-image.jpg';
    }
  };

  // Styles object for internal CSS
  const styles = {
    container: {
      minHeight: '100vh',
      backgroundColor: '#ffffff',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      paddingTop: '2rem',
      paddingBottom: '4rem'
    },
    
    wrapper: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '0 1.5rem'
    },

    heroSection: {
      background: 'white',
      borderRadius: '24px',
      padding: '3rem 2rem',
      marginBottom: '3rem',
      color: 'white',
      position: 'relative',
      overflow: 'hidden',
      border: '1px solid black'
    },

    heroPattern: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundImage: `
        radial-gradient(circle at 25% 25%, rgba(255,255,255,0.1) 0%, transparent 50%),
        radial-gradient(circle at 75% 75%, rgba(255,255,255,0.05) 0%, transparent 50%)
      `,
      pointerEvents: 'none'
    },

    heroContent: {
      position: 'relative',
      zIndex: 2
    },

    breadcrumb: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontSize: '0.875rem',
      marginBottom: '1rem',
      opacity: 0.8
    },

    breadcrumbLink: {
      color: 'black',
      textDecoration: 'none',
      transition: 'color 0.2s',
      ':hover': {
        color: 'white'
      }
    },

    heroTitle: {
      fontSize: 'clamp(2rem, 4vw, 3.5rem)',
      fontWeight: '800',
      margin: 0,
      letterSpacing: '-0.02em',
      lineHeight: '1.1',
      color: 'black'
    },

    heroSubtitle: {
      fontSize: '1.125rem',
      opacity: 0.9,
      margin: '0.5rem 0 0 0',
      fontWeight: '400',
      color: 'black'
    },

    statsContainer: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '2rem',
      marginTop: '2rem'
    },

    statItem: {
      textAlign: 'center',
      color: 'black',
    },

    statNumber: {
      fontSize: '3rem',
      fontWeight: '700',
      color: 'black',
      display: 'block'
    },

    statLabel: {
      fontSize: '1.4rem',
      fontWeight: '500',
      marginTop: '0.25rem',
      color: 'black'
    },

    filtersSection: {
      backgroundColor: '#f8f9fa',
      borderRadius: '16px',
      padding: '1.5rem',
      marginBottom: '2rem',
      border: '1px solid black'
    },

    filterTitle: {
      fontSize: '1.125rem',
      fontWeight: '600',
      marginBottom: '1rem',
      color: '#1a1a1a'
    },

    filterSelect: {
      width: '100%',
      maxWidth: '300px',
      padding: '0.75rem 1rem',
      borderRadius: '12px',
      border: '2px solid black',
      backgroundColor: 'white',
      fontSize: '0.875rem',
      fontWeight: '500',
      transition: 'all 0.2s',
      outline: 'none',
      cursor: 'pointer'
    },

    loadingContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '4rem 2rem',
      gap: '1rem'
    },

    loadingSpinner: {
      width: '48px',
      height: '48px',
      border: '4px solid #f3f3f3',
      borderTop: '4px solid #000000',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },

    errorAlert: {
      backgroundColor: '#fff5f5',
      border: '1px solid black',
      borderRadius: '12px',
      padding: '1rem 1.5rem',
      marginBottom: '2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '1rem'
    },

    errorContent: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      color: '#c53030'
    },

    retryButton: {
      padding: '0.5rem 1rem',
      backgroundColor: '#000000',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      fontSize: '0.875rem',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },

    emptyState: {
      textAlign: 'center',
      padding: '4rem 2rem',
      backgroundColor: '#f8f9fa',
      borderRadius: '20px',
      border: '2px dashed #dee2e6'
    },

    emptyIcon: {
      fontSize: '4rem',
      marginBottom: '1.5rem',
      opacity: 0.7
    },

    emptyTitle: {
      fontSize: '1.5rem',
      fontWeight: '700',
      color: '#1a1a1a',
      marginBottom: '0.5rem'
    },

    emptyText: {
      color: '#6c757d',
      marginBottom: '2rem',
      fontSize: '1rem'
    },

    shopButton: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.875rem 2rem',
      backgroundColor: '#000000',
      color: 'white',
      textDecoration: 'none',
      borderRadius: '12px',
      fontWeight: '600',
      fontSize: '0.875rem',
      transition: 'all 0.2s',
      border: '2px solid transparent'
    },

    ordersGrid: {
      display: 'grid',
      gap: '1.5rem',
      marginBottom: '3rem'
    },

    orderCard: {
      backgroundColor: 'white',
      borderRadius: '20px',
      padding: '2rem',
      border: '1px solid black',
      transition: 'all 0.3s ease',
      position: 'relative',
      overflow: 'hidden'
    },

    orderCardHover: {
      boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
      transform: 'translateY(-2px)',
      borderColor: '#000000'
    },

    orderHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '1.5rem',
      flexWrap: 'wrap',
      gap: '1rem'
    },

    orderInfo: {
      flex: 1,
      minWidth: '200px'
    },

    orderNumber: {
      fontSize: '1.25rem',
      fontWeight: '700',
      color: '#1a1a1a',
      marginBottom: '0.25rem',
      letterSpacing: '-0.01em'
    },

    orderDate: {
      color: '#6c757d',
      fontSize: '0.875rem',
      fontWeight: '500'
    },

    statusBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1rem',
      borderRadius: '50px',
      fontSize: '0.875rem',
      fontWeight: '600',
      color: 'white',
      whiteSpace: 'nowrap'
    },

    orderDetails: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
      gap: '1rem',
      padding: '1.5rem',
      backgroundColor: '#f8f9fa',
      borderRadius: '12px',
      marginBottom: '1.5rem'
    },

    orderDetailItem: {
      textAlign: 'center'
    },

    orderDetailLabel: {
      fontSize: '0.75rem',
      color: '#6c757d',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      marginBottom: '0.25rem'
    },

    orderDetailValue: {
      fontSize: '1rem',
      fontWeight: '700',
      color: '#1a1a1a'
    },

    // New styles for order items preview
    orderItemsPreview: {
      display: 'flex',
      gap: '0.5rem',
      marginBottom: '1rem',
      flexWrap: 'wrap'
    },

    orderItemImage: {
      width: '50px',
      height: '50px',
      borderRadius: '8px',
      objectFit: 'cover',
      border: '2px solid #e2e8f0',
      background: '#f8f9fa'
    },

    moreItemsIndicator: {
      width: '50px',
      height: '50px',
      borderRadius: '8px',
      border: '2px dashed #cbd5e0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '0.75rem',
      fontWeight: '600',
      color: '#718096',
      background: '#f7fafc'
    },

    orderActions: {
      display: 'flex',
      gap: '0.75rem',
      flexWrap: 'wrap'
    },

    viewButton: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.75rem 1.5rem',
      backgroundColor: '#000000',
      color: 'white',
      textDecoration: 'none',
      borderRadius: '10px',
      fontSize: '0.875rem',
      fontWeight: '600',
      transition: 'all 0.2s',
      border: 'none',
      cursor: 'pointer'
    },

    cancelButton: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.75rem 1.5rem',
      backgroundColor: 'transparent',
      color: '#dc3545',
      border: '2px solid #dc3545',
      borderRadius: '10px',
      fontSize: '0.875rem',
      fontWeight: '600',
      transition: 'all 0.2s',
      cursor: 'pointer'
    },

    pagination: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: '1rem',
      padding: '2rem',
      backgroundColor: '#f8f9fa',
      borderRadius: '16px',
      marginTop: '2rem'
    },

    pageButton: {
      padding: '0.75rem 1.5rem',
      backgroundColor: 'white',
      color: '#1a1a1a',
      border: '2px solid #e9ecef',
      borderRadius: '10px',
      fontSize: '0.875rem',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s'
    },

    pageButtonDisabled: {
      opacity: 0.5,
      cursor: 'not-allowed'
    },

    pageInfo: {
      fontSize: '0.875rem',
      fontWeight: '600',
      color: '#6c757d',
      padding: '0 1rem'
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/user/login');
      return;
    }
    fetchOrders();
  }, [currentPage, statusFilter, isAuthenticated, navigate]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');

      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      };

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10'
      });

      if (statusFilter) {
        params.append('status', statusFilter);
      }

      const response = await axios.get(
        `${API_BASE_URL}/api/user/orders?${params}`, 
        config
      );

      if (response.data.success) {
        console.log('Orders data received:', response.data.orders);
        setOrders(response.data.orders);
        setTotalPages(response.data.totalPages);
      } else {
        throw new Error(response.data.message || 'Failed to fetch orders');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      if (error.response?.status === 401) {
        navigate('/user/login');
      } else {
        setError(error.response?.data?.message || 'Failed to load orders');
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f59e0b',
      confirmed: '#3b82f6',
      processing: '#8b5cf6',
      shipped: '#6366f1',
      delivered: '#10b981',
      cancelled: '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: '⏳',
      confirmed: '✅',
      processing: '⚙️',
      shipped: '🚚',
      delivered: '📦',
      cancelled: '❌'
    };
    return icons[status] || '📋';
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.wrapper}>
          <div style={styles.loadingContainer}>
            <div style={styles.loadingSpinner}></div>
            <p style={{fontSize: '1.125rem', fontWeight: '600', color: '#6c757d'}}>
              Loading your orders...
            </p>
          </div>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .order-card:hover {
          box-shadow: 0 8px 25px rgba(0,0,0,0.1);
          transform: translateY(-2px);
          border-color: #000000;
        }
        
        .view-button:hover {
          background-color: #333333;
          transform: translateY(-1px);
        }
        
        .cancel-button:hover {
          background-color: #dc3545;
          color: white;
        }
        
        .page-button:hover:not(:disabled) {
          background-color: #000000;
          color: white;
          border-color: #000000;
        }
        
        .shop-button:hover {
          background-color: #333333;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        }
        
        .filter-select:hover {
          border-color: #000000;
        }
        
        .filter-select:focus {
          border-color: #000000;
          box-shadow: 0 0 0 3px rgba(0,0,0,0.1);
        }
        
        .retry-button:hover {
          background-color: #333333;
        }
      `}</style>
      
      <div style={styles.wrapper}>
        {/* Hero Section */}
        <div style={styles.heroSection}>
          <div style={styles.heroPattern}></div>
          <div style={styles.heroContent}>
            <div style={styles.breadcrumb}>
              <Link to="/user/dashboard" style={styles.breadcrumbLink}>
                Dashboard
              </Link>
              <span style={{opacity: 0.5}}>/</span>
              <span style={{color: 'black'}}>My Orders</span>
            </div>
            <h1 style={styles.heroTitle}>Order Management</h1>
            <p style={styles.heroSubtitle}>
              Track and manage all your orders in one place
            </p>
            
            <div style={styles.statsContainer}>
              <div style={styles.statItem}>
                <span style={styles.statNumber}>{orders.length}</span>
                <span style={styles.statLabel}>Total Orders</span>
              </div>
              <div style={styles.statItem}>
                <span style={styles.statNumber}>
                  {orders.filter(order => order.status === 'delivered').length}
                </span>
                <span style={styles.statLabel}>Delivered</span>
              </div>
              <div style={styles.statItem}>
                <span style={styles.statNumber}>
                  {orders.filter(order => ['pending', 'confirmed', 'processing', 'shipped'].includes(order.status)).length}
                </span>
                <span style={styles.statLabel}>In Progress</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div style={styles.filtersSection}>
          <h3 style={styles.filterTitle}>Filter Orders</h3>
          <select 
            value={statusFilter} 
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            style={styles.filterSelect}
            className="filter-select"
          >
            <option value="">All Orders</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Error Alert */}
        {error && (
          <div style={styles.errorAlert}>
            <div style={styles.errorContent}>
              <span>⚠️</span>
              <span>{error}</span>
            </div>
            <button 
              onClick={fetchOrders} 
              style={styles.retryButton}
              className="retry-button"
            >
              Retry
            </button>
          </div>
        )}

        {/* Orders Content */}
        {orders.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>🛍️</div>
            <h3 style={styles.emptyTitle}>No Orders Found</h3>
            <p style={styles.emptyText}>
              You haven't placed any orders yet. Start shopping to see your orders here.
            </p>
            <Link to="/shop" style={styles.shopButton} className="shop-button">
              <span>🛒</span>
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            {/* Orders Grid */}
            <div style={styles.ordersGrid}>
              {orders.map(order => (
                <div key={order._id} style={styles.orderCard} className="order-card">
                  <div style={styles.orderHeader}>
                    <div style={styles.orderInfo}>
                      <h3 style={styles.orderNumber}>#{order.orderNumber}</h3>
                      <p style={styles.orderDate}>
                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <span 
                      style={{
                        ...styles.statusBadge,
                        backgroundColor: getStatusColor(order.status)
                      }}
                    >
                      {getStatusIcon(order.status)}
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>

                  {/* Order Items Preview */}
                  {order.items && order.items.length > 0 && (
                    <div style={styles.orderItemsPreview}>
                      {order.items.slice(0, 5).map((item, index) => {
                        const imageUrl = getImageUrl(item);
                        return (
                          <img 
                            key={index}
                            src={imageUrl}
                            alt={item.title || item.productName || item.name || 'Product'}
                            style={styles.orderItemImage}
                            onError={(e) => {
                              console.error(`Image failed to load for order ${order.orderNumber}, item ${index}:`, e.target.src);
                              e.target.src = '/placeholder-image.jpg';
                            }}
                          />
                        );
                      })}
                      {order.items.length > 5 && (
                        <div style={styles.moreItemsIndicator}>
                          +{order.items.length - 5}
                        </div>
                      )}
                    </div>
                  )}

                  <div style={styles.orderDetails}>
                    <div style={styles.orderDetailItem}>
                      <div style={styles.orderDetailLabel}>Items</div>
                      <div style={styles.orderDetailValue}>
                        {order.items?.length || 0}
                      </div>
                    </div>
                    <div style={styles.orderDetailItem}>
                      <div style={styles.orderDetailLabel}>Total</div>
                      <div style={styles.orderDetailValue}>
                        ${(order.total || 0).toFixed(2)}
                      </div>
                    </div>
                    <div style={styles.orderDetailItem}>
                      <div style={styles.orderDetailLabel}>Payment</div>
                      <div style={styles.orderDetailValue}>
                        {order.paymentMethod || 'N/A'}
                      </div>
                    </div>
                  </div>

                  <div style={styles.orderActions}>
                    <Link 
                      to={`/user/orders/${order._id}`} 
                      style={styles.viewButton}
                      className="view-button"
                    >
                      👁️ View Details
                    </Link>
                    {['pending', 'confirmed'].includes(order.status) && (
                      <button 
                        style={styles.cancelButton}
                        className="cancel-button"
                      >
                        ❌ Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={styles.pagination}>
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  style={{
                    ...styles.pageButton,
                    ...(currentPage === 1 ? styles.pageButtonDisabled : {})
                  }}
                  className="page-button"
                >
                  ← Previous
                </button>
                <span style={styles.pageInfo}>
                  Page {currentPage} of {totalPages}
                </span>
                <button 
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  style={{
                    ...styles.pageButton,
                    ...(currentPage === totalPages ? styles.pageButtonDisabled : {})
                  }}
                  className="page-button"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default UserOrders;