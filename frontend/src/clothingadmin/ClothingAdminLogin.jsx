import React, { useState } from "react";
import axios from "axios";
import {
  ArrowRight,
  ChartNoAxesCombined,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import CLOTHING_API_ENDPOINTS from "./config/clothingapi";
import "./ClothingAdminLogin.css";

const ClothingAdminLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await axios.post(
        CLOTHING_API_ENDPOINTS.ADMIN_LOGIN,
        formData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 10000,
        },
      );

      localStorage.setItem("clothingAdminToken", response.data.token);
      localStorage.setItem(
        "clothingAdminData",
        JSON.stringify(response.data.admin),
      );
      navigate("/clothing-admin/dashboard");
    } catch (err) {
      console.error("Clothing admin login error:", err);

      if (err.code === "ERR_NETWORK") {
        setError(
          "Cannot connect to server. Please make sure the backend is running.",
        );
      } else if (err.response?.status === 404) {
        setError(
          "API endpoint not found. Please check if the clothing admin backend route exists.",
        );
      } else if (err.response?.status === 401) {
        setError("Invalid email or password. Please try again.");
      } else if (err.response) {
        setError(err.response.data?.message || "Login failed");
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="clothing-admin-login-page">
      <div className="clothing-admin-login-card">
        <aside
          className="clothing-admin-login-brand"
          aria-label="BLITZLY clothing admin portal"
        >
          <div className="clothing-admin-login-brand-top">
            <p className="clothing-admin-login-wordmark">BLITZLY</p>
            <span className="clothing-admin-login-portal-tag">
              Clothing admin
            </span>
          </div>

          <div className="clothing-admin-login-brand-content">
            <p className="clothing-admin-login-brand-kicker">
              Built for better operations
            </p>
            <h1 className="clothing-admin-login-brand-title">
              Your style,
              <br />
              in focus.
            </h1>
            <p className="clothing-admin-login-brand-description">
              Manage your clothing store, organize products, and keep your
              business moving from one secure workspace.
            </p>

            <div className="clothing-admin-login-features">
              <div className="clothing-admin-login-feature">
                <span className="clothing-admin-login-feature-icon">
                  <ChartNoAxesCombined size={17} aria-hidden="true" />
                </span>
                <span>Store performance</span>
              </div>
              <div className="clothing-admin-login-feature">
                <span className="clothing-admin-login-feature-icon">
                  <LockKeyhole size={16} aria-hidden="true" />
                </span>
                <span>Secure access</span>
              </div>
              <div className="clothing-admin-login-feature">
                <span className="clothing-admin-login-feature-icon">
                  <ShieldCheck size={17} aria-hidden="true" />
                </span>
                <span>One trusted workspace</span>
              </div>
            </div>
          </div>

          <div className="clothing-admin-login-brand-footer">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Private access for authorized administrators</span>
          </div>
        </aside>

        <section className="clothing-admin-login-form-section">
          <div className="clothing-admin-login-form-container">
            <header className="clothing-admin-login-header">
              <p className="clothing-admin-login-eyebrow">Clothing admin</p>
              <h2 className="clothing-admin-login-title">Welcome back</h2>
              <p className="clothing-admin-login-subtitle">
                Sign in to continue to your dashboard.
              </p>
            </header>

            {error && (
              <div className="clothing-admin-login-error" role="alert">
                <span
                  className="clothing-admin-login-error-icon"
                  aria-hidden="true"
                >
                  !
                </span>
                <span>{error}</span>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="clothing-admin-login-form"
            >
              <div className="clothing-admin-login-field">
                <label
                  className="clothing-admin-login-label"
                  htmlFor="clothing-admin-email"
                >
                  Email address
                </label>
                <input
                  id="clothing-admin-email"
                  className="clothing-admin-login-input"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  autoComplete="username"
                  required
                />
              </div>

              <div className="clothing-admin-login-field">
                <label
                  className="clothing-admin-login-label"
                  htmlFor="clothing-admin-password"
                >
                  Password
                </label>
                <input
                  id="clothing-admin-password"
                  className="clothing-admin-login-input"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
              </div>

              <button
                className="clothing-admin-login-submit"
                type="submit"
                disabled={loading}
                style={{
                  backgroundColor: "#d74347",
                  color: "#fff",
                  minHeight: "52px",
                  width: "100%",
                }}
              >
                {loading ? (
                  <>
                    <span
                      className="clothing-admin-login-spinner"
                      aria-hidden="true"
                    />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in to dashboard
                    <ArrowRight size={17} aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <p className="clothing-admin-login-access-note">
              Authorized clothing administrators only
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default ClothingAdminLogin;
