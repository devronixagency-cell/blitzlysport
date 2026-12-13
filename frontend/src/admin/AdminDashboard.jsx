import React, { useState, useEffect } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

const AdminDashboard = () => {
  const { dashboardStats, refreshStats, adminInfo } = useOutletContext();
  const [timeFilter, setTimeFilter] = useState('week');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [realtimeData, setRealtimeData] = useState({
    activeUsers: 47,
    onlineVisitors: 234,
    serverLoad: 23,
    responseTime: 145,
    conversionRate: 3.2
  });

  const [quickActions] = useState([
    { id: 1, title: 'Add Product', icon: '📦', path: '/admin/products/add', color: '#000000', count: null },
    { id: 2, title: 'View Orders', icon: '🛒', path: '/admin/orders', color: '#dc3545', count: dashboardStats?.pendingOrders },
   
  ]);

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Simulate real-time data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setRealtimeData(prev => ({
        activeUsers: Math.max(20, prev.activeUsers + Math.floor(Math.random() * 10) - 5),
        onlineVisitors: Math.max(100, prev.onlineVisitors + Math.floor(Math.random() * 20) - 10),
        serverLoad: Math.max(15, Math.min(80, prev.serverLoad + Math.floor(Math.random() * 6) - 3)),
        responseTime: Math.max(80, Math.min(300, prev.responseTime + Math.floor(Math.random() * 20) - 10)),
        conversionRate: Math.max(1, Math.min(8, prev.conversionRate + (Math.random() * 0.4) - 0.2)).toFixed(1)
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const stats = dashboardStats || {
    totalProducts: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalRevenue: 0,
    todayRevenue: 0,
    pendingOrders: 0,
    lowStockCount: 0,
    recentOrders: [],
    lowStockProducts: [],
    monthlySales: [],
    topProducts: []
  };

  // Chart data
  const salesData = [
    { name: 'Jan', revenue: 65000, orders: 340, customers: 120, profit: 25000 },
    { name: 'Feb', revenue: 59000, orders: 298, customers: 110, profit: 22000 },
    { name: 'Mar', revenue: 80000, orders: 400, customers: 180, profit: 30000 },
    { name: 'Apr', revenue: 81000, orders: 408, customers: 200, profit: 32000 },
    { name: 'May', revenue: 56000, orders: 281, customers: 150, profit: 21000 },
    { name: 'Jun', revenue: 95000, orders: 450, customers: 220, profit: 38000 },
    { name: 'Jul', revenue: 105000, orders: 520, customers: 280, profit: 42000 }
  ];

  const orderStatusData = [
    { name: 'Completed', value: 68, color: '#28a745' },
    { name: 'Processing', value: 18, color: '#ffc107' },
    { name: 'Pending', value: 10, color: '#17a2b8' },
    { name: 'Cancelled', value: 4, color: '#dc3545' }
  ];

  const categoryPerformance = [
    { category: 'Electronics', sales: 156000, growth: 23, trend: 'up', color: '#000000' },
    { category: 'Fashion', sales: 89000, growth: 12, trend: 'up', color: '#dc3545' },
    { category: 'Home & Garden', sales: 64000, growth: -8, trend: 'down', color: '#28a745' },
    { category: 'Sports', sales: 45000, growth: 34, trend: 'up', color: '#007bff' },
    { category: 'Books', sales: 23000, growth: 5, trend: 'up', color: '#6f42c1' }
  ];

  const recentActivities = [
    { id: 1, type: 'order', title: 'New Order', description: 'Order #ORD-2024-1001 placed by John Smith', time: '2 minutes ago', icon: '🛒', priority: 'high' },
    { id: 2, type: 'product', title: 'Product Added', description: 'MacBook Pro M3 added to inventory', time: '15 minutes ago', icon: '📦', priority: 'medium' },
    { id: 3, type: 'user', title: 'New Customer', description: 'Sarah Johnson registered', time: '1 hour ago', icon: '👤', priority: 'low' },
    { id: 4, type: 'payment', title: 'Payment Received', description: '$1,299.99 payment processed', time: '2 hours ago', icon: '💳', priority: 'medium' },
    { id: 5, type: 'review', title: 'New Review', description: '5-star review for iPhone 15 Pro', time: '3 hours ago', icon: '⭐', priority: 'low' }
  ];

  const topProducts = [
    { id: 1, name: 'iPhone 15 Pro', sales: 234, revenue: 280800, growth: 23, image: '📱' },
    { id: 2, name: 'MacBook Pro M3', sales: 156, revenue: 311200, growth: 18, image: '💻' },
    { id: 3, name: 'AirPods Pro', sales: 445, revenue: 110250, growth: 31, image: '🎧' },
    { id: 4, name: 'Apple Watch', sales: 189, revenue: 94500, growth: 15, image: '⌚' },
    { id: 5, name: 'iPad Air', sales: 167, revenue: 100200, growth: 28, image: '📱' }
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const getTimeGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const StatCard = ({ title, value, change, icon, color, subtitle, onClick }) => (
    <div style={{...styles.statCard, borderLeftColor: color}} onClick={onClick}>
      <div style={styles.statCardHeader}>
        <div style={{...styles.statIcon, backgroundColor: color}}>
          {icon}
        </div>
        <div style={styles.statTrend}>
          <span style={{
            ...styles.trendValue,
            color: change?.startsWith('+') ? '#28a745' : change?.startsWith('-') ? '#dc3545' : '#6c757d'
          }}>
            {change}
          </span>
        </div>
      </div>
      <div style={styles.statContent}>
        <h3 style={styles.statTitle}>{title}</h3>
        <div style={styles.statValue}>{value}</div>
        {subtitle && <p style={styles.statSubtitle}>{subtitle}</p>}
      </div>
      <div style={styles.statCardFooter}>
        <span style={styles.statFooterText}>View Details</span>
        <span style={styles.statFooterArrow}>→</span>
      </div>
    </div>
  );

  return (
    <div style={styles.dashboard}>
      {/* Welcome Header */}
      <div style={styles.welcomeSection}>
        <div style={styles.welcomeContent}>
          <div style={styles.welcomeHeader}>
            <h1 style={styles.welcomeTitle}>
              {getTimeGreeting()}, {adminInfo?.name || 'Administrator'}! 👋
            </h1>
            <p style={styles.welcomeSubtitle}>
              Here's what's happening with your business today.
            </p>
          </div>
          <div style={styles.welcomeStats}>
            <div style={styles.timeDisplay}>
              <span style={styles.currentTime}>
                {currentTime.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true
                })}
              </span>
              <span style={styles.currentDate}>
                {currentTime.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
          </div>
        </div>
        <div style={styles.welcomeActions}>
          <select 
            style={styles.timeFilterSelect}
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
          <button style={styles.refreshButton} onClick={refreshStats}>
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Real-time Stats Bar */}
      <div style={styles.realtimeBar}>
        <div style={styles.realtimeItem}>
          <div style={styles.realtimeIcon}>👥</div>
          <div style={styles.realtimeContent}>
            <span style={styles.realtimeValue}>{realtimeData.activeUsers}</span>
            <span style={styles.realtimeLabel}>Active Users</span>
          </div>
          <div style={styles.realtimePulse}></div>
        </div>
        
        <div style={styles.realtimeItem}>
          <div style={styles.realtimeIcon}>👁️</div>
          <div style={styles.realtimeContent}>
            <span style={styles.realtimeValue}>{realtimeData.onlineVisitors}</span>
            <span style={styles.realtimeLabel}>Online Visitors</span>
          </div>
          <div style={styles.realtimePulse}></div>
        </div>
        
        <div style={styles.realtimeItem}>
          <div style={styles.realtimeIcon}>⚡</div>
          <div style={styles.realtimeContent}>
            <span style={styles.realtimeValue}>{realtimeData.serverLoad}%</span>
            <span style={styles.realtimeLabel}>Server Load</span>
          </div>
          <div style={styles.serverLoadBar}>
            <div style={{...styles.serverLoadFill, width: `${realtimeData.serverLoad}%`}}></div>
          </div>
        </div>
        
        <div style={styles.realtimeItem}>
          <div style={styles.realtimeIcon}>📊</div>
          <div style={styles.realtimeContent}>
            <span style={styles.realtimeValue}>{realtimeData.conversionRate}%</span>
            <span style={styles.realtimeLabel}>Conversion Rate</span>
          </div>
          <div style={styles.realtimePulse}></div>
        </div>
        
        <div style={styles.realtimeItem}>
          <div style={styles.realtimeIcon}>⏱️</div>
          <div style={styles.realtimeContent}>
            <span style={styles.realtimeValue}>{realtimeData.responseTime}ms</span>
            <span style={styles.realtimeLabel}>Response Time</span>
          </div>
          <div style={styles.realtimePulse}></div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div style={styles.statsGrid}>
        <StatCard
          title="Total Revenue"
          value={formatCurrency(stats.totalRevenue)}
          change="+23.5%"
          icon="💰"
          color="#000000"
          subtitle="vs last month"
        />
        <StatCard
          title="Total Orders"
          value={formatNumber(stats.totalOrders)}
          change="+18.2%"
          icon="🛒"
          color="#dc3545"
          subtitle="all time"
        />
        <StatCard
          title="Total Customers"
          value={formatNumber(stats.totalCustomers)}
          change="+15.7%"
          icon="👥"
          color="#28a745"
          subtitle="registered users"
        />
        <StatCard
          title="Total Products"
          value={formatNumber(stats.totalProducts)}
          change="+12.1%"
          icon="📦"
          color="#007bff"
          subtitle="in catalog"
        />
      </div>

      {/* Quick Actions */}
      <div style={styles.quickActionsSection}>
        <h2 style={styles.sectionTitle}>Quick Actions</h2>
        <div style={styles.quickActionsGrid}>
          {quickActions.map(action => (
            <Link key={action.id} to={action.path} style={styles.quickActionCard}>
              <div style={styles.quickActionIcon}>
                {action.icon}
              </div>
              <div style={styles.quickActionContent}>
                <span style={styles.quickActionTitle}>{action.title}</span>
                {action.count && (
                  <span style={{...styles.quickActionBadge, backgroundColor: action.color}}>
                    {action.count}
                  </span>
                )}
              </div>
              <div style={styles.quickActionArrow}>→</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Charts Section */}
      <div style={styles.chartsSection}>
        {/* Revenue Chart */}
        <div style={styles.chartCard}>
          <div style={styles.chartHeader}>
            <h3 style={styles.chartTitle}>Revenue & Orders Trend</h3>
            <div style={styles.chartLegend}>
              <div style={styles.legendItem}>
                <div style={{...styles.legendColor, backgroundColor: '#000000'}}></div>
                <span>Revenue</span>
              </div>
              <div style={styles.legendItem}>
                <div style={{...styles.legendColor, backgroundColor: '#6c757d'}}></div>
                <span>Orders</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f8f9fa" />
              <XAxis dataKey="name" stroke="#6c757d" />
              <YAxis stroke="#6c757d" />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e9ecef',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#000000" fill="#f8f9fa" fillOpacity={0.6} />
              <Area type="monotone" dataKey="orders" stroke="#6c757d" fill="#e9ecef" fillOpacity={0.4} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Order Status Chart */}
        <div style={styles.chartCard}>
          <div style={styles.chartHeader}>
            <h3 style={styles.chartTitle}>Order Status Distribution</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={orderStatusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {orderStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e9ecef',
                  borderRadius: '8px'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div style={styles.pieLegend}>
            {orderStatusData.map((entry, index) => (
              <div key={index} style={styles.pieLegendItem}>
                <div style={{...styles.legendColor, backgroundColor: entry.color}}></div>
                <span>{entry.name}: {entry.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div style={styles.contentGrid}>
        {/* Category Performance */}
        <div style={styles.contentCard}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Category Performance</h3>
            <Link to="/admin/categories" style={styles.viewAllLink}>View All</Link>
          </div>
          <div style={styles.categoryList}>
            {categoryPerformance.map((category, index) => (
              <div key={index} style={styles.categoryItem}>
                <div style={styles.categoryInfo}>
                  <div style={{...styles.categoryColor, backgroundColor: category.color}}></div>
                  <div style={styles.categoryDetails}>
                    <span style={styles.categoryName}>{category.category}</span>
                    <span style={styles.categorySales}>{formatCurrency(category.sales)}</span>
                  </div>
                </div>
                <div style={styles.categoryGrowth}>
                  <span style={{
                    ...styles.growthValue,
                    color: category.trend === 'up' ? '#28a745' : '#dc3545'
                  }}>
                    {category.trend === 'up' ? '↗' : '↘'} {Math.abs(category.growth)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div style={styles.contentCard}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Recent Activities</h3>
            <button style={styles.refreshButton}>🔄</button>
          </div>
          <div style={styles.activitiesList}>
            {recentActivities.map(activity => (
              <div key={activity.id} style={styles.activityItem}>
                <div style={styles.activityIcon}>{activity.icon}</div>
                <div style={styles.activityContent}>
                  <div style={styles.activityTitle}>{activity.title}</div>
                  <div style={styles.activityDescription}>{activity.description}</div>
                  <div style={styles.activityTime}>{activity.time}</div>
                </div>
                <div style={{
                  ...styles.priorityBadge,
                  backgroundColor: activity.priority === 'high' ? '#dc3545' : 
                                 activity.priority === 'medium' ? '#ffc107' : '#6c757d'
                }}>
                  {activity.priority}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div style={styles.contentCard}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Top Performing Products</h3>
            <Link to="/admin/products" style={styles.viewAllLink}>View All</Link>
          </div>
          <div style={styles.productsList}>
            {topProducts.map((product, index) => (
              <div key={product.id} style={styles.productItem}>
                <div style={styles.productRank}>#{index + 1}</div>
                <div style={styles.productImage}>{product.image}</div>
                <div style={styles.productDetails}>
                  <span style={styles.productName}>{product.name}</span>
                  <div style={styles.productStats}>
                    <span style={styles.productSales}>{product.sales} sold</span>
                    <span style={styles.productRevenue}>{formatCurrency(product.revenue)}</span>
                  </div>
                </div>
                <div style={styles.productGrowth}>
                  <span style={styles.growthValue}>+{product.growth}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Status */}
        <div style={styles.contentCard}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>System Status</h3>
            <div style={styles.systemStatusIndicator}>
              <div style={styles.statusDot}></div>
              <span>All Systems Operational</span>
            </div>
          </div>
          <div style={styles.systemMetrics}>
            <div style={styles.metricItem}>
              <span style={styles.metricLabel}>Database</span>
              <div style={styles.metricBar}>
                <div style={{...styles.metricFill, width: '95%', backgroundColor: '#28a745'}}></div>
              </div>
              <span style={styles.metricValue}>95%</span>
            </div>
            
            <div style={styles.metricItem}>
              <span style={styles.metricLabel}>API Response</span>
              <div style={styles.metricBar}>
                <div style={{...styles.metricFill, width: '88%', backgroundColor: '#28a745'}}></div>
              </div>
              <span style={styles.metricValue}>88%</span>
            </div>
            
            <div style={styles.metricItem}>
              <span style={styles.metricLabel}>Storage</span>
              <div style={styles.metricBar}>
                <div style={{...styles.metricFill, width: '67%', backgroundColor: '#ffc107'}}></div>
              </div>
              <span style={styles.metricValue}>67%</span>
            </div>
            
            <div style={styles.metricItem}>
              <span style={styles.metricLabel}>Memory</span>
              <div style={styles.metricBar}>
                <div style={{...styles.metricFill, width: '45%', backgroundColor: '#28a745'}}></div>
              </div>
              <span style={styles.metricValue}>45%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  dashboard: {
    padding: 0,
    backgroundColor: '#f8f9fa',
    minHeight: '100vh'
  },

  welcomeSection: {
    backgroundColor: '#ffffff',
    padding: '32px',
    marginBottom: '24px',
    borderRadius: '12px',
    border: '1px solid #e9ecef',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },

  welcomeContent: {
    flex: 1
  },

  welcomeHeader: {
    marginBottom: '16px'
  },

  welcomeTitle: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#000000',
    margin: '0 0 8px 0',
    lineHeight: '1.2'
  },

  welcomeSubtitle: {
    fontSize: '16px',
    color: '#6c757d',
    margin: 0,
    fontWeight: '400'
  },

  welcomeStats: {
    display: 'flex',
    gap: '24px'
  },

  timeDisplay: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },

  currentTime: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#000000'
  },

  currentDate: {
    fontSize: '14px',
    color: '#6c757d',
    fontWeight: '500'
  },

  welcomeActions: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center'
  },

  timeFilterSelect: {
    padding: '8px 16px',
    border: '1px solid #e9ecef',
    borderRadius: '8px',
    backgroundColor: '#ffffff',
    fontSize: '14px',
    cursor: 'pointer',
    outline: 'none'
  },

  refreshButton: {
    padding: '8px 16px',
    backgroundColor: '#000000',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s ease'
  },

  realtimeBar: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
    padding: '24px',
    backgroundColor: '#000000',
    borderRadius: '12px',
    color: '#ffffff'
  },

  realtimeItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    position: 'relative'
  },

  realtimeIcon: {
    fontSize: '24px',
    width: '48px',
    height: '48px',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },

  realtimeContent: {
    flex: 1
  },

  realtimeValue: {
    fontSize: '20px',
    fontWeight: '700',
    display: 'block',
    lineHeight: '1'
  },

  realtimeLabel: {
    fontSize: '12px',
    opacity: 0.8,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontWeight: '600'
  },

  realtimePulse: {
    position: 'absolute',
    top: '-2px',
    right: '-2px',
    width: '8px',
    height: '8px',
    backgroundColor: '#28a745',
    borderRadius: '50%',
    animation: 'pulse 2s infinite'
  },

  serverLoadBar: {
    width: '60px',
    height: '4px',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: '2px',
    overflow: 'hidden',
    marginTop: '4px'
  },

  serverLoadFill: {
    height: '100%',
    backgroundColor: '#28a745',
    borderRadius: '2px',
    transition: 'width 0.3s ease'
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '20px',
    marginBottom: '32px'
  },

  statCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '24px',
    border: '1px solid #e9ecef',
    borderLeft: '4px solid',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
    position: 'relative',
    overflow: 'hidden'
  },

  statCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px'
  },

  statIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    color: '#ffffff'
  },

  statTrend: {},

  trendValue: {
    fontSize: '14px',
    fontWeight: '700'
  },

  statContent: {},

  statTitle: {
    fontSize: '14px',
    color: '#6c757d',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontWeight: '600',
    margin: '0 0 8px 0'
  },

  statValue: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#000000',
    lineHeight: '1.2',
    marginBottom: '4px'
  },

  statSubtitle: {
    fontSize: '12px',
    color: '#6c757d',
    margin: 0
  },

  statCardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '16px',
    paddingTop: '16px',
    borderTop: '1px solid #f8f9fa',
    opacity: 0,
    transition: 'opacity 0.2s ease'
  },

  statFooterText: {
    fontSize: '12px',
    color: '#007bff',
    fontWeight: '600'
  },

  statFooterArrow: {
    fontSize: '14px',
    color: '#007bff'
  },

  quickActionsSection: {
    marginBottom: '32px'
  },

  sectionTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#000000',
    margin: '0 0 16px 0'
  },

  quickActionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px'
  },

  quickActionCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '20px',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e9ecef',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'all 0.2s ease',
    position: 'relative'
  },

  quickActionIcon: {
    fontSize: '24px',
    width: '48px',
    height: '48px',
    backgroundColor: '#f8f9fa',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },

  quickActionContent: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },

  quickActionTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#000000'
  },

  quickActionBadge: {
    fontSize: '11px',
    fontWeight: '700',
    color: '#ffffff',
    padding: '2px 6px',
    borderRadius: '10px',
    minWidth: '16px',
    textAlign: 'center'
  },

  quickActionArrow: {
    fontSize: '16px',
    color: '#6c757d'
  },

  chartsSection: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '24px',
    marginBottom: '32px'
  },

  chartCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '24px',
    border: '1px solid #e9ecef'
  },

  chartHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },

  chartTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#000000',
    margin: 0
  },

  chartLegend: {
    display: 'flex',
    gap: '16px'
  },

  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '14px',
    color: '#6c757d'
  },

  legendColor: {
    width: '12px',
    height: '12px',
    borderRadius: '2px'
  },

  pieLegend: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px',
    marginTop: '16px'
  },

  pieLegendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: '#333333'
  },

  contentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '24px'
  },

  contentCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '24px',
    border: '1px solid #e9ecef'
  },

  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    paddingBottom: '12px',
    borderBottom: '1px solid #f8f9fa'
  },

  cardTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#000000',
    margin: 0
  },

  viewAllLink: {
    fontSize: '14px',
    color: '#007bff',
    textDecoration: 'none',
    fontWeight: '500'
  },

  categoryList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },

  categoryItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    transition: 'all 0.2s ease'
  },

  categoryInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },

  categoryColor: {
    width: '12px',
    height: '12px',
    borderRadius: '50%'
  },

  categoryDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },

  categoryName: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#000000'
  },

  categorySales: {
    fontSize: '14px',
    color: '#6c757d'
  },

  categoryGrowth: {},

  growthValue: {
    fontSize: '14px',
    fontWeight: '600'
  },

  activitiesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },

  activityItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '16px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    position: 'relative'
  },

  activityIcon: {
    fontSize: '20px',
    width: '40px',
    height: '40px',
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },

  activityContent: {
    flex: 1
  },

  activityTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#000000',
    marginBottom: '4px'
  },

  activityDescription: {
    fontSize: '14px',
    color: '#6c757d',
    marginBottom: '4px'
  },

  activityTime: {
    fontSize: '12px',
    color: '#6c757d'
  },

  priorityBadge: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    fontSize: '10px',
    fontWeight: '600',
    color: '#ffffff',
    padding: '2px 6px',
    borderRadius: '4px',
    textTransform: 'uppercase'
  },

  productsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },

  productItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '16px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    transition: 'all 0.2s ease'
  },

  productRank: {
    width: '32px',
    height: '32px',
    backgroundColor: '#000000',
    color: '#ffffff',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: '700'
  },

  productImage: {
    fontSize: '24px',
    width: '48px',
    height: '48px',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },

  productDetails: {
    flex: 1
  },

  productName: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#000000',
    marginBottom: '4px',
    display: 'block'
  },

  productStats: {
    display: 'flex',
    gap: '16px'
  },

  productSales: {
    fontSize: '14px',
    color: '#6c757d'
  },

  productRevenue: {
    fontSize: '14px',
    color: '#28a745',
    fontWeight: '600'
  },

  productGrowth: {},

  systemStatusIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: '#28a745',
    fontWeight: '600'
  },

  statusDot: {
    width: '8px',
    height: '8px',
    backgroundColor: '#28a745',
    borderRadius: '50%',
    animation: 'pulse 2s infinite'
  },

  systemMetrics: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },

  metricItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },

  metricLabel: {
    fontSize: '14px',
    color: '#6c757d',
    fontWeight: '500',
    minWidth: '80px'
  },

  metricBar: {
    flex: 1,
    height: '8px',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
    overflow: 'hidden'
  },

  metricFill: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.3s ease'
  },

  metricValue: {
    fontSize: '14px',
    color: '#000000',
    fontWeight: '600',
    minWidth: '40px',
    textAlign: 'right'
  }
};

// Add hover effects and responsive design
const responsiveStyles = `
.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0,0,0,0.1);
}

.stat-card:hover .stat-card-footer {
  opacity: 1;
}

.quick-action-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0,0,0,0.1);
}

.category-item:hover,
.activity-item:hover,
.product-item:hover {
  background-color: #ffffff;
  transform: translateX(4px);
}

.refresh-button:hover {
  background-color: #333333;
}

.view-all-link:hover {
  color: #0056b3;
}

@media (max-width: 768px) {
  .welcome-section {
    flex-direction: column;
    gap: 16px;
  }
  
  .charts-section {
    grid-template-columns: 1fr;
  }
  
  .realtime-bar {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-actions-grid {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }
  
  .content-grid {
    grid-template-columns: 1fr;
  }
}
`;

const styleElement = document.createElement('style');
styleElement.textContent = responsiveStyles;
document.head.appendChild(styleElement);

export default AdminDashboard;