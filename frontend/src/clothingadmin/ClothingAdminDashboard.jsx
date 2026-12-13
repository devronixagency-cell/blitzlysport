import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ClothingAdminDashboard = () => {
  const navigate = useNavigate();
  const [adminInfo, setAdminInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalRevenue: 0,
    ordersByStatus: {
      pending: 0,
      confirmed: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    },
    recentOrders: [],
    lowStockProducts: [],
    categoryStats: {},
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAdminProfile();
    fetchDashboardStats();
  }, []);

  const fetchAdminProfile = async () => {
    try {
      const token = localStorage.getItem("clothingAdminToken");
      const response = await axios.get(
        `${API_BASE_URL}/api/clothing-admin/profile`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setAdminInfo(response.data.admin);
    } catch (error) {
      console.error("Error fetching profile:", error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    }
  };

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("clothingAdminToken");

      if (!token) {
        handleLogout();
        return;
      }

      console.log("Fetching dashboard stats...");
      const response = await axios.get(
        `${API_BASE_URL}/api/clothing-admin/dashboard/stats`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          timeout: 10000,
        },
      );

      console.log("Dashboard response:", response.data);

      if (response.data.success) {
        setStats(response.data.stats);

        // Generate recent activity from the stats
        generateRecentActivity(response.data.stats);
        setError("");
      } else {
        setError("Failed to fetch dashboard data");
      }
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      if (error.response?.status === 401) {
        handleLogout();
      } else {
        setError(error.message || "Unknown error");
      }
    } finally {
      setLoading(false);
    }
  };

  const generateRecentActivity = (statsData) => {
    const activities = [];

    // Add activities based on recent orders
    if (statsData.recentOrders && statsData.recentOrders.length > 0) {
      statsData.recentOrders.slice(0, 3).forEach((order) => {
        activities.push({
          type: "order",
          title: "New order received",
          subtitle: `#${order.orderNumber} - $${order.total.toFixed(2)}`,
          time: getTimeAgo(order.createdAt),
          status: order.status,
          color: getStatusColor(order.status),
        });
      });
    }

    // Add low stock alerts
    if (statsData.lowStockProducts && statsData.lowStockProducts.length > 0) {
      statsData.lowStockProducts.slice(0, 2).forEach((product) => {
        activities.push({
          type: "inventory",
          title: "Low stock alert",
          subtitle: `${product.title} - Low inventory`,
          time: "System alert",
          status: "alert",
          color: "#f59e0b",
        });
      });
    }

    // Add general activities
    activities.push({
      type: "system",
      title: "Dashboard loaded",
      subtitle: "All systems operational",
      time: "Just now",
      status: "success",
      color: "#10b981",
    });

    setRecentActivity(activities.slice(0, 5));
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    if (diffInMinutes < 1440)
      return `${Math.floor(diffInMinutes / 60)} hrs ago`;
    return `${Math.floor(diffInMinutes / 1440)} days ago`;
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "#f59e0b",
      confirmed: "#3b82f6",
      shipped: "#8b5cf6",
      delivered: "#10b981",
      cancelled: "#ef4444",
    };
    return colors[status] || "#6b7280";
  };

  const handleLogout = () => {
    localStorage.removeItem("clothingAdminToken");
    localStorage.removeItem("clothingAdminData");
    navigate("/clothing-admin/login");
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading Fashion Dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorContent}>
          <div style={styles.errorIcon}>⚠️</div>
          <h2 style={styles.errorTitle}>Dashboard Error</h2>
          <p style={styles.errorMessage}>{error}</p>
          <div style={styles.errorActions}>
            <button
              onClick={fetchDashboardStats}
              style={{ ...styles.button, ...styles.retryButton }}
            >
              🔄 Retry
            </button>
            <button
              onClick={handleLogout}
              style={{ ...styles.button, ...styles.logoutButton }}
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Fashion Products",
      value: stats.totalProducts,
      icon: "👔",
      color: "#3b82f6",
      bgColor: "#eff6ff",
      change: "+12%",
      changeType: "increase",
      subtitle: "Total fashion items",
    },
    {
      title: "Customer Orders",
      value: stats.totalOrders,
      icon: "🛍️",
      color: "#8b5cf6",
      bgColor: "#f3f4f6",
      change: "+8%",
      changeType: "increase",
      subtitle: "All time orders",
    },
    {
      title: "Fashion Customers",
      value: stats.totalCustomers,
      icon: "👥",
      color: "#10b981",
      bgColor: "#ecfdf5",
      change: "+15%",
      changeType: "increase",
      subtitle: "Registered users",
    },
    {
      title: "Total Revenue",
      value: `$${stats.totalRevenue.toLocaleString()}`,
      icon: "💰",
      color: "#f59e0b",
      bgColor: "#fffbeb",
      change: "+23%",
      changeType: "increase",
      subtitle: "Fashion sales",
    },
  ];

  const quickActions = [
    {
      title: "Add New Product",
      icon: "➕",
      path: "/clothing-admin/products",
      color: "#3b82f6",
    },
    {
      title: "Manage Categories",
      icon: "🏷️",
      path: "/clothing-admin/categories",
      color: "#8b5cf6",
    },
    {
      title: "View Orders",
      icon: "📋",
      path: "/clothing-admin/orders",
      color: "#10b981",
    },
  ];

  return (
    <div style={styles.dashboardContainer}>
      {/* Welcome Section */}
      <div style={styles.welcomeSection}>
        <div style={styles.welcomeContent}>
          <h1 style={styles.welcomeTitle}>
            Welcome back, {adminInfo?.name || adminInfo?.firstName || "Admin"}!
            👋
          </h1>
          <p style={styles.welcomeSubtitle}>
            Here's what's happening with your fashion store today
          </p>
        </div>
        <div style={styles.currentDate}>
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </div>
      </div>

      {/* Stats Grid */}
      <div style={styles.statsGrid}>
        {statCards.map((card, index) => (
          <div key={index} style={styles.statCard}>
            <div style={styles.statCardHeader}>
              <div
                style={{
                  ...styles.statIcon,
                  backgroundColor: card.bgColor,
                  color: card.color,
                }}
              >
                {card.icon}
              </div>
              <div style={styles.statChange}>
                <span
                  style={{
                    ...styles.changeText,
                    color:
                      card.changeType === "increase" ? "#10b981" : "#ef4444",
                  }}
                >
                  {card.change}
                </span>
              </div>
            </div>
            <div style={styles.statContent}>
              <h3 style={styles.statValue}>{card.value}</h3>
              <p style={styles.statTitle}>{card.title}</p>
              <span style={styles.statSubtitle}>{card.subtitle}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div style={styles.mainGrid}>
        {/* Quick Actions */}
        <div style={styles.quickActionsSection}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>🚀 Quick Actions</h2>
            <p style={styles.sectionSubtitle}>Frequently used features</p>
          </div>
          <div style={styles.quickActionsGrid}>
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => navigate(action.path)}
                style={{
                  ...styles.quickActionButton,
                  borderLeft: `4px solid ${action.color}`,
                }}
              >
                <div style={styles.actionIcon}>{action.icon}</div>
                <span style={styles.actionTitle}>{action.title}</span>
                <div style={styles.actionArrow}>→</div>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div style={styles.recentActivitySection}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>📊 Recent Activity</h2>
            <button
              style={styles.viewAllButton}
              onClick={() => navigate("/clothing-admin/orders")}
            >
              View All
            </button>
          </div>
          <div style={styles.activityList}>
            {recentActivity.length === 0 ? (
              <div style={styles.noActivity}>
                <p>No recent activity</p>
              </div>
            ) : (
              recentActivity.map((activity, index) => (
                <div key={index} style={styles.activityItem}>
                  <div
                    style={{
                      ...styles.activityIcon,
                      backgroundColor: `${activity.color}15`,
                      color: activity.color,
                    }}
                  >
                    {getActivityIcon(activity.type)}
                  </div>
                  <div style={styles.activityContent}>
                    <div style={styles.activityTitle}>{activity.title}</div>
                    <div style={styles.activitySubtitle}>
                      {activity.subtitle}
                    </div>
                  </div>
                  <div style={styles.activityTime}>{activity.time}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Order Status Overview */}
        <div style={styles.orderStatusSection}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>📋 Order Status Overview</h2>
          </div>
          <div style={styles.orderStatusGrid}>
            {Object.entries(stats.ordersByStatus).map(([status, count]) => (
              <div key={status} style={styles.orderStatusCard}>
                <div
                  style={{
                    ...styles.orderStatusIcon,
                    color: getStatusColor(status),
                  }}
                >
                  {getOrderStatusIcon(status)}
                </div>
                <div style={styles.orderStatusContent}>
                  <div style={styles.orderStatusCount}>{count}</div>
                  <div style={styles.orderStatusLabel}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div style={styles.recentOrdersSection}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>🛍️ Recent Orders</h2>
            <button
              style={styles.viewAllButton}
              onClick={() => navigate("/clothing-admin/orders")}
            >
              View All Orders
            </button>
          </div>
          <div style={styles.ordersTable}>
            {stats.recentOrders && stats.recentOrders.length > 0 ? (
              <table style={styles.table}>
                <thead>
                  <tr style={styles.tableHeader}>
                    <th style={styles.tableHeaderCell}>Order</th>
                    <th style={styles.tableHeaderCell}>Customer</th>
                    <th style={styles.tableHeaderCell}>Status</th>
                    <th style={styles.tableHeaderCell}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.slice(0, 5).map((order, index) => (
                    <tr key={index} style={styles.tableRow}>
                      <td style={styles.tableCell}>#{order.orderNumber}</td>
                      <td style={styles.tableCell}>{order.customerEmail}</td>
                      <td style={styles.tableCell}>
                        <span
                          style={{
                            ...styles.statusBadge,
                            backgroundColor: `${getStatusColor(order.status)}20`,
                            color: getStatusColor(order.status),
                          }}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        ${order.total.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={styles.noData}>
                <p>No recent orders found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper functions
const getActivityIcon = (type) => {
  const icons = {
    order: "🛍️",
    product: "📦",
    customer: "👤",
    inventory: "⚠️",
    system: "⚙️",
  };
  return icons[type] || "📋";
};

const getOrderStatusIcon = (status) => {
  const icons = {
    pending: "⏳",
    confirmed: "✅",
    shipped: "🚚",
    delivered: "📦",
    cancelled: "❌",
  };
  return icons[status] || "📋";
};

const styles = {
  dashboardContainer: {
    padding: "0",
    backgroundColor: "#f8fafc",
    minHeight: "100vh",
  },

  welcomeSection: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "32px",
    padding: "24px",
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
    border: "1px solid #e5e7eb",
  },

  welcomeContent: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  welcomeTitle: {
    margin: 0,
    fontSize: "28px",
    fontWeight: "700",
    color: "#1a1a1a",
    lineHeight: "1.2",
  },

  welcomeSubtitle: {
    margin: 0,
    fontSize: "16px",
    color: "#666666",
  },

  currentDate: {
    fontSize: "14px",
    color: "#666666",
    fontWeight: "500",
    padding: "12px 20px",
    backgroundColor: "#f8fafc",
    borderRadius: "10px",
  },

  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
    gap: "20px",
  },

  spinner: {
    width: "50px",
    height: "50px",
    border: "4px solid #e5e7eb",
    borderTop: "4px solid #667eea",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },

  loadingText: {
    fontSize: "16px",
    color: "#666666",
    fontWeight: "500",
  },

  errorContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "100vh",
    backgroundColor: "#f8fafc",
    padding: "20px",
  },

  errorContent: {
    textAlign: "center",
    maxWidth: "500px",
    padding: "40px",
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1)",
  },

  errorIcon: {
    fontSize: "48px",
    marginBottom: "20px",
  },

  errorTitle: {
    margin: "0 0 16px 0",
    fontSize: "24px",
    fontWeight: "700",
    color: "#dc2626",
  },

  errorMessage: {
    margin: "0 0 24px 0",
    fontSize: "16px",
    color: "#666666",
    lineHeight: "1.6",
  },

  errorActions: {
    display: "flex",
    gap: "12px",
    justifyContent: "center",
  },

  button: {
    padding: "12px 24px",
    border: "none",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: "500",
    cursor: "pointer",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },

  retryButton: {
    backgroundColor: "#667eea",
    color: "#ffffff",
  },

  logoutButton: {
    backgroundColor: "#dc2626",
    color: "#ffffff",
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "24px",
    marginBottom: "32px",
  },

  statCard: {
    padding: "24px",
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
    border: "1px solid #e5e7eb",
    transition: "transform 0.3s ease, box-shadow 0.3s ease",
    cursor: "pointer",
  },

  statCardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "16px",
  },

  statIcon: {
    width: "56px",
    height: "56px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "26px",
    fontWeight: "600",
  },

  statChange: {
    display: "flex",
    alignItems: "center",
  },

  changeText: {
    fontSize: "14px",
    fontWeight: "600",
    padding: "4px 8px",
    borderRadius: "8px",
    backgroundColor: "#ecfdf5",
  },

  statContent: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },

  statValue: {
    margin: 0,
    fontSize: "36px",
    fontWeight: "900",
    color: "#1a1a1a",
    lineHeight: "1",
  },

  statTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "600",
    color: "#374151",
  },

  statSubtitle: {
    fontSize: "14px",
    color: "#6b7280",
  },

  mainGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: "24px",
  },

  quickActionsSection: {
    padding: "24px",
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
    border: "1px solid #e5e7eb",
  },

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },

  sectionTitle: {
    margin: 0,
    fontSize: "20px",
    fontWeight: "700",
    color: "#1a1a1a",
  },

  sectionSubtitle: {
    margin: "4px 0 0 0",
    fontSize: "14px",
    color: "#666666",
  },

  quickActionsGrid: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },

  quickActionButton: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "16px 20px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    cursor: "pointer",
    transition: "all 0.3s ease",
    textAlign: "left",
    fontSize: "16px",
  },

  actionIcon: {
    fontSize: "20px",
    minWidth: "24px",
  },

  actionTitle: {
    flex: 1,
    fontWeight: "600",
    color: "#1a1a1a",
  },

  actionArrow: {
    fontSize: "18px",
    color: "#666666",
    transition: "transform 0.3s ease",
  },

  recentActivitySection: {
    padding: "24px",
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
    border: "1px solid #e5e7eb",
  },

  viewAllButton: {
    padding: "8px 16px",
    backgroundColor: "transparent",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    color: "#666666",
    fontSize: "14px",
    cursor: "pointer",
    transition: "all 0.3s ease",
  },

  activityList: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },

  activityItem: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "16px",
    backgroundColor: "#f8fafc",
    borderRadius: "12px",
    transition: "background-color 0.2s ease",
  },

  activityIcon: {
    width: "44px",
    height: "44px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
  },

  activityContent: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },

  activityTitle: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#1a1a1a",
  },

  activitySubtitle: {
    fontSize: "13px",
    color: "#666666",
  },

  activityTime: {
    fontSize: "12px",
    color: "#999999",
    fontWeight: "500",
  },

  noActivity: {
    textAlign: "center",
    padding: "40px",
    color: "#999999",
  },

  orderStatusSection: {
    padding: "24px",
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
    border: "1px solid #e5e7eb",
  },

  orderStatusGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
    gap: "16px",
  },

  orderStatusCard: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "16px",
    backgroundColor: "#f8fafc",
    borderRadius: "10px",
  },

  orderStatusIcon: {
    fontSize: "24px",
  },

  orderStatusContent: {
    display: "flex",
    flexDirection: "column",
  },

  orderStatusCount: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#1a1a1a",
  },

  orderStatusLabel: {
    fontSize: "12px",
    color: "#666666",
    textTransform: "capitalize",
  },

  recentOrdersSection: {
    padding: "24px",
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
    border: "1px solid #e5e7eb",
    gridColumn: "1 / -1",
  },

  ordersTable: {
    overflowX: "auto",
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
  },

  tableHeader: {
    backgroundColor: "#f8fafc",
  },

  tableHeaderCell: {
    padding: "12px 16px",
    textAlign: "left",
    fontSize: "14px",
    fontWeight: "600",
    color: "#374151",
    borderBottom: "1px solid #e5e7eb",
  },

  tableRow: {
    borderBottom: "1px solid #f3f4f6",
  },

  tableCell: {
    padding: "12px 16px",
    fontSize: "14px",
    color: "#374151",
  },

  statusBadge: {
    padding: "4px 8px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "500",
    textTransform: "capitalize",
  },

  noData: {
    textAlign: "center",
    padding: "40px",
    color: "#999999",
  },
};

// Add CSS animation for spinner
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);

export default ClothingAdminDashboard;
