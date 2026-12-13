// src/pages/user/OrderDetails.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import '../../styles/user/OrderDetails.css';

// Fixed environment variable for Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const OrderDetails = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedProgress, setExpandedProgress] = useState(false);

  const { token, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Enhanced getImageUrl function that works with order items structure
  const getImageUrl = (item) => {
    try {
      if (!item) {
        console.log('No item provided');
        return '/placeholder-image.jpg';
      }

      console.log('Processing item for image:', item);

      // Check multiple possible image locations in order items
      let imageSource = null;
      
      // Try different possible image locations
      if (item.product && item.product.images && item.product.images.main) {
        imageSource = item.product.images.main;
        console.log('Found image in item.product.images.main:', imageSource);
      } else if (item.images && item.images.main) {
        imageSource = item.images.main;
        console.log('Found image in item.images.main:', imageSource);
      } else if (item.image) {
        imageSource = item.image;
        console.log('Found image in item.image:', imageSource);
      } else if (item.productImage) {
        imageSource = item.productImage;
        console.log('Found image in item.productImage:', imageSource);
      } else if (item.mainImage) {
        imageSource = item.mainImage;
        console.log('Found image in item.mainImage:', imageSource);
      }

      if (!imageSource) {
        console.log('No image source found, using placeholder');
        return '/placeholder-image.jpg';
      }

      // Handle Cloudinary format (object with url property)
      if (typeof imageSource === 'object' && imageSource.url) {
        console.log('Using Cloudinary object URL:', imageSource.url);
        return imageSource.url;
      }
      
      // Handle direct string URL
      if (typeof imageSource === 'string') {
        // If it's already a complete URL
        if (imageSource.startsWith('http://') || imageSource.startsWith('https://')) {
          console.log('Using complete URL:', imageSource);
          return imageSource;
        }
        
        // If it's a Cloudinary URL without protocol
        if (imageSource.includes('cloudinary.com') || imageSource.includes('res.cloudinary.com')) {
          const fullUrl = imageSource.startsWith('//') ? `https:${imageSource}` : imageSource;
          console.log('Using Cloudinary URL:', fullUrl);
          return fullUrl;
        }
        
        // If it's a local file path starting with uploads/
        if (imageSource.startsWith('uploads/')) {
          const baseUrl = process.env.NODE_ENV === 'production' ? `${API_BASE_URL}` : 'http://localhost:5001';
          const fullUrl = `${baseUrl}/${imageSource}`;
          console.log('Using local uploads URL:', fullUrl);
          return fullUrl;
        }
        
        // If it's just a filename, try different paths
        const baseUrl = process.env.NODE_ENV === 'production' ? `${API_BASE_URL}` : 'http://localhost:5001';
        const fullUrl = `${baseUrl}/uploads/products/${imageSource}`;
        console.log('Using constructed URL:', fullUrl);
        return fullUrl;
      }
      
      console.log('Fallback to placeholder');
      return '/placeholder-image.jpg';
      
    } catch (error) {
      console.error('Error getting image URL:', error);
      return '/placeholder-image.jpg';
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/user/login');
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

      const response = await axios.get(`${API_BASE_URL}/api/user/orders/${orderId}`, config);
      
      if (response.data.success) {
        console.log('Order data received:', response.data.order);
        setOrder(response.data.order);
      } else {
        setError('Order not found');
      }
    } catch (error) {
      console.error('Error fetching order:', error);
      if (error.response?.status === 404) {
        setError('Order not found');
      } else if (error.response?.status === 401) {
        navigate('/user/login');
      } else {
        setError('Failed to load order details');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleImageError = (e, item, index) => {
    console.error(`Image failed to load for item ${index}:`, e.target.src);
    console.log('Item data:', item);
    e.target.src = '/placeholder-image.jpg';
  };

  const getStatusColor = (status) => {
    return '#000000'; // Always black for monochrome design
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

  const getProgressPercentage = (status) => {
    const percentages = {
      pending: 20,
      confirmed: 40,
      processing: 60,
      shipped: 80,
      delivered: 100,
      cancelled: 0
    };
    return percentages[status] || 0;
  };

  const getTrackingSteps = (status) => {
    const steps = [
      { id: 'pending', label: 'Order Placed', icon: '📝', description: 'Your order has been received' },
      { id: 'confirmed', label: 'Order Confirmed', icon: '✅', description: 'Payment confirmed and order validated' },
      { id: 'processing', label: 'Processing', icon: '⚙️', description: 'Items are being prepared' },
      { id: 'shipped', label: 'Shipped', icon: '🚚', description: 'Package is on the way' },
      { id: 'delivered', label: 'Delivered', icon: '📦', description: 'Successfully delivered' }
    ];

    const statusOrder = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
    const currentIndex = statusOrder.indexOf(status);

    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      active: index === currentIndex,
      future: index > currentIndex
    }));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('Copied to clipboard!');
    });
  };

  if (loading) {
    return (
      <div className="order-details-container">
        <div className="order-details-wrapper">
          <div className="loading-container">
            <div className="loading-spinner">
              <div className="spinner-dot"></div>
              <div className="spinner-dot"></div>
              <div className="spinner-dot"></div>
            </div>
            <h2 className="loading-text">Loading Order Details</h2>
            <p className="loading-subtitle">Please wait while we fetch your order information...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-details-container">
        <div className="order-details-wrapper">
          <div className="error-container">
            <div className="error-graphic">
              <div className="error-circle">
                <span className="error-icon">📦</span>
              </div>
            </div>
            <h1 className="error-title">Order Not Found</h1>
            <p className="error-description">{error || 'The order you are looking for does not exist or may have been removed.'}</p>
            <div className="error-actions">
              <Link to="/user/orders" className="btn btn-primary">
                ← Back to Orders
              </Link>
              <button onClick={fetchOrder} className="btn btn-secondary">
                🔄 Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="order-details-container">
      <div className="order-details-wrapper">
        
        {/* Modern Breadcrumb */}
        <nav className="modern-breadcrumb">
          <div className="breadcrumb-content">
            <Link to="/user/dashboard" className="breadcrumb-item">
              <span className="breadcrumb-icon">🏠</span>
              <span>Dashboard</span>
            </Link>
            <div className="breadcrumb-divider"></div>
            <Link to="/user/orders" className="breadcrumb-item">
              <span className="breadcrumb-icon">📦</span>
              <span>Orders</span>
            </Link>
            <div className="breadcrumb-divider"></div>
            <span className="breadcrumb-item active">
              <span className="breadcrumb-icon">📋</span>
              <span>#{order.orderNumber}</span>
            </span>
          </div>
        </nav>
        
        {/* Hero Order Header */}
        <div className="order-hero">
          <div className="hero-content">
            <div className="hero-badge">ORDER DETAILS</div>
            <h1 className="hero-title">Order #{order.orderNumber}</h1>
            <div className="hero-meta">
              <div className="meta-item">
                <span className="meta-label">Placed on</span>
                <span className="meta-value">{new Date(order.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}</span>
              </div>
              <div className="meta-divider"></div>
              <div className="meta-item">
                <span className="meta-label">Status</span>
                <span className="meta-value status-text">{order.status.toUpperCase()}</span>
              </div>
              <div className="meta-divider"></div>
              <div className="meta-item">
                <span className="meta-label">Total</span>
                <span className="meta-value price-text">${(order.total || 0).toFixed(2)}</span>
              </div>
            </div>
          </div>
          <div className="hero-status">
            <div className="status-indicator">
              <div className="status-circle">
                {getStatusIcon(order.status)}
              </div>
            </div>
          </div>
        </div>

        {/* Modern Progress Section */}
        <div className="progress-section">
          <div className="section-header">
            <h2 className="section-title">Order Progress</h2>
            <button 
              className="toggle-btn"
              onClick={() => setExpandedProgress(!expandedProgress)}
            >
              <span>{expandedProgress ? 'Hide Timeline' : 'Show Timeline'}</span>
              <div className={`toggle-icon ${expandedProgress ? 'rotated' : ''}`}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 12L3 7h10l-5 5z"/>
                </svg>
              </div>
            </button>
          </div>
          
          <div className="progress-track">
            <div className="progress-line">
              <div 
                className="progress-fill"
                style={{ width: `${getProgressPercentage(order.status)}%` }}
              ></div>
            </div>
            <div className="progress-steps">
              {getTrackingSteps(order.status).map((step, index) => (
                <div key={step.id} className={`progress-step ${step.completed ? 'completed' : ''} ${step.active ? 'active' : ''}`}>
                  <div className="step-marker">
                    {step.completed ? '✓' : step.icon}
                  </div>
                  <span className="step-label">{step.label}</span>
                </div>
              ))}
            </div>
          </div>
          
          {expandedProgress && (
            <div className="timeline-details">
              {getTrackingSteps(order.status).map((step, index) => (
                <div key={step.id} className={`timeline-item ${step.completed ? 'completed' : ''} ${step.active ? 'active' : ''}`}>
                  <div className="timeline-marker">
                    <div className="timeline-dot">
                      {step.completed ? '✓' : step.icon}
                    </div>
                    <div className="timeline-line"></div>
                  </div>
                  <div className="timeline-content">
                    <h4 className="timeline-title">{step.label}</h4>
                    <p className="timeline-description">{step.description}</p>
                    {step.completed && (
                      <span className="timeline-timestamp">
                        Completed • {new Date().toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="order-grid">
          
          {/* Modern Order Items */}
          <div className="order-card">
            <div className="card-header">
              <h2 className="card-title">
                <span className="title-icon">🛍️</span>
                Order Items
                <span className="title-badge">{order.items?.length || 0}</span>
              </h2>
            </div>
            <div className="items-grid">
              {(order.items || []).map((item, index) => {
                console.log(`Processing item ${index} for display:`, item);
                const imageUrl = getImageUrl(item);
                console.log(`Final image URL for item ${index}:`, imageUrl);
                
                return (
                  <div key={`item-${index}`} className="item-card">
                    <div className="item-image-container">
                      <div className="item-image">
                        <img 
                          src={imageUrl}
                          alt={item.title || item.productName || item.name || 'Product'}
                          onError={(e) => handleImageError(e, item, index)}
                          onLoad={() => console.log(`Image loaded successfully for item ${index}:`, imageUrl)}
                        />
                      </div>
                      <div className="item-overlay">
                        <span className="qty-badge">×{item.quantity || 1}</span>
                      </div>
                    </div>
                    <div className="item-info">
                      <h3 className="item-title">
                        {item.title || item.productName || item.name || 'Product'}
                      </h3>
                      <div className="item-specs">
                        {item.size && <span className="spec-tag">Size: {item.size}</span>}
                        {item.color && <span className="spec-tag">Color: {item.color}</span>}
                        {item.variant && <span className="spec-tag">Variant: {item.variant}</span>}
                      </div>
                      <div className="item-pricing-info">
                        <span className="unit-price">
                          ${(item.price || item.unitPrice || 0).toFixed(2)} each
                        </span>
                        <span className="total-price">
                          ${((item.price || item.unitPrice || 0) * (item.quantity || 1)).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Modern Summary Card */}
          <div className="order-card summary-card">
            <div className="card-header">
              <h2 className="card-title">
                <span className="title-icon">💰</span>
                Order Summary
              </h2>
            </div>
            <div className="summary-content">
              <div className="summary-section">
                <div className="summary-line">
                  <span className="summary-label">Subtotal</span>
                  <span className="summary-value">${(order.subtotal || 0).toFixed(2)}</span>
                </div>
                <div className="summary-line">
                  <span className="summary-label">Shipping</span>
                  <span className={`summary-value ${order.shipping === 0 ? 'free-text' : ''}`}>
                    {order.shipping === 0 ? 'FREE' : `$${(order.shipping || 0).toFixed(2)}`}
                  </span>
                </div>
                <div className="summary-line">
                  <span className="summary-label">Tax</span>
                  <span className="summary-value">${(order.tax || 0).toFixed(2)}</span>
                </div>
              </div>
              <div className="summary-total">
                <div className="total-line">
                  <span className="total-label">Total Amount</span>
                  <span className="total-value">${(order.total || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Modern Shipping Card */}
          <div className="order-card">
            <div className="card-header">
              <h2 className="card-title">
                <span className="title-icon">🏠</span>
                Delivery Address
              </h2>
            </div>
            <div className="address-content">
              <div className="address-block">
                <div className="recipient-name">
                  {order.shippingAddress?.firstName || ''} {order.shippingAddress?.lastName || ''}
                </div>
                <div className="address-lines">
                  <div className="address-line">{order.shippingAddress?.address || ''}</div>
                  <div className="address-line">
                    {order.shippingAddress?.city || ''}, {order.shippingAddress?.state || ''} {order.shippingAddress?.zipCode || ''}
                  </div>
                  <div className="address-line country">{order.shippingAddress?.country || ''}</div>
                  {order.shippingAddress?.phone && (
                    <div className="contact-info">
                      <span className="contact-label">Phone:</span>
                      <span className="contact-value">{order.shippingAddress.phone}</span>
                    </div>
                  )}
                </div>
              </div>
              
              {order.trackingNumber && (
                <div className="tracking-section">
                  <div className="tracking-header">
                    <span className="tracking-icon">📍</span>
                    <span className="tracking-title">Tracking Information</span>
                  </div>
                  <div className="tracking-details">
                    <div className="tracking-number">
                      <span className="tracking-label">Tracking ID</span>
                      <div className="tracking-code-container">
                        <code className="tracking-code">{order.trackingNumber}</code>
                        <button 
                          className="copy-button"
                          onClick={() => copyToClipboard(order.trackingNumber)}
                          title="Copy tracking number"
                        >
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z"/>
                            <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h3zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3z"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Modern Payment Card */}
          <div className="order-card">
            <div className="card-header">
              <h2 className="card-title">
                <span className="title-icon">💳</span>
                Payment Information
              </h2>
            </div>
            <div className="payment-content">
              <div className="payment-status-section">
                <div className="payment-status-badge">
                  <span className="status-dot"></span>
                  <span className="status-text">
                    {(order.paymentStatus || 'pending').toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="payment-details">
                <div className="payment-detail">
                  <span className="detail-label">Payment Method</span>
                  <span className="detail-value">{order.paymentMethod?.replace('_', ' ').toUpperCase() || 'Not specified'}</span>
                </div>
                <div className="payment-detail">
                  <span className="detail-label">Amount Paid</span>
                  <span className="detail-value amount">${(order.total || 0).toFixed(2)}</span>
                </div>
                <div className="payment-detail">
                  <span className="detail-label">Transaction Date</span>
                  <span className="detail-value">{new Date(order.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modern Action Bar */}
        <div className="action-bar">
          <div className="action-group primary">
            <Link to="/user/orders" className="action-btn secondary">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0zm3.5 6L8 2.5 4.5 6 7 6v4h2V6h1.5z"/>
              </svg>
              Back to Orders
            </Link>
            <button 
              className="action-btn secondary"
              onClick={() => window.print()}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M2.5 8a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z"/>
                <path d="M5 1a2 2 0 0 0-2 2v2H2a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1v1a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-1h1a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-1V3a2 2 0 0 0-2-2H5zM4 3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2H4V3zm1 5a2 2 0 0 0-2 2v1H2a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v-1a2 2 0 0 0-2-2H5zm7 2v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1z"/>
              </svg>
              Print Order
            </button>
          </div>
          <div className="action-group secondary">
            {order.status === 'pending' && (
              <button className="action-btn danger">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                  <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                </svg>
                Cancel Order
              </button>
            )}
            {order.trackingNumber && (
              <a 
                href={`https://tracking.example.com/${order.trackingNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="action-btn primary"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"/>
                </svg>
                Track Package
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;