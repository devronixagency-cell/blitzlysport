import React from "react";
import { ArrowRight, ShoppingCart } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./InquiryCartBar.css";

const InquiryCartBar = () => {
  const { cart, initialized } = useCart();
  const { pathname } = useLocation();
  const itemCount = (cart?.items || []).reduce(
    (total, item) => total + (Number(item.quantity) || 1),
    0,
  );
  const hidden =
    pathname === "/contact" ||
    pathname === "/cart" ||
    pathname === "/checkout" ||
    pathname.startsWith("/order-confirmation/") ||
    pathname.startsWith("/user/") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/clothing");

  if (!initialized || itemCount === 0 || hidden) return null;

  return (
    <aside className="inquiry-cart-bar" aria-label="Products added to your inquiry">
      <div className="inquiry-cart-bar-summary">
        <span className="inquiry-cart-bar-icon">
          <ShoppingCart size={19} />
        </span>
        <span className="inquiry-cart-bar-copy">
          <strong aria-live="polite">
            {itemCount} {itemCount === 1 ? "item" : "items"} added
          </strong>
          <small>Keep browsing, or review your products when you&apos;re ready.</small>
        </span>
      </div>
      <div className="inquiry-cart-bar-actions">
        <Link className="inquiry-cart-bar-contact" to="/contact">
          Go to contact form <ArrowRight size={15} />
        </Link>
      </div>
    </aside>
  );
};

export default InquiryCartBar;
