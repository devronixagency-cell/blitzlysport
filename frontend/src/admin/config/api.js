const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

export const API_ENDPOINTS = {
  // Admin endpoints
  ADMIN_SIGNUP: `${API_BASE_URL}/api/admin/signup`,
  ADMIN_LOGIN: `${API_BASE_URL}/api/admin/login`,
  ADMIN_VERIFY_EMAIL: `${API_BASE_URL}/api/admin/verify-email`,
  ADMIN_RESEND_OTP: `${API_BASE_URL}/api/admin/resend-otp`,
  ADMIN_PROFILE: `${API_BASE_URL}/api/admin/profile`,

  // Category endpoints
  CATEGORIES: `${API_BASE_URL}/api/categories`,
  CATEGORY: (id) => `${API_BASE_URL}/api/categories/${id}`,

  // Product endpoints
  PRODUCTS: `${API_BASE_URL}/api/products`,
  PRODUCT: (id) => `${API_BASE_URL}/api/products/${id}`,
  PRODUCT_BY_SLUG: (slug) => `${API_BASE_URL}/api/products/${slug}`,
};

export const UPLOAD_URL = `${API_BASE_URL}/uploads`;

export default API_ENDPOINTS;
