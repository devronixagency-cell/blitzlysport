import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import CLOTHING_API_ENDPOINTS from "./config/clothingapi";

const ClothingAdminSignup = () => {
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
      console.log("Attempting to register clothing admin with:", {
        name: formData.name,
        email: formData.email,
      });
      console.log("API URL:", CLOTHING_API_ENDPOINTS.ADMIN_SIGNUP);

      const response = await axios.post(
        CLOTHING_API_ENDPOINTS.ADMIN_SIGNUP,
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

      console.log("Clothing admin registration successful:", response.data);
      setMessage(response.data.message);

      // Reset form
      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

      // Redirect to login after successful signup
      setTimeout(() => {
        navigate("/clothing-admin/login");
      }, 2000);
    } catch (err) {
      console.error("Clothing admin registration error:", err);
      console.error("Error response:", err.response);

      if (err.code === "ERR_NETWORK") {
        setError(
          "Cannot connect to server. Please make sure the backend is running on port 5001.",
        );
      } else if (err.response?.status === 404) {
        setError(
          "API endpoint not found. Please check if the clothing admin backend route exists.",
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
    <div style={styles.blitzlySignupContainer}>
      <div style={styles.blitzlySignupWrapper}>
        {/* Left Side - Form */}
        <div style={styles.blitzlySignupFormSection}>
          <div style={styles.blitzlySignupFormContainer}>
            <div style={styles.blitzlySignupFormHeader}>
              <h2 style={styles.blitzlySignupFormTitle}>Join BLITZLY</h2>
              <p style={styles.blitzlySignupFormSubtitle}>
                Create your admin account
              </p>
            </div>

            {message && (
              <div style={styles.blitzlySuccessAlert}>
                <span style={styles.blitzlySuccessIcon}>✓</span>
                {message}
              </div>
            )}

            {error && (
              <div style={styles.blitzlySignupErrorAlert}>
                <span style={styles.blitzlySignupErrorIcon}>⚠</span>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={styles.blitzlySignupForm}>
              <div style={styles.blitzlySignupInputGroup}>
                <label style={styles.blitzlySignupLabel}>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  style={styles.blitzlySignupInput}
                  placeholder="Enter your full name"
                />
              </div>

              <div style={styles.blitzlySignupInputGroup}>
                <label style={styles.blitzlySignupLabel}>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  style={styles.blitzlySignupInput}
                  placeholder="admin@blitzly.com"
                />
              </div>

              <div style={styles.blitzlySignupInputGroup}>
                <label style={styles.blitzlySignupLabel}>Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength="6"
                  style={styles.blitzlySignupInput}
                  placeholder="Minimum 6 characters"
                />
              </div>

              <div style={styles.blitzlySignupInputGroup}>
                <label style={styles.blitzlySignupLabel}>
                  Confirm Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  style={styles.blitzlySignupInput}
                  placeholder="Confirm your password"
                />
              </div>

              <button
                type="submit"
                style={{
                  ...styles.blitzlySignupSubmitButton,
                  ...(loading ? styles.blitzlySignupSubmitButtonLoading : {}),
                }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span style={styles.blitzlySignupSpinner}></span>
                    Creating Account...
                  </>
                ) : (
                  "Create Admin Account"
                )}
              </button>
            </form>

            <div style={styles.blitzlySignupFormFooter}>
              <p style={styles.blitzlySignupFooterText}>
                Already have an admin account?
                <Link
                  to="/clothing-admin/login"
                  style={styles.blitzlySignupFooterLink}
                >
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Right Side - Branding */}
        <div style={styles.blitzlySignupBrandSection}>
          <div style={styles.blitzlySignupBrandContent}>
            <h1 style={styles.blitzlySignupMainLogo}>BLITZLY</h1>
            <div style={styles.blitzlySignupTagline}>
              <p style={styles.blitzlySignupSubtext}>ADMIN PORTAL</p>
              <div style={styles.blitzlySignupDivider}></div>
              <p style={styles.blitzlySignupDescription}>
                Transform fashion retail with cutting-edge admin tools
              </p>
            </div>
            <div style={styles.blitzlySignupFeatures}>
              <div style={styles.blitzlyFeatureItem}>
                <span style={styles.blitzlyFeatureIcon}>📊</span>
                <span>Advanced Analytics</span>
              </div>
              <div style={styles.blitzlyFeatureItem}>
                <span style={styles.blitzlyFeatureIcon}>🛍️</span>
                <span>Inventory Management</span>
              </div>
              <div style={styles.blitzlyFeatureItem}>
                <span style={styles.blitzlyFeatureIcon}>⚡</span>
                <span>Lightning Fast</span>
              </div>
            </div>
          </div>
          <div style={styles.blitzlySignupPattern}></div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  blitzlySignupContainer: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
    fontFamily:
      '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    padding: "20px",
  },
  blitzlySignupWrapper: {
    display: "flex",
    width: "100%",
    maxWidth: "1200px",
    minHeight: "700px",
    backgroundColor: "#ffffff",
    borderRadius: "20px",
    boxShadow: "0 25px 60px rgba(0, 0, 0, 0.3)",
    overflow: "hidden",
  },
  blitzlySignupFormSection: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
    padding: "60px 40px",
  },
  blitzlySignupFormContainer: {
    width: "100%",
    maxWidth: "400px",
  },
  blitzlySignupFormHeader: {
    textAlign: "center",
    marginBottom: "40px",
  },
  blitzlySignupFormTitle: {
    fontSize: "2.5rem",
    fontWeight: "700",
    color: "#000000",
    margin: "0 0 10px 0",
  },
  blitzlySignupFormSubtitle: {
    fontSize: "1rem",
    color: "#666666",
    margin: 0,
  },
  blitzlySuccessAlert: {
    backgroundColor: "#f0fff4",
    border: "1px solid #9ae6b4",
    borderRadius: "10px",
    padding: "15px",
    marginBottom: "25px",
    display: "flex",
    alignItems: "center",
    color: "#2f855a",
  },
  blitzlySuccessIcon: {
    marginRight: "10px",
    fontSize: "1.2rem",
  },
  blitzlySignupErrorAlert: {
    backgroundColor: "#fff5f5",
    border: "1px solid #fed7d7",
    borderRadius: "10px",
    padding: "15px",
    marginBottom: "25px",
    display: "flex",
    alignItems: "center",
    color: "#c53030",
  },
  blitzlySignupErrorIcon: {
    marginRight: "10px",
    fontSize: "1.2rem",
  },
  blitzlySignupForm: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  blitzlySignupInputGroup: {
    display: "flex",
    flexDirection: "column",
  },
  blitzlySignupLabel: {
    fontSize: "0.9rem",
    fontWeight: "600",
    color: "#000000",
    marginBottom: "8px",
  },
  blitzlySignupInput: {
    padding: "15px 20px",
    fontSize: "1rem",
    border: "2px solid #e2e8f0",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    color: "#000000",
    transition: "all 0.3s ease",
    outline: "none",
    boxSizing: "border-box",
  },
  blitzlySignupSubmitButton: {
    padding: "18px 30px",
    fontSize: "1.1rem",
    fontWeight: "600",
    color: "#ffffff",
    backgroundColor: "#d74347",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    outline: "none",
    marginTop: "10px",
  },
  blitzlySignupSubmitButtonLoading: {
    backgroundColor: "#333333",
    cursor: "not-allowed",
  },
  blitzlySignupSpinner: {
    width: "20px",
    height: "20px",
    border: "2px solid #ffffff40",
    borderTop: "2px solid #ffffff",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  blitzlySignupFormFooter: {
    textAlign: "center",
    marginTop: "30px",
  },
  blitzlySignupFooterText: {
    fontSize: "0.9rem",
    color: "#666666",
    margin: 0,
  },
  blitzlySignupFooterLink: {
    color: "#000000",
    textDecoration: "none",
    fontWeight: "600",
    marginLeft: "5px",
    transition: "color 0.3s ease",
  },
  blitzlySignupBrandSection: {
    flex: 1,
    backgroundColor: "#000000",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: "60px 40px",
  },
  blitzlySignupBrandContent: {
    textAlign: "center",
    zIndex: 2,
  },
  blitzlySignupMainLogo: {
    fontSize: "4rem",
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: "0.2em",
    margin: "0 0 30px 0",
    textShadow: "0 4px 20px rgba(255, 255, 255, 0.1)",
  },
  blitzlySignupTagline: {
    marginTop: "20px",
    marginBottom: "40px",
  },
  blitzlySignupSubtext: {
    fontSize: "1.1rem",
    color: "#ffffff",
    fontWeight: "600",
    letterSpacing: "0.15em",
    margin: "0 0 20px 0",
  },
  blitzlySignupDivider: {
    width: "60px",
    height: "2px",
    backgroundColor: "#ffffff",
    margin: "0 auto 20px auto",
  },
  blitzlySignupDescription: {
    fontSize: "1rem",
    color: "#cccccc",
    lineHeight: "1.6",
    maxWidth: "300px",
    margin: "0 auto",
  },
  blitzlySignupFeatures: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    marginTop: "40px",
  },
  blitzlyFeatureItem: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    color: "#ffffff",
    fontSize: "0.9rem",
  },
  blitzlyFeatureIcon: {
    fontSize: "1.5rem",
  },
  blitzlySignupPattern: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background:
      "linear-gradient(135deg, transparent 30%, rgba(255,255,255,0.02) 50%, transparent 70%)",
    zIndex: 1,
  },
};

// Add CSS animations and responsive styles
const signupStyleSheet = document.createElement("style");
signupStyleSheet.type = "text/css";
signupStyleSheet.innerText = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  .blitzly-signup-input:focus {
    border-color: #000000 !important;
    box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.1) !important;
  }
  
  .blitzly-signup-submit-button:hover:not(:disabled) {
    background-color: #333333 !important;
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  }
  
  .blitzly-signup-footer-link:hover {
    color: #333333 !important;
  }
  
  @media (max-width: 768px) {
    .blitzly-signup-wrapper {
      flex-direction: column-reverse !important;
    }
    .blitzly-signup-brand-section {
      min-height: 250px !important;
    }
    .blitzly-signup-main-logo {
      font-size: 3rem !important;
    }
    .blitzly-signup-features {
      flex-direction: row !important;
      justify-content: center;
      flex-wrap: wrap;
    }
    .blitzly-feature-item {
      flex-direction: column !important;
      gap: 5px !important;
      text-align: center;
      min-width: 80px;
    }
  }
`;
document.head.appendChild(signupStyleSheet);

export default ClothingAdminSignup;
