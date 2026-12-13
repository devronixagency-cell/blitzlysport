import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const Cart = () => {
  const navigate = useNavigate();
  const { cart, loading, updateCartItem, removeFromCart } = useCart();
  const [updatingItems, setUpdatingItems] = useState({});
  const [promoCode, setPromoCode] = useState("");
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [isPromoApplied, setIsPromoApplied] = useState(false);

  const getImageUrl = (item) => {
    try {
      if (!item || !item.product || !item.product.images) return null;
      const mainImage = item.product.images.main;
      if (!mainImage) return null;

      if (typeof mainImage === "object" && mainImage.url) return mainImage.url;

      if (typeof mainImage === "string") {
        if (mainImage.startsWith("http://") || mainImage.startsWith("https://"))
          return mainImage;
        if (
          mainImage.includes("cloudinary.com") ||
          mainImage.includes("res.cloudinary.com")
        ) {
          return mainImage.startsWith("//") ? `https:${mainImage}` : mainImage;
        }
        if (mainImage.startsWith("uploads/")) {
          return `${process.env.NODE_ENV === "production" ? `${API_BASE_URL}` : "http://localhost:5001"}/${mainImage}`;
        }
        return `${process.env.NODE_ENV === "production" ? `${API_BASE_URL}` : "http://localhost:5001"}/uploads/products/${mainImage}`;
      }
      return null;
    } catch (error) {
      console.error("Error getting image URL:", error);
      return null;
    }
  };

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    setUpdatingItems((prev) => ({ ...prev, [itemId]: true }));
    const result = await updateCartItem(itemId, newQuantity);
    setUpdatingItems((prev) => ({ ...prev, [itemId]: false }));

    if (!result.success) {
      showNotification(result.message, "error");
    }
  };

  const handleRemoveItem = async (itemId) => {
    if (window.confirm("Remove this item from your cart?")) {
      const result = await removeFromCart(itemId);
      if (!result.success) {
        showNotification(result.message, "error");
      }
    }
  };

  const handlePromoCode = () => {
    const validCodes = { SAVE10: 10, WELCOME20: 20, SUMMER15: 15 };
    if (validCodes[promoCode.toUpperCase()]) {
      setPromoDiscount(validCodes[promoCode.toUpperCase()]);
      setIsPromoApplied(true);
      showNotification(
        `Promo applied: ${validCodes[promoCode.toUpperCase()]}% off`,
        "success",
      );
    } else {
      showNotification("Invalid promo code", "error");
    }
  };

  const removePromoCode = () => {
    setPromoCode("");
    setPromoDiscount(0);
    setIsPromoApplied(false);
    showNotification("Promo code removed", "success");
  };

  const showNotification = (message, type) => {
    const notification = document.createElement("div");
    notification.style.cssText = `
      position: fixed;
      top: 100px;
      right: 24px;
      z-index: 10000;
      padding: 16px 24px;
      background: ${type === "success" ? "#000000" : "#ffffff"};
      color: ${type === "success" ? "#ffffff" : "#000000"};
      border: 1px solid #000000;
      font-family: 'Syne', sans-serif;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-size: 12px;
      box-shadow: 4px 4px 0px rgba(0,0,0,0.1);
      animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    `;
    notification.innerHTML = `
      <div style="display: flex; align-items: center; gap: 16px;">
        <span>${type === "success" ? "✓" : "✕"}</span>
        <span>${message}</span>
      </div>
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
      if (notification.parentElement) {
        notification.style.opacity = "0";
        notification.style.transition = "opacity 0.3s ease";
        setTimeout(() => notification.remove(), 300);
      }
    }, 4000);
  };

  const handleCheckout = () => navigate("/checkout");

  const calculatePromoDiscount = () => (cart.totalPrice * promoDiscount) / 100;

  const calculateTotal = () => 0;

  if (loading) {
    return (
      <div className="cart-loading-container">
        <div className="cart-spinner"></div>
        <p>INITIALIZING SECURE CART...</p>
      </div>
    );
  }

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&display=swap');

          * {
            box-sizing: border-box;
          }

          .cart-page-wrapper {
            min-height: 100vh;
            background-color: #ffffff;
            font-family: 'Syne', sans-serif;
            color: #000000;
            padding: clamp(80px, 10vw, 140px) clamp(20px, 4vw, 40px) clamp(60px, 8vw, 100px);
          }

          .cart-container {
            max-width: 1600px; /* Scales beautifully on XXXLarge monitors */
            margin: 0 auto;
          }

          /* Loading State */
          .cart-loading-container {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-family: 'Syne', sans-serif;
            background: #ffffff;
          }
          .cart-spinner {
            width: 40px;
            height: 40px;
            border: 2px solid #E5E7EB;
            border-top: 2px solid #000000;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 24px;
          }
          @keyframes spin { 100% { transform: rotate(360deg); } }
          @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }

          /* Header */
          .cart-header {
            margin-bottom: clamp(40px, 6vw, 64px);
            border-bottom: 1px solid #000000;
            padding-bottom: 24px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            flex-wrap: wrap;
            gap: 16px;
          }

          .cart-title {
            font-size: clamp(2.5rem, 5vw, 4rem);
            font-weight: 800;
            letter-spacing: -0.03em;
            line-height: 1;
            text-transform: uppercase;
          }

          .cart-meta {
            font-size: clamp(14px, 1.5vw, 16px);
            font-weight: 600;
            color: #6B7280;
            text-transform: uppercase;
            letter-spacing: 1px;
          }

          /* Empty Cart */
          .empty-cart-state {
            text-align: center;
            padding: clamp(60px, 10vw, 120px) 20px;
          }
          
          .empty-cart-title {
            font-size: clamp(2rem, 3vw, 3rem);
            font-weight: 800;
            text-transform: uppercase;
            margin-bottom: 16px;
          }

          .empty-cart-desc {
            color: #6B7280;
            font-size: clamp(16px, 1.5vw, 18px);
            margin-bottom: 40px;
          }

          .btn-primary {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 16px 32px;
            background: #000000;
            color: #ffffff;
            text-decoration: none;
            font-size: 14px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 2px;
            border: 1px solid #000000;
            transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            cursor: pointer;
          }
          .btn-primary:hover {
            background: #ffffff;
            color: #000000;
          }

          /* Cart Layout Grid */
          .cart-grid {
            display: grid;
            grid-template-columns: 1fr 450px;
            gap: clamp(40px, 6vw, 80px);
            align-items: start;
          }

          /* Items List */
          .cart-items-list {
            display: flex;
            flex-direction: column;
            border-top: 1px solid #E5E7EB;
          }

          .cart-item {
            display: grid;
            grid-template-columns: 120px 1fr auto;
            gap: 24px;
            padding: 32px 0;
            border-bottom: 1px solid #E5E7EB;
            align-items: center;
          }

          .item-image-wrapper {
            width: 120px;
            height: 150px;
            background: #F3F4F6;
          }

          .item-image-wrapper img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .item-placeholder {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            color: #9CA3AF;
            text-transform: uppercase;
            letter-spacing: 1px;
          }

          .item-details {
            display: flex;
            flex-direction: column;
            gap: 8px;
          }

          .item-title {
            font-size: clamp(16px, 1.5vw, 20px);
            font-weight: 700;
            text-transform: uppercase;
            line-height: 1.3;
          }

          .item-sku {
            font-size: 12px;
            color: #6B7280;
            letter-spacing: 1px;
            text-transform: uppercase;
          }

          .item-variants {
            display: flex;
            gap: 12px;
            margin-top: 4px;
          }

          .variant-tag {
            font-size: 12px;
            font-weight: 600;
            background: #F3F4F6;
            padding: 4px 10px;
            color: #000000;
          }

          .item-actions-panel {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 16px;
          }

          .item-price {
            font-size: clamp(18px, 1.5vw, 24px);
            font-weight: 800;
          }

          .quantity-wrapper {
            display: flex;
            align-items: center;
            border: 1px solid #000000;
            height: 40px;
          }

          .qty-btn {
            width: 40px;
            height: 100%;
            background: transparent;
            border: none;
            font-family: 'Syne', sans-serif;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.2s;
          }
          .qty-btn:hover:not(:disabled) {
            background: #F3F4F6;
          }
          .qty-btn:disabled {
            opacity: 0.3;
            cursor: not-allowed;
          }

          .qty-display {
            width: 40px;
            text-align: center;
            font-size: 14px;
            font-weight: 700;
            border-left: 1px solid #000000;
            border-right: 1px solid #000000;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .remove-item-btn {
            background: none;
            border: none;
            color: #6B7280;
            font-family: 'Syne', sans-serif;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 1px;
            text-transform: uppercase;
            cursor: pointer;
            text-decoration: underline;
            transition: color 0.2s;
          }
          .remove-item-btn:hover {
            color: #EF4444;
          }

          /* Summary Panel */
          .summary-panel {
            background: #FAFAFA;
            border: 1px solid #E5E7EB;
            padding: clamp(32px, 4vw, 48px);
            position: sticky;
            top: 120px;
          }

          .summary-title {
            font-size: 20px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 32px;
            padding-bottom: 16px;
            border-bottom: 1px solid #D1D5DB;
          }

          .promo-box {
            margin-bottom: 32px;
          }

          .promo-input-row {
            display: flex;
          }

          .promo-input {
            flex: 1;
            padding: 14px 16px;
            border: 1px solid #000000;
            border-right: none;
            font-family: 'Syne', sans-serif;
            font-size: 13px;
            outline: none;
            background: #ffffff;
          }
          
          .promo-apply-btn {
            background: #000000;
            color: #ffffff;
            border: 1px solid #000000;
            padding: 0 24px;
            font-family: 'Syne', sans-serif;
            font-weight: 700;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 1px;
            cursor: pointer;
            transition: all 0.2s;
          }
          .promo-apply-btn:hover {
            background: #333333;
          }

          .active-promo {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 16px;
            background: #ffffff;
            border: 1px dashed #10B981;
            font-size: 13px;
            font-weight: 600;
            color: #10B981;
          }

          .summary-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 16px;
            font-size: 14px;
            font-weight: 500;
            color: #4B5563;
          }

          .summary-total {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 24px;
            padding-top: 24px;
            border-top: 2px solid #000000;
            font-size: clamp(20px, 2vw, 24px);
            font-weight: 800;
            color: #000000;
          }

          .shipping-notice {
            margin-top: 24px;
            padding: 16px;
            background: #ffffff;
            border: 1px solid #E5E7EB;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 1px;
            text-align: center;
          }

          .btn-checkout {
            width: 100%;
            margin-top: 32px;
            padding: 20px;
            font-size: 15px;
          }

          /* =========================================
             RESPONSIVE BREAKPOINTS
          ========================================= */
          @media (max-width: 1200px) {
            .cart-grid {
              grid-template-columns: 1fr 380px;
              gap: 40px;
            }
          }

          @media (max-width: 991px) {
            .cart-grid {
              grid-template-columns: 1fr;
            }
            .summary-panel {
              position: static;
              max-width: none;
            }
          }

          @media (max-width: 575px) {
            .cart-item {
              grid-template-columns: 100px 1fr;
              padding: 24px 0;
            }
            .item-image-wrapper {
              width: 100px;
              height: 120px;
            }
            .item-actions-panel {
              grid-column: 1 / -1;
              flex-direction: row;
              justify-content: space-between;
              align-items: center;
              margin-top: 16px;
              padding-top: 16px;
              border-top: 1px dashed #E5E7EB;
            }
            .item-price {
              order: 1;
            }
            .quantity-wrapper {
              order: 2;
            }
          }
        `}
      </style>

      <div className="cart-page-wrapper">
        <div className="cart-container">
          <div className="cart-header">
            <h1 className="cart-title">Your Cart</h1>
            <span className="cart-meta">
              {cart.totalItems} {cart.totalItems === 1 ? "Item" : "Items"}
            </span>
          </div>

          {!cart.items || cart.items.length === 0 ? (
            <div className="empty-cart-state">
              <h2 className="empty-cart-title">Cart is empty</h2>
              <p className="empty-cart-desc">
                Curate your collection by exploring our professional gear.
              </p>
              <Link to="/products" className="btn-primary">
                View Equipment
              </Link>
            </div>
          ) : (
            <div className="cart-grid">
              {/* Left Column: Items List */}
              <div className="cart-items-list">
                {cart.items.map((item) => {
                  const imageUrl = getImageUrl(item);
                  return (
                    <div key={item._id} className="cart-item">
                      <div className="item-image-wrapper">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={item.product?.title || "Product"}
                          />
                        ) : (
                          <div className="item-placeholder">No Image</div>
                        )}
                      </div>

                      <div className="item-details">
                        <h3 className="item-title">
                          {item.product?.title || "Product"}
                        </h3>
                        <span className="item-sku">
                          SKU:{" "}
                          {item.product?.sku ||
                            item.product?._id?.slice(-8) ||
                            "N/A"}
                        </span>
                        <div className="item-variants">
                          {item.size && (
                            <span className="variant-tag">{item.size}</span>
                          )}
                          {item.color && (
                            <span className="variant-tag">{item.color}</span>
                          )}
                        </div>
                      </div>

                      <div className="item-actions-panel">
                        <div className="item-price">
                          $0.00
                        </div>

                        <div className="quantity-wrapper">
                          <button
                            className="qty-btn"
                            onClick={() =>
                              handleQuantityChange(item._id, item.quantity - 1)
                            }
                            disabled={
                              item.quantity <= 1 || updatingItems[item._id]
                            }
                          >
                            -
                          </button>
                          <div className="qty-display">
                            {updatingItems[item._id] ? "..." : item.quantity}
                          </div>
                          <button
                            className="qty-btn"
                            onClick={() =>
                              handleQuantityChange(item._id, item.quantity + 1)
                            }
                            disabled={updatingItems[item._id]}
                          >
                            +
                          </button>
                        </div>

                        <button
                          className="remove-item-btn"
                          onClick={() => handleRemoveItem(item._id)}
                          disabled={updatingItems[item._id]}
                        >
                          {updatingItems[item._id] ? "Removing" : "Remove"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Column: Summary Panel */}
              <div className="summary-panel">
                <h3 className="summary-title">Order Summary</h3>

                <div className="promo-box">
                  {!isPromoApplied ? (
                    <div className="promo-input-row">
                      <input
                        type="text"
                        placeholder="Voucher Code"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        className="promo-input"
                      />
                      <button
                        onClick={handlePromoCode}
                        className="promo-apply-btn"
                      >
                        Apply
                      </button>
                    </div>
                  ) : (
                    <div className="active-promo">
                      <span>{promoCode.toUpperCase()} APPLIED</span>
                      <button
                        onClick={removePromoCode}
                        className="remove-item-btn"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>$0.00</span>
                </div>

                {promoDiscount > 0 && (
                  <div className="summary-row" style={{ color: "#10B981" }}>
                    <span>Discount ({promoDiscount}%)</span>
                    <span>-${calculatePromoDiscount().toFixed(2)}</span>
                  </div>
                )}

                <div className="summary-row">
                  <span>Shipping</span>
                  <span>
                    COMPLIMENTARY
                  </span>
                </div>

                <div className="summary-row">
                  <span>Estimated Tax</span>
                  <span>
                    $0.00
                  </span>
                </div>

                <div className="summary-total">
                  <span>Total</span>
                  <span>${calculateTotal().toFixed(2)}</span>
                </div>

                {cart.totalPrice < 100 && (
                  <div className="shipping-notice">
                    Add $100 for free shipping
                  </div>
                )}

                <button
                  className="btn-primary btn-checkout"
                  onClick={handleCheckout}
                >
                  Proceed to Secure Checkout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Cart;
