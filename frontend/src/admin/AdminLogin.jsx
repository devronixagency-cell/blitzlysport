import React, { useState } from "react";
import axios from "axios";
import { ArrowRight, ChartNoAxesCombined, LockKeyhole, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import API_ENDPOINTS from "./config/api";
import "./AdminLogin.css";

const AdminLogin = () => {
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
      const response = await axios.post(API_ENDPOINTS.ADMIN_LOGIN, formData, {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      });

      localStorage.setItem("adminToken", response.data.token);
      localStorage.setItem("adminInfo", JSON.stringify(response.data.admin));
      navigate("/admin/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <aside className="admin-login-brand" aria-label="BLITZLY admin portal">
          <div className="admin-login-brand-top">
            <p className="admin-login-wordmark">BLITZLY</p>
            <span className="admin-login-portal-tag">Admin portal</span>
          </div>

          <div className="admin-login-brand-content">
            <p className="admin-login-brand-kicker">Built for better operations</p>
            <h1 className="admin-login-brand-title">
              Your business,
              <br />
              in focus.
            </h1>
            <p className="admin-login-brand-description">
              Manage your store, understand performance, and keep everything
              moving from one secure workspace.
            </p>

            <div className="admin-login-features">
              <div className="admin-login-feature">
                <span className="admin-login-feature-icon">
                  <ChartNoAxesCombined size={17} aria-hidden="true" />
                </span>
                <span>Performance insights</span>
              </div>
              <div className="admin-login-feature">
                <span className="admin-login-feature-icon">
                  <LockKeyhole size={16} aria-hidden="true" />
                </span>
                <span>Secure operations</span>
              </div>
              <div className="admin-login-feature">
                <span className="admin-login-feature-icon">
                  <ShieldCheck size={17} aria-hidden="true" />
                </span>
                <span>One trusted workspace</span>
              </div>
            </div>
          </div>

          <div className="admin-login-brand-footer">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Private access for authorized administrators</span>
          </div>
        </aside>

        <section className="admin-login-form-section">
          <div className="admin-login-form-container">
            <header className="admin-login-header">
              <p className="admin-login-eyebrow">Admin sign in</p>
              <h2 className="admin-login-title">Welcome back</h2>
              <p className="admin-login-subtitle">
                Sign in to continue to your dashboard.
              </p>
            </header>

            {error && (
              <div className="admin-login-error" role="alert">
                <span className="admin-login-error-icon" aria-hidden="true">
                  !
                </span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="admin-login-form">
              <div className="admin-login-field">
                <label className="admin-login-label" htmlFor="admin-email">
                  Email address
                </label>
                <input
                  id="admin-email"
                  className="admin-login-input"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  autoComplete="username"
                  required
                />
              </div>

              <div className="admin-login-field">
                <label className="admin-login-label" htmlFor="admin-password">
                  Password
                </label>
                <input
                  id="admin-password"
                  className="admin-login-input"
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
                className="admin-login-submit"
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
                    <span className="admin-login-spinner" aria-hidden="true" />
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

          </div>
        </section>
      </div>
    </main>
  );
};

export default AdminLogin;
