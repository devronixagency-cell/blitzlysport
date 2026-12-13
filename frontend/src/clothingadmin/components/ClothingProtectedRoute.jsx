import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const ClothingProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const location = useLocation();

  React.useEffect(() => {
    const checkAuth = () => {
      try {
        const token = localStorage.getItem('clothingAdminToken');
        const adminData = localStorage.getItem('clothingAdminData');
        
        console.log('Checking clothing admin auth:', { 
          hasToken: !!token, 
          hasAdminData: !!adminData 
        });
        
        if (token && adminData) {
          // Basic token validation
          try {
            const tokenParts = token.split('.');
            if (tokenParts.length === 3) {
              const payload = JSON.parse(atob(tokenParts[1]));
              const isExpired = payload.exp * 1000 < Date.now();
              
              console.log('Token validation:', { 
                isExpired, 
                exp: new Date(payload.exp * 1000) 
              });
              
              setIsAuthenticated(!isExpired);
            } else {
              console.log('Invalid token format');
              setIsAuthenticated(false);
            }
          } catch (error) {
            console.error('Token parsing error:', error);
            setIsAuthenticated(false);
          }
        } else {
          console.log('No token or admin data found');
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
        fontFamily: 'Arial, sans-serif',
        background: '#f8f9fa'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '3px solid #e3e3e3',
          borderTop: '3px solid #667eea',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p style={{
          marginTop: '1rem',
          color: '#666',
          fontSize: '1rem'
        }}>
          Verifying clothing admin access...
        </p>
        <style>
          {`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}
        </style>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Clear invalid tokens
    localStorage.removeItem('clothingAdminToken');
    localStorage.removeItem('clothingAdminData');
    
    console.log('Redirecting to clothing admin login');
    return <Navigate to="/clothing-admin/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ClothingProtectedRoute;
