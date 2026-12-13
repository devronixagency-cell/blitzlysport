// src/App.jsx
import React, { Suspense } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Load Stripe - replace with your publishable key or use environment variable
const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "pk_test_demo_key",
);

// Original contexts (Food) - with aliases to avoid conflicts
import { CartProvider as FoodCartProvider } from "./context/CartContext";
import { AuthProvider as FoodAuthProvider } from "./context/AuthContext";

// Clothing contexts - with aliases to avoid conflicts
import { AuthProvider as ClothingAuthProvider } from "./context/ClothingAuthContext";
import { CartProvider as ClothingCartProvider } from "./context/ClothingCartContext";

import ProtectedUserRoute from "./components/ProtectedUserRoute";

// Regular Navbar
import Navbar from "./components/Navbar";
// Clothing Navbar
import ClothingNavbar from "./ClothingComponents/ClothingNavbar";
import InquiryCartBar from "./components/InquiryCartBar";
import ClothingInquiryCartBar from "./components/ClothingInquiryCartBar";

// Existing imports
import Home from "./pages/Home";
import About from "./pages/About";
import Clothing from "./pages/Clothing";
import History from "./pages/History";
import Faqs from "./pages/Faqs";
import ProductListing from "./pages/ProductListing";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";

// Clothing Product Components
import ClothingProductListing from "./pages/ClothingProductListing";
import ClothingProductDetail from "./pages/ClothingProductDetail";

// Food Admin imports (Original Admin)
import AdminLogin from "./admin/AdminLogin";
import AdminSignup from "./admin/AdminSignup";
import EmailVerification from "./admin/EmailVerification";
import AdminLayout from "./admin/AdminLayout";
import DashboardHome from "./admin/DashboardHome";
import CategoryManagement from "./admin/CategoryManagement";
import ProductManagement from "./admin/ProductManagement";
import ContactInquiries from "./admin/ContactInquiries";
import MotoSectionAdmin from "./admin/MotoSectionAdmin";
import ProtectedRoute from "./admin/components/ProtectedRoute";

// Clothing Admin imports (New Duplicate Admin)
import ClothingAdminLogin from "./clothingadmin/ClothingAdminLogin";
import ClothingAdminSignup from "./clothingadmin/ClothingAdminSignup";
import ClothingEmailVerification from "./clothingadmin/ClothingEmailVerification";
import ClothingAdminLayout from "./clothingadmin/ClothingAdminLayout";
import ClothingDashboardHome from "./clothingadmin/ClothingDashboardHome";
import ClothingCategoryManagement from "./clothingadmin/ClothingCategoryManagement";
import ClothingProductManagement from "./clothingadmin/ClothingProductManagement";
import ClothingOrderManagement from "./clothingadmin/ClothingOrderManagement";
import ClothingSectionAdmin from "./clothingadmin/ClothingSectionAdmin";
import ClothingCustomPagesAdmin from "./clothingadmin/ClothingCustomPagesAdmin";
import ClothingProtectedRoute from "./clothingadmin/components/ClothingProtectedRoute";

// Test Components
import TestBackend from "./admin/TestBackend";
import ConnectionTest from "./admin/ConnectionTest";

// User Authentication imports
import Login from "./pages/user/Login";
import Signup from "./pages/user/Signup";
import OTPVerification from "./pages/user/OTPVerification";
import ForgotPassword from "./pages/user/ForgotPassword";
import ResetPassword from "./pages/user/ResetPassword";

// User Dashboard imports
import UserDashboard from "./pages/user/UserDashboard";
import UserProfile from "./pages/user/UserProfile";
import UserOrders from "./pages/user/UserOrders";
import OrderDetails from "./pages/user/OrderDetails";

// Clothing User imports
import ClothingLogin from "./pages/user/ClothingLogin";
import ClothingSignup from "./pages/user/ClothingSignup";
import ClothingUserDashboard from "./pages/user/ClothingUserDashboard";
import ClothingUserProfile from "./pages/user/ClothingUserProfile";
import ClothingUserOrders from "./pages/user/ClothingUserOrders";
import ClothingOrderDetails from "./pages/user/ClothingOrderDetails";
import ClothingOTPVerification from "./pages/user/ClothingOTPVerification";
import ClothingForgotPassword from "./pages/user/ClothingForgotPassword";
import ClothingResetPassword from "./pages/user/ClothingResetPassword";

// Clothing Pages
import ClothingCart from "./pages/ClothingCart";
import ClothingCheckout from "./pages/ClothingCheckout";
import ClothingOrderConfirmation from "./pages/ClothingOrderConfirmation";

