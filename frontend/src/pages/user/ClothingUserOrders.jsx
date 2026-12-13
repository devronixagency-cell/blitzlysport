// src/pages/user/UserOrders.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/ClothingAuthContext";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import "./ClothingUserOrders.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ClothingUserOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelOrderId, setCancelOrderId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const { user, token, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/clothing-user/login");
      return;
    }
    fetchOrders();
  }, [currentPage, statusFilter, sortBy, isAuthenticated, navigate]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: "8",
        sort: sortBy,
      });

      if (statusFilter) {
        params.append("status", statusFilter);
      }

      if (searchTerm) {
        params.append("search", searchTerm);
      }

      const response = await axios.get(
        `${API_BASE_URL}/api/Clothinguser/orders?${params}`,
        config,
      );

      if (response.data.success) {
        setOrders(response.data.orders);
        setTotalPages(response.data.totalPages);
      } else {
        throw new Error(response.data.message || "Failed to fetch orders");
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      if (error.response?.status === 401) {
        navigate("/clothing-user/login");
      } else {
        setError(error.response?.data?.message || "Failed to load orders");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      await axios.patch(
        `${API_BASE_URL}/api/Clothinguser/orders/${cancelOrderId}/cancel`,
        {},
        config,
      );

      setShowCancelModal(false);
      setCancelOrderId(null);
      fetchOrders();
    } catch (error) {
      setError("Failed to cancel order");
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchOrders();
  };

  // Modernized status colors for a white background
  const getStatusColorClass = (status) => {
    const classes = {
      pending: "status-pending",
      confirmed: "status-confirmed",
      processing: "status-processing",
      shipped: "status-shipped",
      delivered: "status-delivered",
      cancelled: "status-cancelled",
    };
    return classes[status] || "status-default";
  };

  // Framer Motion Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 300, damping: 30 },
    },
  };

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { type: "spring", stiffness: 300, damping: 30 },
    },
    exit: { opacity: 0, scale: 0.95, y: 20, transition: { duration: 0.2 } },
  };

  if (loading) {
    return (
      <div className="blz-orders-layout">
        <div className="blz-loading-wrapper">
          <div className="blz-spinner"></div>
          <p>Retrieving your order history...</p>
        </div>
      </div>
    );
  }

  const orderStats = {
    total: orders.length,
    pending: orders.filter((order) => order.status === "pending").length,
    delivered: orders.filter((order) => order.status === "delivered").length,
    totalSpent: orders.reduce((sum, order) => sum + (order.total || 0), 0),
  };

  return (
    <div className="blz-orders-layout">
      <div className="blz-orders-container">
        {/* Header */}
        <motion.div
          className="blz-orders-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="blz-breadcrumb">
            <Link to="/clothing-user/dashboard">Dashboard</Link>
            <span className="separator">/</span>
            <span>My Orders</span>
          </div>
          <h1 className="blz-page-title">Order History</h1>
          <p className="blz-page-subtitle">
            Manage, track, and review your purchases.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          className="blz-orders-stats"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="blz-stat-box">
            <div className="stat-value">{orderStats.total}</div>
            <div className="stat-label">Total Orders</div>
          </div>
          <div className="blz-stat-box">
            <div className="stat-value">{orderStats.pending}</div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="blz-stat-box">
            <div className="stat-value">{orderStats.delivered}</div>
            <div className="stat-label">Delivered</div>
          </div>
          <div className="blz-stat-box">
            <div className="stat-value">
              ${orderStats.totalSpent.toFixed(2)}
            </div>
            <div className="stat-label">Total Spent</div>
          </div>
        </motion.div>

        {/* Controls: Search & Filters */}
        <motion.div
          className="blz-orders-controls"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <form onSubmit={handleSearch} className="blz-search-form">
            <div className="search-input-wrapper">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                placeholder="Search by order number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button type="submit" className="blz-btn-dark">
              Search
            </button>
          </form>

          <div className="blz-filters">
            <div className="select-wrapper">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="select-wrapper">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="highest">Highest Amount</option>
                <option value="lowest">Lowest Amount</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Global Error Handle */}
        <AnimatePresence>
          {error && (
            <motion.div
              className="blz-error-alert"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <span>{error}</span>
              <button onClick={fetchOrders}>Retry</button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Orders Grid / Empty State */}
        {orders.length === 0 ? (
          <motion.div
            className="blz-empty-state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            >
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            </svg>
            <h3>No orders found</h3>
            <p>
              {statusFilter
                ? `No ${statusFilter} orders match your criteria.`
                : "You haven't placed any orders yet."}
            </p>
            <Link to="/clothing-shop" className="blz-btn-dark">
              Start Shopping
            </Link>
          </motion.div>
        ) : (
          <>
            <motion.div
              className="blz-orders-grid"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {orders.map((order) => (
                <motion.div
                  key={order._id}
                  className="blz-order-card"
                  variants={cardVariants}
                  layout
                >
                  <div className="card-header">
                    <div className="order-meta">
                      <h3>#{order.orderNumber}</h3>
                      <p>
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <span
                      className={`blz-badge ${getStatusColorClass(order.status)}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="card-body">
                    <div className="order-summary-row">
                      <span className="label">Items</span>
                      <span className="value">{order.items?.length || 0}</span>
                    </div>
                    <div className="order-summary-row total-row">
                      <span className="label">Total</span>
                      <span className="value">
                        ${(order.total || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="card-actions">
                    <Link
                      to={`/clothing-user/orders/${order._id}`}
                      className="blz-btn-outline"
                    >
                      View Details
                    </Link>
                    {["pending", "confirmed"].includes(order.status) && (
                      <button
                        className="blz-btn-danger-outline"
                        onClick={() => {
                          setCancelOrderId(order._id);
                          setShowCancelModal(true);
                        }}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="blz-pagination">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="blz-page-btn"
                >
                  Prev
                </button>
                <span className="page-indicator">
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="blz-page-btn"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Cancel Confirmation Modal */}
      <AnimatePresence>
        {showCancelModal && (
          <motion.div
            className="blz-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCancelModal(false)}
          >
            <motion.div
              className="blz-modal-content"
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
            >
              <h2>Cancel Order</h2>
              <p>
                Are you sure you want to cancel this order? This action cannot
                be undone.
              </p>
              <div className="modal-action-buttons">
                <button
                  className="blz-btn-outline"
                  onClick={() => setShowCancelModal(false)}
                >
                  Keep Order
                </button>
                <button className="blz-btn-danger" onClick={handleCancelOrder}>
                  Yes, Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ClothingUserOrders;
