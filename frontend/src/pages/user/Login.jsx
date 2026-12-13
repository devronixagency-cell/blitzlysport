import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Package,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "../../styles/user/Login.css";

const features = [
  {
    Icon: Package,
    title: "Curated collections",
    description: "Discover gear selected for your next adventure.",
  },
  {
    Icon: ArrowRight,
    title: "Effortless ordering",
    description: "Keep your orders and delivery details close.",
  },
  {
    Icon: Sparkles,
    title: "Member exclusives",
    description: "Get early access to new arrivals and special releases.",
  },
  {
    Icon: ShieldCheck,
    title: "Secure shopping",
    description: "Your account and personal details stay protected.",
  },
];

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const { login, loading, error, isAuthenticated, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/user/dashboard";
  const successMessage = location.state?.message;

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
    if (error) clearError();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.email.trim() || !formData.password.trim()) {
      return;
    }

    const result = await login(formData.email, formData.password);

    if (result.requiresVerification) {
      navigate("/user/verify-email", {
        state: {
          email: result.email,
          message: result.message,
        },
      });
    }
  };

  return (
    <main className="customer-login-page">
      <div className="customer-login-card">
        <aside className="customer-login-brand">
          <div className="customer-login-brand-top">
            <p className="customer-login-wordmark">BLITZLY</p>
            <span className="customer-login-brand-tag">Official store</span>
          </div>

          <div className="customer-login-brand-content">
            <p className="customer-login-kicker">Built for the way you move</p>
            <h1 className="customer-login-brand-title">
              Make every
              <br />
              move count.
            </h1>
            <p className="customer-login-brand-description">
              Sign in for a more personal shopping experience, with your
              favorites and orders all in one place.
            </p>

            <div className="customer-login-features">
              {features.map(({ Icon, title, description }) => (
                <div className="customer-login-feature" key={title}>
                  <span className="customer-login-feature-icon">
                    {React.createElement(Icon, { size: 18, "aria-hidden": true })}
                  </span>
                  <span className="customer-login-feature-copy">
                    <span className="customer-login-feature-title">{title}</span>
                    <span className="customer-login-feature-description">
                      {description}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="customer-login-brand-footer">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Made for movement. Designed for you.</span>
          </div>
        </aside>

        <section className="customer-login-form-section">
          <div className="customer-login-form-container">
            <header className="customer-login-header">
              <p className="customer-login-eyebrow">Your account</p>
              <h2 className="customer-login-title">Welcome back</h2>
              <p className="customer-login-subtitle">
                Sign in to continue your journey with BLITZLY.
              </p>
            </header>

            {successMessage && (
              <div className="customer-login-notice" role="status">
                {successMessage}
              </div>
            )}

            {error && (
              <div className="customer-login-notice" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="customer-login-form">
              <div className="customer-login-field">
                <label className="customer-login-label" htmlFor="user-email">
                  Email address
                </label>
                <div className="customer-login-input-wrap">
                  <Mail
                    className="customer-login-input-icon"
                    size={17}
                    aria-hidden="true"
                  />
                  <input
                    id="user-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email address"
                    className="customer-login-input"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="customer-login-field">
                <label className="customer-login-label" htmlFor="user-password">
                  Password
                </label>
                <div className="customer-login-input-wrap">
                  <LockKeyhole
                    className="customer-login-input-icon"
                    size={17}
                    aria-hidden="true"
                  />
                  <input
                    id="user-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="customer-login-input customer-login-password-input"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="customer-login-password-toggle"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <EyeOff size={17} aria-hidden="true" />
                    ) : (
                      <Eye size={17} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="customer-login-options">
                <label className="customer-login-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                  />
                  <span>Keep me signed in</span>
                </label>
                <Link
                  to="/user/forgot-password"
                  className="customer-login-forgot"
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="customer-login-submit"
                style={{
                  backgroundColor: "#d74347",
                  color: "#fff",
                  minHeight: "52px",
                  width: "100%",
                }}
              >
                <span>{loading ? "Signing in..." : "Sign in to account"}</span>
                {!loading && <ArrowRight size={18} aria-hidden="true" />}
                {loading && (
                  <span
                    className="customer-login-spinner"
                    aria-hidden="true"
                  />
                )}
              </button>
            </form>

            <p className="customer-login-footer">
              Don&apos;t have an account?
              <Link to="/user/signup" className="customer-login-signup-link">
                Create account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Login;
