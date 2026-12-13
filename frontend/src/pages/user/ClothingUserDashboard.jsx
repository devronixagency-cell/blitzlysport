// src/pages/user/ClothingUserDashboard.jsx
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/ClothingAuthContext";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ClothingUserDashboard = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalSpent: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const { user, token, isAuthenticated } = useAuth();
  const location = useLocation();
  const welcomeMessage = location.state?.message;

  useEffect(() => {
    if (isAuthenticated && user && token) {
      fetchDashboardData();
      fetchTrendingProducts();
      fetchRecommendations();
      fetchNotifications();
    } else if (!isAuthenticated) {
      setLoading(false);
      setError("Please log in to view your dashboard");
    }
  }, [user, token, isAuthenticated]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      };
      const response = await axios.get(
        `${API_BASE_URL}/api/Clothinguser/dashboard-stats`,
        config,
      );
      if (response.data.success) {
        setStats(response.data.stats);
        setRecentOrders(response.data.recentOrders || []);
      } else {
        throw new Error(
          response.data.message || "Failed to fetch dashboard data",
        );
      }
    } catch (error) {
      console.error("Dashboard fetch error:", error);
      if (error.response?.status === 401)
        setError("Please log in to view your dashboard");
      else
        setError(
          error.response?.data?.message || "Failed to load dashboard data",
        );
    } finally {
      setLoading(false);
    }
  };

  const fetchTrendingProducts = async () => {
    try {
      setTrendingProducts([
        {
          id: 1,
          name: "Summer Collection Dress",
          price: 89.99,
          image: "/api/placeholder/200/250",
          trending: true,
        },
        {
          id: 2,
          name: "Casual Denim Jacket",
          price: 79.99,
          image: "/api/placeholder/200/250",
          trending: true,
        },
        {
          id: 3,
          name: "Premium Cotton T-Shirt",
          price: 29.99,
          image: "/api/placeholder/200/250",
          trending: true,
        },
        {
          id: 4,
          name: "Designer Sneakers",
          price: 149.99,
          image: "/api/placeholder/200/250",
          trending: true,
        },
      ]);
    } catch (error) {
      console.error("Error fetching trending products:", error);
    }
  };

  const fetchRecommendations = async () => {
    try {
      setRecommendations([
        { id: 1, name: "Based on your recent purchases", type: "personal" },
        { id: 2, name: "Trending in your size", type: "trending" },
        { id: 3, name: "Similar to your favorites", type: "similar" },
      ]);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
    }
  };

  const fetchNotifications = async () => {
    try {
      setNotifications([
        {
          id: 1,
          message: "Your order #1234 has been shipped!",
          type: "order",
          time: "2 hours ago",
        },
        {
          id: 2,
          message: "New arrivals in your favorite category",
          type: "promotion",
          time: "1 day ago",
        },
        {
          id: 3,
          message: "Complete your profile for better recommendations",
          type: "profile",
          time: "3 days ago",
        },
      ]);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      pending: { bg: "#f5f5f0", color: "#666", label: "Pending" },
      confirmed: { bg: "#e8f5e9", color: "#2e7d32", label: "Confirmed" },
      processing: { bg: "#fff3e0", color: "#e65100", label: "Processing" },
      shipped: { bg: "#e3f2fd", color: "#1565c0", label: "Shipped" },
      delivered: { bg: "#e8f5e9", color: "#1b5e20", label: "Delivered" },
      cancelled: { bg: "#fce4ec", color: "#b71c1c", label: "Cancelled" },
    };
    return map[status] || { bg: "#f5f5f0", color: "#666", label: status };
  };

  // ── Loading ──
  if (loading)
    return (
      <div className="cbd-page">
        <style>{CBD_CSS}</style>
        <div className="cbd-loading">
          <div className="cbd-spinner" />
          <p>Loading your dashboard…</p>
        </div>
      </div>
    );

  // ── Not authenticated ──
  if (!isAuthenticated)
    return (
      <div className="cbd-page">
        <style>{CBD_CSS}</style>
        <div className="cbd-empty-full">
          <span className="cbd-empty-icon">🔒</span>
          <h1>Access Required</h1>
          <p>Please log in to view your personalized dashboard.</p>
          <Link to="/clothing-user/login" className="cbd-btn-primary">
            Log In Now
          </Link>
        </div>
      </div>
    );

  const renderContent = () => {
    switch (activeTab) {
      // ── ORDERS TAB ──
      case "orders":
        return (
          <div className="cbd-card">
            <div className="cbd-card-head">
              <h2>Your Orders</h2>
              <Link to="/clothing-user/orders" className="cbd-link-btn">
                View All →
              </Link>
            </div>
            {recentOrders.length === 0 ? (
              <div className="cbd-empty">
                <span className="cbd-empty-icon">📦</span>
                <h3>No orders yet</h3>
                <p>Start shopping to see your orders here</p>
                <Link to="/clothing-shop" className="cbd-btn-primary">
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="cbd-orders-list">
                {recentOrders.map((order) => {
                  const badge = getStatusBadge(order.status);
                  return (
                    <div key={order._id} className="cbd-order-row">
                      <div className="cbd-order-meta">
                        <span className="cbd-order-num">
                          #{order.orderNumber}
                        </span>
                        <span
                          className="cbd-badge"
                          style={{ background: badge.bg, color: badge.color }}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <div className="cbd-order-detail">
                        <span>
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                        <span>
                          {order.items?.length || 0} item
                          {(order.items?.length || 0) !== 1 ? "s" : ""}
                        </span>
                        <span className="cbd-order-total">
                          ${(order.total || 0).toFixed(2)}
                        </span>
                      </div>
                      <Link
                        to={`/clothing-user/orders/${order._id}`}
                        className="cbd-btn-ghost"
                      >
                        Details →
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );

      // ── TRENDING TAB ──
      case "trending":
        return (
          <div className="cbd-card">
            <div className="cbd-card-head">
              <h2>Trending Now</h2>
              <Link to="/clothing-shop" className="cbd-link-btn">
                Shop All →
              </Link>
            </div>
            <div className="cbd-trending-grid">
              {trendingProducts.map((product) => (
                <div key={product.id} className="cbd-product-card">
                  <div className="cbd-product-img">👕</div>
                  <div className="cbd-product-info">
                    <span className="cbd-product-tag">TRENDING</span>
                    <h3>{product.name}</h3>
                    <p className="cbd-product-price">${product.price}</p>
                    <Link
                      to="/clothing-shop"
                      className="cbd-btn-primary cbd-btn-sm"
                    >
                      Shop Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      // ── OVERVIEW (default) ──
      default:
        return (
          <>
            {/* Stat Cards */}
            <div className="cbd-stats-grid">
              {[
                {
                  icon: "📦",
                  label: "Total Orders",
                  value: stats.totalOrders,
                  sub: "All time",
                },
                {
                  icon: "⏳",
                  label: "Pending",
                  value: stats.pendingOrders,
                  sub: "In progress",
                },
                {
                  icon: "✅",
                  label: "Completed",
                  value: stats.completedOrders,
                  sub: "Delivered",
                },
                {
                  icon: "💳",
                  label: "Total Spent",
                  value: `$${stats.totalSpent.toFixed(2)}`,
                  sub: "All purchases",
                },
              ].map((s, i) => (
                <div key={i} className="cbd-stat-card">
                  <div className="cbd-stat-icon">{s.icon}</div>
                  <div className="cbd-stat-body">
                    <span className="cbd-stat-label">{s.label}</span>
                    <span className="cbd-stat-value">{s.value}</span>
                    <span className="cbd-stat-sub">{s.sub}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Main layout */}
            <div className="cbd-content-grid">
              {/* Recent Orders */}
              <div className="cbd-card">
                <div className="cbd-card-head">
                  <h2>Recent Orders</h2>
                  <Link to="/clothing-user/orders" className="cbd-link-btn">
                    View All →
                  </Link>
                </div>
                {recentOrders.length === 0 ? (
                  <div className="cbd-empty">
                    <span className="cbd-empty-icon">🛍️</span>
                    <h3>No orders yet</h3>
                    <p>Start shopping to see your orders here</p>
                    <Link to="/clothing-shop" className="cbd-btn-primary">
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="cbd-orders-list">
                    {recentOrders.slice(0, 3).map((order) => {
                      const badge = getStatusBadge(order.status);
                      return (
                        <div key={order._id} className="cbd-order-row">
                          <div className="cbd-order-meta">
                            <span className="cbd-order-num">
                              #{order.orderNumber}
                            </span>
                            <span
                              className="cbd-badge"
                              style={{
                                background: badge.bg,
                                color: badge.color,
                              }}
                            >
                              {badge.label}
                            </span>
                          </div>
                          <div className="cbd-order-detail">
                            <span>
                              {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                            <span>
                              {order.items?.length || 0} item
                              {(order.items?.length || 0) !== 1 ? "s" : ""}
                            </span>
                            <span className="cbd-order-total">
                              ${(order.total || 0).toFixed(2)}
                            </span>
                          </div>
                          <Link
                            to={`/clothing-user/orders/${order._id}`}
                            className="cbd-btn-ghost"
                          >
                            Details →
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="cbd-sidebar">
                {/* Notifications */}
                <div className="cbd-card">
                  <div className="cbd-card-head">
                    <h2>Notifications</h2>
                    <span className="cbd-notif-count">
                      {notifications.length}
                    </span>
                  </div>
                  <div className="cbd-notif-list">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`cbd-notif-item cbd-notif-${n.type}`}
                      >
                        <div className="cbd-notif-dot" />
                        <div>
                          <p className="cbd-notif-msg">{n.message}</p>
                          <span className="cbd-notif-time">{n.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="cbd-card">
                  <div className="cbd-card-head">
                    <h2>Quick Actions</h2>
                  </div>
                  <div className="cbd-quick-actions">
                    <Link
                      to="/clothing-shop"
                      className="cbd-action-btn cbd-action-dark"
                    >
                      <span>🛍️</span>
                      <span>Browse Products</span>
                    </Link>
                    <Link
                      to="/clothing-user/profile"
                      className="cbd-action-btn cbd-action-light"
                    >
                      <span>👤</span>
                      <span>Update Profile</span>
                    </Link>
                    <Link
                      to="/clothing-user/wishlist"
                      className="cbd-action-btn cbd-action-light"
                    >
                      <span>❤️</span>
                      <span>My Wishlist</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <div className="cbd-page">
      <style>{CBD_CSS}</style>

      {/* ── TOP HEADER BAR ── */}
      <header className="cbd-topbar">
        <span className="cbd-topbar-logo">BLITZLY</span>
        <nav className="cbd-topbar-nav">
          <Link to="/clothing-shop" className="cbd-topbar-link">
            Shop
          </Link>
          <Link to="/clothing-user/orders" className="cbd-topbar-link">
            Orders
          </Link>
          <Link to="/clothing-user/profile" className="cbd-topbar-link">
            Profile
          </Link>
        </nav>
      </header>

      <div className="cbd-wrapper">
        {/* ── HERO WELCOME BANNER ── */}
        <section className="cbd-hero">
          <div className="cbd-hero-left">
            <div className="cbd-avatar">
              {user?.profilePicture ? (
                <img
                  src={`http://localhost:5001/${user.profilePicture}`}
                  alt="Profile"
                />
              ) : (
                <span>
                  {user?.firstName?.charAt(0)}
                  {user?.lastName?.charAt(0)}
                </span>
              )}
            </div>
            <div className="cbd-hero-text">
              <p className="cbd-hero-greeting">Good to see you back</p>
              <h1 className="cbd-hero-name">
                {user?.firstName} {user?.lastName}
              </h1>
              <p className="cbd-hero-sub">
                Here's everything happening with your account today.
              </p>
              {welcomeMessage && (
                <div className="cbd-welcome-msg">🎉 {welcomeMessage}</div>
              )}
            </div>
          </div>
          <div className="cbd-hero-actions">
            <Link to="/clothing-shop" className="cbd-btn-white">
              Continue Shopping
            </Link>
            <Link to="/clothing-user/orders" className="cbd-btn-outline-white">
              View Orders
            </Link>
          </div>
        </section>

        {/* ── TAB BAR ── */}
        <div className="cbd-tabs">
          {[
            { key: "overview", label: "Overview", icon: "◈" },
            { key: "orders", label: "Orders", icon: "◻" },
            { key: "trending", label: "Trending", icon: "↑" },
          ].map((tab) => (
            <button
              key={tab.key}
              className={`cbd-tab ${activeTab === tab.key ? "cbd-tab-active" : ""}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <span className="cbd-tab-icon">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* ── ERROR ALERT ── */}
        {error && (
          <div className="cbd-error-bar">
            <span>⚠ {error}</span>
            <button onClick={fetchDashboardData} className="cbd-retry-btn">
              Retry
            </button>
          </div>
        )}

        {/* ── DYNAMIC CONTENT ── */}
        <div className="cbd-content">{renderContent()}</div>
      </div>
    </div>
  );
};

/* ================================================================
   ALL CSS — scoped under .cbd-* prefix, fully responsive
================================================================ */
const CBD_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400..800&display=swap');

:root {
  --cbd-black:   #0a0a0a;
  --cbd-white:   #ffffff;
  --cbd-grey1:   #f7f7f5;
  --cbd-grey2:   #efefec;
  --cbd-grey3:   #d4d4cf;
  --cbd-grey4:   #9a9a95;
  --cbd-grey5:   #4a4a46;
  --cbd-hero-h:  220px;
  --cbd-radius:  14px;
  --cbd-font:    "Syne", sans-serif;
  --cbd-display: "Syne", sans-serif;
  --cbd-ease:    cubic-bezier(0.4,0,0.2,1);
  --cbd-shadow:  0 2px 16px rgba(0,0,0,0.06);
  --cbd-shadow2: 0 6px 32px rgba(0,0,0,0.1);
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

/* ── Page shell ── */
.cbd-page {
  min-height: 100vh;
  background: var(--cbd-grey1);
  font-family: var(--cbd-font);
  color: var(--cbd-black);
  margin-top: 56px;
}

/* ── Top bar ── */
.cbd-topbar {
  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--cbd-white);
  border-bottom: 1px solid var(--cbd-grey2);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 48px;
  height: 56px;
}

.cbd-topbar-logo {
  font-family: var(--cbd-font);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 5px;
  text-transform: uppercase;
  color: var(--cbd-black);
}

.cbd-topbar-nav {
  display: flex;
  align-items: center;
  gap: 32px;
}

.cbd-topbar-link {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--cbd-grey4);
  text-decoration: none;
  letter-spacing: 0.5px;
  transition: color 0.2s var(--cbd-ease);
}

.cbd-topbar-link:hover { color: var(--cbd-black); }

/* ── Wrapper ── */
.cbd-wrapper {
  max-width: 1340px;
  margin: 0 auto;
  padding: 32px 48px 64px;
}

/* ── Hero ── */
.cbd-hero {
  background: var(--cbd-black);
  border-radius: 20px;
  padding: 44px 52px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  margin-bottom: 28px;
  position: relative;
  overflow: hidden;
}

/* Decorative arc */
.cbd-hero::before {
  content: '';
  position: absolute;
  top: -80px; right: -80px;
  width: 320px; height: 320px;
  background: rgba(255,255,255,0.04);
  border-radius: 50%;
  pointer-events: none;
}

.cbd-hero::after {
  content: '';
  position: absolute;
  bottom: -60px; left: 30%;
  width: 200px; height: 200px;
  background: rgba(255,255,255,0.025);
  border-radius: 50%;
  pointer-events: none;
}

.cbd-hero-left {
  display: flex;
  align-items: center;
  gap: 24px;
  z-index: 1;
  flex: 1;
  min-width: 0;
}

.cbd-avatar {
  width: 72px;
  height: 72px;
  min-width: 72px;
  border-radius: 50%;
  background: rgba(255,255,255,0.12);
  border: 2px solid rgba(255,255,255,0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--cbd-white);
  overflow: hidden;
}

.cbd-avatar img {
  width: 100%; height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.cbd-hero-text { min-width: 0; }

.cbd-hero-greeting {
  font-size: 0.75rem;
  font-weight: 600;
  color: rgba(255,255,255,0.45);
  letter-spacing: 2px;
  text-transform: uppercase;
  margin-bottom: 6px;
}

.cbd-hero-name {
  font-family: var(--cbd-display);
  font-size: clamp(1.8rem, 3vw, 2.8rem);
  font-weight: 400;
  color: var(--cbd-white);
  line-height: 1.1;
  letter-spacing: -0.02em;
  margin-bottom: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cbd-hero-sub {
  font-size: 0.875rem;
  color: rgba(255,255,255,0.5);
  font-weight: 400;
}

.cbd-welcome-msg {
  margin-top: 12px;
  padding: 10px 16px;
  background: rgba(255,255,255,0.08);
  border-radius: 8px;
  font-size: 0.82rem;
  color: rgba(255,255,255,0.85);
  border: 1px solid rgba(255,255,255,0.1);
  display: inline-block;
}

.cbd-hero-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 1;
  flex-shrink: 0;
}

.cbd-btn-white {
  padding: 12px 24px;
  background: var(--cbd-white);
  color: var(--cbd-black);
  border: none;
  border-radius: 8px;
  font-family: var(--cbd-font);
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-decoration: none;
  display: block;
  text-align: center;
  transition: all 0.2s var(--cbd-ease);
  white-space: nowrap;
}

.cbd-btn-white:hover { background: #f0f0ee; transform: translateY(-1px); }

.cbd-btn-outline-white {
  padding: 12px 24px;
  background: transparent;
  color: var(--cbd-white);
  border: 1.5px solid rgba(255,255,255,0.25);
  border-radius: 8px;
  font-family: var(--cbd-font);
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none;
  display: block;
  text-align: center;
  transition: all 0.2s var(--cbd-ease);
  white-space: nowrap;
}

.cbd-btn-outline-white:hover { border-color: rgba(255,255,255,0.6); }

/* ── Tabs ── */
.cbd-tabs {
  display: flex;
  gap: 4px;
  background: var(--cbd-white);
  border-radius: 12px;
  padding: 5px;
  border: 1px solid var(--cbd-grey2);
  margin-bottom: 28px;
  width: fit-content;
  box-shadow: var(--cbd-shadow);
}

.cbd-tab {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 10px 22px;
  background: none;
  border: none;
  border-radius: 8px;
  font-family: var(--cbd-font);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--cbd-grey4);
  cursor: pointer;
  transition: all 0.2s var(--cbd-ease);
  letter-spacing: 0.3px;
  white-space: nowrap;
}

.cbd-tab:hover { color: var(--cbd-black); background: var(--cbd-grey1); }

.cbd-tab-active {
  background: var(--cbd-black) !important;
  color: var(--cbd-white) !important;
}

.cbd-tab-icon {
  font-size: 0.9rem;
  line-height: 1;
}

/* ── Error bar ── */
.cbd-error-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 20px;
  background: #fdf2f2;
  border: 1px solid #f5c5c5;
  border-radius: 10px;
  margin-bottom: 24px;
  font-size: 0.875rem;
  color: #c33;
}

.cbd-retry-btn {
  padding: 6px 16px;
  background: var(--cbd-black);
  color: var(--cbd-white);
  border: none;
  border-radius: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  font-family: var(--cbd-font);
  flex-shrink: 0;
  transition: background 0.2s;
}
.cbd-retry-btn:hover { background: #333; }

/* ── Content area ── */
.cbd-content { display: flex; flex-direction: column; gap: 24px; }

/* ── Stat cards ── */
.cbd-stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.cbd-stat-card {
  background: var(--cbd-white);
  border: 1px solid var(--cbd-grey2);
  border-radius: var(--cbd-radius);
  padding: 24px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  transition: all 0.25s var(--cbd-ease);
  box-shadow: var(--cbd-shadow);
  position: relative;
  overflow: hidden;
}

.cbd-stat-card::after {
  content: '';
  position: absolute;
  bottom: 0; left: 0;
  width: 100%; height: 3px;
  background: var(--cbd-black);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.3s var(--cbd-ease);
}

.cbd-stat-card:hover { transform: translateY(-3px); box-shadow: var(--cbd-shadow2); }
.cbd-stat-card:hover::after { transform: scaleX(1); }

.cbd-stat-icon {
  font-size: 1.5rem;
  width: 48px; height: 48px;
  min-width: 48px;
  background: var(--cbd-grey1);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cbd-stat-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.cbd-stat-label {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--cbd-grey4);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.cbd-stat-value {
  font-family: var(--cbd-display);
  font-size: clamp(1.6rem, 2.5vw, 2.2rem);
  font-weight: 400;
  color: var(--cbd-black);
  line-height: 1;
  letter-spacing: -0.02em;
}

.cbd-stat-sub {
  font-size: 0.75rem;
  color: var(--cbd-grey4);
  font-weight: 400;
}

/* ── Content grid (orders + sidebar) ── */
.cbd-content-grid {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 20px;
  align-items: start;
}

.cbd-sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ── Cards ── */
.cbd-card {
  background: var(--cbd-white);
  border: 1px solid var(--cbd-grey2);
  border-radius: var(--cbd-radius);
  overflow: hidden;
  box-shadow: var(--cbd-shadow);
}

.cbd-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid var(--cbd-grey2);
  background: var(--cbd-white);
}

.cbd-card-head h2 {
  font-family: var(--cbd-font);
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--cbd-black);
  letter-spacing: -0.01em;
}

.cbd-link-btn {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--cbd-black);
  text-decoration: none;
  padding: 7px 14px;
  border: 1px solid var(--cbd-grey3);
  border-radius: 7px;
  transition: all 0.2s var(--cbd-ease);
  white-space: nowrap;
}
.cbd-link-btn:hover { background: var(--cbd-black); color: var(--cbd-white); border-color: var(--cbd-black); }

/* ── Orders list ── */
.cbd-orders-list { padding: 16px 20px; display: flex; flex-direction: column; gap: 12px; }

.cbd-order-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
  border: 1px solid var(--cbd-grey2);
  border-radius: 10px;
  transition: all 0.2s var(--cbd-ease);
  flex-wrap: wrap;
}
.cbd-order-row:hover { border-color: var(--cbd-black); box-shadow: 0 2px 12px rgba(0,0,0,0.06); }

.cbd-order-meta {
  display: flex;
  align-items: center;
  gap: 10px;
}

.cbd-order-num {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--cbd-black);
}

.cbd-badge {
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.3px;
}

.cbd-order-detail {
  display: flex;
  gap: 16px;
  font-size: 0.8rem;
  color: var(--cbd-grey4);
  flex: 1;
  justify-content: center;
  flex-wrap: wrap;
}

.cbd-order-total { font-weight: 700; color: var(--cbd-black); }

.cbd-btn-ghost {
  padding: 8px 16px;
  background: none;
  border: 1.5px solid var(--cbd-grey3);
  border-radius: 7px;
  font-family: var(--cbd-font);
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--cbd-black);
  text-decoration: none;
  white-space: nowrap;
  transition: all 0.2s var(--cbd-ease);
}
.cbd-btn-ghost:hover { background: var(--cbd-black); color: var(--cbd-white); border-color: var(--cbd-black); }

/* ── Notifications ── */
.cbd-notif-count {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--cbd-white);
  background: var(--cbd-black);
  border-radius: 20px;
  padding: 2px 9px;
}

.cbd-notif-list { padding: 14px 16px; display: flex; flex-direction: column; gap: 10px; }

.cbd-notif-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 10px;
  background: var(--cbd-grey1);
  border: 1px solid var(--cbd-grey2);
}

.cbd-notif-dot {
  width: 8px; height: 8px;
  min-width: 8px;
  border-radius: 50%;
  background: var(--cbd-black);
  margin-top: 5px;
}

.cbd-notif-order .cbd-notif-dot   { background: #1565c0; }
.cbd-notif-promotion .cbd-notif-dot { background: #e65100; }
.cbd-notif-profile .cbd-notif-dot   { background: #555; }

.cbd-notif-msg {
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--cbd-black);
  line-height: 1.4;
  margin-bottom: 3px;
}

.cbd-notif-time {
  font-size: 0.72rem;
  color: var(--cbd-grey4);
}

/* ── Quick actions ── */
.cbd-quick-actions { padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; }

.cbd-action-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 16px;
  border-radius: 9px;
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
  transition: all 0.2s var(--cbd-ease);
}

.cbd-action-dark {
  background: var(--cbd-black);
  color: var(--cbd-white);
}
.cbd-action-dark:hover { background: #333; }

.cbd-action-light {
  background: var(--cbd-grey1);
  color: var(--cbd-black);
  border: 1px solid var(--cbd-grey2);
}
.cbd-action-light:hover { border-color: var(--cbd-black); background: var(--cbd-grey2); }

/* ── Trending grid ── */
.cbd-trending-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 18px;
  padding: 20px 24px;
}

.cbd-product-card {
  border: 1px solid var(--cbd-grey2);
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.25s var(--cbd-ease);
  background: var(--cbd-white);
}
.cbd-product-card:hover { transform: translateY(-4px); box-shadow: var(--cbd-shadow2); }

.cbd-product-img {
  width: 100%;
  height: 180px;
  background: var(--cbd-grey1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  border-bottom: 1px solid var(--cbd-grey2);
}

.cbd-product-info { padding: 16px; }

.cbd-product-tag {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 1.5px;
  color: var(--cbd-grey4);
  text-transform: uppercase;
  display: block;
  margin-bottom: 6px;
}

.cbd-product-info h3 {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--cbd-black);
  margin-bottom: 6px;
  line-height: 1.3;
}

.cbd-product-price {
  font-family: var(--cbd-display);
  font-size: 1.2rem;
  color: var(--cbd-black);
  margin-bottom: 12px;
}

.cbd-btn-primary {
  display: inline-block;
  padding: 10px 20px;
  background: var(--cbd-black);
  color: var(--cbd-white);
  border: none;
  border-radius: 7px;
  font-family: var(--cbd-font);
  font-size: 0.78rem;
  font-weight: 700;
  text-decoration: none;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: background 0.2s var(--cbd-ease);
}
.cbd-btn-primary:hover { background: #333; }
.cbd-btn-sm { padding: 8px 16px; font-size: 0.74rem; }

/* ── Empty states ── */
.cbd-empty {
  text-align: center;
  padding: 52px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.cbd-empty-icon { font-size: 3rem; display: block; }
.cbd-empty h3   { font-size: 1rem; font-weight: 700; color: var(--cbd-black); }
.cbd-empty p    { font-size: 0.875rem; color: var(--cbd-grey4); }

.cbd-empty-full {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 40px 24px;
  text-align: center;
}
.cbd-empty-full h1 { font-size: 1.5rem; font-weight: 700; }
.cbd-empty-full p  { font-size: 1rem; color: var(--cbd-grey4); margin-bottom: 8px; }

/* ── Loading ── */
.cbd-loading {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  color: var(--cbd-grey4);
  font-size: 0.95rem;
}

.cbd-spinner {
  width: 40px; height: 40px;
  border: 3px solid var(--cbd-grey2);
  border-top-color: var(--cbd-black);
  border-radius: 50%;
  animation: cbd-spin 0.8s linear infinite;
}

@keyframes cbd-spin {
  to { transform: rotate(360deg); }
}

/* ================================================================
   RESPONSIVE BREAKPOINTS
================================================================ */

/* ── ≥1920px — XL desktop ── */
@media (min-width: 1920px) {
  .cbd-wrapper { padding: 40px 80px 80px; }
  .cbd-stats-grid { grid-template-columns: repeat(4, 1fr); }
}

/* ── 1440–1919px ── */
@media (min-width: 1440px) and (max-width: 1919px) {
  .cbd-wrapper { padding: 32px 64px 64px; }
}

/* ── 1200–1439px ── */
@media (min-width: 1200px) and (max-width: 1439px) {
  .cbd-wrapper { padding: 28px 40px 56px; }
  .cbd-content-grid { grid-template-columns: 1fr 320px; }
}

/* ── 1024–1199px ── */
@media (min-width: 1024px) and (max-width: 1199px) {
  .cbd-topbar { padding: 0 32px; }
  .cbd-wrapper { padding: 24px 32px 48px; }
  .cbd-stats-grid { grid-template-columns: repeat(2, 1fr); }
  .cbd-content-grid { grid-template-columns: 1fr 280px; gap: 16px; }
  .cbd-hero { padding: 36px 40px; }
}

/* ── 768–1023px — Tablet ── */
@media (min-width: 768px) and (max-width: 1023px) {
  .cbd-topbar { padding: 0 24px; }
  .cbd-wrapper { padding: 20px 24px 40px; }
  .cbd-hero { padding: 32px 32px; flex-direction: column; align-items: flex-start; gap: 24px; }
  .cbd-hero-actions { flex-direction: row; width: 100%; }
  .cbd-btn-white, .cbd-btn-outline-white { flex: 1; }
  .cbd-hero-name { font-size: 2.2rem; white-space: normal; }
  .cbd-stats-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .cbd-content-grid { grid-template-columns: 1fr; gap: 20px; }
  .cbd-trending-grid { grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); }
}

/* ── 640–767px — Large phone ── */
@media (min-width: 640px) and (max-width: 767px) {
  .cbd-topbar { padding: 0 20px; }
  .cbd-topbar-nav { gap: 20px; }
  .cbd-wrapper { padding: 16px 20px 36px; }
  .cbd-hero { padding: 28px 24px; flex-direction: column; align-items: flex-start; gap: 20px; }
  .cbd-hero-actions { flex-direction: row; width: 100%; }
  .cbd-btn-white, .cbd-btn-outline-white { flex: 1; font-size: 0.78rem; padding: 11px 16px; }
  .cbd-hero-name { font-size: 1.9rem; white-space: normal; }
  .cbd-hero-left { gap: 16px; }
  .cbd-avatar { width: 60px; height: 60px; min-width: 60px; font-size: 1.1rem; }
  .cbd-stats-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .cbd-stat-value { font-size: 1.8rem; }
  .cbd-stat-card { padding: 18px; }
  .cbd-content-grid { grid-template-columns: 1fr; gap: 16px; }
  .cbd-tabs { width: 100%; }
  .cbd-tab { flex: 1; justify-content: center; padding: 10px 12px; font-size: 0.78rem; }
}

/* ── 481–639px — Mobile ── */
@media (min-width: 481px) and (max-width: 639px) {
  .cbd-topbar { padding: 0 16px; }
  .cbd-topbar-nav { gap: 14px; }
  .cbd-topbar-link { font-size: 0.75rem; }
  .cbd-wrapper { padding: 14px 16px 32px; }
  .cbd-hero {
    padding: 24px 20px;
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    border-radius: 14px;
  }
  .cbd-hero-left { flex-direction: column; align-items: flex-start; gap: 14px; }
  .cbd-hero-actions { flex-direction: row; width: 100%; }
  .cbd-btn-white, .cbd-btn-outline-white { flex: 1; font-size: 0.76rem; padding: 11px 12px; }
  .cbd-hero-name { font-size: 1.7rem; }
  .cbd-hero-greeting { font-size: 0.68rem; }
  .cbd-hero-sub { font-size: 0.8rem; }
  .cbd-avatar { width: 52px; height: 52px; min-width: 52px; font-size: 1rem; }
  .cbd-stats-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .cbd-stat-card { padding: 16px; gap: 12px; }
  .cbd-stat-icon { width: 40px; height: 40px; min-width: 40px; font-size: 1.2rem; }
  .cbd-stat-value { font-size: 1.6rem; }
  .cbd-stat-label { font-size: 0.65rem; }
  .cbd-content-grid { grid-template-columns: 1fr; gap: 14px; }
  .cbd-tabs { width: 100%; border-radius: 10px; }
  .cbd-tab { flex: 1; justify-content: center; padding: 9px 8px; font-size: 0.72rem; }
  .cbd-tab-icon { display: none; }
  .cbd-trending-grid { grid-template-columns: repeat(2, 1fr); padding: 14px 16px; gap: 12px; }
  .cbd-product-img { height: 130px; font-size: 2.2rem; }
  .cbd-orders-list { padding: 12px 14px; }
  .cbd-order-row { padding: 12px 14px; }
  .cbd-order-detail { display: none; } /* hide on small – name + status is enough */
  .cbd-card-head { padding: 16px 18px; }
  .cbd-notif-list { padding: 10px 12px; }
  .cbd-quick-actions { padding: 10px 12px; }
}

/* ── 376–480px — Small phone ── */
@media (min-width: 376px) and (max-width: 480px) {
  .cbd-topbar { padding: 0 14px; }
  .cbd-topbar-nav { gap: 12px; }
  .cbd-topbar-link { font-size: 0.72rem; letter-spacing: 0; }
  .cbd-wrapper { padding: 12px 14px 28px; }
  .cbd-hero {
    padding: 20px 16px;
    flex-direction: column;
    align-items: flex-start;
    gap: 18px;
    border-radius: 12px;
    margin-bottom: 16px;
  }
  .cbd-hero-left { flex-direction: column; align-items: flex-start; gap: 12px; }
  .cbd-hero-name { font-size: 1.5rem; }
  .cbd-hero-actions { flex-direction: column; width: 100%; gap: 8px; }
  .cbd-btn-white, .cbd-btn-outline-white { width: 100%; font-size: 0.78rem; padding: 12px 16px; }
  .cbd-avatar { width: 48px; height: 48px; min-width: 48px; font-size: 0.95rem; }
  .cbd-stats-grid { grid-template-columns: 1fr 1fr; gap: 9px; }
  .cbd-stat-card { padding: 14px 12px; flex-direction: column; gap: 10px; }
  .cbd-stat-icon { width: 36px; height: 36px; min-width: 36px; font-size: 1.1rem; border-radius: 9px; }
  .cbd-stat-value { font-size: 1.5rem; }
  .cbd-stat-sub { display: none; }
  .cbd-content-grid { grid-template-columns: 1fr; gap: 12px; }
  .cbd-tabs { width: 100%; }
  .cbd-tab { flex: 1; padding: 9px 4px; font-size: 0.7rem; gap: 4px; justify-content: center; }
  .cbd-tab-icon { display: none; }
  .cbd-trending-grid { grid-template-columns: repeat(2, 1fr); padding: 12px; gap: 10px; }
  .cbd-product-img { height: 110px; }
  .cbd-product-info { padding: 12px; }
  .cbd-order-row { flex-direction: column; align-items: flex-start; gap: 10px; }
  .cbd-btn-ghost { align-self: flex-start; }
  .cbd-order-detail { display: flex; }
}

/* ── 320–375px — Very small ── */
@media (min-width: 320px) and (max-width: 375px) {
  .cbd-topbar { padding: 0 12px; height: 50px; }
  .cbd-topbar-nav { gap: 10px; }
  .cbd-topbar-link { font-size: 0.68rem; }
  .cbd-wrapper { padding: 10px 12px 24px; }
  .cbd-hero { padding: 18px 14px; margin-bottom: 14px; border-radius: 10px; }
  .cbd-hero-name { font-size: 1.35rem; }
  .cbd-hero-greeting { font-size: 0.62rem; }
  .cbd-hero-sub { font-size: 0.75rem; }
  .cbd-stats-grid { grid-template-columns: 1fr 1fr; gap: 8px; }
  .cbd-stat-card { padding: 12px 10px; }
  .cbd-stat-value { font-size: 1.3rem; }
  .cbd-stat-label { font-size: 0.6rem; }
  .cbd-stat-icon { width: 32px; height: 32px; min-width: 32px; font-size: 1rem; }
  .cbd-tabs { border-radius: 8px; }
  .cbd-tab { padding: 8px 2px; font-size: 0.65rem; }
  .cbd-tab-icon { display: none; }
  .cbd-trending-grid { grid-template-columns: 1fr; padding: 10px; }
  .cbd-card-head { padding: 14px 16px; }
  .cbd-card-head h2 { font-size: 0.85rem; }
  .cbd-order-row { padding: 12px; flex-direction: column; align-items: flex-start; gap: 8px; }
}

/* ── <320px ── */
@media (max-width: 319px) {
  .cbd-wrapper { padding: 8px 10px 20px; }
  .cbd-hero { padding: 14px 12px; }
  .cbd-hero-name { font-size: 1.2rem; }
  .cbd-stats-grid { grid-template-columns: 1fr; gap: 8px; }
  .cbd-trending-grid { grid-template-columns: 1fr; }
}

/* ── Landscape short screens ── */
@media (max-height: 500px) and (orientation: landscape) {
  .cbd-hero { padding: 20px 28px; flex-direction: row; }
  .cbd-hero-actions { flex-direction: row; }
  .cbd-avatar { width: 48px; height: 48px; min-width: 48px; }
  .cbd-hero-name { font-size: 1.5rem; }
  .cbd-stats-grid { grid-template-columns: repeat(4, 1fr); }
}

/* ── Touch devices ── */
@media (hover: none) and (pointer: coarse) {
  .cbd-stat-card:hover,
  .cbd-product-card:hover { transform: none; box-shadow: var(--cbd-shadow); }
  .cbd-stat-card:hover::after { transform: scaleX(0); }
  .cbd-topbar-link,
  .cbd-tab,
  .cbd-link-btn,
  .cbd-btn-ghost,
  .cbd-action-btn,
  .cbd-btn-white,
  .cbd-btn-outline-white,
  .cbd-btn-primary { -webkit-tap-highlight-color: transparent; }
  .cbd-tab { min-height: 44px; }
  .cbd-action-btn { min-height: 44px; }
}

/* ── Reduced motion ── */
@media (prefers-reduced-motion: reduce) {
  .cbd-spinner { animation: none; }
  .cbd-stat-card,
  .cbd-product-card,
  .cbd-btn-white,
  .cbd-link-btn { transition: none !important; }
}

/* ── Focus visible ── */
.cbd-tab:focus-visible,
.cbd-btn-primary:focus-visible,
.cbd-btn-ghost:focus-visible,
.cbd-action-btn:focus-visible,
.cbd-link-btn:focus-visible {
  outline: 2px solid var(--cbd-black);
  outline-offset: 3px;
}
`;

export default ClothingUserDashboard;
