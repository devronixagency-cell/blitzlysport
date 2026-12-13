import React, { useEffect, useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/ClothingAuthContext";
import CustomerAuthFrame from "./CustomerAuthFrame";

const ClothingSignup = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [errors, setErrors] = useState({});

  const { register, loading, error, isAuthenticated, clearError } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/clothing-user/dashboard");
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((previous) => ({
        ...previous,
        [name]: "",
      }));
    }

    if (error) clearError();
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!formData.firstName.trim()) {
      nextErrors.firstName = "First name is required";
    }
    if (!formData.lastName.trim()) {
      nextErrors.lastName = "Last name is required";
    }
    if (!formData.email.trim()) {
      nextErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      nextErrors.email = "Email is invalid";
    }
    if (!formData.phone.trim()) {
      nextErrors.phone = "Phone number is required";
    } else if (!/^[+]?[0-9\s()-]+$/.test(formData.phone)) {
      nextErrors.phone = "Phone number is invalid";
    }
    if (!formData.password) {
      nextErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters";
    }
    if (!formData.confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match";
    }
    if (!agreeToTerms) {
      nextErrors.terms = "You must agree to the terms and conditions";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    const result = await register(formData);
    if (result?.success) {
      navigate("/clothing-user/verify-email", {
        state: {
          email: formData.email,
          message: result.message,
        },
      });
    }
  };

  const inputClassName = (field) =>
    `customer-auth-input${errors[field] ? " customer-auth-input-invalid" : ""}`;

  return (
    <CustomerAuthFrame
      clothing
      wide
      brandTag="Performance division"
      brandKicker="Join the community"
      brandTitle="Gear up for what comes next."
      brandDescription="Create your BLITZLY Sports account to manage your details, gear, and orders in one place."
    >
      <header className="customer-auth-header">
        <p className="customer-auth-kicker">Create your account</p>
        <h1 className="customer-auth-title">Join BLITZLY Sports</h1>
        <p className="customer-auth-description">
          Add your details below to get started.
        </p>
      </header>

      {error && (
        <div className="customer-auth-alert" role="alert">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="customer-auth-form"
        noValidate
      >
        <div className="customer-auth-fields">
          <div className="customer-auth-field">
            <label
              className="customer-auth-label"
              htmlFor="clothing-signup-first-name"
            >
              First name
            </label>
            <input
              id="clothing-signup-first-name"
              className={inputClassName("firstName")}
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="First name"
              autoComplete="given-name"
              aria-invalid={Boolean(errors.firstName)}
              required
            />
            {errors.firstName && (
              <span className="customer-auth-field-error">
                {errors.firstName}
              </span>
            )}
          </div>

          <div className="customer-auth-field">
            <label
              className="customer-auth-label"
              htmlFor="clothing-signup-last-name"
            >
              Last name
            </label>
            <input
              id="clothing-signup-last-name"
              className={inputClassName("lastName")}
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Last name"
              autoComplete="family-name"
              aria-invalid={Boolean(errors.lastName)}
              required
            />
            {errors.lastName && (
              <span className="customer-auth-field-error">
                {errors.lastName}
              </span>
            )}
          </div>

          <div className="customer-auth-field">
            <label
              className="customer-auth-label"
              htmlFor="clothing-signup-email"
            >
              Email address
            </label>
            <input
              id="clothing-signup-email"
              className={inputClassName("email")}
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="name@example.com"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              required
            />
            {errors.email && (
              <span className="customer-auth-field-error">{errors.email}</span>
            )}
          </div>

          <div className="customer-auth-field">
            <label
              className="customer-auth-label"
              htmlFor="clothing-signup-phone"
            >
              Phone number
            </label>
            <input
              id="clothing-signup-phone"
              className={inputClassName("phone")}
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Phone number"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
              required
            />
            {errors.phone && (
              <span className="customer-auth-field-error">{errors.phone}</span>
            )}
          </div>

          <div className="customer-auth-field">
            <label
              className="customer-auth-label"
              htmlFor="clothing-signup-password"
            >
              Password
            </label>
            <div className="customer-auth-password-wrap">
              <input
                id="clothing-signup-password"
                className={inputClassName("password")}
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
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
            {errors.password && (
              <span className="customer-auth-field-error">
                {errors.password}
              </span>
            )}
          </div>

          <div className="customer-auth-field">
            <label
              className="customer-auth-label"
              htmlFor="clothing-signup-confirm-password"
            >
              Confirm password
            </label>
            <div className="customer-auth-password-wrap">
              <input
                id="clothing-signup-confirm-password"
                className={inputClassName("confirmPassword")}
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.confirmPassword)}
                required
              />
              <button
                type="button"
                className="customer-auth-password-toggle"
                onClick={() =>
                  setShowConfirmPassword((visible) => !visible)
                }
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
            {errors.confirmPassword && (
              <span className="customer-auth-field-error">
                {errors.confirmPassword}
              </span>
            )}
          </div>
        </div>

        <div>
          <label className="customer-auth-terms">
            <input
              type="checkbox"
              checked={agreeToTerms}
              onChange={(event) => {
                setAgreeToTerms(event.target.checked);
                if (event.target.checked) {
                  setErrors((previous) => ({ ...previous, terms: "" }));
                }
              }}
              aria-invalid={Boolean(errors.terms)}
            />
            <span>
              I agree to the{" "}
              <Link to="/terms" className="customer-auth-link">
                Terms &amp; Conditions
              </Link>{" "}
              and{" "}
              <Link to="/privacy" className="customer-auth-link">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.terms && (
            <span className="customer-auth-field-error">{errors.terms}</span>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="customer-auth-submit"
          style={{
            display: "flex",
            backgroundColor: "#d74347",
            color: "#fff",
            minHeight: "48px",
            width: "100%",
          }}
        >
          <span>{loading ? "Creating account..." : "Create account"}</span>
          {!loading && <ArrowRight size={17} aria-hidden="true" />}
          {loading && (
            <span className="customer-auth-spinner" aria-hidden="true" />
          )}
        </button>
      </form>

      <p className="customer-auth-footer">
        Already have an account?
        <Link
          to="/clothing-user/login"
          className="customer-login-signup-link"
        >
          Sign in
        </Link>
      </p>
    </CustomerAuthFrame>
  );
};

export default ClothingSignup;