// Components
import WebsiteLoaders from "./ClothingComponents/WebsiteLoaders";
import ClothingHistory from "./pages/ClothingHistory";
import CustomDetail from "./ClothingComponents/CustomDetail";
import ClothingAbout from "./pages/ClothingAbout";
import ClothingContact from "./pages/ClothingContact";
import ContactUs from "./pages/ContactUs";
// Custom CMS Pages
import OrdersFulfillment from "./pages/custom/OrdersFulfillment";
import ProductionMethod from "./pages/custom/ProductionMethod";
import Collars from "./pages/custom/Collars";
import Gallery from "./pages/custom/Gallery";
import PantoneColours from "./pages/custom/PantoneColours";
import Fabrics from "./pages/custom/Fabrics";
import AboutCardDetail from "./pages/AboutCardDetail";
import { Contact } from "lucide-react";

const LoadingFallback = () => (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "100vh",
      flexDirection: "column",
      fontFamily: "system-ui, -apple-system, sans-serif",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      color: "white",
    }}
  >
    <div
      style={{
        width: "60px",
        height: "60px",
        border: "4px solid rgba(255, 255, 255, 0.3)",
        borderTop: "4px solid white",
        borderRadius: "50%",
        animation: "spin 1s linear infinite",
        marginBottom: "20px",
      }}
    ></div>
    <h3
      style={{
        margin: "0 0 10px 0",
        fontSize: "1.2rem",
        fontWeight: "600",
      }}
    >
      Loading Amazing Experience...
    </h3>
    <p
      style={{
        margin: "0",
        color: "rgba(255, 255, 255, 0.8)",
        fontSize: "0.9rem",
      }}
    >
      Please wait while we prepare everything for you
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

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("App Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "100vh",
            fontFamily: "system-ui, -apple-system, sans-serif",
            background: "linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)",
            color: "white",
            textAlign: "center",
            padding: "2rem",
          }}
        >
          <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>⚠️</div>
          <h1 style={{ fontSize: "2rem", margin: "0 0 1rem 0" }}>
            Oops! Something went wrong
          </h1>
          <p style={{ fontSize: "1rem", margin: "0 0 2rem 0", opacity: 0.9 }}>
            We're sorry for the inconvenience. Please refresh the page or try
            again later.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              background: "rgba(255, 255, 255, 0.2)",
              color: "white",
              border: "2px solid rgba(255, 255, 255, 0.3)",
              padding: "12px 24px",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "1rem",
              transition: "all 0.3s ease",
            }}
            onMouseOver={(e) => {
              e.target.style.background = "rgba(255, 255, 255, 0.3)";
            }}
            onMouseOut={(e) => {
              e.target.style.background = "rgba(255, 255, 255, 0.2)";
            }}
          >
            Refresh Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// App Content Component
