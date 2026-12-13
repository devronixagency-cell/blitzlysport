import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import API_ENDPOINTS from "./config/api";

const AdminSignup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      console.log("Attempting to register with:", {
        name: formData.name,
        email: formData.email,
      });
      console.log("API URL:", API_ENDPOINTS.ADMIN_SIGNUP);

      const response = await axios.post(
        API_ENDPOINTS.ADMIN_SIGNUP,
        {
          name: formData.name,
          email: formData.email,
          password: formData.password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
          timeout: 10000,
        },
      );

      console.log("Registration successful:", response.data);
      setMessage(response.data.message);

      const registeredEmail = formData.email;

      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

      // Redirect to verification after 1.5 seconds if not in development
      // In development, isVerified is true by default in backend
      setTimeout(() => {
        navigate("/admin/verify-email", {
          state: {
            email: registeredEmail,
            message: response.data.message,
          },
        });
      }, 1500);
    } catch (err) {
      console.error("Registration error:", err);
      console.error("Error response:", err.response);

      if (err.code === "ERR_NETWORK") {
        setError(
          "Cannot connect to server. Please make sure the backend is running on port 5001.",
        );
      } else if (err.response?.status === 404) {
        setError(
          "API endpoint not found. Please check if the backend server is running and the route exists.",
        );
      } else if (err.response) {
        setError(err.response.data?.message || "Registration failed");
      } else if (err.request) {
        setError("No response from server. Please check your connection.");
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={styles.blitzlySignupMainContainer}
      className="blitzly-signup-main-container"
    >
      <div
        style={styles.blitzlySignupMainWrapper}
        className="blitzly-signup-main-wrapper"
      >
        {/* Left Side - Registration Form */}
        <div
          style={styles.blitzlySignupFormSection}
          className="blitzly-signup-form-section"
        >
          <div style={styles.blitzlySignupFormContainer}>
            <div
              style={styles.blitzlySignupHeader}
              className="blitzly-signup-header"
            >
              <h2
                style={styles.blitzlySignupTitle}
                className="blitzly-signup-title"
              >
                Create Account
              </h2>
              <p
                style={styles.blitzlySignupSubtitle}
                className="blitzly-signup-subtitle"
              >
                Join the BLITZLY admin ecosystem
              </p>
            </div>

            {message && (
              <div
                style={styles.blitzlySuccessMessage}
                className="blitzly-success-message"
              >
                <span style={styles.blitzlySuccessIcon}>✓</span>
                {message}
              </div>
            )}

            {error && (
              <div
                style={styles.blitzlySignupErrorMessage}
                className="blitzly-signup-error-message"
              >
                <span style={styles.blitzlySignupErrorIcon}>⚠</span>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={styles.blitzlySignupForm}>
              <div style={styles.blitzlySignupFieldGroup}>
                <label style={styles.blitzlySignupFieldLabel}>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  style={styles.blitzlySignupFieldInput}
                  className="blitzly-signup-field-input"
                  placeholder="Enter your full name"
                />
              </div>

              <div style={styles.blitzlySignupFieldGroup}>
                <label style={styles.blitzlySignupFieldLabel}>
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  style={styles.blitzlySignupFieldInput}
                  className="blitzly-signup-field-input"
                  placeholder="admin@company.com"
                />
              </div>

              <div style={styles.blitzlySignupFieldGroup}>
                <label style={styles.blitzlySignupFieldLabel}>Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength="6"
                  style={styles.blitzlySignupFieldInput}
                  className="blitzly-signup-field-input"
                  placeholder="Minimum 6 characters"
                />
              </div>

              <div style={styles.blitzlySignupFieldGroup}>
                <label style={styles.blitzlySignupFieldLabel}>
                  Confirm Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  style={styles.blitzlySignupFieldInput}
                  className="blitzly-signup-field-input"
                  placeholder="Confirm your password"
                />
              </div>

              <button
                type="submit"
                style={{
                  ...styles.blitzlySignupButton,
                  ...(loading ? styles.blitzlySignupButtonLoading : {}),
                }}
                className="blitzly-signup-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span style={styles.blitzlySignupLoadingSpinner}></span>
                    Creating Account...
                  </>
                ) : (
                  <>
                    <span style={styles.blitzlySignupButtonIcon}>🚀</span>
                    Create Admin Account
                  </>
                )}
              </button>
            </form>

            <div style={styles.blitzlySignupFooter}>
              <p style={styles.blitzlySignupFooterText}>
                Already have an admin account?
                <Link
                  to="/admin/login"
                  style={styles.blitzlySignupFooterLink}
                  className="blitzly-signup-footer-link"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Right Side - Branding */}
        <div
          style={styles.blitzlySignupBrandingSection}
          className="blitzly-signup-branding-section"
        >
          <div style={styles.blitzlySignupBrandingContent}>
            <h1
              style={styles.blitzlySignupBrandLogo}
              className="blitzly-signup-brand-logo"
            >
              BLITZLY
            </h1>
            <div style={styles.blitzlySignupBrandTagline}>
              <p
                style={styles.blitzlySignupBrandSubtext}
                className="blitzly-signup-brand-subtext"
              >
                ADMIN CONTROL
              </p>
              <div style={styles.blitzlySignupBrandDivider}></div>
              <p
                style={styles.blitzlySignupBrandDescription}
                className="blitzly-signup-brand-description"
              >
                Empower your business with next-generation administrative
                capabilities
              </p>
            </div>
            <div
              style={styles.blitzlySignupAdvantages}
              className="blitzly-signup-advantages"
            >
              <div
                style={styles.blitzlyAdvantageItem}
                className="blitzly-advantage-item"
              >
                <span
                  style={styles.blitzlyAdvantageIcon}
                  className="blitzly-advantage-icon"
                >
                  📈
                </span>
                <div>
                  <h4
                    style={styles.blitzlyAdvantageTitle}
                    className="blitzly-advantage-title"
                  >
                    Advanced Analytics
                  </h4>
                  <p style={styles.blitzlyAdvantageDesc}>
                    Real-time insights and reporting
                  </p>
                </div>
              </div>
              <div
                style={styles.blitzlyAdvantageItem}
                className="blitzly-advantage-item"
              >
                <span
                  style={styles.blitzlyAdvantageIcon}
                  className="blitzly-advantage-icon"
                >
                  ⚡
                </span>
                <div>
                  <h4
                    style={styles.blitzlyAdvantageTitle}
                    className="blitzly-advantage-title"
                  >
                    Lightning Speed
                  </h4>
                  <p style={styles.blitzlyAdvantageDesc}>
                    Blazing fast performance
                  </p>
                </div>
              </div>
              <div
                style={styles.blitzlyAdvantageItem}
                className="blitzly-advantage-item"
              >
                <span
                  style={styles.blitzlyAdvantageIcon}
                  className="blitzly-advantage-icon"
                >
                  🛡️
                </span>
                <div>
                  <h4
                    style={styles.blitzlyAdvantageTitle}
                    className="blitzly-advantage-title"
                  >
                    Enterprise Security
                  </h4>
                  <p style={styles.blitzlyAdvantageDesc}>
                    Bank-level protection
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div style={styles.blitzlySignupBrandingPattern}></div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  blitzlySignupMainContainer: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
    fontFamily:
      '"Poppins", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    padding: "20px",
  },
  blitzlySignupMainWrapper: {
    display: "flex",
    width: "100%",
    maxWidth: "1400px",
    minHeight: "750px",
    backgroundColor: "#ffffff",
    borderRadius: "24px",
    boxShadow:
      "0 30px 80px rgba(0, 0, 0, 0.4), 0 0 100px rgba(255, 255, 255, 0.1)",
    overflow: "hidden",
  },
  blitzlySignupFormSection: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
    padding: "80px 50px",
  },
  blitzlySignupFormContainer: {
    width: "100%",
    maxWidth: "450px",
  },
  blitzlySignupHeader: {
    textAlign: "center",
    marginBottom: "50px",
  },
  blitzlySignupTitle: {
    fontSize: "3rem",
    fontWeight: "800",
    color: "#000000",
    margin: "0 0 15px 0",
    letterSpacing: "-0.02em",
  },
  blitzlySignupSubtitle: {
    fontSize: "1.1rem",
    color: "#666666",
    margin: 0,
    fontWeight: "400",
  },
  blitzlySuccessMessage: {
    backgroundColor: "#f0fff4",
    border: "2px solid #c6f6d5",
    borderRadius: "12px",
    padding: "18px 20px",
    marginBottom: "30px",
    display: "flex",
    alignItems: "center",
    color: "#2f855a",
    fontSize: "0.95rem",
    fontWeight: "500",
  },
  blitzlySuccessIcon: {
    marginRight: "12px",
    fontSize: "1.3rem",
  },
  blitzlySignupErrorMessage: {
    backgroundColor: "#fff8f8",
    border: "2px solid #ffebee",
    borderRadius: "12px",
    padding: "18px 20px",
    marginBottom: "30px",
    display: "flex",
    alignItems: "center",
    color: "#d32f2f",
    fontSize: "0.95rem",
    fontWeight: "500",
  },
  blitzlySignupErrorIcon: {
    marginRight: "12px",
    fontSize: "1.3rem",
  },
  blitzlySignupForm: {
    display: "flex",
    flexDirection: "column",
    gap: "25px",
  },
  blitzlySignupFieldGroup: {
    display: "flex",
    flexDirection: "column",
  },
  blitzlySignupFieldLabel: {
    fontSize: "0.95rem",
    fontWeight: "600",
    color: "#000000",
    marginBottom: "10px",
    letterSpacing: "0.01em",
  },
  blitzlySignupFieldInput: {
    padding: "18px 24px",
    fontSize: "1.05rem",
    border: "2px solid #e8e8e8",
    borderRadius: "12px",
    backgroundColor: "#fafafa",
    color: "#000000",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    outline: "none",
    boxSizing: "border-box",
    fontWeight: "400",
  },
  blitzlySignupButton: {
    padding: "20px 32px",
    fontSize: "1.15rem",
    fontWeight: "700",
    color: "#ffffff",
    backgroundColor: "#d74347",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    outline: "none",
    marginTop: "20px",
    letterSpacing: "0.01em",
  },
  blitzlySignupButtonLoading: {
    backgroundColor: "#404040",
    cursor: "not-allowed",
  },
  blitzlySignupButtonIcon: {
    fontSize: "1.2rem",
  },
  blitzlySignupLoadingSpinner: {
    width: "22px",
    height: "22px",
    border: "2px solid rgba(255, 255, 255, 0.3)",
    borderTop: "2px solid #ffffff",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  blitzlySignupFooter: {
    textAlign: "center",
    marginTop: "40px",
  },
  blitzlySignupFooterText: {
    fontSize: "0.95rem",
    color: "#666666",
    margin: 0,
    fontWeight: "400",
  },
  blitzlySignupFooterLink: {
    color: "#000000",
    textDecoration: "none",
    fontWeight: "600",
    marginLeft: "8px",
    transition: "color 0.3s ease",
    borderBottom: "1px solid transparent",
  },
  blitzlySignupBrandingSection: {
    flex: 1.2,
    backgroundColor: "#000000",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: "80px 50px",
  },
  blitzlySignupBrandingContent: {
    textAlign: "center",
    zIndex: 3,
  },
  blitzlySignupBrandLogo: {
    fontSize: "4.5rem",
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: "0.25em",
    margin: "0 0 40px 0",
    textShadow: "0 6px 30px rgba(255, 255, 255, 0.15)",
    background: "linear-gradient(135deg, #ffffff, #e0e0e0)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  },
  blitzlySignupBrandTagline: {
    marginBottom: "60px",
  },
  blitzlySignupBrandSubtext: {
    fontSize: "1.2rem",
    color: "#ffffff",
    fontWeight: "700",
    letterSpacing: "0.2em",
    margin: "0 0 25px 0",
  },
  blitzlySignupBrandDivider: {
    width: "80px",
    height: "3px",
    backgroundColor: "#ffffff",
    margin: "0 auto 25px auto",
    borderRadius: "2px",
  },
  blitzlySignupBrandDescription: {
    fontSize: "1.1rem",
    color: "#cccccc",
    lineHeight: "1.7",
    maxWidth: "380px",
    margin: "0 auto",
  },
  blitzlySignupAdvantages: {
    display: "flex",
    flexDirection: "column",
    gap: "30px",
    marginTop: "50px",
  },
  blitzlyAdvantageItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: "20px",
    textAlign: "left",
  },
  blitzlyAdvantageIcon: {
    fontSize: "2.2rem",
    filter: "drop-shadow(0 2px 8px rgba(255, 255, 255, 0.2))",
  },
  blitzlyAdvantageTitle: {
    fontSize: "1.1rem",
    fontWeight: "600",
    color: "#ffffff",
    margin: "0 0 8px 0",
  },
  blitzlyAdvantageDesc: {
    fontSize: "0.95rem",
    color: "#cccccc",
    margin: 0,
    lineHeight: "1.5",
  },
  blitzlySignupBrandingPattern: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background:
      "radial-gradient(circle at 70% 80%, rgba(255,255,255,0.03) 0%, transparent 50%), linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.02) 60%, transparent 80%)",
    zIndex: 1,
  },
};

