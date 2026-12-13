import React, { useEffect, useState } from "react";
import { ArrowRight, Eye, EyeOff, KeyRound } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/ClothingAuthContext";
import CustomerAuthFrame from "./CustomerAuthFrame";

const ClothingResetPassword = () => {
  const [formData, setFormData] = useState({
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email;

  useEffect(() => {
    if (!email) {
      navigate("/clothing-user/forgot-password");
    }
  }, [email, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
    if (error) setError("");
  };

  const validateForm = () => {
    if (!/^\d{6}$/.test(formData.otp)) {
      setError("Enter the 6-digit reset code sent to your email.");
      return false;
    }
    if (formData.newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return false;
    }
    if (formData.newPassword !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError("");
    try {
      const result = await resetPassword(
        email,
        formData.otp,
        formData.newPassword,
        formData.confirmPassword,
      );

      if (result.success) {
        navigate("/clothing-user/login", {
          state: {
            message: "Password reset successfully! Please sign in.",
          },
        });
      } else {
        setError(result.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!email) return null;

  return (
    <CustomerAuthFrame
      clothing
      brandTag="Performance division"
      brandKicker="Secure account recovery"
      brandTitle="Choose a password that is yours alone."
      brandDescription="Use the reset code from your email to create a new password for your BLITZLY Sports account."
    >
      <header className="customer-auth-header">
        <span className="customer-auth-icon">
          <KeyRound size={20} aria-hidden="true" />
        </span>
        <p className="customer-auth-kicker">Set a new password</p>
        <h1 className="customer-auth-title">Reset your password</h1>
        <p className="customer-auth-description">
          Enter the code sent to <strong>{email}</strong>, then choose a new
          password.
        </p>
      </header>

      {error && (
        <div className="customer-auth-alert" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="customer-auth-form">
        <div className="customer-auth-field">
          <label className="customer-auth-label" htmlFor="clothing-reset-code">
            6-digit reset code
          </label>
          <input
            id="clothing-reset-code"
            className={`customer-auth-input${error && !/^\d{6}$/.test(formData.otp) ? " customer-auth-input-invalid" : ""}`}
            type="text"
            name="otp"
            value={formData.otp}
            onChange={(event) => {
              const value = event.target.value.replace(/\D/g, "").slice(0, 6);
              setFormData((previous) => ({ ...previous, otp: value }));
              if (error) setError("");
            }}
            placeholder="Enter code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
          />
        </div>

        <div className="customer-auth-field">
          <label
            className="customer-auth-label"
            htmlFor="clothing-reset-new-password"
          >
            New password
          </label>
          <div className="customer-auth-password-wrap">
            <input
              id="clothing-reset-new-password"
              className="customer-auth-input"
              type={showPassword ? "text" : "password"}
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="customer-auth-password-toggle"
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

        <div className="customer-auth-field">
          <label
            className="customer-auth-label"
            htmlFor="clothing-reset-confirm-password"
          >
            Confirm new password
          </label>
          <div className="customer-auth-password-wrap">
            <input
              id="clothing-reset-confirm-password"
              className="customer-auth-input"
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter new password"
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="customer-auth-password-toggle"
              onClick={() => setShowConfirmPassword((visible) => !visible)}
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              aria-pressed={showConfirmPassword}
            >
              {showConfirmPassword ? (
                <EyeOff size={17} aria-hidden="true" />
              ) : (
                <Eye size={17} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <button
          className="customer-auth-submit"
          type="submit"
          disabled={loading}
        >
          <span>{loading ? "Updating password..." : "Update password"}</span>
          {!loading && <ArrowRight size={17} aria-hidden="true" />}
          {loading && (
            <span className="customer-auth-spinner" aria-hidden="true" />
          )}
        </button>
      </form>

      <p className="customer-auth-footer">
        Need a new reset code?
        <Link
          to="/clothing-user/forgot-password"
          className="customer-login-signup-link"
        >
          Request another
        </Link>
      </p>
    </CustomerAuthFrame>
  );
};

export default ClothingResetPassword;
