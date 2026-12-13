import React, { useState } from "react";
import { ArrowRight, KeyRound, Mail } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import CustomerAuthFrame from "./CustomerAuthFrame";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const { forgotPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const result = await forgotPassword(email);

      if (result.success) {
        setMessage(result.message);
        setTimeout(() => {
          navigate("/user/reset-password", {
            state: { email },
          });
        }, 2000);
      } else {
        setError(result.message);
      }
    } catch (requestError) {
      console.error("Password reset request failed:", requestError);
      setError("Unable to send a reset code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomerAuthFrame
      brandTag="Official store"
      brandKicker="Account recovery"
      brandTitle="A secure return to your account."
      brandDescription="We’ll help you get back to your BLITZLY account with a secure reset code."
    >
      <header className="customer-auth-header">
        <span className="customer-auth-icon">
          <KeyRound size={20} aria-hidden="true" />
        </span>
        <p className="customer-auth-kicker">Password assistance</p>
        <h1 className="customer-auth-title">Forgot your password?</h1>
        <p className="customer-auth-description">
          Enter the email linked to your account and we’ll send you a reset
          code.
        </p>
      </header>

      {error && (
        <div className="customer-auth-alert" role="alert">
          {error}
        </div>
      )}
      {message && (
        <div className="customer-auth-alert" role="status">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="customer-auth-form">
        <div className="customer-auth-field">
          <label className="customer-auth-label" htmlFor="forgot-email">
            Email address
          </label>
          <div className="customer-login-input-wrap">
            <Mail
              className="customer-login-input-icon"
              size={17}
              aria-hidden="true"
            />
            <input
              id="forgot-email"
              className="customer-login-input"
              type="email"
              name="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              placeholder="Enter your email address"
              autoComplete="email"
              required
            />
          </div>
        </div>

        <button
          className="customer-auth-submit"
          type="submit"
          disabled={loading}
        >
          <span>{loading ? "Sending code..." : "Send reset code"}</span>
          {!loading && <ArrowRight size={17} aria-hidden="true" />}
          {loading && (
            <span className="customer-auth-spinner" aria-hidden="true" />
          )}
        </button>
      </form>

      <p className="customer-auth-footer">
        Remember your password?
        <Link to="/user/login" className="customer-login-signup-link">
          Back to sign in
        </Link>
      </p>
    </CustomerAuthFrame>
  );
};

export default ForgotPassword;
