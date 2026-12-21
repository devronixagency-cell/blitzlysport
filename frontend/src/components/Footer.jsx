import React from "react";
import "./Footer.css";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="main-footer">
      <div className="main-footer-container">
        {/* Top Section with Logo and Newsletter */}
        <div className="main-footer-top">
          <div className="main-footer-brand">
            <img
              src="/assets/img/logo/logo.png"
              alt="Logo" style={{width:100, height:100}}
              className="main-footer-logo"
            />
            <p className="main-footer-tagline" style={{ color: "white" }}>
              Your premier destination for quality products and exceptional
              service.
            </p>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="main-footer-content">
          <div className="main-footer-section">
            <h4 style={{ color: "white" }}>Quick Links</h4>
            <ul>
              <li>
                <Link to="/home">Home</Link>
              </li>
              <li>
                <Link to="/shop">All Products</Link>
              </li>
              <li>
                <Link to="/products/men/jackets">Men's Jackets</Link>
              </li>
            </ul>
          </div>

          <div className="main-footer-section">
            <h4 style={{ color: "white" }}>Categories</h4>
            <ul>
              <li>
                <Link to="/products/riding-jackets/riding-jacket">Riding Jackets</Link>
              </li>
              <li>
                <Link to="/products/riding-suit/riding-suit">Riding Suits</Link>
              </li>
              <li>
                <Link to="/products/riding-gloves/riding-gloves">Riding Gloves</Link>
              </li>
            </ul>
          </div>

          <div className="main-footer-section">
            <h4 style={{ color: "white" }}>About</h4>
            <ul>
              <li>
                <Link to="/about">About Us</Link>
              </li>
              <li>
                <Link to="/history">History</Link>
              </li>
              <li>
                <Link to="/faq">Faq</Link>
              </li>
            </ul>
          </div>

          <div className="main-footer-section">
            <h4 style={{ color: "white" }}>Connect With Us</h4>
            <div className="main-contact-info">
              <p style={{ color: "white" }}>📧 info@blitzlysport.com</p>
              <p style={{ color: "white" }}>📞 0092 302 072 2000</p>
              <p style={{ color: "white" }}>
                📍 Eiman Abad Road Habib Pura Sialkot
              </p>
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="main-payment-section">
          <h4>We Accept</h4>
          <div className="main-payment-methods">
            <div className="main-payment-card">VISA</div>
            <div className="main-payment-card">MC</div>
            <div className="main-payment-card">AMEX</div>
            <div className="main-payment-card">PAYPAL</div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="main-footer-bottom">
          <div className="main-footer-bottom-content">
            <p style={{ color: "white" }}>
              &copy; 2024 BLITZLY. All rights reserved.
            </p>
            <p style={{ color: "white", marginTop: "6px", fontSize: "13px" }}>
              Developed by{" "}
              <a
                href="https://wa.me/923707389010"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: "white",
                  fontWeight: "600",
                  textDecoration: "none",

                  paddingBottom: "1px",
                  transition: "color 0.2s ease",
                }}
                onMouseEnter={(e) => (e.target.style.color = "white")}
                onMouseLeave={(e) => (e.target.style.color = "white")}
              >
                MUHAMMAD USMAN
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
