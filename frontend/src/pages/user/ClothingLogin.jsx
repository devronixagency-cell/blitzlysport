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
import { useAuth } from "../../context/ClothingAuthContext";
import "../../styles/user/Login.css";

const features = [
  {
    Icon: Package,
    title: "Performance gear",
    description: "Find the right kit for every ride and training day.",
  },
  {
    Icon: ArrowRight,
    title: "Order tracking",
    description: "Follow your orders from checkout to delivery.",
  },
  {
    Icon: Sparkles,
    title: "Exclusive drops",
    description: "Be first to discover new collections and releases.",
  },
  {
    Icon: ShieldCheck,
    title: "Secure shopping",
    description: "Your account and personal details stay protected.",
  },
];

const ClothingLogin = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const { login, loading, error, isAuthenticated, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/clothing";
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
      navigate("/clothing-user/verify-email", {
        state: {
          email: result.email,
          message: result.message,
        },
      });
    }
  };

  return (
    <main className="customer-login-page customer-login-clothing">
      <div className="customer-login-card">
        <aside className="customer-login-brand">
          <div className="customer-login-brand-top">
            <p className="customer-login-wordmark customer-login-wordmark-wide">
              BLITZLY SPORTS
            </p>
            <span className="customer-login-brand-tag">Performance division</span>
          </div>

          <div className="customer-login-brand-content">
            <p className="customer-login-kicker">Made for every pursuit</p>
            <h1 className="customer-login-brand-title">
              Gear up.
              <br />
              Go further.
            </h1>
            <p className="customer-login-brand-description">
              Sign in to manage your gear, follow your orders, and get more
              from every ride and training session.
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
            <span>Built for performance. Ready for the next ride.</span>
          </div>
        </aside>

        <section className="customer-login-form-section">
          <div className="customer-login-form-container">
            <header className="customer-login-header">
              <p className="customer-login-eyebrow">Your account</p>
              <h2 className="customer-login-title">Welcome back</h2>
              <p className="customer-login-subtitle">
                Sign in to continue to BLITZLY Sports.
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

            <form
              onSubmit={handleSubmit}
              className="customer-login-form"
              noValidate
            >
              <div className="customer-login-field">
                <label
                  className="customer-login-label"
                  htmlFor="clothing-user-email"
                >
                  Email address
                </label>
                <div className="customer-login-input-wrap">
                  <Mail
                    className="customer-login-input-icon"
                    size={17}
                    aria-hidden="true"
                  />
                  <input
                    id="clothing-user-email"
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
                <label
                  className="customer-login-label"
                  htmlFor="clothing-user-password"
                >
                  Password
                </label>
                <div className="customer-login-input-wrap">
                  <LockKeyhole
                    className="customer-login-input-icon"
                    size={17}
                    aria-hidden="true"
                  />
                  <input
                    id="clothing-user-password"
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
                  to="/clothing-user/reset-password"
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
              <Link
                to="/clothing-user/signup"
                className="customer-login-signup-link"
              >
                Create account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default ClothingLogin;
