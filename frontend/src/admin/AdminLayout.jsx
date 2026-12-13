import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation, Outlet } from 'react-router-dom';
import axios from 'axios';
import './AdminLayout.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [adminInfo, setAdminInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const [isToggleHovered, setIsToggleHovered] = useState(false);
  const [isProfileHovered, setIsProfileHovered] = useState(false);

  useEffect(() => {
    fetchAdminProfile();
    fetchDashboardStats();
    fetchNotifications();
  }, []);

  const fetchAdminProfile = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        handleLogout();
        return;
      }

      const response = await axios.get(`${API_BASE_URL}/api/admin/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAdminInfo(response.data.admin);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching profile:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
      setLoading(false);
    }
  };

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(`${API_BASE_URL}/api/admin/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDashboardStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      setDashboardStats({
        totalProducts: 0,
        pendingOrders: 0,
        recentOrders: [],
        lowStockProducts: [],
        monthlySales: [],
        topProducts: []
      });
    }
  };

  const fetchNotifications = () => {
    const mockNotifications = [
      { id: 1, type: 'order', message: 'New order #ORD-2026-001 received', time: '2 min ago', read: false },
      { id: 2, type: 'stock', message: 'Catalog stock running low on items', time: '15 min ago', read: false }
    ];
    setNotifications(mockNotifications);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminInfo');
    navigate('/admin/login');
  };

  const getActiveMenu = () => {
    const path = location.pathname;
    if (path === '/admin' || path === '/admin/dashboard') return 'dashboard';
    if (path.includes('/admin/contact-inquiries')) return 'contact-inquiries';
    if (path.includes('/admin/products')) return 'products';
    if (path.includes('/admin/categories')) return 'categories';
    if (path.includes('/admin/moto-sections')) return 'moto-sections';
    return 'dashboard';
  };

  const menuItems = [
    {
      key: 'dashboard',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="9" /><rect x="14" y="3" width="7" height="5" /><rect x="14" y="12" width="7" height="9" /><rect x="3" y="16" width="7" height="5" />
        </svg>
      ),
      label: 'Dashboard Overview',
      path: '/admin/dashboard',
      count: null
    },
    {
      key: 'products',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22" x2="12" y2="12" />
        </svg>
      ),
      label: 'Products Matrix',
      path: '/admin/products',
      count: dashboardStats?.totalProducts
    },
    {
      key: 'contact-inquiries',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a4 4 0 0 1-4 4H7l-4 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
          <path d="M8 9h8M8 13h5" />
        </svg>
      ),
      label: 'Contact Inquiries',
      path: '/admin/contact-inquiries',
      count: null
    },
    {
      key: 'categories',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" />
        </svg>
      ),
      label: 'Categories Schema',
      path: '/admin/categories',
      count: null
    },
    {
      key: 'moto-sections',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" /><line x1="7" y1="2" x2="7" y2="22" /><line x1="17" y1="2" x2="17" y2="22" /><line x1="2" y1="12" x2="22" y2="12" /><line x1="2" y1="7" x2="7" y2="7" /><line x1="2" y1="17" x2="7" y2="17" /><line x1="17" y1="17" x2="22" y2="17" /><line x1="17" y1="7" x2="22" y2="7" />
        </svg>
      ),
      label: 'Moto Sections 🎨',
      path: '/admin/moto-sections',
      count: null
    },
  ];

  const activeMenu = getActiveMenu();

  if (loading) {
    return (
      <div style={styles.loader}>
        <div style={styles.loaderContent}>
          <div style={styles.spinnerRing}></div>
          <h2 style={styles.loaderTitle}>BLITZLY</h2>
          <p style={styles.loaderText}>Booting Security Console...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.adminLayout}>
      {/* 1. Enhanced Top Header bar */}
      <header style={styles.topHeader} className="admin-topbar">
        <div style={styles.headerLeft}>
          <button
            type="button"
            className="admin-menu-toggle"
            aria-label="Toggle admin navigation"
            aria-expanded={mobileNavOpen}
            style={{
              ...styles.menuToggle,
              backgroundColor: isToggleHovered ? '#fff0f1' : 'transparent',
              color: isToggleHovered ? '#e30d18' : '#66727f'
            }}
            onMouseEnter={() => setIsToggleHovered(true)}
            onMouseLeave={() => setIsToggleHovered(false)}
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          
          <div style={styles.brandSection}>
            <Link to="/admin/dashboard" style={styles.brandLink}>
              <div style={styles.brandIndicator}></div>
              <div style={styles.brandText}>
                <span style={styles.brandName}>BLITZLY SPORTS</span>
                <span style={styles.brandTagline}>OPERATING SYSTEM</span>
              </div>
            </Link>
          </div>
        </div>

        <nav className={`admin-top-nav${mobileNavOpen ? ' is-open' : ''}`} aria-label="Admin navigation">
          {menuItems.map((item) => {
            const isActive = activeMenu === item.key;

            return (
              <Link
                key={item.key}
                to={item.path}
                className={`admin-top-nav-link${isActive ? ' is-active' : ''}`}
                onClick={() => {
                  setMobileNavOpen(false);
                  setShowNotifications(false);
                }}
              >
                <span className="admin-top-nav-icon">{item.icon}</span>
                <span className="admin-top-nav-label">{item.label}</span>
                {item.count > 0 && (
                  <span className={`admin-top-nav-count${item.badge ? ' has-alert' : ''}`}>
                    {item.count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div style={styles.headerRight}>
          <div style={styles.headerActions}>
            
            {/* Dynamic Profile Hub Dropdown */}
            <div style={styles.profileContainer}>
              <button 
                style={{
                  ...styles.profileButton,
                  backgroundColor: isProfileHovered || showProfile ? '#fff4f4' : 'transparent'
                }}
                onMouseEnter={() => setIsProfileHovered(true)}
                onMouseLeave={() => setIsProfileHovered(false)}
                onClick={() => setShowProfile(!showProfile)}
              >
                <div style={styles.profileAvatar}>
                  {adminInfo?.name?.charAt(0)?.toUpperCase() || 'A'}
                </div>
                <div style={styles.profileInfo}>
                  <span style={styles.profileName}>{adminInfo?.name || 'Administrator'}</span>
                  <span style={styles.profileRole}>ROOT ROOT_ACCESS</span>
                </div>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#555', transform: showProfile ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {showProfile && (
                <div style={styles.profileDropdown}>
                  <div style={styles.profileDropdownHeader}>
                    <div style={styles.profileLargeAvatar}>
                      {adminInfo?.name?.charAt(0)?.toUpperCase() || 'A'}
                    </div>
                    <div style={styles.profileDetails}>
                      <h4 style={styles.profileFullName}>{adminInfo?.name || 'Administrator'}</h4>
                      <p style={styles.profileEmail}>{adminInfo?.email || 'admin@blitzly.com'}</p>
                    </div>
                  </div>
                  
                  <div style={styles.profileMenu}>
                    <button onClick={handleLogout} style={styles.logoutMenuItem}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                      <span>Terminate Session (Logout)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </header>

      {/* Main route content */}
      <div style={styles.mainContent}>
        <main style={styles.contentArea}>
          <div style={styles.contentWrapper}>
            <Outlet context={{ 
              dashboardStats, 
              refreshStats: fetchDashboardStats,
              notifications,
              adminInfo 
            }} />
          </div>
        </main>
      </div>

      {/* Global Overlay */}
      {(showNotifications || showProfile) && (
        <div 
          style={styles.overlay}
          onClick={() => {
            setShowNotifications(false);
            setShowProfile(false);
          }}
        ></div>
      )}
    </div>
  );
};

// Pure Premium Black & White CSS-in-JS Stylesheets Architecture
const styles = {
  adminLayout: {
    backgroundColor: '#f5f7fa',
    color: '#25313d',
    minHeight: '100vh',
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
    boxSizing: 'border-box',
  },
  loader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#ffffff',
  },
  loaderContent: {
    textAlign: 'center',
  },
  spinnerRing: {
    width: '28px',
    height: '28px',
    border: '2px solid #f5dfe1',
    borderTop: '2px solid #e30d18',
    borderRadius: '50%',
    margin: '0 auto 16px auto',
    animation: 'spin 0.8s linear infinite',
  },
  loaderTitle: {
    fontSize: '20px',
    letterSpacing: '4px',
    fontWeight: '900',
    margin: 0,
  },
  loaderText: {
    fontSize: '11px',
    color: '#778491',
    marginTop: '6px',
    letterSpacing: '0.5px',
  },
  topHeader: {
    minHeight: '68px',
    height: 'auto',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e8ebef',
    display: 'grid',
    gridTemplateColumns: 'auto minmax(0, 1fr) auto',
    alignItems: 'center',
    gap: '22px',
    padding: '0 28px',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 3px 14px rgba(25,34,44,0.035)',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  menuToggle: {
    background: 'none',
    border: '1px solid #e5e9ee',
    padding: '8px',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
  },
  brandSection: {
    display: 'flex',
    alignItems: 'center',
  },
  brandLink: {
    textDecoration: 'none',
    color: '#202b36',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  brandIndicator: {
    width: '6px',
    height: '6px',
    background: '#e30d18',
    borderRadius: '50%',
  },
  brandText: {
    display: 'flex',
    flexDirection: 'column',
  },
  brandName: {
    fontSize: '13px',
    fontWeight: '800',
    letterSpacing: '0.5px',
  },
  brandTagline: {
    fontSize: '9px',
    color: '#8b96a1',
    fontWeight: '700',
    letterSpacing: '0.3px',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  profileContainer: {
    position: 'relative',
  },
  profileButton: {
    background: 'none',
    border: '1px solid #e5e9ee',
    padding: '6px 12px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  profileAvatar: {
    width: '26px',
    height: '26px',
    background: '#fff0f1',
    color: '#e30d18',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: '800',
  },
  profileInfo: {
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'left',
  },
  profileName: {
    fontSize: '12px',
    fontWeight: '600',
    color: '#26323d',
  },
  profileRole: {
    fontSize: '9px',
    color: '#8c97a2',
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  profileDropdown: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    background: '#ffffff',
    border: '1px solid #e7ebef',
    borderRadius: '8px',
    width: '240px',
    boxShadow: '0 16px 38px rgba(25,34,44,0.14)',
    overflow: 'hidden',
  },
  profileDropdownHeader: {
    padding: '16px',
    borderBottom: '1px solid #edf0f3',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  profileLargeAvatar: {
    width: '36px',
    height: '36px',
    background: '#fff0f1',
    border: '1px solid #ffe0e2',
    color: '#e30d18',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '15px',
    fontWeight: 'bold',
  },
  profileDetails: {
    display: 'flex',
    flexDirection: 'column',
  },
  profileFullName: {
    margin: 0,
    fontSize: '13px',
    fontWeight: '700',
  },
  profileEmail: {
    margin: '2px 0 0 0',
    fontSize: '11px',
    color: '#7d8995',
  },
  profileMenu: {
    padding: '6px',
  },
  logoutMenuItem: {
    width: '100%',
    background: 'none',
    border: 'none',
    color: '#66727f',
    padding: '10px 12px',
    fontSize: '12px',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textAlign: 'left',
    transition: 'all 0.15s ease',
    onMouseEnter: (e) => e.currentTarget.style.color = '#e30d18'
  },
  mainContent: {
    display: 'flex',
    minHeight: 'calc(100vh - 68px)',
    marginTop: 0,
  },
  contentArea: {
    flex: 1,
    backgroundColor: '#f5f7fa',
    minWidth: 0,
  },
  contentWrapper: {
    padding: '32px 16px',
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 80,
    background: 'transparent',
  }
};

export default AdminLayout;