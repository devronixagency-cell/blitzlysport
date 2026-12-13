// src/pages/OrderConfirmation.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Footer from '../components/Footer';
import './OrderConfirmation.css';

// Fixed environment variable for Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const OrderConfirmation = () => {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Enhanced getImageUrl function that works with order items structure
  const getImageUrl = (item) => {
    try {
      if (!item) {
        console.log('No item provided');
        return '/placeholder-image.jpg';
      }

      // Check multiple possible image locations in order items
      let imageSource = null;
      
      // Try different possible image locations
      if (item.product && item.product.images && item.product.images.main) {
        imageSource = item.product.images.main;
      } else if (item.images && item.images.main) {
        imageSource = item.images.main;
      } else if (item.image) {
        imageSource = item.image;
      } else if (item.productImage) {
        imageSource = item.productImage;
      }

      console.log('Image source found:', imageSource);
      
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
        
        // If it's a local file path
        if (imageSource.startsWith('uploads/')) {
          const baseUrl = process.env.NODE_ENV === 'production' ? `${API_BASE_URL}` : 'http://localhost:5001';
          const fullUrl = `${baseUrl}/${imageSource}`;
          console.log('Using local uploads URL:', fullUrl);
          return fullUrl;
        }
        
        // If it's just a filename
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

 // OrderConfirmation.jsx
useEffect(() => {
  const fetchOrder = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(
        `${API_BASE_URL}/api/orders/${orderNumber}`
      );
      if (data.success) setOrder(data.order);
      else setError('Order not found');
    } catch (e) {
      setError('Failed to load order');
    } finally {
      setLoading(false);
    }
  };
  fetchOrder();
}, [orderNumber]);

  

  const handleImageError = (e, item) => {
    console.error('Image failed to load:', e.target.src);
    console.target.src = '/placeholder-image.jpg';
  };

  if (loading) {
    return (
      <div className="order-page-wrapper">
        <div className="order-main-container">
          <div className="order-loading-section">
            <div className="order-loading-animation">
              <div className="order-spinner-element"></div>
              <p className="order-loading-text">Loading your order details...</p>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-page-wrapper">
        <div className="order-main-container">
          <div className="order-error-section">
            <div className="order-error-symbol">⚠</div>
            <h1 className="order-error-heading">Order Not Found</h1>
            <p className="order-error-message">{error || 'The order you are looking for does not exist.'}</p>
            <Link to="/shop" className="order-primary-button">
              <span>Continue Shopping</span>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="order-page-wrapper">
      <div className="order-main-container">
        {/* Hero Section */}
        <section className="order-success-hero">
          <div className="order-success-animation">
            <div className="order-checkmark-wrapper">
              <div className="order-checkmark-icon"></div>
            </div>
          </div>
          <h1 className="order-success-title order-fade-up">Order Confirmed Successfully</h1>
          <p className="order-success-description order-fade-up order-delay-1">
            Thank you for your purchase. Your order has been successfully placed and is being processed with care.
          </p>
          <div className="order-number-display order-fade-up order-delay-2">
            Order #{order.orderNumber}
          </div>
          <div className="order-decorative-line"></div>
        </section>

        {/* Main Order Card */}
        <div className="order-details-wrapper order-slide-up">
          <div className="order-card-header">
            <div className="order-header-info">
              <h2 className="order-details-title">Order Summary</h2>
              <p className="order-placement-date">
                Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
            <div className="order-status-container">
              <span className={`order-status-indicator order-status-${order.status}`}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </span>
            </div>
          </div>

          <div className="order-card-body">
            {/* Items Section */}
            <section className="order-items-section">
              <h3 className="order-section-heading">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                </svg>
                Ordered Items ({order.items?.length || 0})
              </h3>
              <div className="order-products-grid">
                {order.items && order.items.length > 0 ? (
                  order.items.map((item, index) => {
                    console.log(`Processing item ${index}:`, item);
                    const imageUrl = getImageUrl(item);
                    console.log(`Image URL for item ${index}:`, imageUrl);
                    
                    return (
                      <div key={`item-${index}`} className="order-product-card order-item-fade-in" style={{animationDelay: `${index * 0.1}s`}}>
                        <div className="order-product-image-wrapper">
                          <img
                            className="order-product-image"
                            src={imageUrl}
                            alt={item.title || item.productName || 'Product'}
                            onError={(e) => handleImageError(e, item)}
                            onLoad={() => console.log(`Image loaded successfully for item ${index}`)}
                          />
                          <div className="order-quantity-indicator">{item.quantity || 1}</div>
                        </div>
                        <div className="order-product-details">
                          <h4 className="order-product-name">
                            {item.title || item.productName || item.name || 'Product'}
                          </h4>
                          <div className="order-product-attributes">
                            {item.size && <span className="order-attribute-tag">Size: {item.size}</span>}
                            {item.color && <span className="order-attribute-tag">Color: {item.color}</span>}
                            {item.variant && <span className="order-attribute-tag">Variant: {item.variant}</span>}
                          </div>
                          <div className="order-pricing-info">
                            <span className="order-unit-cost">
                              ${(item.price || item.unitPrice || 0).toFixed(2)} each
                            </span>
                            <span className="order-total-cost">
                              ${(item.total || (item.price * item.quantity) || 0).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="order-no-items">
                    <p>No items found in this order.</p>
                  </div>
                )}
              </div>
            </section>

            {/* Financial Summary */}
            <section className="order-financial-section">
              <h3 className="order-section-heading">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                Payment Summary
              </h3>
              <div className="order-financial-breakdown">
                <div className="order-cost-row">
                  <span className="order-cost-label">Subtotal</span>
                  <span className="order-cost-value">${(order.subtotal || 0).toFixed(2)}</span>
                </div>
                <div className="order-cost-row">
                  <span className="order-cost-label">Shipping</span>
                  <span className="order-cost-value">
                    {(order.shipping || 0) === 0 ? 'FREE' : `$${(order.shipping || 0).toFixed(2)}`}
                  </span>
                </div>
                <div className="order-cost-row">
                  <span className="order-cost-label">Tax</span>
                  <span className="order-cost-value">${(order.tax || 0).toFixed(2)}</span>
                </div>
                <div className="order-cost-row order-final-total">
                  <span className="order-cost-label">Total Amount</span>
                  <span className="order-cost-value">${(order.total || 0).toFixed(2)}</span>
                </div>
              </div>
            </section>

            {/* Information Grid */}
            <div className="order-information-grid">
              {/* Shipping Details */}
              <section className="order-info-block">
                <h3 className="order-section-heading">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                    <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707L15 6.586A1 1 0 0014.414 6H14v1z" />
                  </svg>
                  Delivery Information
                </h3>
                <div className="order-address-block">
                  <p>Delivery details are securely stored with your order.</p>
                </div>
              </section>

              {/* Payment Details */}
              <section className="order-info-block">
                <h3 className="order-section-heading">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M1 4a1 1 0 011-1h16a1 1 0 011 1v8a1 1 0 01-1 1H2a1 1 0 01-1-1V4zm12 4a3 3 0 11-6 0 3 3 0 016 0zM4 9a1 1 0 100-2 1 1 0 000 2zm13-1a1 1 0 11-2 0 1 1 0 012 0zM1.5 14.5a1.5 1.5 0 01.83-1.342 2.5 2.5 0 014.34 0 1.5 1.5 0 01.83 1.342V16a1 1 0 01-1 1H2.5a1 1 0 01-1-1v-1.5z" clipRule="evenodd" />
                  </svg>
                  Payment Information
                </h3>
                <div className="order-payment-block">
                  <div className="order-payment-row">
                    <span className="order-payment-label">Method</span>
                    <strong className="order-payment-value">
                      {(order.paymentMethod || 'stripe').replace('_', ' ').toUpperCase()}
                    </strong>
                  </div>
                  <div className="order-payment-row">
                    <span className="order-payment-label">Status</span>
                    <span className={`order-payment-badge order-payment-${order.paymentStatus || 'paid'}`}>
                      {(order.paymentStatus || 'paid').charAt(0).toUpperCase() + (order.paymentStatus || 'paid').slice(1)}
                    </span>
                  </div>
                </div>
              </section>
            </div>

            {order.notes && (
              <section className="order-notes-section">
                <h3 className="order-section-heading">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" clipRule="evenodd" />
                  </svg>
                  Special Instructions
                </h3>
                <div className="order-notes-content">
                  <p>{order.notes}</p>
                </div>
              </section>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="order-action-controls order-fade-up order-delay-3">
          <Link to="/shop" className="order-secondary-button">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            <span>Continue Shopping</span>
          </Link>
          <button onClick={() => window.print()} className="order-outline-button">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v3a2 2 0 002 2h1v2a2 2 0 002 2h6a2 2 0 002-2v-2h1a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zM5 14H4v-3h1v3zm1 0v2h6v-2H6z" clipRule="evenodd" />
            </svg>
            <span>Download Receipt</span>
          </button>
        </div>

        {/* Process Timeline */}
        <section className="order-process-timeline order-fade-up order-delay-4">
          <h2 className="order-timeline-title">Order Processing Steps</h2>
          <div className="order-timeline-grid">
            <div className="order-timeline-step">
              <div className="order-timeline-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M1.5 8.67v8.58a3 3 0 003 3h15a3 3 0 003-3V8.67l-8.928 5.493a3 3 0 01-3.144 0L1.5 8.67z" />
                  <path d="M22.5 6.908V6.75a3 3 0 00-3-3h-15a3 3 0 00-3 3v.158l9.714 5.978a1.5 1.5 0 001.572 0L22.5 6.908z" />
                </svg>
              </div>
              <div className="order-timeline-content">
                <h4 className="order-timeline-heading">Email Confirmation</h4>
                <p className="order-timeline-description">Receipt delivered to your inbox instantly</p>
              </div>
            </div>
            <div className="order-timeline-step">
              <div className="order-timeline-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path fillRule="evenodd" d="M7.502 6h7.128A3.375 3.375 0 0118 9.375v9.375a3 3 0 003-3V6.108c0-1.505-1.125-2.811-2.664-2.94a48.972 48.972 0 00-.673-.05A3 3 0 0015 1.5h-1.5a3 3 0 00-2.663 1.618c-.225.015-.45.032-.673.05C8.662 3.295 7.554 4.542 7.502 6zM13.5 3A1.5 1.5 0 0012 4.5h4.5A1.5 1.5 0 0015 3h-1.5z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="order-timeline-content">
                <h4 className="order-timeline-heading">Order Preparation</h4>
                <p className="order-timeline-description">Items carefully prepared for dispatch</p>
              </div>
            </div>
            <div className="order-timeline-step">
              <div className="order-timeline-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path fillRule="evenodd" d="M7.5 1.5A1.5 1.5 0 006 3v2.25A1.5 1.5 0 007.5 6.75h4.5A1.5 1.5 0 0013.5 5.25V3A1.5 1.5 0 0012 1.5h-4.5zM6 7.5v9A1.5 1.5 0 007.5 18h9a1.5 1.5 0 001.5-1.5v-9A1.5 1.5 0 0016.5 6h-9A1.5 1.5 0 006 7.5z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="order-timeline-content">
                <h4 className="order-timeline-heading">Shipment & Tracking</h4>
                <p className="order-timeline-description">Real-time updates sent to your device</p>
              </div>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default OrderConfirmation;