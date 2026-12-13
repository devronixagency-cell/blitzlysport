import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const ClothingOrderManagement = () => {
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
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
    totalRevenue: 0
  });

  useEffect(() => {
    fetchOrders();
    fetchOrderStats();
  }, [currentPage, filterStatus, searchTerm]);

  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError('');
        setSuccess('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');
      
      const token = localStorage.getItem('clothingAdminToken'); // Fixed token key
      if (!token) {
        setError('Please login to access orders');
        return;
      }

      const params = new URLSearchParams({
        page: currentPage,
        limit: 10
      });

      if (filterStatus) params.append('status', filterStatus);
      if (searchTerm) params.append('search', searchTerm);

      console.log('Fetching orders with params:', params.toString());
      
      const response = await axios.get(`${API_BASE_URL}/api/clothing-admin/orders?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000
      });
      
      console.log('Orders response:', response.data);
      
      if (response.data.success) {
        setOrders(response.data.orders || []);
        setTotalPages(response.data.totalPages || 1);
      } else {
        setError(response.data.message || 'Failed to fetch orders');
        setOrders([]);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      if (error.response?.status === 401) {
        setError('Session expired. Please login again.');
        localStorage.removeItem('clothingAdminToken');
      } else if (error.code === 'ECONNABORTED') {
        setError('Request timeout. Please try again.');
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
      const token = localStorage.getItem('clothingAdminToken'); // Fixed token key
      if (!token) return;

      console.log('Fetching order stats...');
      
      const response = await axios.get(`${API_BASE_URL}/api/clothing-admin/orders/stats`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000
      });
      
      console.log('Order stats response:', response.data);
      
      if (response.data.success) {
        setStats(response.data.stats);
      } else {
        console.warn('Failed to fetch order stats:', response.data.message);
        // Don't show error for stats, just keep default values
      }
    } catch (error) {
      console.error('Error fetching order stats:', error);
      // Don't show error for stats, just keep default values
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('clothingAdminToken'); // Fixed token key
      const response = await axios.put(
        `${API_BASE_URL}/api/clothing-admin/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setSuccess(`Order status updated to ${newStatus}`);
        fetchOrders();
        fetchOrderStats();
        
        // Update selected order if it's currently open
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder({ ...selectedOrder, status: newStatus });
        }
      } else {
        setError(response.data.message || 'Failed to update order status');
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      setError(error.response?.data?.message || 'Failed to update order status');
    }
  };

  const addOrderNote = async (orderId, note) => {
    try {
      const token = localStorage.getItem('clothingAdminToken'); // Fixed token key
      const response = await axios.post(
        `${API_BASE_URL}/api/clothing-admin/orders/${orderId}/notes`,
        { note },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setSuccess('Note added successfully');
        fetchOrders();
        
        // Update selected order
        if (selectedOrder && selectedOrder._id === orderId) {
          const updatedOrders = orders.map(order => 
            order._id === orderId ? response.data.order : order
          );
          setOrders(updatedOrders);
          const updatedOrder = updatedOrders.find(order => order._id === orderId);
          setSelectedOrder(updatedOrder);
        }
      } else {
        setError(response.data.message || 'Failed to add note');
      }
    } catch (error) {
      console.error('Error adding note:', error);
      setError(error.response?.data?.message || 'Failed to add note');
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
          <title>Order ${order.orderNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .order-info { display: flex; justify-content: space-between; margin-bottom: 30px; }
            .section { margin-bottom: 20px; }
            .items-table { width: 100%; border-collapse: collapse; }
            .items-table th, .items-table td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            .total { font-weight: bold; font-size: 1.2em; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Fashion Store - Order Invoice</h1>
            <h2>Order #${order.orderNumber}</h2>
          </div>
          
          <div class="order-info">
            <div>
              <h3>Order Details</h3>
              <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
              <p><strong>Status:</strong> ${order.status}</p>
              <p><strong>Payment:</strong> ${order.paymentStatus}</p>
            </div>
            <div>
              <h3>Shipping Address</h3>
              <p>${order.shippingAddress?.firstName} ${order.shippingAddress?.lastName}</p>
              <p>${order.shippingAddress?.address}</p>
              <p>${order.shippingAddress?.city}, ${order.shippingAddress?.state} ${order.shippingAddress?.zipCode}</p>
              <p>${order.shippingAddress?.country}</p>
            </div>
          </div>
          
          <div class="section">
            <h3>Order Items</h3>
            <table class="items-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Size</th>
                  <th>Color</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${order.items?.map(item => `
                  <tr>
                    <td>${item.product?.title || item.title || 'N/A'}</td>
                    <td>${item.size || 'N/A'}</td>
                    <td>${item.color || 'N/A'}</td>
                    <td>${item.quantity || 0}</td>
                    <td>$${(item.price || 0).toFixed(2)}</td>
                    <td>$${((item.price || 0) * (item.quantity || 0)).toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          <div class="section">
            <div class="total">
              <p>Subtotal: $${(order.subtotal || 0).toFixed(2)}</p>
              <p>Shipping: $${(order.shipping || 0).toFixed(2)}</p>
              <p>Tax: $${(order.tax || 0).toFixed(2)}</p>
              <p><strong>Total: $${(order.total || 0).toFixed(2)}</strong></p>
            </div>
          </div>
        </body>
      </html>
    `;
  };

  // Filter and sort orders
  const filteredOrders = orders.filter(order => {
    if (!order) return false;
    
    const matchesStatus = !filterStatus || order.status === filterStatus;
    const matchesSearch = !searchTerm || 
      (order.orderNumber && order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (order.customerEmail && order.customerEmail.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (order.shippingAddress && 
        `${order.shippingAddress.firstName} ${order.shippingAddress.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesDateRange = (!dateRange.start || new Date(order.createdAt) >= new Date(dateRange.start)) &&
      (!dateRange.end || new Date(order.createdAt) <= new Date(dateRange.end));
    
    return matchesStatus && matchesSearch && matchesDateRange;
  });

  const sortedOrders = [...filteredOrders].sort((a, b) => {
    switch (sortBy) {
      case 'oldest':
        return new Date(a.createdAt) - new Date(b.createdAt);
      case 'amount-high':
        return (b.total || 0) - (a.total || 0);
      case 'amount-low':
        return (a.total || 0) - (b.total || 0);
      case 'status':
        return (a.status || '').localeCompare(b.status || '');
      default:
        return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });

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

  const getStatusIcon = (status) => {
    const icons = {
      pending: '⏳',
      confirmed: '✅',
      shipped: '🚚',
      delivered: '📦',
      cancelled: '❌'
    };
    return icons[status] || '📋';
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading fashion orders...</p>
      </div>
    );
  }

  return (
    <div style={styles.orderManagement}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerTitle}>
            <h1 style={styles.title}>📋 Fashion Order Management</h1>
            <p style={styles.subtitle}>Manage and track all customer fashion orders</p>
          </div>
          <div style={styles.headerActions}>
            <button 
              style={styles.refreshButton}
              onClick={() => {
                fetchOrders();
                fetchOrderStats();
              }}
            >
              🔄 Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div style={{...styles.alert, ...styles.alertError}}>
          <span style={styles.alertIcon}>❌</span>
          <span style={styles.alertText}>{error}</span>
          <button onClick={() => setError('')} style={styles.alertClose}>×</button>
        </div>
      )}
      {success && (
        <div style={{...styles.alert, ...styles.alertSuccess}}>
          <span style={styles.alertIcon}>✅</span>
          <span style={styles.alertText}>{success}</span>
          <button onClick={() => setSuccess('')} style={styles.alertClose}>×</button>
        </div>
      )}

      {/* Stats Cards */}
      <div style={styles.statsGrid}>
        {[
          { label: 'Total Orders', value: stats.total, icon: '📊', color: '#3b82f6' },
          { label: 'Pending', value: stats.pending, icon: '⏳', color: '#f59e0b' },
          { label: 'Confirmed', value: stats.confirmed, icon: '✅', color: '#3b82f6' },
          { label: 'Shipped', value: stats.shipped, icon: '🚚', color: '#8b5cf6' },
          { label: 'Delivered', value: stats.delivered, icon: '📦', color: '#10b981' },
          { label: 'Revenue', value: `$${(stats.totalRevenue || 0).toFixed(2)}`, icon: '💰', color: '#f59e0b' }
        ].map((stat, index) => (
          <div key={index} style={{...styles.statCard, borderTop: `4px solid ${stat.color}`}}>
            <div style={styles.statHeader}>
              <span style={{...styles.statIcon, color: stat.color}}>{stat.icon}</span>
              <span style={styles.statLabel}>{stat.label}</span>
            </div>
            <div style={{...styles.statValue, color: stat.color}}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={styles.filtersContainer}>
        <div style={styles.filterGroup}>
          <input
            type="text"
            placeholder="🔍 Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>
        
        <div style={styles.filterGroup}>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div style={styles.filterGroup}>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="amount-high">Amount: High to Low</option>
            <option value="amount-low">Amount: Low to High</option>
            <option value="status">Status</option>
          </select>
        </div>

        <div style={styles.filterGroup}>
          <input
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            style={styles.dateInput}
          />
          <span style={styles.dateConnector}>to</span>
          <input
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            style={styles.dateInput}
          />
        </div>
      </div>

      {/* Orders Table */}
      <div style={styles.ordersContainer}>
        {sortedOrders.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>📋</div>
            <h3 style={styles.emptyTitle}>No fashion orders found</h3>
            <p style={styles.emptyMessage}>
              {searchTerm || filterStatus ? 'Try adjusting your search or filter criteria.' : 'No orders have been placed yet.'}
            </p>
            {(searchTerm || filterStatus) && (
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setFilterStatus('');
                  setDateRange({ start: '', end: '' });
                }}
                style={styles.clearFiltersButton}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div style={styles.tableContainer}>
              <table style={styles.ordersTable}>
                <thead style={styles.tableHeader}>
                  <tr>
                    <th style={styles.tableHeaderCell}>Order #</th>
                    <th style={styles.tableHeaderCell}>Customer</th>
                    <th style={styles.tableHeaderCell}>Date</th>
                    <th style={styles.tableHeaderCell}>Status</th>
                    <th style={styles.tableHeaderCell}>Payment</th>
                    <th style={styles.tableHeaderCell}>Items</th>
                    <th style={styles.tableHeaderCell}>Total</th>
                    <th style={styles.tableHeaderCell}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedOrders.map((order) => (
                    <tr key={order._id} style={styles.tableRow}>
                      <td style={styles.tableCell}>
                        <div style={styles.orderNumber}>
                          <strong>{order.orderNumber}</strong>
                        </div>
                      </td>
                      <td style={styles.tableCell}>
                        <div style={styles.customerInfo}>
                          <div style={styles.customerName}>
                            {order.shippingAddress?.firstName} {order.shippingAddress?.lastName}
                          </div>
                          <div style={styles.customerEmail}>{order.customerEmail}</div>
                        </div>
                      </td>
                      <td style={styles.tableCell}>
                        <div style={styles.orderDate}>
                          <div>{new Date(order.createdAt).toLocaleDateString()}</div>
                          <div style={styles.orderTime}>{new Date(order.createdAt).toLocaleTimeString()}</div>
                        </div>
                      </td>
                      <td style={styles.tableCell}>
                        <span 
                          style={{
                            ...styles.statusBadge,
                            backgroundColor: getStatusColor(order.status),
                            color: '#ffffff'
                          }}
                        >
                          {getStatusIcon(order.status)} {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        <span style={{
                          ...styles.paymentStatus,
                          color: order.paymentStatus === 'paid' ? '#10b981' : '#f59e0b'
                        }}>
                          {order.paymentStatus === 'paid' ? '✅' : '⏳'} {order.paymentStatus?.charAt(0).toUpperCase() + order.paymentStatus?.slice(1)}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        <div style={styles.itemsCount}>
                          {order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}
                        </div>
                      </td>
                      <td style={styles.tableCell}>
                        <div style={styles.orderTotal}>
                          <strong>${(order.total || 0).toFixed(2)}</strong>
                        </div>
                      </td>
                      <td style={styles.tableCell}>
                        <div style={styles.actionButtons}>
                          <button
                            style={styles.viewButton}
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowDetails(true);
                            }}
                            title="View Details"
                          >
                            👁️
                          </button>
                          <button
                            style={styles.printButton}
                            onClick={() => printOrder(order)}
                            title="Print Order"
                          >
                            🖨️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={styles.pagination}>
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  style={{
                    ...styles.paginationButton,
                    ...(currentPage === 1 ? styles.paginationButtonDisabled : {})
                  }}
                >
                  Previous
                </button>
                <span style={styles.paginationInfo}>
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  style={{
                    ...styles.paginationButton,
                    ...(currentPage === totalPages ? styles.paginationButtonDisabled : {})
                  }}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Order Details Modal */}
      {showDetails && selectedOrder && (
        <div style={styles.modalOverlay} onClick={() => setShowDetails(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Order Details - {selectedOrder.orderNumber}</h2>
              <button 
                style={styles.modalClose}
                onClick={() => setShowDetails(false)}
              >
                ×
              </button>
            </div>
            
            <div style={styles.modalBody}>
              <div style={styles.orderDetailsGrid}>
                {/* Order Info */}
                <div style={styles.detailSection}>
                  <h3 style={styles.sectionTitle}>📋 Order Information</h3>
                  <div style={styles.detailGrid}>
                    <div style={styles.detailItem}>
                      <label style={styles.detailLabel}>Order Number:</label>
                      <span style={styles.detailValue}>{selectedOrder.orderNumber}</span>
                    </div>
                    <div style={styles.detailItem}>
                      <label style={styles.detailLabel}>Date:</label>
                      <span style={styles.detailValue}>{new Date(selectedOrder.createdAt).toLocaleString()}</span>
                    </div>
                    <div style={styles.detailItem}>
                      <label style={styles.detailLabel}>Status:</label>
                      <select
                        value={selectedOrder.status}
                        onChange={(e) => updateOrderStatus(selectedOrder._id, e.target.value)}
                        style={styles.statusSelect}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div style={styles.detailItem}>
                      <label style={styles.detailLabel}>Payment Status:</label>
                      <span style={{
                        ...styles.detailValue,
                        color: selectedOrder.paymentStatus === 'paid' ? '#10b981' : '#f59e0b'
                      }}>
                        {selectedOrder.paymentStatus?.charAt(0).toUpperCase() + selectedOrder.paymentStatus?.slice(1)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Customer Info */}
                <div style={styles.detailSection}>
                  <h3 style={styles.sectionTitle}>👤 Customer Information</h3>
                  <div style={styles.detailGrid}>
                    <div style={styles.detailItem}>
                      <label style={styles.detailLabel}>Name:</label>
                      <span style={styles.detailValue}>
                        {selectedOrder.shippingAddress?.firstName} {selectedOrder.shippingAddress?.lastName}
                      </span>
                    </div>
                    <div style={styles.detailItem}>
                      <label style={styles.detailLabel}>Email:</label>
                      <span style={styles.detailValue}>{selectedOrder.customerEmail}</span>
                    </div>
                    <div style={styles.detailItem}>
                      <label style={styles.detailLabel}>Phone:</label>
                      <span style={styles.detailValue}>{selectedOrder.shippingAddress?.phone}</span>
                    </div>
                  </div>
                </div>

                {/* Shipping Address */}
                <div style={styles.detailSection}>
                  <h3 style={styles.sectionTitle}>🚚 Shipping Address</h3>
                  <div style={styles.addressInfo}>
                    <p>{selectedOrder.shippingAddress?.address}</p>
                    <p>{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.zipCode}</p>
                    <p>{selectedOrder.shippingAddress?.country}</p>
                  </div>
                </div>

                {/* Order Items */}
                <div style={{...styles.detailSection, ...styles.fullWidth}}>
                  <h3 style={styles.sectionTitle}>📦 Order Items</h3>
                  <div style={styles.itemsTableContainer}>
                    <table style={styles.itemsTable}>
                      <thead>
                        <tr style={styles.itemsTableHeader}>
                          <th style={styles.itemsTableHeaderCell}>Product</th>
                          <th style={styles.itemsTableHeaderCell}>Size</th>
                          <th style={styles.itemsTableHeaderCell}>Color</th>
                          <th style={styles.itemsTableHeaderCell}>Quantity</th>
                          <th style={styles.itemsTableHeaderCell}>Price</th>
                          <th style={styles.itemsTableHeaderCell}>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedOrder.items?.map((item, index) => (
                          <tr key={index} style={styles.itemsTableRow}>
                            <td style={styles.itemsTableCell}>
                              <div style={styles.productInfo}>
                                <strong>{item.product?.title || item.title || 'N/A'}</strong>
                              </div>
                            </td>
                            <td style={styles.itemsTableCell}>{item.size || 'N/A'}</td>
                            <td style={styles.itemsTableCell}>{item.color || 'N/A'}</td>
                            <td style={styles.itemsTableCell}>{item.quantity || 0}</td>
                            <td style={styles.itemsTableCell}>${(item.price || 0).toFixed(2)}</td>
                            <td style={styles.itemsTableCell}>
                              <strong>${((item.price || 0) * (item.quantity || 0)).toFixed(2)}</strong>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Order Totals */}
                <div style={styles.detailSection}>
                  <h3 style={styles.sectionTitle}>💰 Order Summary</h3>
                  <div style={styles.totalsGrid}>
                    <div style={styles.totalRow}>
                      <span>Subtotal:</span>
                      <span>${(selectedOrder.subtotal || 0).toFixed(2)}</span>
                    </div>
                    <div style={styles.totalRow}>
                      <span>Shipping:</span>
                      <span>${(selectedOrder.shipping || 0).toFixed(2)}</span>
                    </div>
                    <div style={styles.totalRow}>
                      <span>Tax:</span>
                      <span>${(selectedOrder.tax || 0).toFixed(2)}</span>
                    </div>
                    <div style={{...styles.totalRow, ...styles.finalTotal}}>
                      <span><strong>Total:</strong></span>
                      <span><strong>${(selectedOrder.total || 0).toFixed(2)}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Order Notes */}
                <div style={{...styles.detailSection, ...styles.fullWidth}}>
                  <h3 style={styles.sectionTitle}>📝 Order Notes</h3>
                  <div style={styles.notesSection}>
                    {selectedOrder.notes && selectedOrder.notes.length > 0 ? (
                      <div style={styles.notesList}>
                        {selectedOrder.notes.map((note, index) => (
                          <div key={index} style={styles.noteItem}>
                            <div style={styles.noteContent}>{note.content}</div>
                            <div style={styles.noteMeta}>
                              By {note.addedBy} on {new Date(note.createdAt).toLocaleString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p style={styles.noNotes}>No notes added yet</p>
                    )}
                    
                    <div style={styles.addNote}>
                      <textarea
                        placeholder="Add a note about this order..."
                        rows="3"
                        id={`note-${selectedOrder._id}`}
                        style={styles.noteTextarea}
                      />
                      <button
                        style={styles.addNoteButton}
                        onClick={() => {
                          const note = document.getElementById(`note-${selectedOrder._id}`).value;
                          if (note.trim()) {
                            addOrderNote(selectedOrder._id, note);
                            document.getElementById(`note-${selectedOrder._id}`).value = '';
                          }
                        }}
                      >
                        Add Note
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={styles.modalActions}>
                <button
                  style={styles.printOrderButton}
                  onClick={() => printOrder(selectedOrder)}
                >
                  🖨️ Print Order
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Comprehensive styles object
const styles = {
  orderManagement: {
    padding: '0',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
  },

  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '50vh',
    gap: '20px'
  },

  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #e5e7eb',
    borderTop: '4px solid #667eea',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },

  loadingText: {
    fontSize: '16px',
    color: '#666666',
    fontWeight: '500'
  },

  header: {
    backgroundColor: '#ffffff',
    padding: '24px 32px',
    marginBottom: '24px',
    borderRadius: '16px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb'
  },

  headerContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },

  headerTitle: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },

  title: {
    margin: 0,
    fontSize: '28px',
    fontWeight: '700',
    color: '#1a1a1a'
  },

  subtitle: {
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
    padding: '12px 20px',
    backgroundColor: '#f8fafc',
    color: '#374151',
    border: '1px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },

  alert: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px 20px',
    borderRadius: '10px',
    marginBottom: '20px',
    fontSize: '14px',
    fontWeight: '500'
  },

  alertError: {
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    border: '1px solid #fecaca'
  },

  alertSuccess: {
    backgroundColor: '#f0fdf4',
    color: '#16a34a',
    border: '1px solid #bbf7d0'
  },

  alertIcon: {
    fontSize: '16px'
  },

  alertText: {
    flex: 1
  },

  alertClose: {
    background: 'none',
    border: 'none',
    fontSize: '18px',
    cursor: 'pointer',
    padding: '0',
    minWidth: '20px',
    height: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '24px'
  },

  statCard: {
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb'
  },

  statHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px'
  },

  statIcon: {
    fontSize: '20px'
  },

  statLabel: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#6b7280'
  },

  statValue: {
    fontSize: '24px',
    fontWeight: '700'
  },

  filtersContainer: {
    display: 'flex',
    gap: '16px',
    marginBottom: '24px',
    flexWrap: 'wrap',
    alignItems: 'center',
    padding: '20px',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb'
  },

  filterGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },

  searchInput: {
    padding: '10px 16px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    minWidth: '250px',
    outline: 'none',
    transition: 'border-color 0.2s'
  },

  filterSelect: {
    padding: '10px 16px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    backgroundColor: '#ffffff',
    outline: 'none',
    cursor: 'pointer'
  },

  dateInput: {
    padding: '10px 16px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none'
  },

  dateConnector: {
    fontSize: '14px',
    color: '#6b7280',
    margin: '0 8px'
  },

  ordersContainer: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb',
    overflow: 'hidden'
  },

  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 20px',
    textAlign: 'center'
  },

  emptyIcon: {
    fontSize: '64px',
    marginBottom: '20px',
    opacity: 0.5
  },

  emptyTitle: {
    margin: '0 0 12px 0',
    fontSize: '20px',
    fontWeight: '600',
    color: '#374151'
  },

  emptyMessage: {
    margin: '0 0 24px 0',
    fontSize: '16px',
    color: '#6b7280'
  },

  clearFiltersButton: {
    padding: '10px 20px',
    backgroundColor: '#667eea',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer'
  },

  tableContainer: {
    overflowX: 'auto'
  },

  ordersTable: {
    width: '100%',
    borderCollapse: 'collapse'
  },

  tableHeader: {
    backgroundColor: '#f9fafb'
  },

  tableHeaderCell: {
    padding: '16px',
    textAlign: 'left',
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
    borderBottom: '1px solid #e5e7eb'
  },

  tableRow: {
    borderBottom: '1px solid #f3f4f6',
    transition: 'background-color 0.2s'
  },

  tableCell: {
    padding: '16px',
    fontSize: '14px',
    color: '#374151',
    verticalAlign: 'top'
  },

  orderNumber: {
    fontWeight: '600',
    color: '#1a1a1a'
  },

  customerInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },

  customerName: {
    fontWeight: '500',
    color: '#1a1a1a'
  },

  customerEmail: {
    fontSize: '12px',
    color: '#6b7280'
  },

  orderDate: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },

  orderTime: {
    fontSize: '12px',
    color: '#6b7280'
  },

  statusBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '500',
    textTransform: 'capitalize'
  },

  paymentStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '12px',
    fontWeight: '500',
    textTransform: 'capitalize'
  },

  itemsCount: {
    fontSize: '14px',
    color: '#374151'
  },

  orderTotal: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1a1a1a'
  },

  actionButtons: {
    display: 'flex',
    gap: '8px'
  },

  viewButton: {
    padding: '8px 12px',
    backgroundColor: '#3b82f6',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },

  printButton: {
    padding: '8px 12px',
    backgroundColor: '#6b7280',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },

  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '16px',
    padding: '20px',
    borderTop: '1px solid #e5e7eb'
  },

  paginationButton: {
    padding: '8px 16px',
    backgroundColor: '#667eea',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },

  paginationButtonDisabled: {
    backgroundColor: '#d1d5db',
    cursor: 'not-allowed'
  },

  paginationInfo: {
    fontSize: '14px',
    color: '#6b7280',
    fontWeight: '500'
  },

  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px'
  },

  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    maxWidth: '90vw',
    maxHeight: '90vh',
    width: '1000px',
    overflow: 'hidden',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
  },

  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px',
    borderBottom: '1px solid #e5e7eb',
    backgroundColor: '#f9fafb'
  },

  modalTitle: {
    margin: 0,
    fontSize: '20px',
    fontWeight: '700',
    color: '#1a1a1a'
  },

  modalClose: {
    background: 'none',
    border: 'none',
    fontSize: '24px',
    cursor: 'pointer',
    padding: '4px',
    color: '#6b7280',
    borderRadius: '4px',
    transition: 'color 0.2s'
  },

  modalBody: {
    padding: '24px',
    maxHeight: '70vh',
    overflowY: 'auto'
  },

  orderDetailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '24px'
  },

  detailSection: {
    padding: '20px',
    backgroundColor: '#f8fafc',
    borderRadius: '12px',
    border: '1px solid #e5e7eb'
  },

  fullWidth: {
    gridColumn: '1 / -1'
  },

  sectionTitle: {
    margin: '0 0 16px 0',
    fontSize: '18px',
    fontWeight: '600',
    color: '#1a1a1a'
  },

  detailGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },

  detailItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 0',
    borderBottom: '1px solid #e5e7eb'
  },

  detailLabel: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#6b7280'
  },

  detailValue: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#1a1a1a'
  },

  statusSelect: {
    padding: '6px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '14px',
    backgroundColor: '#ffffff',
    outline: 'none'
  },

  addressInfo: {
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#374151'
  },

  itemsTableContainer: {
    overflowX: 'auto'
  },

  itemsTable: {
    width: '100%',
    borderCollapse: 'collapse'
  },

  itemsTableHeader: {
    backgroundColor: '#f3f4f6'
  },

  itemsTableHeaderCell: {
    padding: '12px',
    textAlign: 'left',
    fontSize: '12px',
    fontWeight: '600',
    color: '#374151',
    borderBottom: '1px solid #e5e7eb'
  },

  itemsTableRow: {
    borderBottom: '1px solid #f3f4f6'
  },

  itemsTableCell: {
    padding: '12px',
    fontSize: '14px',
    color: '#374151'
  },

  productInfo: {
    fontSize: '14px',
    fontWeight: '500'
  },

  totalsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },

  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 0',
    fontSize: '14px',
    color: '#374151'
  },

  finalTotal: {
    borderTop: '2px solid #e5e7eb',
    marginTop: '8px',
    paddingTop: '16px',
    fontSize: '16px',
    color: '#1a1a1a'
  },

  notesSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },

  notesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },

  noteItem: {
    padding: '12px',
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    border: '1px solid #e5e7eb'
  },

  noteContent: {
    fontSize: '14px',
    color: '#374151',
    marginBottom: '8px'
  },

  noteMeta: {
    fontSize: '12px',
    color: '#6b7280'
  },

  noNotes: {
    fontSize: '14px',
    color: '#6b7280',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: '20px'
  },

  addNote: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },

  noteTextarea: {
    padding: '12px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    resize: 'vertical',
    outline: 'none',
    minHeight: '80px'
  },

  addNoteButton: {
    alignSelf: 'flex-start',
    padding: '10px 20px',
    backgroundColor: '#667eea',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer'
  },

  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '24px',
    paddingTop: '24px',
    borderTop: '1px solid #e5e7eb'
  },

  printOrderButton: {
    padding: '12px 24px',
    backgroundColor: '#6b7280',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  }
};

// Add CSS animation
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  .order-management table tr:hover {
    background-color: #f9fafb;
  }
  
  .order-management button:hover {
    opacity: 0.9;
    transform: translateY(-1px);
  }
  
  .order-management input:focus,
  .order-management select:focus,
  .order-management textarea:focus {
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;
document.head.appendChild(styleSheet);

export default ClothingOrderManagement;