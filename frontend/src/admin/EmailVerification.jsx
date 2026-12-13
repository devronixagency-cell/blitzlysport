import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import API_ENDPOINTS from "./config/api";

const EmailVerification = () => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [canResend, setCanResend] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const inputRefs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email;
  const initialMessage = location.state?.message;

  useEffect(() => {
    if (!email) {
      navigate("/admin/signup");
    }
  }, [email, navigate]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  const handleOtpChange = (index, value) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (error) setError("");
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);
    if (!/^\d+$/.test(pastedData)) return;

    const newOtp = pastedData
      .split("")
      .concat(Array(6 - pastedData.length).fill(""));
    setOtp(newOtp);

    const nextEmptyIndex = newOtp.findIndex((digit) => !digit);
    const focusIndex = nextEmptyIndex !== -1 ? nextEmptyIndex : 5;
    inputRefs.current[focusIndex]?.focus();
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (isSubmitting || otp.join("").length < 6) return;

    const otpString = otp.join("");
    setIsSubmitting(true);
    setError("");

    try {
      const response = await axios.post(API_ENDPOINTS.ADMIN_VERIFY_EMAIL, {
        email,
        otp: otpString,
      });

      if (response.data.success) {
        setSuccessMessage(
          "Email verified successfully! Redirecting to login...",
        );
        setTimeout(() => {
          navigate("/admin/login");
        }, 2000);
      }
    } catch (err) {
      console.error("Verification error:", err);
      setError(
        err.response?.data?.message || "Verification failed. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOTP = async () => {
    if (!canResend || resendLoading) return;

    setResendLoading(true);
    setError("");

    try {
      const response = await axios.post(API_ENDPOINTS.ADMIN_RESEND_OTP, {
        email,
      });
      if (response.data.success) {
        setTimeLeft(600);
        setCanResend(false);
        setOtp(["", "", "", "", "", ""]);
        inputRefs.current[0]?.focus();
        setSuccessMessage(
          "A new verification code has been sent to your email.",
        );
        setTimeout(() => setSuccessMessage(""), 5000);
      }
    } catch (err) {
      console.error("Resend error:", err);
      setError(
        err.response?.data?.message || "Failed to resend verification code.",
      );
    } finally {
      setResendLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!email) return null;

  return (
    <div style={styles.container}>
      <motion.div
        style={styles.card}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div style={styles.header}>
          <div style={styles.iconBox}>
            <svg
              style={styles.icon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 7.89a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h2 style={styles.title}>Admin Verification</h2>
          <p style={styles.subtitle}>Enter the 6-digit code sent to</p>
          <p style={styles.emailText}>{email}</p>
        </div>

        {error && (
          <motion.div
            style={styles.errorBox}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {error}
          </motion.div>
        )}

        {successMessage && (
          <motion.div
            style={styles.successBox}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {successMessage}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.otpGrid}>
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                style={{
                  ...styles.otpInput,
                  ...(digit ? styles.otpInputFilled : {}),
                  ...(error ? styles.otpInputError : {}),
                }}
                autoFocus={index === 0}
              />
            ))}
          </div>

          <div style={styles.timerBox}>
            {timeLeft > 0 ? (
              <p style={styles.timerText}>
                Code expires in:{" "}
                <span style={styles.time}>{formatTime(timeLeft)}</span>
              </p>
            ) : (
              <p style={styles.expiredText}>Code expired</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting || otp.join("").length < 6}
            style={{
              ...styles.submitBtn,
              ...(isSubmitting || otp.join("").length < 6
                ? styles.submitBtnDisabled
                : {}),
            }}
          >
            {isSubmitting ? "Verifying..." : "Verify & Continue"}
          </button>
        </form>

        <div style={styles.resendBox}>
          <p style={styles.resendText}>Didn't receive the code?</p>
          <button
            onClick={handleResendOTP}
            disabled={!canResend || resendLoading}
            style={{
              ...styles.resendBtn,
              ...(!canResend || resendLoading ? styles.resendBtnDisabled : {}),
            }}
          >
            {resendLoading ? "Sending..." : "Resend Code"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f3f4f6",
    padding: "20px",
  },
  card: {
    background: "#fff",
    padding: "40px",
    borderRadius: "16px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
    width: "100%",
    maxWidth: "450px",
    textAlign: "center",
  },
  header: {
    marginBottom: "30px",
  },
  iconBox: {
    width: "60px",
    height: "60px",
    background: "#eff6ff",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 20px",
  },
  icon: {
    width: "30px",
    height: "30px",
    color: "#007bff",
  },
  title: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#111827",
    marginBottom: "8px",
  },
  subtitle: {
    color: "#6b7280",
    fontSize: "14px",
    marginBottom: "4px",
  },
  emailText: {
    color: "#111827",
    fontWeight: "600",
    fontSize: "14px",
  },
  form: {
    marginBottom: "24px",
  },
  otpGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(6, 1fr)",
    gap: "10px",
    marginBottom: "20px",
  },
  otpInput: {
    width: "100%",
    height: "50px",
    border: "2px solid #e5e7eb",
    borderRadius: "8px",
    fontSize: "18px",
    fontWeight: "600",
    textAlign: "center",
    outline: "none",
    transition: "all 0.2s",
  },
  otpInputFilled: {
    borderColor: "#007bff",
    background: "#f0f7ff",
  },
  otpInputError: {
    borderColor: "#ef4444",
  },
  timerBox: {
    marginBottom: "24px",
  },
  timerText: {
    fontSize: "14px",
    color: "#6b7280",
  },
  time: {
    color: "#111827",
    fontWeight: "600",
  },
  expiredText: {
    color: "#ef4444",
    fontSize: "14px",
    fontWeight: "500",
  },
  submitBtn: {
    width: "100%",
    padding: "14px",
    background: "#111827",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  submitBtnDisabled: {
    background: "#9ca3af",
    cursor: "not-allowed",
  },
  errorBox: {
    background: "#fef2f2",
    color: "#dc2626",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "14px",
    marginBottom: "20px",
    border: "1px solid #fee2e2",
  },
  successBox: {
    background: "#f0fdf4",
    color: "#16a34a",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "14px",
    marginBottom: "20px",
    border: "1px solid #dcfce7",
  },
  resendBox: {
    borderTop: "1px solid #f3f4f6",
    paddingTop: "20px",
  },
  resendText: {
    fontSize: "13px",
    color: "#6b7280",
    marginBottom: "10px",
  },
  resendBtn: {
    background: "none",
    border: "2px solid #e5e7eb",
    color: "#111827",
    padding: "8px 16px",
    borderRadius: "8px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  resendBtnDisabled: {
    color: "#9ca3af",
    background: "#f9fafb",
    cursor: "not-allowed",
  },
};

export default EmailVerification;
