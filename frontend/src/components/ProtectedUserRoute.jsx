// src/components/ProtectedUserRoute.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useClothingAuth } from '../context/ClothingAuthContext';

const ProtectedUserRoute = ({ children, isClothingRoute = false }) => {
  const regularAuth = useAuth();
  const clothingAuth = useClothingAuth();
  
  // Use the appropriate auth context based on the route
  const { isAuthenticated, loading } = isClothingRoute ? clothingAuth : regularAuth;
  const location = useLocation();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to the appropriate login page
    const loginPath = isClothingRoute ? '/clothing-user/login' : '/user/login';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedUserRoute;