const AppContent = () => {
  const location = useLocation();
  const isClothingRoute = location.pathname.startsWith("/clothing");
  const isAdminRoute =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/clothing-admin");

  return (
    <>
      {/* Conditional Navbar - Hide navbar on admin routes */}
      {!isAdminRoute && (isClothingRoute ? <ClothingNavbar /> : <Navbar />)}

      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          {/* ===================== PUBLIC ROUTES ===================== */}
          <Route path="/" element={<WebsiteLoaders />} />
          <Route path="/home" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/history" element={<History />} />
          <Route path="/faq" element={<Faqs />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/" element={<WebsiteLoaders />} />

          <Route path="/clothing-about" element={<ClothingAbout />} />
          <Route path="/clothing-contact" element={<ClothingContact />} />
          <Route path="/clothing-history" element={<ClothingHistory />} />
          <Route path="/clothing-faq" element={<Faqs />} />

          {/* ===================== FOOD SECTION ===================== */}

          {/* Food Product Routes */}
          <Route path="/shop" element={<ProductListing />} />
          <Route
            path="/products/:parentCategory"
            element={<ProductListing />}
          />
          <Route
            path="/products/:parentCategory/:category"
            element={<ProductListing />}
          />
          <Route path="/product/:slug" element={<ProductDetail />} />

          {/* Food Cart & Order Routes */}
          <Route path="/cart" element={<Cart />} />
          <Route
            path="/checkout"
            element={
              <Elements stripe={stripePromise}>
                <Checkout />
              </Elements>
            }
          />
          <Route
            path="/order-confirmation/:orderNumber"
            element={<OrderConfirmation />}
          />

          {/* Food User Authentication Routes */}
          <Route path="/user/login" element={<Login />} />
          <Route path="/user/signup" element={<Signup />} />
          <Route path="/user/verify-email" element={<OTPVerification />} />
          <Route path="/user/forgot-password" element={<ForgotPassword />} />
          <Route path="/user/reset-password" element={<ResetPassword />} />

          {/* Protected Food User Routes */}
          <Route
            path="/user/dashboard"
            element={
              <ProtectedUserRoute>
                <UserDashboard />
              </ProtectedUserRoute>
            }
          />
          <Route
            path="/user/profile"
            element={
              <ProtectedUserRoute>
                <UserProfile />
              </ProtectedUserRoute>
            }
          />
          <Route
            path="/user/orders"
            element={
              <ProtectedUserRoute>
                <UserOrders />
              </ProtectedUserRoute>
            }
          />
          <Route
            path="/user/orders/:orderId"
            element={
              <ProtectedUserRoute>
                <OrderDetails />
              </ProtectedUserRoute>
            }
          />

          {/* Food Admin Auth Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/signup" element={<AdminSignup />} />
          <Route path="/admin/verify-email" element={<EmailVerification />} />

          {/* Protected Food Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="dashboard" element={<DashboardHome />} />
            <Route path="categories" element={<CategoryManagement />} />
            <Route path="products" element={<ProductManagement />} />
            <Route path="contact-inquiries" element={<ContactInquiries />} />
            <Route path="moto-sections" element={<MotoSectionAdmin />} />
          </Route>

          {/* ===================== CLOTHING SECTION ===================== */}

          {/* Clothing Main Page */}
          <Route path="/clothing" element={<Clothing />} />

          {/* Clothing Product Routes */}
          <Route path="/clothing-shop" element={<ClothingProductListing />} />
          <Route
            path="/clothing-products/:parentCategory"
            element={<ClothingProductListing />}
          />
          <Route
            path="/clothing-products/:parentCategory/:category"
            element={<ClothingProductListing />}
          />
          <Route
            path="/clothing-product/:slug"
            element={<ClothingProductDetail />}
          />

          {/* Clothing Cart & Order Routes */}
          <Route path="/clothing-cart" element={<ClothingCart />} />
          <Route
            path="/clothing-checkout"
            element={
              <Elements stripe={stripePromise}>
                <ClothingCheckout />
              </Elements>
            }
          />
          <Route
            path="/clothing-order-confirmation/:orderNumber"
            element={<ClothingOrderConfirmation />}
          />

          {/* Custom Detail Route */}
          <Route path="/about-card/:id" element={<AboutCardDetail />} />

          {/* Clothing User Authentication Routes */}
          <Route path="/clothing-user/login" element={<ClothingLogin />} />
          <Route path="/clothing-user/signup" element={<ClothingSignup />} />
          <Route
            path="/clothing-user/verify-email"
            element={<ClothingOTPVerification />}
          />
          <Route
            path="/clothing-user/forgot-password"
            element={<ClothingForgotPassword />}
          />
          <Route
            path="/clothing-user/reset-password"
            element={<ClothingResetPassword />}
          />

          {/* Protected Clothing User Routes - FIXED PATHS */}
          <Route
            path="/clothing-user/dashboard"
            element={
              <ProtectedUserRoute isClothingRoute={true}>
                <ClothingUserDashboard />
              </ProtectedUserRoute>
            }
          />
          <Route
            path="/clothing-user/profile"
            element={
              <ProtectedUserRoute isClothingRoute={true}>
                <ClothingUserProfile />
              </ProtectedUserRoute>
            }
          />
          <Route
            path="/clothing-user/orders"
            element={
              <ProtectedUserRoute isClothingRoute={true}>
                <ClothingUserOrders />
              </ProtectedUserRoute>
            }
          />
          {/* FIXED: Changed from /clothing-user/detail to /clothing-user/orders/:orderId */}
          <Route
            path="/clothing-user/orders/:orderId"
            element={
              <ProtectedUserRoute isClothingRoute={true}>
                <ClothingOrderDetails />
              </ProtectedUserRoute>
            }
          />
          {/* ===== CUSTOM YOUR OWN — Public CMS Pages ===== */}
          <Route
            path="/clothing/custom/orders-fulfillment"
            element={<OrdersFulfillment />}
          />
          <Route
            path="/clothing/custom/production-method"
            element={<ProductionMethod />}
          />
          <Route path="/clothing/custom/collars" element={<Collars />} />
          <Route path="/clothing/custom/gallery" element={<Gallery />} />
          <Route path="/clothing/custom/pantone-colours" element={<PantoneColours />} />
          <Route path="/clothing/custom/fabrics" element={<Fabrics />} />

          {/* Clothing Admin Auth Routes */}
          <Route
            path="/clothing-admin/login"
            element={<ClothingAdminLogin />}
          />
          <Route
            path="/clothing-admin/signup"
            element={<ClothingAdminSignup />}
          />
          <Route
            path="/clothing-admin/verify-email"
            element={<ClothingEmailVerification />}
          />

          {/* Protected Clothing Admin Routes */}
          <Route
            path="/clothing-admin"
            element={
              <ClothingProtectedRoute>
                <ClothingAdminLayout />
              </ClothingProtectedRoute>
            }
          >
            <Route index element={<ClothingDashboardHome />} />
            <Route path="dashboard" element={<ClothingDashboardHome />} />
            <Route path="categories" element={<ClothingCategoryManagement />} />
            <Route path="products" element={<ClothingProductManagement />} />
            <Route path="orders" element={<ClothingOrderManagement />} />
            <Route path="sections" element={<ClothingSectionAdmin />} />
            <Route path="custom-pages" element={<ClothingCustomPagesAdmin />} />
          </Route>

          {/* ===================== LEGACY & TEST ROUTES ===================== */}

          {/* Legacy Account Route */}
          <Route
            path="/account"
            element={
              <ProtectedUserRoute>
                <UserDashboard />
              </ProtectedUserRoute>
            }
          />

          {/* Test Routes */}
          <Route path="/test-backend" element={<TestBackend />} />
          <Route path="/test" element={<ConnectionTest />} />

          {/* Catch-all route for 404 */}
          <Route
            path="*"
            element={
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100vh",
                  fontFamily: "system-ui, -apple-system, sans-serif",
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  color: "white",
                  textAlign: "center",
                  padding: "2rem",
                }}
              >
                <div style={{ fontSize: "6rem", margin: "0", opacity: 0.8 }}>
                  🔍
                </div>
                <h1 style={{ fontSize: "4rem", margin: "1rem 0 0.5rem 0" }}>
                  404
                </h1>
                <h2
                  style={{
                    fontSize: "1.5rem",
                    margin: "0 0 1rem 0",
                    fontWeight: "400",
                  }}
                >
                  Page Not Found
                </h2>
                <p
                  style={{
                    fontSize: "1rem",
                    margin: "0 0 2rem 0",
                    opacity: 0.8,
                    maxWidth: "400px",
                  }}
                >
                  The page you're looking for seems to have wandered off into
                  the digital wilderness.
                </p>
                <div
                  style={{
                    display: "flex",
                    gap: "1rem",
                    flexWrap: "wrap",
                    justifyContent: "center",
                  }}
                >
                  <a
                    href="/home"
                    style={{
                      color: "white",
                      textDecoration: "none",
                      background: "rgba(255, 255, 255, 0.2)",
                      padding: "12px 24px",
                      borderRadius: "8px",
                      border: "2px solid rgba(255, 255, 255, 0.3)",
                      transition: "all 0.3s ease",
                      display: "inline-block",
                    }}
                    onMouseOver={(e) => {
                      e.target.style.background = "rgba(255, 255, 255, 0.3)";
                      e.target.style.transform = "translateY(-2px)";
                    }}
                    onMouseOut={(e) => {
                      e.target.style.background = "rgba(255, 255, 255, 0.2)";
                      e.target.style.transform = "translateY(0)";
                    }}
                  >
                    🏠 Go Home
                  </a>
                  <a
                    href="/clothing"
                    style={{
                      color: "white",
                      textDecoration: "none",
                      background: "rgba(255, 255, 255, 0.2)",
                      padding: "12px 24px",
                      borderRadius: "8px",
                      border: "2px solid rgba(255, 255, 255, 0.3)",
                      transition: "all 0.3s ease",
                      display: "inline-block",
                    }}
                    onMouseOver={(e) => {
                      e.target.style.background = "rgba(255, 255, 255, 0.3)";
                      e.target.style.transform = "translateY(-2px)";
                    }}
                    onMouseOut={(e) => {
                      e.target.style.background = "rgba(255, 255, 255, 0.2)";
                      e.target.style.transform = "translateY(0)";
                    }}
                  >
                    👕 Browse Fashion
                  </a>
                </div>
              </div>
            }
          />
        </Routes>
      </Suspense>

      <InquiryCartBar />
      <ClothingInquiryCartBar />

      {/* Toast Notifications */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        toastStyle={{
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      />
    </>
  );
};

// Main App Component with Context Providers
function App() {
  return (
    <ErrorBoundary>
      {/* Food Section Context Providers */}
      <FoodAuthProvider>
        <FoodCartProvider>
          {/* Clothing Section Context Providers */}
          <ClothingAuthProvider>
            <ClothingCartProvider>
              <AppContent />
            </ClothingCartProvider>
          </ClothingAuthProvider>
        </FoodCartProvider>
      </FoodAuthProvider>
    </ErrorBoundary>
  );
}

export default App;
