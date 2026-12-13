// src/pages/admin/OrderManagement.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './OrderManagement.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

// Enhanced image URL handler with proper Cloudinary support
const getImageUrl = (image, product = null) => {
  try {
    if (!image && !product) {
      return '/placeholder-image.jpg';
    }

    // If no direct image but product exists, try to get from product
    if (!image && product) {
      if (product.images?.main) {
        image = product.images.main;
      } else if (product.image) {
        image = product.image;
      } else {
        return '/placeholder-image.jpg';
      }
    }

    // Handle string URLs
    if (typeof image === 'string') {
      // Direct Cloudinary HTTPS URL
      if (image.startsWith('https://res.cloudinary.com/') || image.startsWith('http://res.cloudinary.com/')) {
        return image;
      }
      
      // Cloudinary URL without protocol
      if (image.startsWith('//res.cloudinary.com/')) {
        return `https:${image}`;
      }
      
      // Any Cloudinary URL
      if (image.includes('cloudinary.com')) {
        return image.startsWith('//') ? `https:${image}` : image;
      }
      
      // Full HTTP/HTTPS URL
      if (image.startsWith('http://') || image.startsWith('https://')) {
        return image;
      }
      
      // Local uploads path - remove leading slashes
      if (image.startsWith('uploads/') || image.startsWith('/uploads/')) {
        const cleanPath = image.replace(/^\/+/, '');
        return `${process.env.NODE_ENV === 'production' 
          ? process.env.VITE_API_URL || 'https://your-domain.com'
          : 'http://localhost:5001'}/${cleanPath}`;
      }
      
      // Just filename - assume it's in uploads/products/
      if (!image.includes('/') && image.length > 0) {
        return `${process.env.NODE_ENV === 'production' 
          ? process.env.VITE_API_URL || 'https://your-domain.com'
          : 'http://localhost:5001'}/uploads/products/${image}`;
      }
    }

    // Handle Cloudinary object format
    if (typeof image === 'object' && image !== null) {
      // Cloudinary response object
      if (image.secure_url) {
        return image.secure_url;
      }
      
      // Standard url property
      if (image.url) {
        return image.url.startsWith('//') ? `https:${image.url}` : image.url;
      }
      
      // Public_id based construction (if you have cloudinary config)
      if (image.public_id) {
        return `https://res.cloudinary.com/${process.env.REACT_APP_CLOUDINARY_CLOUD_NAME}/image/upload/${image.public_id}`;
      }
    }

    console.warn('Unable to process image URL:', image);
    return '/placeholder-image.jpg';
    
  } catch (error) {
    console.error('Error processing image URL:', error, 'Image:', image);
    return '/placeholder-image.jpg';
  }
};

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [viewMode, setViewMode] = useState('table');
  const [bulkActions, setBulkActions] = useState([]);
  const [showBulkPanel, setShowBulkPanel] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState(new Set());
  const [orderAnalytics, setOrderAnalytics] = useState({
    todayOrders: 0,
    weeklyGrowth: 0,
    avgOrderValue: 0,
    completionRate: 0
  });
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
    returned: 0,
    totalRevenue: 0
  });
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [showEmailPreview, setShowEmailPreview] = useState(false);
  const [emailPreview, setEmailPreview] = useState(null);
  const [showOrderTimeline, setShowOrderTimeline] = useState(false);
  const [quickFilters, setQuickFilters] = useState({
    today: false,
    thisWeek: false,
    thisMonth: false,
    highValue: false
  });
  const [imageErrors, setImageErrors] = useState(new Set());

  useEffect(() => {
    fetchOrders();
    fetchOrderStats();
  }, []);

  const normalizeOrder = (order) => ({
    ...order,
    status: order?.status || 'pending',
    totals: order?.totals || {
      subtotal: order?.subtotal || 0,
      shipping: order?.shipping || 0,
      tax: order?.tax || 0,
      discount: order?.discount || 0,
      total: order?.total || 0,
    },
    shippingAddress: order?.shippingAddress || {},
    items: order?.items || [],
  });

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('adminToken');
      if (!token) {
        setError('Please login to access orders');
        setOrders([]);
        return;
      }

      const response = await axios.get(`${API_BASE_URL}/api/admin/orders`, {
        params: { limit: 200, page: 1 },
        headers: { Authorization: `Bearer ${token}` },
        timeout: 15000,
      });
      
      if (response.data.success) {
        const ordersWithTotals = (response.data.orders || []).map(normalizeOrder);
        setOrders(ordersWithTotals);
      } else {
        setError(response.data.message || 'Failed to fetch orders');
        setOrders([]);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      if (error.response?.status === 401) {
        setError('Session expired. Please login again.');
      } else {
        setError(error.response?.data?.message || 'Failed to fetch orders');
      }
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderStats = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(`${API_BASE_URL}/api/admin/orders/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        const nextStats = response.data.stats;
        setStats(nextStats);

        const delivered = nextStats.delivered || 0;
        const total = nextStats.total || 0;
        const avgOrderValue = total > 0 ? (nextStats.totalRevenue || 0) / total : 0;

        setOrderAnalytics({
          todayOrders: nextStats.pending || 0,
          weeklyGrowth: total,
          avgOrderValue: Number(avgOrderValue.toFixed(2)),
          completionRate: total > 0 ? Number(((delivered / total) * 100).toFixed(1)) : 0,
        });
      }
    } catch (error) {
      console.error('Error fetching order stats:', error);
    }
  };

  const fetchOrderAnalytics = async () => {};

  const updateOrderStatus = async (orderId, newStatus, sendNotification = true, trackingNumber = '') => {
    try {
      setIsUpdatingStatus(true);
      const token = localStorage.getItem('adminToken');
      
      const response = await axios.put(
        `${API_BASE_URL}/api/admin/orders/${orderId}/status`,
        { 
          status: newStatus,
          sendNotification,
          trackingNumber: trackingNumber || undefined
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setSuccess(`Order status updated to ${newStatus.toUpperCase()}${sendNotification ? ' and customer notified' : ''}`);
        
        const updatedOrders = orders.map(order => 
          order._id === orderId ? { 
            ...order, 
            status: newStatus,
            trackingNumber: trackingNumber || order.trackingNumber,
            statusHistory: response.data.order.statusHistory
          } : order
        );
        setOrders(updatedOrders);
        
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder({ 
            ...selectedOrder, 
            status: newStatus,
            trackingNumber: trackingNumber || selectedOrder.trackingNumber,
            statusHistory: response.data.order.statusHistory
          });
        }
        
        fetchOrderStats();
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      setError(error.response?.data?.message || 'Failed to update order status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleBulkStatusUpdate = async (newStatus) => {
    if (selectedOrders.size === 0) return;
    
    try {
      const token = localStorage.getItem('adminToken');
      const orderIds = Array.from(selectedOrders);
      
      await Promise.all(
        orderIds.map(orderId => 
          axios.put(
            `${API_BASE_URL}/api/admin/orders/${orderId}/status`,
            { status: newStatus, sendNotification: true },
            { headers: { Authorization: `Bearer ${token}` } }
          )
        )
      );
      
      setSuccess(`${orderIds.length} orders updated to ${newStatus.toUpperCase()}`);
      setSelectedOrders(new Set());
      fetchOrders();
      fetchOrderStats();
    } catch (error) {
      setError('Failed to update orders');
    }
  };

  const toggleOrderSelection = (orderId) => {
    const newSelection = new Set(selectedOrders);
    if (newSelection.has(orderId)) {
      newSelection.delete(orderId);
    } else {
      newSelection.add(orderId);
    }
    setSelectedOrders(newSelection);
  };

  const selectAllOrders = () => {
    if (selectedOrders.size === filteredOrders.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(filteredOrders.map(order => order._id)));
    }
  };

  const getStatusConfig = (status) => {
    const key = status || 'pending';
    const configs = {
      pending: { color: '#f59e0b', emoji: '⏳', bgColor: '#fef3c7', label: 'Pending' },
      confirmed: { color: '#3b82f6', emoji: '✅', bgColor: '#dbeafe', label: 'Confirmed' },
      processing: { color: '#8b5cf6', emoji: '⚙️', bgColor: '#ede9fe', label: 'Processing' },
      shipped: { color: '#06b6d4', emoji: '🚚', bgColor: '#cffafe', label: 'Shipped' },
      delivered: { color: '#10b981', emoji: '📦', bgColor: '#d1fae5', label: 'Delivered' },
      cancelled: { color: '#ef4444', emoji: '❌', bgColor: '#fee2e2', label: 'Cancelled' },
      returned: { color: '#f97316', emoji: '↩️', bgColor: '#fed7aa', label: 'Returned' },
    };
    return configs[key] || { color: '#6b7280', emoji: '📋', bgColor: '#f3f4f6', label: key };
  };

  const applyQuickFilter = (filterType) => {
    const today = new Date();
    const filters = { ...quickFilters };
    
    // Reset all filters first
    Object.keys(filters).forEach(key => filters[key] = false);
    filters[filterType] = true;
    
    setQuickFilters(filters);
    
    switch (filterType) {
      case 'today':
        setDateRange({
          start: today.toISOString().split('T')[0],
          end: today.toISOString().split('T')[0]
        });
        break;
      case 'thisWeek':
        const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
        setDateRange({
          start: weekStart.toISOString().split('T')[0],
          end: new Date().toISOString().split('T')[0]
        });
        break;
      case 'thisMonth':
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        setDateRange({
          start: monthStart.toISOString().split('T')[0],
          end: new Date().toISOString().split('T')[0]
        });
        break;
      case 'highValue':
        setSortBy('amount-high');
        break;
    }
  };

  const handleImageError = (imageUrl, itemId) => {
    console.warn('Image failed to load:', imageUrl);
    setImageErrors(prev => new Set([...prev, `${itemId}-${imageUrl}`]));
  };

  // Filter and sort orders
  const filteredOrders = orders.filter(order => {
    if (!order) return false;
    const matchesStatus = !filterStatus || order.status === filterStatus;
    const matchesSearch = !searchTerm || 
      (order.orderNumber && order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (order.customerEmail && order.customerEmail.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (order.shippingAddress && `${order.shippingAddress.firstName || ''} ${order.shippingAddress.lastName || ''}`.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const orderDate = new Date(order.createdAt);
    const startOk = !dateRange.start || orderDate >= new Date(`${dateRange.start}T00:00:00`);
    const endOk = !dateRange.end || orderDate <= new Date(`${dateRange.end}T23:59:59`);
    
    return matchesStatus && matchesSearch && startOk && endOk;
  });

  const sortedOrders = [...filteredOrders].sort((a, b) => {
    const aTotals = a.totals || {};
    const bTotals = b.totals || {};
    
    switch (sortBy) {
      case 'oldest':
        return new Date(a.createdAt) - new Date(b.createdAt);
      case 'amount-high':
        return (bTotals.total || 0) - (aTotals.total || 0);
      case 'amount-low':
        return (aTotals.total || 0) - (bTotals.total || 0);
      case 'status':
        return (a.status || '').localeCompare(b.status || '');
      default:
        return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });

  // Export orders function
  const exportOrders = async (format = 'csv') => {
    try {
      const token = localStorage.getItem('adminToken');
      const queryParams = new URLSearchParams({
        format,
        status: filterStatus,
        search: searchTerm,
        startDate: dateRange.start,
        endDate: dateRange.end
      });

      const response = await axios.get(
        `${API_BASE_URL}/api/admin/orders/export?${queryParams}`,
        { 
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `blitzly_orders_${new Date().toISOString().split('T')[0]}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      setSuccess(`Orders exported as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Error exporting orders:', error);
      setError('Failed to export orders');
    }
  };

  const printOrder = (order) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(generatePrintHTML(order));
    printWindow.document.close();
    printWindow.print();
  };

  const generatePrintHTML = (order) => {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Order #${order.orderNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .order-info { margin-bottom: 20px; }
          .items-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          .items-table th, .items-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          .items-table th { background-color: #f2f2f2; }
          .total-section { text-align: right; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>BLITZLY</h1>
          <h2>Order Invoice</h2>
        </div>
        <div class="order-info">
          <p><strong>Order Number:</strong> ${order.orderNumber}</p>
          <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
          <p><strong>Customer:</strong> ${order.shippingAddress?.firstName} ${order.shippingAddress?.lastName}</p>
          <p><strong>Email:</strong> ${order.customerEmail}</p>
        </div>
        <table class="items-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${order.items.map(item => `
              <tr>
                <td>${item.product?.title || 'Product not found'}</td>
                <td>${item.quantity}</td>
                <td>$${(item.price || 0).toFixed(2)}</td>
                <td>$${((item.price || 0) * item.quantity).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="total-section">
          <p><strong>Total: $${(order.totals?.total || 0).toFixed(2)}</strong></p>
        </div>
      </body>
      </html>
    `;
  };

  const sendOrderEmail = async (orderId, emailType, customMessage = '') => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.post(
        `${API_BASE_URL}/api/admin/orders/${orderId}/email/send`,
        { 
          type: emailType,
          customMessage 
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setSuccess(`Email sent successfully to customer`);
      }
    } catch (error) {
      console.error('Error sending email:', error);
      setError('Failed to send email');
    }
  };

  if (loading) {
    return (
      <div className="blitzly-order-management">
        <div className="blitzly-loading-container">
          <div className="blitzly-loading-spinner">
            <div className="blitzly-spinner-ring"></div>
            <div className="blitzly-spinner-ring"></div>
            <div className="blitzly-spinner-ring"></div>
          </div>
          <p className="blitzly-loading-text">Loading BLITZLY Orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="blitzly-order-management">
      {/* Header Section */}
      <div className="blitzly-page-header">
        <div className="blitzly-header-content">
          <div className="blitzly-header-main">
            <div className="blitzly-header-icon">
              <span className="material-icons">shopping_cart_checkout</span>
            </div>
            <div className="blitzly-header-text">
              <h1>Order Management</h1>
              <p>Monitor, track, and manage all BLITZLY orders with advanced analytics</p>
            </div>
          </div>
          <div className="blitzly-header-actions">
            <button className="blitzly-action-btn blitzly-btn-export" onClick={() => exportOrders('csv')}>
              <span className="material-icons">download</span>
              Export Data
            </button>
            <button className="blitzly-action-btn blitzly-btn-refresh" onClick={fetchOrders}>
              <span className="material-icons">refresh</span>
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Alert System */}
      {error && (
        <div className="blitzly-alert blitzly-alert-error">
          <span className="material-icons">error</span>
          <span className="blitzly-alert-text">{error}</span>
          <button onClick={() => setError('')} className="blitzly-alert-close">
            <span className="material-icons">close</span>
          </button>
        </div>
      )}
      
      {success && (
        <div className="blitzly-alert blitzly-alert-success">
          <span className="material-icons">check_circle</span>
          <span className="blitzly-alert-text">{success}</span>
          <button onClick={() => setSuccess('')} className="blitzly-alert-close">
            <span className="material-icons">close</span>
          </button>
        </div>
      )}

      {/* Analytics Dashboard */}
      <div className="blitzly-analytics-grid">
        <div className="blitzly-analytics-card blitzly-card-primary">
          <div className="blitzly-card-icon">📊</div>
          <div className="blitzly-card-content">
            <div className="blitzly-card-value">{stats.total}</div>
            <div className="blitzly-card-label">Total Orders</div>
          </div>
        </div>

        <div className="blitzly-analytics-card blitzly-card-warning">
          <div className="blitzly-card-icon">⏳</div>
          <div className="blitzly-card-content">
            <div className="blitzly-card-value">{stats.pending}</div>
            <div className="blitzly-card-label">Pending</div>
          </div>
        </div>

        <div className="blitzly-analytics-card blitzly-card-info">
          <div className="blitzly-card-icon">💰</div>
          <div className="blitzly-card-content">
            <div className="blitzly-card-value">${(stats.totalRevenue || 0).toFixed(2)}</div>
            <div className="blitzly-card-label">Total Revenue</div>
          </div>
        </div>

        <div className="blitzly-analytics-card blitzly-card-success">
          <div className="blitzly-card-icon">📦</div>
          <div className="blitzly-card-content">
            <div className="blitzly-card-value">{orderAnalytics.completionRate}%</div>
            <div className="blitzly-card-label">Delivered Rate</div>
          </div>
        </div>
      </div>

      {/* Status Overview */}
      <div className="blitzly-status-overview">
        <div className="blitzly-status-grid">
          {Object.entries(stats).filter(([key]) => key !== 'total' && key !== 'totalRevenue').map(([status, count]) => {
            const config = getStatusConfig(status);
            return (
              <div
                key={status}
                className={`blitzly-status-item ${filterStatus === status ? 'blitzly-status-item--active' : ''}`}
                onClick={() => setFilterStatus(filterStatus === status ? '' : status)}
              >
                <div className="blitzly-status-icon" style={{ backgroundColor: config.bgColor, color: config.color }}>
                  <span className="blitzly-status-emoji">{config.emoji}</span>
                </div>
                <div className="blitzly-status-content">
                  <div className="blitzly-status-count">{count}</div>
                  <div className="blitzly-status-label">{config.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Advanced Filters */}
      <div className="blitzly-filters-section">
        <div className="blitzly-filters-main">
          <div className="blitzly-search-container">
            <span className="material-icons blitzly-search-icon">search</span>
            <input
              type="text"
              placeholder="Search orders, customers, emails..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="blitzly-search-input"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="blitzly-search-clear">
                <span className="material-icons">close</span>
              </button>
            )}
          </div>

          <div className="blitzly-filter-group">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="blitzly-filter-select"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="returned">Returned</option>
            </select>
          </div>

          <div className="blitzly-filter-group">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="blitzly-filter-select"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="amount-high">Highest Amount</option>
              <option value="amount-low">Lowest Amount</option>
              <option value="status">By Status</option>
            </select>
          </div>

          <div className="blitzly-date-range">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="blitzly-date-input"
            />
            <span className="blitzly-date-separator">to</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="blitzly-date-input"
            />
          </div>
        </div>

        {/* Quick Filters */}
        <div className="blitzly-quick-filters">
          <button
            className={`blitzly-quick-filter ${quickFilters.today ? 'active' : ''}`}
            onClick={() => applyQuickFilter('today')}
          >
            <span className="material-icons">today</span>
            Today
          </button>
          <button
            className={`blitzly-quick-filter ${quickFilters.thisWeek ? 'active' : ''}`}
            onClick={() => applyQuickFilter('thisWeek')}
          >
            <span className="material-icons">date_range</span>
            This Week
          </button>
          <button
            className={`blitzly-quick-filter ${quickFilters.thisMonth ? 'active' : ''}`}
            onClick={() => applyQuickFilter('thisMonth')}
          >
            <span className="material-icons">calendar_month</span>
            This Month
          </button>
          <button
            className={`blitzly-quick-filter ${quickFilters.highValue ? 'active' : ''}`}
            onClick={() => applyQuickFilter('highValue')}
          >
            <span className="material-icons">trending_up</span>
            High Value
          </button>
        </div>

        {/* View Controls */}
        <div className="blitzly-view-controls">
          <div className="blitzly-view-toggle">
            <button
              className={`blitzly-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <span className="material-icons">grid_view</span>
            </button>
            <button
              className={`blitzly-view-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              <span className="material-icons">table_rows</span>
            </button>
          </div>

          {selectedOrders.size > 0 && (
            <div className="blitzly-bulk-actions">
              <span className="blitzly-selected-count">{selectedOrders.size} selected</span>
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    handleBulkStatusUpdate(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="blitzly-bulk-select"
              >
                <option value="">Bulk Actions</option>
                <option value="confirmed">Mark as Confirmed</option>
                <option value="processing">Mark as Processing</option>
                <option value="shipped">Mark as Shipped</option>
                <option value="delivered">Mark as Delivered</option>
                <option value="cancelled">Mark as Cancelled</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Orders Display */}
      <div className="blitzly-orders-container">
        <div className="blitzly-orders-header">
          <div className="blitzly-orders-info">
            <span className="blitzly-orders-count">
              Showing {sortedOrders.length} of {orders.length} orders
            </span>
            {(filterStatus || searchTerm || dateRange.start || dateRange.end) && (
              <span className="blitzly-filters-active">• Filters Applied</span>
            )}
          </div>
          
          {viewMode === 'table' && (
            <div className="blitzly-table-controls">
              <label className="blitzly-select-all">
                <input
                  type="checkbox"
                  checked={selectedOrders.size === sortedOrders.length && sortedOrders.length > 0}
                  onChange={selectAllOrders}
                />
                Select All
              </label>
            </div>
          )}
        </div>

        {sortedOrders.length === 0 ? (
          <div className="blitzly-empty-state">
            <div className="blitzly-empty-icon">
              <span className="material-icons">inventory_2</span>
            </div>
            <h3>No orders found</h3>
            <p>
              {orders.length === 0 
                ? "No orders have been placed yet." 
                : "No orders match your current filters."
              }
            </p>
            {(filterStatus || searchTerm || dateRange.start || dateRange.end) && (
              <button 
                className="blitzly-btn blitzly-btn-primary"
                onClick={() => {
                  setFilterStatus('');
                  setSearchTerm('');
                  setDateRange({ start: '', end: '' });
                  setQuickFilters({ today: false, thisWeek: false, thisMonth: false, highValue: false });
                }}
              >
                <span className="material-icons">clear_all</span>
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <div className={`blitzly-orders-display ${viewMode === 'grid' ? 'blitzly-grid-view' : 'blitzly-table-view'}`}>
            {viewMode === 'grid' ? (
              <div className="blitzly-orders-grid">
                {sortedOrders.map((order) => {
                  const config = getStatusConfig(order.status);
                  const safeOrder = {
                    ...order,
                    totals: order.totals || {},
                    shippingAddress: order.shippingAddress || {},
                    items: order.items || []
                  };

                  return (
                    <div key={order._id} className="blitzly-order-card">
                      <div className="blitzly-card-header">
                        <div className="blitzly-order-number">
                          <span className="material-icons">receipt_long</span>
                          #{safeOrder.orderNumber || 'N/A'}
                        </div>
                        <div className="blitzly-card-menu">
                          <button className="blitzly-menu-btn">
                            <span className="material-icons">more_vert</span>
                          </button>
                        </div>
                      </div>

                      <div className="blitzly-card-body">
                        <div className="blitzly-customer-info">
                          <div className="blitzly-customer-avatar">
                            <span className="material-icons">person</span>
                          </div>
                          <div className="blitzly-customer-details">
                            <div className="blitzly-customer-name">
                              {safeOrder.shippingAddress.firstName} {safeOrder.shippingAddress.lastName}
                            </div>
                            <div className="blitzly-customer-email">{safeOrder.customerEmail}</div>
                          </div>
                        </div>

                        <div className="blitzly-order-meta">
                          <div className="blitzly-meta-item">
                            <span className="material-icons">schedule</span>
                            {new Date(safeOrder.createdAt).toLocaleDateString()}
                          </div>
                          <div className="blitzly-meta-item">
                            <span className="material-icons">inventory</span>
                            {safeOrder.items.length} items
                          </div>
                        </div>

                        <div className="blitzly-order-status">
                          <span 
                            className="blitzly-status-badge"
                            style={{ backgroundColor: config.bgColor, color: config.color }}
                          >
                            <span className="blitzly-status-emoji">{config.emoji}</span>
                            {(safeOrder.status || 'pending').toUpperCase()}
                          </span>
                        </div>

                        <div className="blitzly-order-total">
                          <span className="blitzly-total-label">Total</span>
                          <span className="blitzly-total-amount">${(safeOrder.totals.total || 0).toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="blitzly-card-actions">
                        <button
                          className="blitzly-action-btn blitzly-btn-view"
                          onClick={() => {
                            setSelectedOrder(safeOrder);
                            setShowDetails(true);
                          }}
                        >
                          <span className="material-icons">visibility</span>
                          View Details
                        </button>
                        <select
                          value={safeOrder.status}
                          onChange={(e) => updateOrderStatus(safeOrder._id, e.target.value)}
                          className="blitzly-status-select"
                          disabled={isUpdatingStatus}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="returned">Returned</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="blitzly-table-container">
                <table className="blitzly-orders-table">
                  <thead>
                    <tr>
                      <th>
                        <label className="blitzly-checkbox">
                          <input
                            type="checkbox"
                            checked={selectedOrders.size === sortedOrders.length && sortedOrders.length > 0}
                            onChange={selectAllOrders}
                          />
                          <span className="blitzly-checkmark"></span>
                        </label>
                      </th>
                      <th>Order</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedOrders.map((order) => {
                      const config = getStatusConfig(order.status);
                      const safeOrder = {
                        ...order,
                        totals: order.totals || {},
                        shippingAddress: order.shippingAddress || {},
                        items: order.items || []
                      };

                      return (
                        <tr key={order._id} className="blitzly-table-row">
                          <td>
                            <label className="blitzly-checkbox">
                              <input
                                type="checkbox"
                                checked={selectedOrders.has(order._id)}
                                onChange={() => toggleOrderSelection(order._id)}
                              />
                              <span className="blitzly-checkmark"></span>
                            </label>
                          </td>
                          <td>
                            <div className="blitzly-order-info">
                              <div className="blitzly-order-number">#{safeOrder.orderNumber}</div>
                              {safeOrder.trackingNumber && (
                                <div className="blitzly-tracking">
                                  <span className="material-icons">local_shipping</span>
                                  {safeOrder.trackingNumber}
                                </div>
                              )}
                            </div>
                          </td>
                          <td>
                            <div className="blitzly-customer-cell">
                              <div className="blitzly-customer-name">
                                {safeOrder.shippingAddress.firstName} {safeOrder.shippingAddress.lastName}
                              </div>
                              <div className="blitzly-customer-email">{safeOrder.customerEmail}</div>
                            </div>
                          </td>
                          <td>
                            <div className="blitzly-date-info">
                              <div className="blitzly-date">{new Date(safeOrder.createdAt).toLocaleDateString()}</div>
                              <div className="blitzly-time">{new Date(safeOrder.createdAt).toLocaleTimeString()}</div>
                            </div>
                          </td>
                          <td>
                            <span 
                              className="blitzly-status-badge"
                              style={{ backgroundColor: config.bgColor, color: config.color }}
                            >
                              <span className="blitzly-status-emoji">{config.emoji}</span>
                              {(safeOrder.status || 'pending').toUpperCase()}
                            </span>
                          </td>
                          <td>
                            <div className="blitzly-items-count">
                              <span className="material-icons">inventory</span>
                              {safeOrder.items.length}
                            </div>
                          </td>
                          <td>
                            <div className="blitzly-amount">${(safeOrder.totals.total || 0).toFixed(2)}</div>
                          </td>
                          <td>
                            <div className="blitzly-actions">
                              <button
                                className="blitzly-action-icon"
                                onClick={() => {
                                  setSelectedOrder(safeOrder);
                                  setShowDetails(true);
                                }}
                                title="View Details"
                              >
                                <span className="material-icons">visibility</span>
                              </button>
                              <button
                                className="blitzly-action-icon"
                                onClick={() => printOrder(safeOrder)}
                                title="Print Order"
                              >
                                <span className="material-icons">print</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {showDetails && selectedOrder && (
        <div className="blitzly-modal-overlay" onClick={() => setShowDetails(false)}>
          <div className="blitzly-modal blitzly-order-modal" onClick={(e) => e.stopPropagation()}>
            <div className="blitzly-modal-header">
              <div className="blitzly-modal-title">
                <span className="material-icons">receipt_long</span>
                <div>
                  <h2>Order #{selectedOrder.orderNumber}</h2>
                  <p>Order placed on {new Date(selectedOrder.createdAt).toLocaleString()}</p>
                </div>
              </div>
              <button 
                className="blitzly-modal-close"
                onClick={() => setShowDetails(false)}
              >
                <span className="material-icons">close</span>
              </button>
            </div>
            
            <div className="blitzly-modal-body">
              <div className="blitzly-order-details">
                {/* Order Status Timeline */}
                <div className="blitzly-detail-section">
                  <h3>
                    <span className="material-icons">timeline</span>
                    Order Timeline
                  </h3>
                  <div className="blitzly-status-timeline">
                    {selectedOrder.statusHistory && selectedOrder.statusHistory.map((history, index) => {
                      const config = getStatusConfig(history.status);
                      return (
                        <div key={index} className="blitzly-timeline-item">
                          <div 
                            className="blitzly-timeline-icon"
                            style={{ backgroundColor: config.color }}
                          >
                            <span className="blitzly-status-emoji">{config.emoji}</span>
                          </div>
                          <div className="blitzly-timeline-content">
                            <div className="blitzly-timeline-status">{history.status.toUpperCase()}</div>
                            <div className="blitzly-timeline-date">{new Date(history.date).toLocaleString()}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Customer Information */}
                <div className="blitzly-detail-section">
                  <h3>
                    <span className="material-icons">person</span>
                    Customer Information
                  </h3>
                  <div className="blitzly-info-grid">
                    <div className="blitzly-info-item">
                      <label>Full Name</label>
                      <span>{selectedOrder.shippingAddress?.firstName} {selectedOrder.shippingAddress?.lastName}</span>
                    </div>
                    <div className="blitzly-info-item">
                      <label>Email Address</label>
                      <span>{selectedOrder.customerEmail}</span>
                    </div>
                    <div className="blitzly-info-item">
                      <label>Phone Number</label>
                      <span>{selectedOrder.shippingAddress?.phone || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {/* Shipping Information */}
                <div className="blitzly-detail-section">
                  <h3>
                    <span className="material-icons">local_shipping</span>
                    Shipping Information
                  </h3>
                  <div className="blitzly-address-card">
                    <p>{selectedOrder.shippingAddress?.address}</p>
                    <p>{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.zipCode}</p>
                    <p>{selectedOrder.shippingAddress?.country}</p>
                  </div>
                  {selectedOrder.trackingNumber && (
                    <div className="blitzly-tracking-info">
                      <span className="material-icons">local_shipping</span>
                      <span>Tracking: {selectedOrder.trackingNumber}</span>
                    </div>
                  )}
                </div>

                {/* Order Items */}
                <div className="blitzly-detail-section blitzly-full-width">
                  <h3>
                    <span className="material-icons">inventory_2</span>
                    Order Items ({selectedOrder.items?.length || 0})
                  </h3>
                  <div className="blitzly-items-list">
                    {selectedOrder.items?.map((item, index) => {
                      const imageUrl = getImageUrl(item.image, item.product);
                      const hasImageError = imageErrors.has(`${index}-${imageUrl}`);
                      
                      return (
                        <div key={`${item._id || index}-${item.title || 'item'}`} className="blitzly-item-card">
                          <div className="blitzly-item-image">
                            {!hasImageError && imageUrl !== '/placeholder-image.jpg' ? (
                              <img 
                                src={imageUrl}
                                alt={item.title || item.product?.title || 'Product'}
                                onLoad={() => console.log('Image loaded:', imageUrl)}
                                onError={() => handleImageError(imageUrl, index)}
                                loading="lazy"
                              />
                            ) : (
                              <div className="blitzly-no-image">
                                <span className="material-icons">image</span>
                                <span>No Image</span>
                              </div>
                            )}
                          </div>
                          <div className="blitzly-item-details">
                            <h4>{item.title || item.product?.title || 'Product not found'}</h4>
                            <div className="blitzly-item-specs">
                              {item.size && <span>Size: {item.size}</span>}
                              {item.color && <span>Color: {item.color}</span>}
                              <span>Qty: {item.quantity || 1}</span>
                            </div>
                          </div>
                          <div className="blitzly-item-pricing">
                            <div className="blitzly-item-price">${(item.price || 0).toFixed(2)}</div>
                            <div className="blitzly-item-total">${((item.price || 0) * (item.quantity || 1)).toFixed(2)}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Order Summary */}
                <div className="blitzly-detail-section">
                  <h3>
                    <span className="material-icons">receipt</span>
                    Order Summary
                  </h3>
                  <div className="blitzly-summary-card">
                    <div className="blitzly-summary-row">
                      <span>Subtotal</span>
                      <span>${(selectedOrder.totals?.subtotal || 0).toFixed(2)}</span>
                    </div>
                    {selectedOrder.totals?.discount > 0 && (
                      <div className="blitzly-summary-row blitzly-discount">
                        <span>Discount</span>
                        <span>-${(selectedOrder.totals.discount).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="blitzly-summary-row">
                      <span>Shipping</span>
                      <span>${(selectedOrder.totals?.shipping || 0).toFixed(2)}</span>
                    </div>
                    <div className="blitzly-summary-row">
                      <span>Tax</span>
                      <span>${(selectedOrder.totals?.tax || 0).toFixed(2)}</span>
                    </div>
                    <div className="blitzly-summary-row blitzly-total">
                      <span>Total</span>
                      <span>${(selectedOrder.totals?.total || 0).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="blitzly-modal-actions">
              <button
                className="blitzly-btn blitzly-btn-secondary"
                onClick={() => printOrder(selectedOrder)}
              >
                <span className="material-icons">print</span>
                Print Order
              </button>
              <button
                className="blitzly-btn blitzly-btn-info"
                onClick={() => sendOrderEmail(selectedOrder._id, 'status_update')}
              >
                <span className="material-icons">email</span>
                Send Update
              </button>
              <select
                value={selectedOrder.status}
                onChange={(e) => updateOrderStatus(selectedOrder._id, e.target.value)}
                className="blitzly-status-update-select"
                disabled={isUpdatingStatus}
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
                <option value="returned">Returned</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManagement;