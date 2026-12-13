import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import axios from "axios";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Clock3,
  DollarSign,
  Layers,
  Package,
  Plus,
  RefreshCw,
  ShoppingCart,
  Users,
} from "lucide-react";
import "./DashboardHome.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const initialStats = {
  totalProducts: 0,
  totalCustomers: 0,
  totalOrders: 0,
  totalRevenue: 0,
  monthlyIncome: 0,
  yearlyIncome: 0,
  activeProducts: 0,
  pendingOrders: 0,
  recentOrders: [],
  recentProducts: [],
  lowStockItems: [],
};

const monthNames = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatCompactCurrency = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(amount) || 0);

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

const SalesChart = ({ data }) => {
  const maxSales = Math.max(...data.map((item) => Number(item.sales) || 0), 0);
  const hasSales = maxSales > 0;
  const plotBottom = 158;
  const plotTop = 24;
  const plotHeight = plotBottom - plotTop;
  const points = data.map((item, index) => {
    const x = 48 + (index * 664) / Math.max(data.length - 1, 1);
    const sales = Number(item.sales) || 0;
    const y = hasSales ? plotBottom - (sales / maxSales) * plotHeight : plotBottom;
    return { ...item, x, y, sales };
  });
  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");
  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x} ${plotBottom} L ${points[0].x} ${plotBottom} Z`
    : "";

  return (
    <div className="dashboard-chart" role="img" aria-label="Monthly paid sales for this year">
      {hasSales ? (
        <svg viewBox="0 0 760 205" preserveAspectRatio="none">
          <defs>
            <linearGradient id="sales-area-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#E50D18" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#E50D18" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3].map((line) => {
            const y = plotTop + (line * plotHeight) / 3;
            return (
              <g key={line}>
                <line className="chart-grid-line" x1="42" x2="718" y1={y} y2={y} />
                <text className="chart-axis-label" x="0" y={y + 3}>
                  {formatCompactCurrency(maxSales * (1 - line / 3))}
                </text>
              </g>
            );
          })}
          <path className="chart-area" d={areaPath} />
          <path className="chart-line" d={linePath} />
          {points.map((point) => (
            <circle
              key={point.month}
              className="chart-point"
              cx={point.x}
              cy={point.y}
              r="3.5"
            >
              <title>{`${monthNames[point.month - 1] || ""}: ${formatCurrency(point.sales)}`}</title>
            </circle>
          ))}
          {points.map((point) => (
            <text
              key={`month-${point.month}`}
              className="chart-month-label"
              x={point.x}
              y="188"
              textAnchor="middle"
            >
              {monthNames[point.month - 1] || ""}
            </text>
          ))}
        </svg>
      ) : (
        <div className="dashboard-chart-empty">
          <span className="chart-empty-mark"><DollarSign size={17} /></span>
          <span>No paid sales recorded this year</span>
        </div>
      )}
    </div>
  );
};

const DashboardHome = () => {
  const { adminInfo } = useOutletContext();
  const [dashboardStats, setDashboardStats] = useState(initialStats);
  const [salesData, setSalesData] = useState([]);
  const [realtimeStats, setRealtimeStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [salesError, setSalesError] = useState("");
  const [realtimeError, setRealtimeError] = useState("");

  const fetchDashboardStats = useCallback(async () => {
    try {
      setError("");
      const token = localStorage.getItem("adminToken");
      const response = await axios.get(`${API_BASE_URL}/api/admin/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || "Dashboard statistics are unavailable.");
      }
      setDashboardStats({ ...initialStats, ...response.data.stats });
    } catch (requestError) {
      console.error("Error fetching dashboard stats:", requestError);
      setError(getErrorMessage(requestError, "Failed to load dashboard statistics."));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSalesData = useCallback(async () => {
    try {
      setSalesError("");
      const token = localStorage.getItem("adminToken");
      const response = await axios.get(`${API_BASE_URL}/api/admin/dashboard/monthly-sales`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || "Sales data is unavailable.");
      }
      setSalesData(Array.isArray(response.data.salesData) ? response.data.salesData : []);
    } catch (requestError) {
      console.error("Error fetching monthly sales:", requestError);
      setSalesError(getErrorMessage(requestError, "Failed to load sales data."));
    }
  }, []);

  const fetchRealtimeStats = useCallback(async () => {
    try {
      setRealtimeError("");
      const token = localStorage.getItem("adminToken");
      const response = await axios.get(`${API_BASE_URL}/api/admin/dashboard/realtime`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.data.success) {
        throw new Error(response.data.message || "Activity data is unavailable.");
      }
      setRealtimeStats(response.data.stats);
    } catch (requestError) {
      console.error("Error fetching realtime stats:", requestError);
      setRealtimeError(getErrorMessage(requestError, "Live activity data is unavailable."));
    }
  }, []);

  useEffect(() => {
    fetchDashboardStats();
    fetchSalesData();
    fetchRealtimeStats();
    const interval = setInterval(() => {
      fetchDashboardStats();
      fetchSalesData();
      fetchRealtimeStats();
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchDashboardStats, fetchRealtimeStats, fetchSalesData]);

  const refreshDashboard = async () => {
    setRefreshing(true);
    await Promise.all([fetchDashboardStats(), fetchSalesData(), fetchRealtimeStats()]);
    setRefreshing(false);
  };

  const metrics = useMemo(
    () => [
      {
        label: "Total revenue",
        value: formatCurrency(dashboardStats.totalRevenue),
        note: "Paid orders, all time",
        icon: <DollarSign size={18} />,
        tone: "red",
      },
      {
        label: "Total orders",
        value: Number(dashboardStats.totalOrders || 0).toLocaleString(),
        note: `${Number(dashboardStats.pendingOrders || 0).toLocaleString()} awaiting processing`,
        icon: <ShoppingCart size={18} />,
        tone: "blue",
      },
      {
        label: "Customers",
        value: Number(dashboardStats.totalCustomers || 0).toLocaleString(),
        note: "Registered accounts",
        icon: <Users size={18} />,
        tone: "green",
      },
      {
        label: "Products",
        value: Number(dashboardStats.totalProducts || 0).toLocaleString(),
        note: `${Number(dashboardStats.activeProducts || 0).toLocaleString()} active in catalog`,
        icon: <Package size={18} />,
        tone: "amber",
      },
    ],
    [dashboardStats],
  );

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  const displayName = adminInfo?.name?.trim() || "Admin";
  const today = new Date();
  const dateLabel = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const currentMonth = today.getMonth() + 1;
  const revenueThisMonth = Number(dashboardStats.monthlyIncome) || 0;
  const revenueThisYear = Number(dashboardStats.yearlyIncome) || 0;

  if (loading) {
    return (
      <div className="dashboard-home dashboard-loading">
        <span className="dashboard-loader-spinner" />
        <p>Loading your store overview…</p>
      </div>
    );
  }

  return (
    <div className="dashboard-home">
      <header className="dashboard-page-header">
        <div>
          <div className="dashboard-eyebrow">
            <span className="dashboard-eyebrow-dot" />
            STORE OVERVIEW
          </div>
          <h1>{greeting}, {displayName}</h1>
          <p>Here’s what’s happening with your store today.</p>
        </div>
        <div className="dashboard-header-actions">
          <div className="dashboard-date">
            <CalendarDays size={15} />
            <span>{dateLabel}</span>
          </div>
          <button
            type="button"
            className="dashboard-refresh"
            onClick={refreshDashboard}
            disabled={refreshing}
          >
            <RefreshCw size={15} className={refreshing ? "is-spinning" : ""} />
            Refresh
          </button>
          <Link className="dashboard-primary-action" to="/admin/products">
            <Plus size={16} />
            Add product
          </Link>
        </div>
      </header>

      {error && (
        <div className="dashboard-alert dashboard-alert-error" role="alert">
          <AlertTriangle size={17} />
          <span>{error}</span>
          <button type="button" onClick={fetchDashboardStats}>Try again</button>
        </div>
      )}

      <section className="dashboard-metrics" aria-label="Store metrics">
        {metrics.map(({ label, value, note, icon, tone }) => (
          <article className="dashboard-metric-card" key={label}>
            <div className={`dashboard-metric-icon ${tone}`}>{icon}</div>
            <div className="dashboard-metric-copy">
              <span className="dashboard-metric-label">{label}</span>
              <strong className="dashboard-metric-value">{value}</strong>
              <span className="dashboard-metric-note">{note}</span>
            </div>
            <ArrowUpRight className="dashboard-metric-corner" size={16} />
          </article>
        ))}
      </section>

      <section className="dashboard-content-grid">
        <article className="dashboard-panel dashboard-sales-panel">
          <div className="dashboard-panel-header">
            <div>
              <span className="dashboard-panel-kicker">PERFORMANCE</span>
              <h2>Sales overview</h2>
            </div>
            <span className="dashboard-period-chip">{today.getFullYear()}</span>
          </div>
          <div className="dashboard-sales-summary">
            <div>
              <span className="dashboard-summary-label">Revenue this year</span>
              <strong>{formatCurrency(revenueThisYear)}</strong>
            </div>
            <div className="dashboard-summary-secondary">
              <span className="dashboard-summary-label">{monthNames[currentMonth - 1]} revenue</span>
              <strong>{formatCurrency(revenueThisMonth)}</strong>
            </div>
          </div>
          {salesError ? (
            <div className="dashboard-inline-error" role="alert">
              <span>{salesError}</span>
              <button type="button" onClick={fetchSalesData}>Retry</button>
            </div>
          ) : (
            <SalesChart data={salesData} />
          )}
          <div className="dashboard-chart-legend">
            <span><i /> Paid sales</span>
            <span className="dashboard-chart-caption">Monthly totals</span>
          </div>
        </article>

        <article className="dashboard-panel dashboard-products-panel">
          <div className="dashboard-panel-header">
            <div>
              <span className="dashboard-panel-kicker">CATALOG</span>
              <h2>Recently added</h2>
            </div>
            <Link className="dashboard-text-link" to="/admin/products">
              View all <ChevronRight size={14} />
            </Link>
          </div>
          {dashboardStats.recentProducts.length ? (
            <div className="dashboard-product-list">
              {dashboardStats.recentProducts.slice(0, 5).map((product) => (
                <div className="dashboard-product-row" key={product.id}>
                  <div className="dashboard-product-thumb"><Package size={17} /></div>
                  <div className="dashboard-product-info">
                    <strong title={product.title}>{product.title}</strong>
                    <span>
                      {product.createdAt
                        ? new Date(product.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                        : "Recently added"}
                    </span>
                  </div>
                  <span className={`dashboard-product-status ${product.status === "active" ? "is-active" : ""}`}>
                    {product.status || "Listed"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="dashboard-empty-state">
              <Package size={20} />
              <strong>No products yet</strong>
              <span>Your latest products will appear here.</span>
              <Link to="/admin/products">Open product catalog</Link>
            </div>
          )}
        </article>

        <article className="dashboard-panel dashboard-orders-panel" id="recent-orders">
          <div className="dashboard-panel-header">
            <div>
              <span className="dashboard-panel-kicker">FULFILLMENT</span>
              <h2>Recent orders</h2>
            </div>
          </div>
          <div className="dashboard-table-wrap">
            <table className="dashboard-orders-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {dashboardStats.recentOrders.length ? (
                  dashboardStats.recentOrders.slice(0, 5).map((order) => (
                    <tr key={order.id}>
                      <td><span className="dashboard-order-number">#{order.orderNumber || String(order.id).slice(-6)}</span></td>
                      <td className="dashboard-customer-cell" title={order.customer}>{order.customer || "Customer"}</td>
                      <td>{order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"}</td>
                      <td className="dashboard-order-amount">{formatCurrency(order.total)}</td>
                      <td><span className={`dashboard-order-status ${String(order.status || "").toLowerCase().replace(/[^a-z]+/g, "-")}`}>{order.status || "Pending"}</span></td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="dashboard-table-empty" colSpan="5">No orders to show yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>

        <div className="dashboard-side-stack">
          <article className="dashboard-panel dashboard-inventory-panel">
            <div className="dashboard-panel-header">
              <div>
                <span className="dashboard-panel-kicker">INVENTORY</span>
                <h2>Stock watch</h2>
              </div>
              <Link className="dashboard-icon-link" to="/admin/products" aria-label="View products">
                <ChevronRight size={16} />
              </Link>
            </div>
            {dashboardStats.lowStockItems.length ? (
              <div className="dashboard-stock-list">
                {dashboardStats.lowStockItems.slice(0, 4).map((item) => (
                  <div className="dashboard-stock-row" key={item._id}>
                    <span className="dashboard-stock-warning"><AlertTriangle size={14} /></span>
                    <span className="dashboard-stock-name" title={item.title}>{item.title}</span>
                    <span className="dashboard-stock-qty">{item.totalStock} left</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="dashboard-stock-clear">
                <span className="dashboard-stock-clear-icon"><Layers size={16} /></span>
                <span>No low-stock products detected.</span>
              </div>
            )}
          </article>

          <article className="dashboard-panel dashboard-today-panel">
            <div className="dashboard-panel-header">
              <div>
                <span className="dashboard-panel-kicker">TODAY</span>
                <h2>Live activity</h2>
              </div>
              <span className="dashboard-live-indicator"><i /> Live</span>
            </div>
            {realtimeError ? (
              <p className="dashboard-activity-error">{realtimeError}</p>
            ) : (
              <div className="dashboard-activity-list">
                <div><Users size={15} /><span>Active users <strong>{realtimeStats?.activeUsers ?? "—"}</strong></span></div>
                <div><ShoppingCart size={15} /><span>Orders today <strong>{realtimeStats?.todayOrders ?? "—"}</strong></span></div>
                <div><Clock3 size={15} /><span>Sales today <strong>{formatCurrency(realtimeStats?.todaySales)}</strong></span></div>
              </div>
            )}
            <span className="dashboard-updated-note">Updates every 30 seconds</span>
          </article>
        </div>
      </section>

      <footer className="dashboard-footer">
        <span><CalendarDays size={13} /> {dateLabel}</span>
        <div className="dashboard-footer-links">
          <Link to="/admin/categories"><Layers size={13} /> Categories</Link>
          <Link to="#recent-orders"><ShoppingCart size={13} /> Orders</Link>
        </div>
      </footer>
    </div>
  );
};

export default DashboardHome;
