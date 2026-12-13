import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, MailCheck, ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/ClothingAuthContext";
import CustomerAuthFrame from "./CustomerAuthFrame";

const ClothingOTPVerification = () => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timeLeft, setTimeLeft] = useState(300);
  const [canResend, setCanResend] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  const inputRefs = useRef([]);
  const { verifyEmail, resendOTP, loading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email;
  const message = location.state?.message;

  useEffect(() => {
    if (!email) {
      navigate("/clothing-user/login");
    }
  }, [email, navigate]);

  useEffect(() => {
    clearError();
  }, [clearError]);

  useEffect(() => {
    if (timeLeft <= 0) {
      setCanResend(true);
      return undefined;
    }

    const timer = setTimeout(() => setTimeLeft((remaining) => remaining - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft]);

  const handleOtpChange = (index, value) => {
    if (!/^[0-9]?$/.test(value)) return;

    const nextOtp = [...otp];
    nextOtp[index] = value;
    setOtp(nextOtp);

    if (value && index < nextOtp.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (error) clearError();
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();
    const pastedData = event.clipboardData.getData("text").slice(0, 6);
    if (!/^\d+$/.test(pastedData)) return;

    const nextOtp = pastedData.split("").concat(Array(6 - pastedData.length).fill(""));
    setOtp(nextOtp);

    const nextEmptyIndex = nextOtp.findIndex((digit) => !digit);
    inputRefs.current[nextEmptyIndex === -1 ? 5 : nextEmptyIndex]?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || loading) return;

    const otpString = otp.join("");
    if (otpString.length !== 6) return;

    setIsSubmitting(true);
    try {
      const result = await verifyEmail(email, otpString);
      if (result.success) {
        navigate("/clothing-user/dashboard", {
          state: { message: "Email verified successfully!" },
        });
      } else if (result.message?.includes("Server error")) {
        setCanResend(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOTP = async () => {
    if (!canResend || resendLoading) return;

    setResendLoading(true);
    setResendMessage("");
    try {
      const result = await resendOTP(email, "email_verification");
      if (result.success) {
        setTimeLeft(300);
        setCanResend(false);
        setOtp(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
      } else {
        setResendMessage(result.message || "Unable to resend the code.");
      }
    } finally {
      setResendLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  if (!email) return null;

  return (
    <CustomerAuthFrame
      clothing
      brandTag="Performance division"
      brandKicker="One last step"
      brandTitle="Verify your email. Get back out there."
      brandDescription="Confirm your email address to finish setting up your BLITZLY Sports account."
    >
      <header className="customer-auth-header">
        <span className="customer-auth-icon">
          <MailCheck size={20} aria-hidden="true" />
        </span>
        <p className="customer-auth-kicker">Email verification</p>
        <h1 className="customer-auth-title">Check your inbox</h1>
        <p className="customer-auth-description">
          Enter the 6-digit code sent to
        </p>
        <p className="customer-auth-email">{email}</p>
      </header>

      {message && (
        <div className="customer-auth-alert" role="status">
          {message}
        </div>
      )}
      {error && (
        <div className="customer-auth-alert" role="alert">
          {error}
        </div>
      )}
      {resendMessage && (
        <div className="customer-auth-alert" role="alert">
          {resendMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="customer-auth-form">
        <div
          className="customer-auth-otp-inputs"
          role="group"
          aria-label="Email verification code"
        >
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(element) => {
                inputRefs.current[index] = element;
              }}
              className="customer-auth-otp-input"
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              value={digit}
              onChange={(event) => handleOtpChange(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={handlePaste}
              aria-label={`Digit ${index + 1}`}
            />
          ))}
        </div>

        <p className="customer-auth-timer" aria-live="polite">
          {canResend
            ? "Your code has expired. Request a new one to continue."
            : `Your code expires in ${formatTime(timeLeft)}`}
        </p>

        <button
          className="customer-auth-submit"
          type="submit"
          disabled={loading || isSubmitting || otp.join("").length < 6}
        >
          <span>
            {loading || isSubmitting ? "Verifying..." : "Verify email"}
          </span>
          {!loading && !isSubmitting && (
            <ArrowRight size={17} aria-hidden="true" />
          )}
          {(loading || isSubmitting) && (
            <span className="customer-auth-spinner" aria-hidden="true" />
          )}
        </button>
      </form>

      <div className="customer-auth-resend">
        <span>Didn&apos;t receive the code?</span>
        <button
          className="customer-auth-resend-button"
          type="button"
          onClick={handleResendOTP}
          disabled={!canResend || resendLoading}
        >
          {resendLoading ? "Sending..." : "Resend code"}
        </button>
      </div>

      <p className="customer-auth-help">
        <ShieldCheck size={15} aria-hidden="true" />
        Check your spam folder if the message is not in your inbox.
      </p>

      <p className="customer-auth-footer">
        Wrong email?
        <Link
          to="/clothing-user/login"
          className="customer-login-signup-link"
        >
          Back to sign in
        </Link>
      </p>
    </CustomerAuthFrame>
  );
};

export default ClothingOTPVerification;
