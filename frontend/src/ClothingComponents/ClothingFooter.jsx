import React from "react";
import "./ClothingFooter.css";
import { Link } from "react-router-dom";

const ClothingFooter = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Top Section - (Moved OUTSIDE the grid content) */}
        <div className="footer-top">
          <div className="footer-brand">
            <img
              src="/assets/img/logo/logo.png"
              alt="BLITZLY SPORTS"
              className="footer-logo"
            />
            <p className="footer-tagline">
              Your premier destination for high-performance gear, exceptional
              quality, and professional-grade apparel.
            </p>
          </div>
        </div>

        {/* Main Grid Content */}
        <div className="footer-content">
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li>
                <Link to="/clothing">Home</Link>
              </li>
              <li>
                <Link to="/clothing-about">About Us</Link>
              </li>
              <li>
                <Link to="/clothing-history">History</Link>
              </li>
              <li>
                <Link to="/clothing-shop">Best Selling</Link>
              </li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Men's Collection</h4>
            <ul>
              <li>
                <Link to="/clothing-products/men/tracksuits">Track Suits</Link>
              </li>
              <li>
                <Link to="/clothing-products/men/leather-jackets">
                  Leather Jackets
                </Link>
              </li>
              <li>
                <Link to="/clothing-products/women/hoodies">Hoodies</Link>
              </li>
              <li>
                <Link to="/clothing-products/men/jeans">T-Shirts</Link>
              </li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Women's Collection</h4>
            <ul>
              <li>
                <Link to="/clothing-products/women/leggings">Leggings</Link>
              </li>
              <li>
                <Link to="/clothing-products/women/sweat-shirts">
                  Sweat Shirts
                </Link>
              </li>
              <li>
                <Link to="/clothing-products/women/hoodies">Hoodies</Link>
              </li>
              <li>
                <Link to="/clothing-products/women/track-suits">
                  Track Suits
                </Link>
              </li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Connect With Us</h4>
            <div className="contact-info">
              <p>
                <span>Email</span> info@blitzlysport.com
              </p>
              <p>
                <span>Phone</span> 0092 302 072 2000
              </p>
              <p>
                <span>Location</span> Eiman Abad Road, Habib Pura, Sialkot
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <p>
              &copy; {new Date().getFullYear()} BLITZLY SPORTS. All rights
              reserved.
            </p>
            <p className="developer-credit">
              Developed by{" "}
              <a
                href="https://wa.me/923707389010"
                target="_blank"
                rel="noopener noreferrer"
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

export default ClothingFooter;
