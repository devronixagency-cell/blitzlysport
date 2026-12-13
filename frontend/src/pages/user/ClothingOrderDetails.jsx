// src/pages/user/OrderDetails.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/ClothingAuthContext';
import axios from 'axios';

// Fixed environment variable for Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const ClothingOrderDetails = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imageLoadErrors, setImageLoadErrors] = useState({});

  const { token, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/clothing-user/login');
      return;
    }
    if (token) {
      fetchOrder();
    }
  }, [orderId, token, isAuthenticated, navigate]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      };

      const response = await axios.get(`${API_BASE_URL}/api/Clothinguser/orders/${orderId}`, config);
      
      if (response.data.success) {
        setOrder(response.data.order);
      } else {
        setError('Order not found');
      }
    } catch (error) {
      console.error('Error fetching order:', error);
      if (error.response?.status === 404) {
        setError('Order not found');
      } else if (error.response?.status === 401) {
        navigate('/clothing-user/login');
      } else {
        setError('Failed to load order details');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleImageError = (index) => {
    setImageLoadErrors(prev => ({
      ...prev,
      [index]: true
    }));
  };

  const getImageUrl = (image) => {
    if (!image) return null;
    
    // Handle different image URL formats
    if (image.startsWith('http')) {
      return image;
    } else if (image.startsWith('/uploads')) {
      return `${API_BASE_URL}${image}`;
    } else {
      return `${API_BASE_URL}/uploads/products/${image}`;
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#FF6B35',
      confirmed: '#4ECDC4',
      processing: '#45B7D1',
      shipped: '#96CEB4',
      delivered: '#FFEAA7',
      cancelled: '#FD79A8'
    };
    return colors[status] || '#95A5A6';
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

  const styles = {
    container: {
      minHeight: '100vh',
      backgroundColor: '#ffffff',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      padding: '0',
      margin: '0'
    },
    header: {
      background: 'linear-gradient(135deg, #000000 0%, #333333 100%)',
      color: '#ffffff',
      padding: '2rem 0',
      position: 'relative',
      overflow: 'hidden'
    },
    headerContent: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '0 2rem',
      position: 'relative',
      zIndex: 2
    },
    backButton: {
      display: 'inline-flex',
      alignItems: 'center',
      color: '#ffffff',
      textDecoration: 'none',
      fontSize: '0.95rem',
      marginBottom: '1.5rem',
      transition: 'all 0.3s ease',
      padding: '0.5rem 1rem',
      borderRadius: '25px',
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.2)'
    },
    orderTitle: {
      fontSize: '2.5rem',
      fontWeight: '700',
      margin: '0 0 0.5rem 0',
      background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%)',
      backgroundClip: 'text',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent'
    },
    orderMeta: {
      display: 'flex',
      alignItems: 'center',
      gap: '1.5rem',
      flexWrap: 'wrap'
    },
    orderDate: {
      fontSize: '1rem',
      opacity: 0.9
    },
    statusBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1rem',
      borderRadius: '25px',
      fontSize: '0.9rem',
      fontWeight: '600',
      color: '#000000',
      animation: 'pulse 2s infinite'
    },
    main: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '3rem 2rem',
      display: 'grid',
      gridTemplateColumns: '2fr 1fr',
      gap: '3rem',
      '@media (max-width: 768px)': {
        gridTemplateColumns: '1fr',
        padding: '2rem 1rem'
      }
    },
    itemsSection: {
      background: '#ffffff',
      borderRadius: '20px',
      padding: '2rem',
      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
      border: '1px solid #f0f0f0',
      animation: 'slideInLeft 0.6s ease-out'
    },
    sectionTitle: {
      fontSize: '1.5rem',
      fontWeight: '700',
      color: '#000000',
      marginBottom: '2rem',
      paddingBottom: '1rem',
      borderBottom: '2px solid #f0f0f0',
      position: 'relative'
    },
    orderItem: {
      display: 'flex',
      gap: '1.5rem',
      padding: '1.5rem',
      marginBottom: '1rem',
      background: '#fafafa',
      borderRadius: '15px',
      border: '1px solid #e0e0e0',
      transition: 'all 0.3s ease',
      animation: 'fadeInUp 0.5s ease-out'
    },
    itemImage: {
      width: '100px',
      height: '100px',
      borderRadius: '12px',
      overflow: 'hidden',
      flexShrink: 0,
      position: 'relative',
      background: '#f5f5f5',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    itemImg: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      transition: 'transform 0.3s ease'
    },
    imagePlaceholder: {
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%)',
      fontSize: '2rem',
      color: '#999999'
    },
    itemDetails: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    },
    itemTitle: {
      fontSize: '1.2rem',
      fontWeight: '600',
      color: '#000000',
      marginBottom: '0.5rem'
    },
    itemVariants: {
      display: 'flex',
      gap: '1rem',
      marginBottom: '0.5rem'
    },
    variant: {
      padding: '0.3rem 0.8rem',
      background: '#000000',
      color: '#ffffff',
      borderRadius: '15px',
      fontSize: '0.85rem',
      fontWeight: '500'
    },
    itemQuantity: {
      fontSize: '0.9rem',
      color: '#666666'
    },
    itemPricing: {
      textAlign: 'right',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    },
    itemPrice: {
      fontSize: '1.1rem',
      fontWeight: '600',
      color: '#000000'
    },
    itemTotal: {
      fontSize: '1.3rem',
      fontWeight: '700',
      color: '#000000'
    },
    sidebar: {
      display: 'flex',
      flexDirection: 'column',
      gap: '2rem',
      animation: 'slideInRight 0.6s ease-out'
    },
    summaryCard: {
      background: '#ffffff',
      borderRadius: '20px',
      padding: '2rem',
      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
      border: '1px solid #f0f0f0'
    },
    summaryLine: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem 0',
      borderBottom: '1px solid #f0f0f0',
      fontSize: '1rem'
    },
    summaryTotal: {
      borderBottom: 'none',
      fontSize: '1.3rem',
      fontWeight: '700',
      color: '#000000',
      background: 'linear-gradient(135deg, #f8f8f8 0%, #ffffff 100%)',
      margin: '1rem -2rem -2rem -2rem',
      padding: '1.5rem 2rem',
      borderRadius: '0 0 20px 20px'
    },
    address: {
      lineHeight: '1.6',
      color: '#333333'
    },
    addressName: {
      fontWeight: '700',
      color: '#000000',
      marginBottom: '0.5rem'
    },
    paymentStatus: {
      display: 'inline-block',
      padding: '0.3rem 0.8rem',
      borderRadius: '15px',
      fontSize: '0.85rem',
      fontWeight: '600',
      marginLeft: '0.5rem',
      background: '#000000',
      color: '#ffffff'
    },
    trackingNumber: {
      padding: '1rem',
      background: '#f8f8f8',
      borderRadius: '10px',
      fontFamily: 'monospace',
      fontSize: '1.1rem',
      fontWeight: '600',
      color: '#000000',
      letterSpacing: '1px',
      textAlign: 'center',
      marginTop: '0.5rem'
    },
    actions: {
      gridColumn: '1 / -1',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: '2rem',
      padding: '2rem',
      background: '#fafafa',
      borderRadius: '15px',
      border: '1px solid #e0e0e0'
    },
    actionButton: {
      padding: '1rem 2rem',
      borderRadius: '25px',
      fontSize: '1rem',
      fontWeight: '600',
      textDecoration: 'none',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      border: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    backBtn: {
      background: 'transparent',
      color: '#000000',
      border: '2px solid #000000'
    },
    printBtn: {
      background: '#000000',
      color: '#ffffff'
    },
    loading: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: '#ffffff'
    },
    spinner: {
      width: '50px',
      height: '50px',
      border: '3px solid #f0f0f0',
      borderTop: '3px solid #000000',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      marginBottom: '1rem'
    },
    error: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: '#ffffff',
      textAlign: 'center',
      padding: '2rem'
    },
    errorTitle: {
      fontSize: '2rem',
      fontWeight: '700',
      color: '#000000',
      marginBottom: '1rem'
    },
    errorMessage: {
      fontSize: '1.1rem',
      color: '#666666',
      marginBottom: '2rem'
    }
  };

  // Add CSS animations
  const cssAnimations = `
    <style>
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.8; }
      }
      
      @keyframes slideInLeft {
        from {
          opacity: 0;
          transform: translateX(-30px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      
      @keyframes slideInRight {
        from {
          opacity: 0;
          transform: translateX(30px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      
      @keyframes fadeInUp {
        from {
          opacity: 0;
          transform: translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      
      .order-item:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
      }
      
      .item-image:hover img {
        transform: scale(1.05);
      }
      
      .back-button:hover {
        background: rgba(255, 255, 255, 0.2);
        transform: translateX(-5px);
      }
      
      .action-button:hover.back-btn {
        background: #000000;
        color: #ffffff;
        transform: translateY(-2px);
      }
      
      .action-button:hover.print-btn {
        background: #333333;
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
      }
      
      @media (max-width: 768px) {
        .main {
          grid-template-columns: 1fr !important;
          padding: 2rem 1rem !important;
        }
        
        .order-item {
          flex-direction: column;
          text-align: center;
        }
        
        .item-pricing {
          text-align: center;
        }
        
        .order-meta {
          flex-direction: column;
          align-items: flex-start;
        }
        
        .actions {
          flex-direction: column;
          gap: 1rem;
        }
      }
    </style>
  `;

  if (loading) {
    return (
      <div style={styles.container}>
        <div dangerouslySetInnerHTML={{ __html: cssAnimations }} />
        <div style={styles.loading}>
          <div style={styles.spinner}></div>
          <p style={{ fontSize: '1.1rem', color: '#666666' }}>Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div style={styles.container}>
        <div dangerouslySetInnerHTML={{ __html: cssAnimations }} />
        <div style={styles.error}>
          <h1 style={styles.errorTitle}>Order Not Found</h1>
          <p style={styles.errorMessage}>{error || 'The order you are looking for does not exist.'}</p>
          <Link 
            to="/user/orders" 
            style={{...styles.actionButton, ...styles.backBtn}}
            className="action-button back-btn"
          >
            ← Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div dangerouslySetInnerHTML={{ __html: cssAnimations }} />
      
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <Link to="/user/orders" style={styles.backButton} className="back-button">
            ← Back to Orders
          </Link>
          
          <h1 style={styles.orderTitle}>Order #{order.orderNumber}</h1>
          
          <div style={styles.orderMeta}>
            <span style={styles.orderDate}>
              Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
            <span 
              style={{
                ...styles.statusBadge,
                backgroundColor: getStatusColor(order.status)
              }}
              className="status-badge"
            >
              {getStatusIcon(order.status)} {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </span>
          </div>
        </div>
      </header>

      <main style={styles.main} className="main">
        <section style={styles.itemsSection}>
          <h2 style={styles.sectionTitle}>Order Items</h2>
          <div>
            {order.items.map((item, index) => (
              <div key={index} style={styles.orderItem} className="order-item">
                <div style={styles.itemImage} className="item-image">
                  {!imageLoadErrors[index] && item.image ? (
                    <img 
                      src={getImageUrl(item.image)}
                      alt={item.title || 'Product'}
                      style={styles.itemImg}
                      onError={() => handleImageError(index)}
                    />
                  ) : (
                    <div style={styles.imagePlaceholder}>
                      👕
                    </div>
                  )}
                </div>
                
                <div style={styles.itemDetails}>
                  <h3 style={styles.itemTitle}>{item.title}</h3>
                  <div style={styles.itemVariants}>
                    <span style={styles.variant}>Size: {item.size}</span>
                    <span style={styles.variant}>Color: {item.color}</span>
                  </div>
                  <div style={styles.itemQuantity}>
                    Quantity: {item.quantity}
                  </div>
                </div>
                
                <div style={styles.itemPricing}>
                  <div style={styles.itemPrice}>${item.price.toFixed(2)}</div>
                  <div style={styles.itemTotal}>Total: ${item.total.toFixed(2)}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside style={styles.sidebar}>
          <div style={styles.summaryCard}>
            <h3 style={styles.sectionTitle}>Order Summary</h3>
            <div style={styles.summaryLine}>
              <span>Subtotal</span>
              <span>${order.subtotal.toFixed(2)}</span>
            </div>
            <div style={styles.summaryLine}>
              <span>Shipping</span>
              <span>{order.shipping === 0 ? 'FREE' : `$${order.shipping.toFixed(2)}`}</span>
            </div>
            <div style={styles.summaryLine}>
              <span>Tax</span>
              <span>${order.tax.toFixed(2)}</span>
            </div>
            <div style={{...styles.summaryLine, ...styles.summaryTotal}}>
              <span>Total</span>
              <span>${order.total.toFixed(2)}</span>
            </div>
          </div>

          <div style={styles.summaryCard}>
            <h3 style={styles.sectionTitle}>Shipping Address</h3>
            <div style={styles.address}>
              <p style={styles.addressName}>
                {order.shippingAddress.firstName} {order.shippingAddress.lastName}
              </p>
              <p>{order.shippingAddress.address}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
              <p>{order.shippingAddress.country}</p>
              <p>Phone: {order.shippingAddress.phone}</p>
            </div>
          </div>

          <div style={styles.summaryCard}>
            <h3 style={styles.sectionTitle}>Payment Information</h3>
            <p><strong>Method:</strong> {order.paymentMethod?.replace('_', ' ').toUpperCase()}</p>
            <p>
              <strong>Status:</strong>
              <span style={styles.paymentStatus}>
                {order.paymentStatus?.charAt(0).toUpperCase() + order.paymentStatus?.slice(1)}
              </span>
            </p>
          </div>

          {order.trackingNumber && (
            <div style={styles.summaryCard}>
              <h3 style={styles.sectionTitle}>Tracking Information</h3>
              <p><strong>Tracking Number:</strong></p>
              <div style={styles.trackingNumber}>{order.trackingNumber}</div>
            </div>
          )}
        </aside>

        <div style={styles.actions} className="actions">
          <Link 
            to="/user/orders" 
            style={{...styles.actionButton, ...styles.backBtn}}
            className="action-button back-btn"
          >
            ← Back to Orders
          </Link>
          <button 
            style={{...styles.actionButton, ...styles.printBtn}}
            className="action-button print-btn"
            onClick={() => window.print()}
          >
            🖨️ Print Order
          </button>
        </div>
      </main>
    </div>
  );
};

export default ClothingOrderDetails;