import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation, Outlet } from 'react-router-dom';
import axios from 'axios';
import CLOTHING_API_ENDPOINTS from './config/clothingapi';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const ClothingAdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [adminInfo, setAdminInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    fetchAdminProfile();
  }, []);

  const fetchAdminProfile = async () => {
    try {
      const token = localStorage.getItem('clothingAdminToken');
      
      if (!token) {
        console.log('No clothing admin token found');
        handleLogout();
        return;
      }

      const response = await axios.get(CLOTHING_API_ENDPOINTS.ADMIN_PROFILE, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        timeout: 10000
      });

      setAdminInfo(response.data.admin);
      setError('');
    } catch (error) {
      console.error('Error fetching clothing admin profile:', error);
      
      if (error.response?.status === 401) {
        handleLogout();
      } else if (error.code === 'ERR_NETWORK') {
        setError('Cannot connect to server. Please check if the backend is running.');
      } else {
        setError('Error loading admin profile. Please try refreshing the page.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('clothingAdminToken');
    localStorage.removeItem('clothingAdminData');
    navigate('/clothing-admin/login');
  };

  if (loading) {
    return (
      <div style={styles.loader}>
        <div style={styles.spinner}></div>
        <p style={styles.loaderText}>Loading Fashion Admin Panel...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorContent}>
          <div style={styles.errorIcon}>⚠️</div>
          <h2 style={styles.errorTitle}>Connection Error</h2>
          <p style={styles.errorMessage}>{error}</p>
          <div style={styles.errorActions}>
            <button onClick={fetchAdminProfile} style={{...styles.button, ...styles.retryButton}}>
              🔄 Retry Connection
            </button>
            <button onClick={handleLogout} style={{...styles.button, ...styles.logoutButton}}>
              🚪 Return to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const getActiveMenu = () => {
    const path = location.pathname;
    if (path.includes('/clothing-admin/categories')) return 'categories';
    if (path.includes('/clothing-admin/products')) return 'products';
    if (path.includes('/clothing-admin/orders')) return 'orders';
    if (path.includes('/clothing-admin/customers')) return 'customers';
    if (path.includes('/clothing-admin/custom-pages')) return 'custom-pages';
    if (path.includes('/clothing-admin/sections')) return 'sections';
    if (path.includes('/clothing-admin/inventory')) return 'inventory';
    if (path.includes('/clothing-admin/analytics')) return 'analytics';
    if (path.includes('/clothing-admin/settings')) return 'settings';
    return 'dashboard';
  };

  const menuItems = [
    { id: 'dashboard', icon: '📊', label: 'Dashboard Overview', path: '/clothing-admin/dashboard' },
    { id: 'categories', icon: '🏷️', label: 'Categories', path: '/clothing-admin/categories' },
    { id: 'products', icon: '👔', label: 'Products', path: '/clothing-admin/products' },
    { id: 'orders', icon: '📋', label: 'Orders', path: '/clothing-admin/orders' },
    { id: 'sections', icon: '🎨', label: 'Page Sections', path: '/clothing-admin/sections' },
    { id: 'custom-pages', icon: '📄', label: 'Custom Pages', path: '/clothing-admin/custom-pages' },
  ];

  return (
    <div style={styles.dashboardContainer}>
      {/* Sidebar */}
      <aside style={{...styles.sidebar, width: sidebarCollapsed ? '80px' : '280px'}}>
        <div style={styles.sidebarHeader}>
          <div style={styles.logoContainer}>
            
            {!sidebarCollapsed && (
              <div style={styles.logoText}>
                <h3 style={styles.brandTitle}>BLITZLY Clothing</h3>
                <span style={styles.brandSubtitle}>Management System</span>
              </div>
            )}
          </div>
          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            style={styles.collapseButton}
          >
            {sidebarCollapsed ? '→' : '←'}
          </button>
        </div>

        <nav style={styles.navigation}>
          <ul style={styles.menuList}>
            {menuItems.map((item) => (
              <li key={item.id} style={styles.menuItem}>
                <Link 
                  to={item.path} 
                  style={{
                    ...styles.menuLink,
                    ...(getActiveMenu() === item.id ? styles.activeMenuLink : {})
                  }}
                >
                  <span style={styles.menuIcon}>{item.icon}</span>
                  {!sidebarCollapsed && <span style={styles.menuLabel}>{item.label}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div style={styles.sidebarFooter}>
          {!sidebarCollapsed ? (
            <div style={styles.adminProfile}>
              <div style={styles.profileAvatar}>
                {adminInfo?.profilePicture ? (
                  <img 
                    src={`${API_BASE_URL}/${adminInfo.profilePicture}`} 
                    alt="Admin" 
                    style={styles.avatarImage}
                  />
                ) : (
                  <span style={styles.avatarPlaceholder}>👤</span>
                )}
              </div>
              <div style={styles.profileInfo}>
                <div style={styles.profileName}>
                  {adminInfo?.name || adminInfo?.firstName || 'Admin'}
                </div>
                <div style={styles.profileEmail}>{adminInfo?.email}</div>
              </div>
            </div>
          ) : (
            <div style={styles.collapsedProfile}>
              <div style={styles.profileAvatarSmall}>
                👤
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div style={{...styles.mainContent, marginLeft: sidebarCollapsed ? '80px' : '280px'}}>
        {/* Top Header */}
        <header style={styles.topHeader}>
          <div style={styles.headerLeft}>
            <h1 style={styles.pageTitle}>BLITZLY Clothing Admin Panel</h1>
            <span style={styles.pageSubtitle}>Professional Management Dashboard</span>
          </div>
          <div style={styles.headerRight}>
            <div style={styles.adminWelcome}>
              Welcome, <strong>{adminInfo?.name || adminInfo?.firstName || 'Admin'}</strong>
            </div>
            <button onClick={handleLogout} style={styles.headerLogoutButton}>
              <span style={styles.logoutIcon}>🚪</span>
              Logout
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main style={styles.pageContent}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

const styles = {
  dashboardContainer: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
  },
  
  sidebar: {
    position: 'fixed',
    top: 0,
    left: 0,
    height: '100vh',
    backgroundColor: '#1a1a1a',
    color: '#ffffff',
    transition: 'width 0.3s ease',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    borderRight: '1px solid #333'
  },
  
  sidebarHeader: {
    padding: '24px 20px',
    borderBottom: '1px solid #333',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  
  logoIcon: {
    fontSize: '32px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    width: '50px',
    height: '50px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  
  logoText: {
    display: 'flex',
    flexDirection: 'column'
  },
  
  brandTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: '700',
    color: '#ffffff'
  },
  
  brandSubtitle: {
    fontSize: '12px',
    color: '#a0a0a0',
    fontWeight: '400'
  },
  
  collapseButton: {
    background: '#333',
    border: 'none',
    color: '#fff',
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.2s ease'
  },
  
  navigation: {
    flex: 1,
    padding: '20px 0'
  },
  
  menuList: {
    listStyle: 'none',
    margin: 0,
    padding: 0
  },
  
  menuItem: {
    margin: '4px 12px'
  },
  
  menuLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '14px 16px',
    borderRadius: '12px',
    textDecoration: 'none',
    color: '#a0a0a0',
    transition: 'all 0.3s ease',
    fontSize: '14px',
    fontWeight: '500'
  },
  
  activeMenuLink: {
    backgroundColor: '#667eea',
    color: '#ffffff',
    transform: 'translateX(4px)',
    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
  },
  
  menuIcon: {
    fontSize: '20px',
    minWidth: '24px',
    textAlign: 'center'
  },
  
  menuLabel: {
    fontSize: '14px',
    fontWeight: '500'
  },
  
  sidebarFooter: {
    padding: '20px',
    borderTop: '1px solid #333'
  },
  
  adminProfile: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  
  profileAvatar: {
    width: '44px',
    height: '44px',
    borderRadius: '12px',
    backgroundColor: '#333',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden'
  },
  
  avatarImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  
  avatarPlaceholder: {
    fontSize: '20px',
    color: '#a0a0a0'
  },
  
  profileInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },
  
  profileName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#ffffff'
  },
  
  profileEmail: {
    fontSize: '12px',
    color: '#a0a0a0'
  },
  
  collapsedProfile: {
    display: 'flex',
    justifyContent: 'center'
  },
  
  profileAvatarSmall: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    backgroundColor: '#333',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    color: '#a0a0a0'
  },
  
  mainContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    transition: 'margin-left 0.3s ease'
  },
  
  topHeader: {
    backgroundColor: '#ffffff',
    padding: '20px 32px',
    borderBottom: '1px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
  },
  
  headerLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  
  pageTitle: {
    margin: 0,
    fontSize: '24px',
    fontWeight: '700',
    color: '#1a1a1a'
  },
  
  pageSubtitle: {
    fontSize: '14px',
    color: '#666666'
  },
  
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  
  adminWelcome: {
    fontSize: '14px',
    color: '#4a5568'
  },
  
  headerLogoutButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 20px',
    backgroundColor: '#1a1a1a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  
  logoutIcon: {
    fontSize: '16px'
  },
  
  pageContent: {
    flex: 1,
    padding: '32px',
    backgroundColor: '#f8fafc'
  },
  
  loader: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    backgroundColor: '#f8fafc',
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
  
  loaderText: {
    fontSize: '16px',
    color: '#666666',
    fontWeight: '500'
  },
  
  errorContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    backgroundColor: '#f8fafc',
    padding: '20px'
  },
  
  errorContent: {
    textAlign: 'center',
    maxWidth: '500px',
    padding: '40px',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
  },
  
  errorIcon: {
    fontSize: '48px',
    marginBottom: '20px'
  },
  
  errorTitle: {
    margin: '0 0 16px 0',
    fontSize: '24px',
    fontWeight: '700',
    color: '#dc2626'
  },
  
  errorMessage: {
    margin: '0 0 24px 0',
    fontSize: '16px',
    color: '#666666',
    lineHeight: '1.6'
  },
  
  errorActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'center'
  },
  
  button: {
    padding: '12px 24px',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  
  retryButton: {
    backgroundColor: '#667eea',
    color: '#ffffff'
  },
  
  logoutButton: {
    backgroundColor: '#dc2626',
    color: '#ffffff'
  }
};

export default ClothingAdminLayout;