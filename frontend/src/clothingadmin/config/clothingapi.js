const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const CLOTHING_API_ENDPOINTS = {
  // Base clothing API
  BASE_URL: BASE_URL,

  // Clothing Admin Authentication
  ADMIN_LOGIN: `${BASE_URL}/api/clothing-admin/login`,
  ADMIN_SIGNUP: `${BASE_URL}/api/clothing-admin/signup`,
  ADMIN_VERIFY_EMAIL: `${BASE_URL}/api/clothing-admin/verify-email`,
  ADMIN_RESEND_OTP: `${BASE_URL}/api/clothing-admin/resend-otp`,
  ADMIN_PROFILE: `${BASE_URL}/api/clothing-admin/profile`,
  ADMIN_LOGOUT: `${BASE_URL}/api/clothing-admin/logout`,

  // Clothing Admin Dashboard
  DASHBOARD_STATS: `${BASE_URL}/api/clothing-admin/dashboard/stats`,

  // Clothing Categories
  CATEGORIES: `${BASE_URL}/api/Clothingcategory`,
  CATEGORIES_CREATE: `${BASE_URL}/api/Clothingcategory`,
  CATEGORIES_UPDATE: (id) => `${BASE_URL}/api/Clothingcategory/${id}`,
  CATEGORIES_DELETE: (id) => `${BASE_URL}/api/Clothingcategory/${id}`,
  CATEGORIES_BY_PARENT: (parent) =>
    `${BASE_URL}/api/Clothingcategory/parent/${parent}`,

  // Clothing Products
  PRODUCTS: `${BASE_URL}/api/Clothingproducts`,
  PRODUCTS_CREATE: `${BASE_URL}/api/Clothingproducts`,
  PRODUCTS_UPDATE: (id) => `${BASE_URL}/api/Clothingproducts/${id}`,
  PRODUCTS_DELETE: (id) => `${BASE_URL}/api/Clothingproducts/${id}`,
  PRODUCTS_BY_CATEGORY: (categoryId) =>
    `${BASE_URL}/api/Clothingproducts/category/${categoryId}`,
  PRODUCTS_FEATURED: `${BASE_URL}/api/Clothingproducts/featured/list`,
  PRODUCTS_UPDATE_STOCK: (id) => `${BASE_URL}/api/Clothingproducts/${id}/stock`,

  // Clothing Orders
  ORDERS: `${BASE_URL}/api/Clothingorders`,
  ORDERS_CREATE: `${BASE_URL}/api/Clothingorders/create`,
  ORDERS_GET_BY_NUMBER: (orderNumber) =>
    `${BASE_URL}/api/Clothingorders/order/${orderNumber}`,
  ORDERS_GET_BY_SESSION: (sessionId) =>
    `${BASE_URL}/api/Clothingorders/session/${sessionId}`,
  ORDERS_GET_BY_CUSTOMER: (email) =>
    `${BASE_URL}/api/Clothingorders/customer/${email}`,
  ORDERS_CALCULATE_TOTALS: `${BASE_URL}/api/Clothingorders/calculate-totals`,

  // Clothing Admin Orders
  ADMIN_ORDERS: `${BASE_URL}/api/clothing-admin/orders`,
  ADMIN_ORDERS_STATS: `${BASE_URL}/api/clothing-admin/orders/stats`,
  ADMIN_ORDERS_UPDATE_STATUS: (id) =>
    `${BASE_URL}/api/clothing-admin/orders/${id}/status`,
  ADMIN_ORDERS_ADD_NOTE: (id) =>
    `${BASE_URL}/api/clothing-admin/orders/${id}/notes`,

  // Clothing Users
  USERS: `${BASE_URL}/api/Clothinguser`,
  USERS_DETAILS: (id) => `${BASE_URL}/api/Clothinguser/${id}`,
  USER_PROFILE: `${BASE_URL}/api/Clothinguser/profile`,
  USER_DASHBOARD_STATS: `${BASE_URL}/api/Clothinguser/dashboard-stats`,
  USER_ORDERS: `${BASE_URL}/api/Clothinguser/orders`,
  USER_ORDER_DETAILS: (orderId) =>
    `${BASE_URL}/api/Clothinguser/orders/${orderId}`,
  USER_ADDRESSES: `${BASE_URL}/api/Clothinguser/addresses`,
  USER_PROFILE_PICTURE: `${BASE_URL}/api/Clothinguser/profile-picture`,

  // Clothing User Authentication
  USER_LOGIN: `${BASE_URL}/api/Clothingauth/login`,
  USER_SIGNUP: `${BASE_URL}/api/Clothingauth/register`,
  USER_VERIFY_EMAIL: `${BASE_URL}/api/Clothingauth/verify-email`,
  USER_RESEND_OTP: `${BASE_URL}/api/Clothingauth/resend-otp`,
  USER_FORGOT_PASSWORD: `${BASE_URL}/api/Clothingauth/forgot-password`,
  USER_RESET_PASSWORD: `${BASE_URL}/api/Clothingauth/reset-password`,

  // File Upload
  UPLOAD: `${BASE_URL}/api/clothing-admin/upload`,

  // Health Check
  HEALTH: `${BASE_URL}/api/clothing-admin/health`,
};

export default CLOTHING_API_ENDPOINTS;
