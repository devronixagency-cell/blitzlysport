// src/pages/ClothingCheckout.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { useCart } from "../context/ClothingCartContext";
import { useAuth } from "../context/ClothingAuthContext";
import { toast } from "react-toastify";
import "./ClothingCheckout.css";
import { COUNTRIES } from "../constants/countries";
import { getProductImageUrl, WHATSAPP_BUSINESS_NUMBER } from "../utils/whatsappOrder";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ClothingCheckout = () => {
  const navigate = useNavigate();
  const { cart, sessionId, clearCart, loading: cartLoading } = useCart();
  const { user, isAuthenticated } = useAuth();

  const [loading, setLoading] = useState(false);
  const [totals, setTotals] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Contact Information
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    phoneCode: "+1",
    // Shipping Address
    address: "",
    apartment: "",
    city: "",
    state: "",
    zipCode: "",
    country: "United States",
    // Billing Address
    sameAsShipping: true,
    billingAddress: "",
    billingApartment: "",
    billingCity: "",
    billingState: "",
    billingZipCode: "",
    billingCountry: "United States",
    // Additional
    notes: "",
    saveInfo: false,
    subscribeNewsletter: false,
  });
  const [errors, setErrors] = useState({});

  // Auto-fill user data if logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      setFormData((prev) => ({
        ...prev,
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        phoneCode: user.phoneCode || "+1",
        address: user.address || "",
        city: user.city || "",
        state: user.state || "",
        zipCode: user.zipCode || "",
        country: user.country || "United States",
      }));
    }
  }, [user, isAuthenticated]);

  // Check if cart is empty and calculate totals
  useEffect(() => {
    console.log("Checkout cart check:", { cartLoading, cart });

    if (!cartLoading && (!cart.items || cart.items.length === 0)) {
      toast.info("Your cart is empty. Please add some items first.");
      navigate("/clothing-cart");
      return;
    }

    if (cart.items && cart.items.length > 0) {
      calculateTotals();
    }
  }, [cart, cartLoading, navigate]);

  // Calculate totals
  const calculateTotals = () => {
    const subtotal = 0;
    const shipping = 0;
    const tax = 0;
    const total = 0;
  
    setTotals({ subtotal, shipping, tax, total });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateShippingForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim())
      newErrors.firstName = "First name is required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Please enter a valid email";
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
    if (!formData.address.trim()) newErrors.address = "Address is required";
    if (!formData.city.trim()) newErrors.city = "City is required";
    if (!formData.state.trim()) newErrors.state = "State is required";
    if (!formData.zipCode.trim()) newErrors.zipCode = "ZIP code is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitOrder = async () => {
    if (!validateShippingForm()) {
      const firstErrorField = Object.keys(errors)[0];
      const errorElement = document.querySelector(`[name="${firstErrorField}"]`);
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: "smooth", block: "center" });
        errorElement.focus();
      }
      return;
    }

    setLoading(true);

    try {
      const message = buildWhatsAppMessage();
      const orderItems = (cart.items || []).map((item) => ({
        title: item.product?.title || "Product",
        sku: item.product?.sku || item.product?._id?.slice(-6)?.toUpperCase() || "N/A",
        size: item.size || "N/A",
        color: item.color || "N/A",
        quantity: item.quantity || 1,
        price: item.price || 0,
        imageUrl: getImageUrl(item),
      }));

      try {
        const notifyRes = await axios.post(`${API_BASE_URL}/api/whatsapp/order-notify`, {
          messageText: message,
          items: orderItems,
        });

        if (notifyRes.data?.success && notifyRes.data?.configured) {
          toast.success("Order with product images sent to admin on WhatsApp!");
          await clearCart();
          setCurrentStep(3);
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
      } catch (err) {
        console.warn("WhatsApp API notify failed, opening WhatsApp app:", err);
      }

      const encodedMessage = encodeURIComponent(message);
      window.open(`https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodedMessage}`, "_blank");
      await clearCart();
      setCurrentStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error("Order submission error:", error);
      toast.error("Failed to submit order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (item) => getProductImageUrl(item);

  const buildWhatsAppMessage = () => {
    if (!totals) return "";
    const orderDate = new Date().toLocaleDateString("en-PK", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const orderTime = new Date().toLocaleTimeString("en-PK", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const itemsList = (cart.items || [])
      .map((item, i) => {
        const img = getImageUrl(item);
        const name = item.product?.title || "Product";
        const sku =
          item.product?.sku ||
          item.product?._id?.slice(-6)?.toUpperCase() ||
          "N/A";
        const size = item.size || "N/A";
        const color = item.color || "N/A";
        const unitPrice = (item.price || 0).toFixed(2);
        const qty = item.quantity || 1;
        const lineTotal = ((item.price || 0) * qty).toFixed(2);
        const lines = [
          `${i + 1}. *${name}*`,
          `   SKU: #${sku} | Size: ${size} | Color: ${color}`,
          `   Qty: ${qty} × $${unitPrice}`,
          `   Total: $${lineTotal}`,
        ];
        if (img) lines.push(`   📷 Product Image: ${img}`);
        return lines.join("\n");
      })
      .join("\n\n");

    const fullAddress = [
      formData.address,
      formData.apartment,
      `${formData.city}, ${formData.state} ${formData.zipCode}`,
      formData.country,
    ]
      .filter(Boolean)
      .join(", ");

    const shippingLine =
      totals.shipping === 0
        ? "🚚 *Shipping:* FREE ✅"
        : `🚚 *Shipping:* $${totals.shipping.toFixed(2)}`;

    const lines = [
      `BLITZLY SPORTS — CLOTHING ORDER`,
      `Date: ${orderDate}  ${orderTime}`,
      `---------------------------`,
      `CUSTOMER: ${formData.firstName} ${formData.lastName}`,
      `EMAIL: ${formData.email}`,
      `PHONE: ${formData.phoneCode} ${formData.phone}`,
      `---------------------------`,
      `SHIPPING TO:`,
      fullAddress,
      `---------------------------`,
      `ITEMS:`,
      itemsList,
      `---------------------------`,
      `SUBTOTAL: $${totals.subtotal.toFixed(2)}`,
      shippingLine.replace(/\*/g, ""),
      `TAX: $${totals.tax.toFixed(2)}`,
      `TOTAL DUE: $${totals.total.toFixed(2)}`,
      formData.notes ? `\nNOTES: ${formData.notes}` : "",
    ];
    return lines.filter((l) => l !== null).join("\n");
  };

  // Show loading if cart is loading
  if (cartLoading) {
    return (
      <div className="clothing-checkout-loading">
        <div className="loading-spinner"></div>
        <p>Loading your cart...</p>
      </div>
    );
  }

  // Show empty cart message
  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="clothing-checkout-empty">
        <div className="empty-cart-icon">🛒</div>
        <h2>Your cart is empty</h2>
        <p>Add some beautiful items to your cart before checkout.</p>
        <button
          onClick={() => navigate("/clothing-shop")}
          className="continue-shopping-btn"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="clothing-checkout-container">
        {/* Checkout Header */}
        <div className="clothing-checkout-header">
          <div className="checkout-title">
            <h1>Secure Checkout</h1>
            <p>Complete your fashion purchase</p>
          </div>

          {isAuthenticated && user && (
            <div className="user-badge">
              <div className="user-avatar">
                {user.profilePicture ? (
                  <img
                    src={`${API_BASE_URL}/${user.profilePicture}`}
                    alt="Profile"
                  />
                ) : (
                  <div className="avatar-placeholder">
                    {user.firstName?.charAt(0)}
                    {user.lastName?.charAt(0)}
                  </div>
                )}
              </div>
              <div className="user-info">
                <span className="user-name">
                  {user.firstName} {user.lastName}
                </span>
                <span className="user-email">{user.email}</span>
              </div>
            </div>
          )}

          {/* Progress Steps */}
          <div className="checkout-steps">
            <div
              className={`step ${currentStep >= 1 ? "active" : ""} ${currentStep > 1 ? "completed" : ""}`}
            >
              <div className="step-icon">{currentStep > 1 ? "✓" : "1"}</div>
              <span className="step-label">Shipping</span>
            </div>
            <div className="step-divider"></div>
            <div className={`step ${currentStep >= 2 ? "active" : ""}`}>
              <div className="step-icon">{currentStep > 2 ? "✓" : "2"}</div>
              <span className="step-label">Complete</span>
            </div>
          </div>
        </div>

        <div className="clothing-checkout-content">
          {/* Main Form Section */}
          <div className="checkout-form-section">
            {/* Step 1: Shipping Information */}
            {currentStep === 1 && (
              <div className="form-step">
                <div className="step-header">
                  <h2>📦 Shipping Information</h2>
                  <p>Where should we send your order?</p>
                </div>

                {!isAuthenticated && (
                  <div className="login-prompt">
                    <div className="prompt-content">
                      <span>Already have an account?</span>
                      <button
                        onClick={() => navigate("/clothing-user/login")}
                        className="login-link"
                      >
                        Sign in to auto-fill your information
                      </button>
                    </div>
                  </div>
                )}

                <form className="checkout-form">
                  {/* Contact Information */}
                  <div className="form-section">
                    <h3>Contact Information</h3>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="firstName">
                          First Name <span className="required">*</span>
                        </label>
                        <input
                          type="text"
                          id="firstName"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          className={errors.firstName ? "error" : ""}
                          disabled={isAuthenticated && user?.firstName}
                        />
                        {errors.firstName && (
                          <span className="error-message">
                            {errors.firstName}
                          </span>
                        )}
                      </div>

                      <div className="form-group">
                        <label htmlFor="lastName">
                          Last Name <span className="required">*</span>
                        </label>
                        <input
                          type="text"
                          id="lastName"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          className={errors.lastName ? "error" : ""}
                          disabled={isAuthenticated && user?.lastName}
                        />
                        {errors.lastName && (
                          <span className="error-message">
                            {errors.lastName}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="email">
                          Email Address <span className="required">*</span>
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className={errors.email ? "error" : ""}
                          disabled={isAuthenticated && user?.email}
                        />
                        {errors.email && (
                          <span className="error-message">{errors.email}</span>
                        )}
                      </div>

                      <div className="form-group">
                        <label htmlFor="phone">
                          Phone Number <span className="required">*</span>
                        </label>
                        <div style={{ display: "flex", gap: "10px" }}>
                          <select
                            name="phoneCode"
                            value={formData.phoneCode}
                            onChange={handleInputChange}
                            className="checkout-select"
                            style={{ width: "120px", flexShrink: 0 }}
                          >
                            {COUNTRIES.map((c) => (
                              <option
                                key={`${c.code}-dial`}
                                value={c.dial_code}
                              >
                                {c.code} {c.dial_code}
                              </option>
                            ))}
                          </select>
                          <input
                            type="tel"
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            className={errors.phone ? "error" : ""}
                          />
                        </div>
                        {errors.phone && (
                          <span className="error-message">{errors.phone}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Shipping Address */}
                  <div className="form-section">
                    <h3>Shipping Address</h3>
                    <div className="form-group">
                      <label htmlFor="address">
                        Street Address <span className="required">*</span>
                      </label>
                      <input
                        type="text"
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        className={errors.address ? "error" : ""}
                      />
                      {errors.address && (
                        <span className="error-message">{errors.address}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="apartment">
                        Apartment, Suite, etc. (Optional)
                      </label>
                      <input
                        type="text"
                        id="apartment"
                        name="apartment"
                        value={formData.apartment}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="city">
                          City <span className="required">*</span>
                        </label>
                        <input
                          type="text"
                          id="city"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          className={errors.city ? "error" : ""}
                        />
                        {errors.city && (
                          <span className="error-message">{errors.city}</span>
                        )}
                      </div>

                      <div className="form-group">
                        <label htmlFor="state">
                          State <span className="required">*</span>
                        </label>
                        <input
                          type="text"
                          id="state"
                          name="state"
                          value={formData.state}
                          onChange={handleInputChange}
                          className={errors.state ? "error" : ""}
                        />
                        {errors.state && (
                          <span className="error-message">{errors.state}</span>
                        )}
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="zipCode">
                        ZIP Code <span className="required">*</span>
                      </label>
                      <input
                        type="text"
                        id="zipCode"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleInputChange}
                        className={errors.zipCode ? "error" : ""}
                      />
                      {errors.zipCode && (
                        <span className="error-message">{errors.zipCode}</span>
                      )}
                    </div>

                    {/* Replace the broken country form-group (around line 330-420) with this: */}
                    <div className="form-group">
                      <label htmlFor="country">Country</label>
                      <select
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        className={errors.country ? "error" : ""}
                      >
                        <option value="">Select Country</option>
                        {COUNTRIES.map((country) => (
                          <option key={country.code} value={country.name}>
                            {country.name}
                          </option>
                        ))}
                      </select>
                      {errors.country && (
                        <span className="error-message">{errors.country}</span>
                      )}
                    </div>
                  </div>

                  {/* Order Notes */}
                  <div className="form-section">
                    <h3>Special Instructions (Optional)</h3>
                    <div className="form-group">
                      <textarea
                        id="notes"
                        name="notes"
                        value={formData.notes}
                        onChange={handleInputChange}
                        placeholder="Any special instructions for your order..."
                        rows="3"
                      />
                    </div>
                  </div>

                  {/* Preferences */}
                  <div className="form-section">
                    <div className="checkbox-group">
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          name="saveInfo"
                          checked={formData.saveInfo}
                          onChange={handleInputChange}
                          disabled={isAuthenticated}
                        />
                        <span className="checkmark"></span>
                        {isAuthenticated
                          ? "Information will be saved to your account"
                          : "Save this information for next time"}
                      </label>

                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          name="subscribeNewsletter"
                          checked={formData.subscribeNewsletter}
                          onChange={handleInputChange}
                        />
                        <span className="checkmark"></span>
                        Subscribe to our newsletter for exclusive offers and
                        updates
                      </label>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="continue-btn"
                    onClick={handleSubmitOrder}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <div className="btn-spinner"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        Place Order via WhatsApp
                        <span className="btn-arrow">→</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* Success Message */}
            {currentStep === 3 && (
              <div className="form-step success">
                <div className="success-content">
                  <div className="success-icon-animate">
                    <svg width="100" height="100" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="#28a745"
                        opacity="0.1"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="35"
                        fill="#28a745"
                        opacity="0.2"
                      />
                      <circle cx="50" cy="50" r="25" fill="#28a745" />
                      <path
                        d="M35 50l10 10 20-20"
                        stroke="white"
                        strokeWidth="4"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <h2>Order Submitted!</h2>
                  <p>
                    Thank you for your order. Your order details have been sent via WhatsApp.
                  </p>
                  <div className="success-details">
                    <div className="detail-item">
                      <span className="label">Order Method</span>
                      <span className="value">WhatsApp</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Order Total</span>
                      <span className="value">$ {totals?.total.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="loading-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <p className="redirect-text">
                    Your order will now open in WhatsApp. Thank you!
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="order-summary-sidebar">
            <div className="summary-card">
              <h2>📋 Order Summary</h2>

              <div className="summary-items">
                {cart.items?.map((item) => (
                  <div
                    key={`${item._id}-${item.size}-${item.color}`}
                    className="summary-item"
                  >
                    <div className="item-image">
                      <img
                        src={getImageUrl(item) || "/placeholder-image.jpg"}
                        alt={item.product?.title || "Product"}
                        onError={(e) => {
                          e.target.src = "/placeholder-image.jpg";
                        }}
                      />
                      <span className="item-quantity">{item.quantity}</span>
                    </div>
                    <div className="item-details">
                      <h4 className="item-title">
                        {item.product?.title || "Product"}
                      </h4>
                      <div className="item-variants">
                        <span className="variant-info">
                          {item.size} • {item.color}
                        </span>
                      </div>
                      <div className="item-price">
                        {`$${((item.price || 0) * (item.quantity || 1)).toFixed(2)}`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {totals && (
                <div className="summary-totals">
                  <div className="total-line">
                    <span>Subtotal</span>
                    <span>$ {totals.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="total-line">
                    <span>Shipping</span>
                    <span>
                      {totals.shipping === 0 ? (
                        <span className="free-shipping">FREE</span>
                      ) : (
                        `$ ${totals.shipping.toFixed(2)}`
                      )}
                    </span>
                  </div>
                  <div className="total-line">
                    <span>Tax</span>
                    <span>$ {totals.tax.toFixed(2)}</span>
                  </div>
                  <div className="total-line final-total">
                    <span>Total</span>
                    <span>$ {totals.total.toFixed(2)}</span>
                  </div>
                </div>
              )}

              {/* Free Shipping Progress */}
              {totals && totals.subtotal < 100 && (
                <div className="free-shipping-progress">
                  <div className="progress-text">
                    Add <strong>$100.00</strong> more for FREE shipping!
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${(totals.subtotal / 100) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Trust Badges */}
              <div className="trust-badges">
                <div className="trust-badge">
                  <span className="badge-icon">🔒</span>
                  <span>Secure Checkout</span>
                </div>
                <div className="trust-badge">
                  <span className="badge-icon">🚚</span>
                  <span>Fast Delivery</span>
                </div>
                <div className="trust-badge">
                  <span className="badge-icon">↩️</span>
                  <span>Easy Returns</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  
  );
};

export default ClothingCheckout;
