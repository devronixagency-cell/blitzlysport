import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import axios from "axios";
import { getProductImageUrl, WHATSAPP_BUSINESS_NUMBER } from "../utils/whatsappOrder";

import { COUNTRIES } from "../constants/countries";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, sessionId, clearCart, isAuthenticated: cartAuth } = useCart();
  const { user, isAuthenticated } = useAuth();

  const [totals, setTotals] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "United States", // Default selection
    phoneCode: "+1", // Default phone code
    notes: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isAuthenticated && user) {
      setFormData((prev) => ({
        ...prev,
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
      }));
    }
  }, [user, isAuthenticated]);

  useEffect(() => {
    if (!cart?.items || cart.items.length === 0) {
      navigate("/cart");
      return;
    }
    calculateTotals();
  }, [cart?.items?.length, navigate]);

  const calculateTotals = () => {
    const subtotal = (cart?.items || []).reduce(
      (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
      0,
    );
    const shipping = subtotal > 100 ? 0 : 15;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const total = Math.round((subtotal + shipping + tax) * 100) / 100;
    setTotals({ subtotal, shipping, tax, total });
  };

  const getImageUrl = (item) => getProductImageUrl(item);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = "Required";
    if (!formData.lastName.trim()) newErrors.lastName = "Required";
    if (!formData.email.trim()) newErrors.email = "Required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Invalid email";
    if (!formData.phone.trim()) newErrors.phone = "Required";
    if (!formData.address.trim()) newErrors.address = "Required";
    if (!formData.city.trim()) newErrors.city = "Required";
    if (!formData.state.trim()) newErrors.state = "Required";
    if (!formData.zipCode.trim()) newErrors.zipCode = "Required";
    if (!formData.country.trim()) newErrors.country = "Required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitOrder = async () => {
    if (!validateForm()) {
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        const errorElement = document.getElementById(firstErrorField);
        if (errorElement) {
          errorElement.scrollIntoView({ behavior: "smooth", block: "center" });
          errorElement.focus();
        }
      }
      return;
    }

    const message = buildWhatsAppMessage();
    const orderItems = cart.items.map((item) => ({
      title: item.product?.title || "Product",
      sku: item.product?.sku || item.product?._id?.slice(-6)?.toUpperCase() || "N/A",
      size: item.size || "N/A",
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
        setCurrentStep(2);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
    } catch (err) {
      console.warn("WhatsApp API notify failed, opening WhatsApp app:", err);
    }

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodedMessage}`, "_blank");
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const buildWhatsAppMessage = () => {
    if (!totals) return "";
    const orderDate = new Date().toLocaleDateString("en-PK", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const itemsList = cart.items
      .map((item, i) => {
        const img = getImageUrl(item);
        const name = item.product?.title || "Product";
        const sku =
          item.product?.sku ||
          item.product?._id?.slice(-6)?.toUpperCase() ||
          "N/A";
        const size = item.size || "N/A";
        const qty = item.quantity || 1;
        const lineTotal = ((item.price || 0) * qty).toFixed(2);
        const lines = [
          `${i + 1}. ${name}`,
          `   SKU: #${sku} | Size: ${size}`,
          `   Qty: ${qty} × $${(item.price || 0).toFixed(2)}`,
          `   Total: $${lineTotal}`,
        ];
        if (img) lines.push(`   📷 Product Image: ${img}`);
        return lines.join("\n");
      })
      .join("\n\n");

    const fullAddress = [
      formData.address,
      `${formData.city}, ${formData.state} ${formData.zipCode}`,
      formData.country,
    ]
      .filter(Boolean)
      .join(", ");

    const lines = [
      `BLITZLY SPORTS - NEW ORDER`,
      `Date: ${orderDate}`,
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
      `SHIPPING: ${totals.shipping === 0 ? "FREE" : "$" + totals.shipping.toFixed(2)}`,
      `TAX: $${totals.tax.toFixed(2)}`,
      `TOTAL DUE: $${totals.total.toFixed(2)}`,
      formData.notes ? `\nNOTES: ${formData.notes}` : "",
    ];
    return lines.filter((l) => l !== null).join("\n");
  };

  if (!cart?.items || cart.items.length === 0) {
    return (
      <div className="chk-empty-container">
        <h2>Your Cart is Empty</h2>
        <p>Return to the store to curate your collection.</p>
        <Link to="/products" className="chk-btn-primary">
          View Equipment
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <>
        <style>
          {`
@import url('https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300..800;1,300..800&display=swap');

          * {
            box-sizing: border-box;
          }

          .chk-page-wrapper {
            min-height: 100vh;
            background-color: #ffffff;
              font-family: "Open Sans", sans-serif;

            color: #000000;
            padding: clamp(80px, 10vw, 140px) clamp(20px, 4vw, 40px) clamp(60px, 8vw, 100px);
          }

          .chk-container {
            max-width: 1600px;
            margin: 0 auto;
          }

          /* Header / Progress */
          .chk-header {
            margin-bottom: clamp(40px, 6vw, 64px);
            border-bottom: 1px solid #000000;
            padding-bottom: 24px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            flex-wrap: wrap;
            gap: 20px;
          }

          .chk-title {
            font-size: clamp(2.5rem, 5vw, 4rem);
            font-weight: 800;
            letter-spacing: -0.03em;
            line-height: 1;
            text-transform: uppercase;
          }

          .chk-progress {
            display: flex;
            gap: 32px;
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 2px;
          }

          .chk-step {
            color: #D1D5DB;
            transition: color 0.3s;
          }
          .chk-step.active {
            color: #000000;
          }

          /* Grid Layout */
          .chk-grid {
            display: grid;
            grid-template-columns: 1fr 450px;
            gap: clamp(40px, 6vw, 80px);
            align-items: start;
          }

          /* Form Section */
          .chk-section-title {
            font-size: 20px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 32px;
            display: flex;
            align-items: center;
            gap: 12px;
          }

          .chk-form-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 24px;
          }

          .chk-input-group {
            display: flex;
            flex-direction: column;
            gap: 8px;
          }

          .chk-input-group.full {
            grid-column: 1 / -1;
          }

          .chk-label {
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            color: #000000;
            display: flex;
            justify-content: space-between;
          }

          .chk-error-msg {
            color: #EF4444;
            font-size: 10px;
          }

          .chk-input {
            width: 100%;
            padding: 16px;
            border: 1px solid #D1D5DB;
            background: #FAFAFA;
              font-family: "Open Sans", sans-serif;

            font-size: 15px;
            color: #000000;
            transition: all 0.3s ease;
            outline: none;
            border-radius: 0;
            -webkit-appearance: none; /* Required for custom styling on select in Safari */
          }
          
          /* Special styling for select dropdown */
          select.chk-input {
            cursor: pointer;
            background-image: url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23000000%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E");
            background-repeat: no-repeat;
            background-position: right 16px top 50%;
            background-size: 10px auto;
          }

          .chk-input:focus {
            background: #ffffff;
            border-color: #000000;
            box-shadow: 4px 4px 0px #F3F4F6;
            transform: translate(-2px, -2px);
          }

          .chk-input.has-error {
            border-color: #EF4444;
            background: #FEF2F2;
          }

          .chk-input:disabled {
            background: #E5E7EB;
            cursor: not-allowed;
            color: #6B7280;
          }

          /* Preview Step */
          .chk-preview-card {
            border: 1px solid #E5E7EB;
            background: #FAFAFA;
            padding: 32px;
            margin-bottom: 24px;
          }

          .chk-preview-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 24px;
            padding-bottom: 16px;
            border-bottom: 1px solid #D1D5DB;
          }

          .chk-preview-header h3 {
            font-size: 14px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 1px;
          }

          .chk-edit-btn {
            background: none;
            border: none;
              font-family: "Open Sans", sans-serif;

            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            text-decoration: underline;
            cursor: pointer;
            color: #6B7280;
          }
          .chk-edit-btn:hover {
            color: #000000;
          }

          .chk-preview-row {
            display: grid;
            grid-template-columns: 100px 1fr;
            gap: 16px;
            margin-bottom: 12px;
            font-size: 14px;
          }

          .chk-preview-label {
            color: #6B7280;
            font-weight: 600;
            font-size: 12px;
            text-transform: uppercase;
          }

          .chk-preview-value {
            font-weight: 500;
            color: #000000;
          }

          /* Order Summary Panel */
          .chk-summary-panel {
            background: #FAFAFA;
            border: 1px solid #E5E7EB;
            padding: clamp(32px, 4vw, 48px);
            position: sticky;
            top: 120px;
          }

          .chk-summary-title {
            font-size: 20px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 32px;
            padding-bottom: 16px;
            border-bottom: 1px solid #D1D5DB;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .chk-summary-badge {
            font-size: 11px;
            background: #000000;
            color: #ffffff;
            padding: 4px 12px;
          }

          .chk-items-list {
            display: flex;
            flex-direction: column;
            gap: 20px;
            margin-bottom: 32px;
          }

          .chk-item {
            display: grid;
            grid-template-columns: 60px 1fr auto;
            gap: 16px;
            align-items: center;
          }

          .chk-item-img {
            width: 60px;
            height: 75px;
            background: #E5E7EB;
            position: relative;
          }
          .chk-item-img img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
          .chk-item-qty {
            position: absolute;
            top: -8px;
            right: -8px;
            background: #000000;
            color: #ffffff;
            font-size: 10px;
            font-weight: 700;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
          }

          .chk-item-info h4 {
            font-size: 13px;
            font-weight: 700;
            text-transform: uppercase;
            margin-bottom: 4px;
          }
          .chk-item-info p {
            font-size: 11px;
            color: #6B7280;
            text-transform: uppercase;
          }

          .chk-item-price {
            font-size: 14px;
            font-weight: 800;
          }

          .chk-totals-row {
            display: flex;
            justify-content: space-between;
            font-size: 14px;
            font-weight: 500;
            margin-bottom: 16px;
            color: #4B5563;
          }

          .chk-totals-final {
            display: flex;
            justify-content: space-between;
            margin-top: 24px;
            padding-top: 24px;
            border-top: 2px solid #000000;
            font-size: 20px;
            font-weight: 800;
            color: #000000;
          }

          /* Buttons */
          .chk-btn-primary {
            width: 100%;
            padding: 20px;
            margin-top: 32px;
            background: #000000;
            color: #ffffff;
            border: 1px solid #000000;
              font-family: "Open Sans", sans-serif;

            font-size: 14px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 2px;
            cursor: pointer;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
          }

          .chk-btn-primary:hover {
            background: #ffffff;
            color: #000000;
            transform: translateY(-2px);
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          }

          .chk-btn-whatsapp {
            background: #25D366;
            border-color: #25D366;
            color: #ffffff;
          }
          .chk-btn-whatsapp:hover {
            background: #1EBE57;
            border-color: #1EBE57;
            color: #ffffff;
          }


          .chk-empty-container {
            min-height: 80vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            text-align: center;
              font-family: "Open Sans", sans-serif;

          }
          .chk-empty-container h2 { font-size: 2rem; text-transform: uppercase; margin-bottom: 16px; }
          .chk-empty-container p { color: #6B7280; margin-bottom: 32px; }
          .chk-empty-container .chk-btn-primary { width: auto; padding: 16px 32px; }

          /* =========================================
             RESPONSIVE BREAKPOINTS
          ========================================= */
          @media (max-width: 1024px) {
            .chk-grid {
              grid-template-columns: 1fr 380px;
              gap: 40px;
            }
          }

          @media (max-width: 991px) {
            .chk-grid {
              grid-template-columns: 1fr;
            }
            .chk-summary-panel {
              position: static;
            }
            .chk-progress {
              width: 100%;
              justify-content: space-between;
            }
          }

          @media (max-width: 575px) {
            .chk-page-wrapper {
              padding: 80px 16px 40px;
            }
            .chk-form-grid {
              grid-template-columns: 1fr;
            }
            .chk-summary-panel {
              padding: 32px 24px;
            }
          }
        `}
        </style>

        <div className="chk-page-wrapper">
          <div className="chk-container">
            <div className="chk-header">
              <h1 className="chk-title">Secure Checkout</h1>
              <div className="chk-progress">
                <span
                  className={`chk-step ${currentStep >= 1 ? "active" : ""}`}
                >
                  01 / Shipping
                </span>
                <span
                  className={`chk-step ${currentStep >= 2 ? "active" : ""}`}
                >
                  02 / Dispatch
                </span>
              </div>
            </div>

            <div className="chk-grid">
              {/* Left Column: Form & Preview */}
              <div className="chk-main-panel">
                {currentStep === 1 && (
                  <div className="chk-step-wrapper">
                    <h2 className="chk-section-title">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      Shipping Details
                    </h2>

                    <form className="chk-form-grid" noValidate>
                      <div className="chk-input-group">
                        <label className="chk-label" htmlFor="firstName">
                          First Name{" "}
                          {errors.firstName && (
                            <span className="chk-error-msg">
                              {errors.firstName}
                            </span>
                          )}
                        </label>
                        <input
                          type="text"
                          id="firstName"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          disabled={isAuthenticated && user?.firstName}
                          className={`chk-input ${errors.firstName ? "has-error" : ""}`}
                        />
                      </div>

                      <div className="chk-input-group">
                        <label className="chk-label" htmlFor="lastName">
                          Last Name{" "}
                          {errors.lastName && (
                            <span className="chk-error-msg">
                              {errors.lastName}
                            </span>
                          )}
                        </label>
                        <input
                          type="text"
                          id="lastName"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          disabled={isAuthenticated && user?.lastName}
                          className={`chk-input ${errors.lastName ? "has-error" : ""}`}
                        />
                      </div>

                      <div className="chk-input-group">
                        <label className="chk-label" htmlFor="email">
                          Email Address{" "}
                          {errors.email && (
                            <span className="chk-error-msg">
                              {errors.email}
                            </span>
                          )}
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          disabled={isAuthenticated && user?.email}
                          className={`chk-input ${errors.email ? "has-error" : ""}`}
                        />
                      </div>

                      <div className="chk-input-group">
                        <label className="chk-label" htmlFor="phone">
                          Phone Number{" "}
                          {errors.phone && (
                            <span className="chk-error-msg">
                              {errors.phone}
                            </span>
                          )}
                        </label>
                        <div style={{ display: "flex", gap: "10px" }}>
                          <select
                            name="phoneCode"
                            value={formData.phoneCode}
                            onChange={handleInputChange}
                            className="chk-input"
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
                            className={`chk-input ${errors.phone ? "has-error" : ""}`}
                          />
                        </div>
                      </div>

                      <div className="chk-input-group full">
                        <label className="chk-label" htmlFor="address">
                          Street Address{" "}
                          {errors.address && (
                            <span className="chk-error-msg">
                              {errors.address}
                            </span>
                          )}
                        </label>
                        <input
                          type="text"
                          id="address"
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          className={`chk-input ${errors.address ? "has-error" : ""}`}
                        />
                      </div>

                      <div className="chk-input-group">
                        <label className="chk-label" htmlFor="city">
                          City{" "}
                          {errors.city && (
                            <span className="chk-error-msg">{errors.city}</span>
                          )}
                        </label>
                        <input
                          type="text"
                          id="city"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          className={`chk-input ${errors.city ? "has-error" : ""}`}
                        />
                      </div>

                      <div className="chk-input-group">
                        <label className="chk-label" htmlFor="state">
                          State{" "}
                          {errors.state && (
                            <span className="chk-error-msg">
                              {errors.state}
                            </span>
                          )}
                        </label>
                        <input
                          type="text"
                          id="state"
                          name="state"
                          value={formData.state}
                          onChange={handleInputChange}
                          className={`chk-input ${errors.state ? "has-error" : ""}`}
                        />
                      </div>

                      <div className="chk-input-group">
                        <label className="chk-label" htmlFor="zipCode">
                          Zip Code{" "}
                          {errors.zipCode && (
                            <span className="chk-error-msg">
                              {errors.zipCode}
                            </span>
                          )}
                        </label>
                        <input
                          type="text"
                          id="zipCode"
                          name="zipCode"
                          value={formData.zipCode}
                          onChange={handleInputChange}
                          className={`chk-input ${errors.zipCode ? "has-error" : ""}`}
                        />
                      </div>

                      <div className="chk-input-group">
                        <label className="chk-label" htmlFor="country">
                          Country{" "}
                          {errors.country && (
                            <span className="chk-error-msg">
                              {errors.country}
                            </span>
                          )}
                        </label>
                        <select
                          id="country"
                          name="country"
                          value={formData.country}
                          onChange={handleInputChange}
                          className={`chk-input ${errors.country ? "has-error" : ""}`}
                        >
                          <option value="" disabled>
                            Select Country
                          </option>
                          {COUNTRIES.map((country) => (
                            <option key={country.code} value={country.name}>
                              {country.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="chk-input-group full">
                        <label className="chk-label" htmlFor="notes">
                          Order Notes (Optional)
                        </label>
                        <textarea
                          id="notes"
                          name="notes"
                          rows="3"
                          value={formData.notes}
                          onChange={handleInputChange}
                          className="chk-input"
                        ></textarea>
                      </div>
                    </form>

                    <button
                      type="button"
                      onClick={handleSubmitOrder}
                      className="chk-btn-primary"
                    >
                      Place Order via WhatsApp
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      >
                        <path
                          strokeLinecap="square"
                          d="M5 12h14M12 5l7 7-7 7"
                        ></path>
                      </svg>
                    </button>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="chk-step-wrapper">
                    <div style={{textAlign: "center", padding: "40px 20px"}}>
                      <h2 style={{marginBottom: "16px"}}>Order Submitted!</h2>
                      <p style={{marginBottom: "24px", color: "#666"}}>Your order has been sent via WhatsApp. Thank you!</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Summary */}
              <div className="chk-summary-panel">
                <h3 className="chk-summary-title">
                  Order Summary
                  <span className="chk-summary-badge">{cart.items.length}</span>
                </h3>

                <div className="chk-items-list">
                  {cart.items.map((item) => (
                    <div key={item._id} className="chk-item">
                      <div className="chk-item-img">
                        <img
                          src={getImageUrl(item) || "/placeholder-image.jpg"}
                          alt={item.product?.title || "Product"}
                          onError={(e) =>
                            (e.target.src = "/placeholder-image.jpg")
                          }
                        />
                        <span className="chk-item-qty">{item.quantity}</span>
                      </div>
                      <div className="chk-item-info">
                        <h4>{item.product?.title || "Product"}</h4>
                        <p>
                          {item.size && `Size: ${item.size}`}{" "}
                          {item.color && `| Color: ${item.color}`}
                        </p>
                      </div>
                      <div className="chk-item-price">
                        {`$${((item.price || 0) * (item.quantity || 1)).toFixed(2)}`}
                      </div>
                    </div>
                  ))}
                </div>

                {totals && (
                  <div className="chk-totals-section">
                    <div className="chk-totals-row">
                      <span>Subtotal</span>
                      <span>{`$${totals.subtotal.toFixed(2)}`}</span>
                    </div>
                    <div className="chk-totals-row">
                      <span>Shipping</span>
                      <span>{totals.shipping === 0 ? "COMPLIMENTARY" : `$${totals.shipping.toFixed(2)}`}</span>
                    </div>
                    <div className="chk-totals-row">
                      <span>Tax (Estimated)</span>
                      <span>{`$${totals.tax.toFixed(2)}`}</span>
                    </div>
                    <div className="chk-totals-final">
                      <span>Total Due</span>
                      <span>{`$${totals.total.toFixed(2)}`}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </>
    </div>
  );
};

export default Checkout;