// Enhanced responsive CSS with animations and hover effects
const signupStyleSheet = document.createElement("style");
signupStyleSheet.type = "text/css";
signupStyleSheet.innerText = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  .blitzly-signup-field-input:focus {
    border-color: #000000 !important;
    background-color: #ffffff !important;
    box-shadow: 0 0 0 4px rgba(0, 0, 0, 0.08) !important;
    transform: translateY(-1px);
  }
  
  .blitzly-signup-button:hover:not(:disabled) {
    background-color: #1a1a1a !important;
    transform: translateY(-2px);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25);
  }
  
  .blitzly-signup-footer-link:hover {
    color: #1a1a1a !important;
    border-bottom-color: #1a1a1a !important;
  }

  /* Tablet and below (landscape tablets and smaller) */
  @media (max-width: 1024px) {
    .blitzly-signup-main-container {
      padding: 15px !important;
    }
    
    .blitzly-signup-main-wrapper {
      max-width: 950px !important;
      min-height: 650px !important;
    }
    
    .blitzly-signup-form-section {
      padding: 60px 40px !important;
    }
    
    .blitzly-signup-branding-section {
      padding: 60px 40px !important;
    }
    
    .blitzly-signup-brand-logo {
      font-size: 3.8rem !important;
      margin-bottom: 30px !important;
    }
    
    .blitzly-signup-brand-subtext {
      font-size: 1.1rem !important;
    }
    
    .blitzly-signup-brand-description {
      font-size: 1rem !important;
      max-width: 340px !important;
    }
    
    .blitzly-signup-advantages {
      margin-top: 40px !important;
      gap: 25px !important;
    }
    
    .blitzly-advantage-title {
      font-size: 1rem !important;
    }
    
    .blitzly-signup-title {
      font-size: 2.6rem !important;
    }
  }

  /* Mobile devices (portrait tablets and large phones) */
  @media (max-width: 768px) {
    .blitzly-signup-main-container {
      padding: 10px !important;
      min-height: 100vh !important;
      align-items: flex-start !important;
    }
    
    .blitzly-signup-main-wrapper {
      flex-direction: column-reverse !important;
      min-height: auto !important;
      border-radius: 16px !important;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3) !important;
    }
    
    .blitzly-signup-form-section {
      padding: 40px 25px !important;
      flex: none !important;
    }
    
    .blitzly-signup-header {
      margin-bottom: 35px !important;
    }
    
    .blitzly-signup-title {
      font-size: 2.2rem !important;
    }
    
    .blitzly-signup-subtitle {
      font-size: 1rem !important;
    }
    
    .blitzly-signup-form {
      gap: 20px !important;
    }
    
    .blitzly-signup-branding-section {
      min-height: 320px !important;
      padding: 40px 25px !important;
      flex: none !important;
    }
    
    .blitzly-signup-brand-logo {
      font-size: 3rem !important;
      margin-bottom: 25px !important;
      letter-spacing: 0.2em !important;
    }
    
    .blitzly-signup-brand-subtext {
      font-size: 1rem !important;
      margin-bottom: 20px !important;
    }
    
    .blitzly-signup-brand-divider {
      width: 60px !important;
      margin-bottom: 20px !important;
    }
    
    .blitzly-signup-brand-description {
      font-size: 0.95rem !important;
      max-width: 300px !important;
    }
    
    .blitzly-signup-advantages {
      gap: 20px !important;
      margin-top: 30px !important;
    }
    
    .blitzly-advantage-item {
      gap: 15px !important;
    }
    
    .blitzly-advantage-icon {
      font-size: 1.9rem !important;
    }
    
    .blitzly-advantage-title {
      font-size: 0.95rem !important;
      margin-bottom: 5px !important;
    }
    
    .blitzly-advantage-desc {
      font-size: 0.85rem !important;
    }
  }

  /* Small mobile devices */
  @media (max-width: 480px) {
    .blitzly-signup-main-container {
      padding: 5px !important;
    }
    
    .blitzly-signup-main-wrapper {
      border-radius: 12px !important;
    }
    
    .blitzly-signup-form-section {
      padding: 30px 20px !important;
    }
    
    .blitzly-signup-header {
      margin-bottom: 30px !important;
    }
    
    .blitzly-signup-title {
      font-size: 1.9rem !important;
    }
    
    .blitzly-signup-subtitle {
      font-size: 0.95rem !important;
    }
    
    .blitzly-signup-form {
      gap: 18px !important;
    }
    
    .blitzly-signup-field-input {
      padding: 16px 20px !important;
      font-size: 1rem !important;
    }
    
    .blitzly-signup-field-label {
      font-size: 0.9rem !important;
    }
    
    .blitzly-signup-button {
      padding: 18px 28px !important;
      font-size: 1.05rem !important;
    }
    
    .blitzly-success-message,
    .blitzly-signup-error-message {
      padding: 16px 18px !important;
      font-size: 0.9rem !important;
    }
    
    .blitzly-signup-footer {
      margin-top: 30px !important;
    }
    
    .blitzly-signup-footer-text {
      font-size: 0.9rem !important;
    }
    
    .blitzly-signup-branding-section {
      min-height: 280px !important;
      padding: 30px 20px !important;
    }
    
    .blitzly-signup-brand-logo {
      font-size: 2.5rem !important;
      margin-bottom: 20px !important;
    }
    
    .blitzly-signup-brand-subtext {
      font-size: 0.9rem !important;
      letter-spacing: 0.15em !important;
    }
    
    .blitzly-signup-brand-description {
      font-size: 0.85rem !important;
      line-height: 1.6 !important;
    }
    
    .blitzly-signup-advantages {
      gap: 18px !important;
      margin-top: 25px !important;
    }
    
    .blitzly-advantage-item {
      gap: 12px !important;
    }
    
    .blitzly-advantage-icon {
      font-size: 1.7rem !important;
    }
    
    .blitzly-advantage-title {
      font-size: 0.9rem !important;
    }
    
    .blitzly-advantage-desc {
      font-size: 0.8rem !important;
    }
  }

  /* Extra small devices */
  @media (max-width: 360px) {
    .blitzly-signup-title {
      font-size: 1.7rem !important;
    }
    
    .blitzly-signup-brand-logo {
      font-size: 2.2rem !important;
    }
    
    .blitzly-signup-field-input {
      padding: 14px 18px !important;
      font-size: 0.95rem !important;
    }
    
    .blitzly-signup-button {
      padding: 16px 24px !important;
      font-size: 1rem !important;
    }
  }

  /* Landscape orientation for mobile */
  @media (max-height: 600px) and (orientation: landscape) {
    .blitzly-signup-main-container {
      padding: 10px !important;
      min-height: auto !important;
    }
    
    .blitzly-signup-main-wrapper {
      min-height: auto !important;
    }
    
    .blitzly-signup-form-section {
      padding: 30px 25px !important;
    }
    
    .blitzly-signup-header {
      margin-bottom: 25px !important;
    }
    
    .blitzly-signup-branding-section {
      min-height: 220px !important;
      padding: 25px 20px !important;
    }
    
    .blitzly-signup-brand-logo {
      font-size: 2.5rem !important;
      margin-bottom: 15px !important;
    }
    
    .blitzly-signup-brand-tagline {
      margin-bottom: 30px !important;
    }
    
    .blitzly-signup-advantages {
      margin-top: 20px !important;
      gap: 15px !important;
    }
  }
`;
document.head.appendChild(signupStyleSheet);

export default AdminSignup;
