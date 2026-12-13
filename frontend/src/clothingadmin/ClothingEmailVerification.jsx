import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminAuth.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ClothingEmailVerification = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get("token");

      if (!token) {
        setStatus("error");
        setMessage("Invalid verification link");
        return;
      }

      try {
        const response = await axios.post(
          `${API_BASE_URL}/api/admin/verify-email`,
          {
            token,
          },
        );

        setStatus("success");
        setMessage(response.data.message);

        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate("/admin/login");
        }, 3000);
      } catch (err) {
        setStatus("error");
        setMessage(err.response?.data?.message || "Verification failed");
      }
    };

    verifyEmail();
  }, [searchParams, navigate]);

  return (
    <div className="auth-container">
      <div className="auth-card verification-card">
        {status === "verifying" && (
          <>
            <div className="spinner"></div>
            <h3>Verifying your email...</h3>
          </>
        )}

        {status === "success" && (
          <>
            <div className="success-icon">✓</div>
            <h3>Email Verified Successfully!</h3>
            <p>{message}</p>
            <p>Redirecting to login page...</p>
          </>
        )}

        {status === "error" && (
          <>
            <div className="error-icon">✗</div>
            <h3>Verification Failed</h3>
            <p>{message}</p>
            <a href="/admin/signup" className="submit-btn">
              Go to Signup
            </a>
          </>
        )}
      </div>
    </div>
  );
};

export default ClothingEmailVerification;
