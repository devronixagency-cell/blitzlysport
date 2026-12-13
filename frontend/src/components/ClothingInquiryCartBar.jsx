import React from "react";
import { ArrowRight, ShoppingCart } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "../context/ClothingCartContext";
import "./InquiryCartBar.css";

const ClothingInquiryCartBar = () => {
  const { cart, loading } = useCart();
  const { pathname } = useLocation();
  const itemCount = (cart?.items || []).reduce(
    (total, item) => total + (Number(item.quantity) || 1),
    0,
  );
  const hidden =
    !pathname.startsWith("/clothing") ||
    pathname === "/clothing-contact" ||
    pathname === "/clothing-cart" ||
    pathname === "/clothing-checkout" ||
    pathname.startsWith("/clothing-order-confirmation/") ||
    pathname.startsWith("/clothing-user/") ||
    pathname.startsWith("/clothing-admin");

  if (loading || itemCount === 0 || hidden) return null;

  return (
    <aside
      className="inquiry-cart-bar"
      aria-label="Clothing products added to your inquiry"
    >
      <div className="inquiry-cart-bar-summary">
        <span className="inquiry-cart-bar-icon">
          <ShoppingCart size={19} aria-hidden="true" />
        </span>
        <span className="inquiry-cart-bar-copy">
          <strong aria-live="polite">
            {itemCount} {itemCount === 1 ? "item" : "items"} added
          </strong>
          <small>
            Keep browsing, or review your products when you&apos;re ready.
          </small>
        </span>
      </div>
      <div className="inquiry-cart-bar-actions">
        <Link className="inquiry-cart-bar-contact" to="/clothing-contact">
          Go to contact form <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
};

export default ClothingInquiryCartBar;
