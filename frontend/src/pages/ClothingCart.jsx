import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useCart } from "../context/ClothingCartContext";
import { toast } from "react-toastify";
import ClothingFooter from "../ClothingComponents/ClothingFooter";

// Fixed environment variable for Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ClothingCart = () => {
  const navigate = useNavigate();
  const { cart, loading, error, updateCartItem, removeFromCart, clearError } =
    useCart();
  const [updatingItems, setUpdatingItems] = useState({});
  const [promoCode, setPromoCode] = useState("");
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [isPromoApplied, setIsPromoApplied] = useState(false);

  useEffect(() => {
    if (error) {
      toast.error(error);
      clearError();
    }
  }, [error, clearError]);

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    setUpdatingItems((prev) => ({ ...prev, [itemId]: true }));
    const result = await updateCartItem(itemId, newQuantity);
    setUpdatingItems((prev) => ({ ...prev, [itemId]: false }));

    if (result.success) {
      toast.success("Cart updated successfully");
    } else {
      toast.error(result.message || "Failed to update cart");
    }
  };

  const handleRemoveItem = async (itemId) => {
    if (window.confirm("Are you sure you want to remove this item?")) {
      const result = await removeFromCart(itemId);
      if (result.success) {
        toast.success("Item removed from cart");
      } else {
        toast.error(result.message || "Failed to remove item");
      }
    }
  };

  const handlePromoCode = () => {
    const validCodes = {
      SAVE10: 10,
      WELCOME20: 20,
      SUMMER15: 15,
    };

    if (validCodes[promoCode.toUpperCase()]) {
      setPromoDiscount(validCodes[promoCode.toUpperCase()]);
      setIsPromoApplied(true);
      toast.success(
        `Promo code applied! ${validCodes[promoCode.toUpperCase()]}% off`,
      );
    } else {
      toast.error("Invalid promo code");
    }
  };

  const removePromoCode = () => {
    setPromoCode("");
    setPromoDiscount(0);
    setIsPromoApplied(false);
    toast.success("Promo code removed");
  };

  const handleCheckout = () => {
    navigate("/clothing-checkout");
  };

  const calculateShipping = () => {
    return 0;
  };

  const calculateTax = () => {
    return cart.totalPrice * 0.08;
  };

  const calculatePromoDiscount = () => {
    return (cart.totalPrice * promoDiscount) / 100;
  };

  const calculateTotal = () => {
    const subtotal = cart.totalPrice - calculatePromoDiscount();
    return subtotal + calculateShipping() + subtotal * 0.08;
  };

  const getImageUrl = (item) => {
    if (!item.product?.images?.main) return "/placeholder-image.jpg";

    const imageUrl = item.product.images.main;

    if (imageUrl.startsWith("http")) {
      return imageUrl;
    } else if (imageUrl.startsWith("uploads/")) {
      return `${API_BASE_URL}/${imageUrl}`;
    } else {
      return `${API_BASE_URL}/uploads/products/${imageUrl}`;
    }
  };

  const styles = {
    cartContainer: {
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)",
      paddingTop: "120px",
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    },

    cartWrapper: {
      maxWidth: "1400px",
      margin: "0 auto",
      padding: "0 24px",
    },

    cartHeader: {
      textAlign: "center",
      marginBottom: "48px",
      position: "relative",
    },

    cartTitle: {
      fontSize: "3rem",
      fontWeight: "800",
      color: "#000000",
      marginBottom: "12px",
      background: "linear-gradient(135deg, #000000 0%, #333333 100%)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      backgroundClip: "text",
    },

    cartSubtitle: {
      fontSize: "1.2rem",
      color: "#666666",
      fontWeight: "500",
    },

    breadcrumb: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      marginBottom: "32px",
      fontSize: "0.95rem",
      color: "#666666",
      flexWrap: "wrap",
    },

    breadcrumbLink: {
      color: "#000000",
      textDecoration: "none",
      padding: "4px 8px",
      borderRadius: "6px",
      transition: "all 0.3s ease",
    },

    loadingContainer: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "50vh",
      color: "#000000",
    },

    loadingSpinner: {
      width: "60px",
      height: "60px",
      border: "4px solid #f3f3f3",
      borderTop: "4px solid #000000",
      borderRadius: "50%",
      animation: "spin 1s linear infinite",
      marginBottom: "24px",
    },

    loadingText: {
      fontSize: "1.2rem",
      fontWeight: "600",
    },

    emptyCart: {
      textAlign: "center",
      padding: "80px 24px",
      background: "#ffffff",
      borderRadius: "24px",
      boxShadow: "0 20px 60px rgba(0, 0, 0, 0.1)",
      maxWidth: "600px",
      margin: "0 auto",
    },

    emptyCartIcon: {
      fontSize: "5rem",
      marginBottom: "32px",
      opacity: "0.6",
    },

    emptyCartTitle: {
      fontSize: "2.5rem",
      fontWeight: "700",
      color: "#000000",
      marginBottom: "16px",
    },

    emptyCartText: {
      fontSize: "1.1rem",
      color: "#666666",
      marginBottom: "40px",
      lineHeight: "1.6",
    },

    continueShoppingBtn: {
      display: "inline-flex",
      alignItems: "center",
      gap: "12px",
      padding: "16px 32px",
      background: "linear-gradient(135deg, #000000 0%, #333333 100%)",
      color: "#ffffff",
      textDecoration: "none",
      borderRadius: "12px",
      fontWeight: "600",
      fontSize: "1.1rem",
      transition: "all 0.3s ease",
      boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
    },

    cartContent: {
      display: "grid",
      gridTemplateColumns: "1fr 400px",
      gap: "48px",
      alignItems: "flex-start",
    },

    cartItems: {
      display: "flex",
      flexDirection: "column",
      gap: "24px",
    },

    cartItem: {
      display: "flex",
      gap: "24px",
      padding: "32px",
      background: "#ffffff",
      borderRadius: "20px",
      boxShadow: "0 8px 32px rgba(0, 0, 0, 0.08)",
      border: "1px solid rgba(0, 0, 0, 0.05)",
      transition: "all 0.3s ease",
      position: "relative",
      overflow: "hidden",
    },

    cartItemHover: {
      transform: "translateY(-4px)",
      boxShadow: "0 16px 48px rgba(0, 0, 0, 0.12)",
    },

    itemImage: {
      width: "120px",
      height: "120px",
      borderRadius: "16px",
      overflow: "hidden",
      background: "#f8f9fa",
      flexShrink: 0,
      position: "relative",
    },

    itemImageImg: {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      transition: "transform 0.3s ease",
    },

    itemDetails: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      gap: "12px",
    },

    itemTitle: {
      fontSize: "1.3rem",
      fontWeight: "700",
      color: "#000000",
      marginBottom: "8px",
      lineHeight: "1.3",
    },

    itemSku: {
      fontSize: "0.85rem",
      color: "#999999",
      fontWeight: "500",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    },

    itemVariants: {
      display: "flex",
      gap: "16px",
      marginTop: "8px",
      flexWrap: "wrap",
    },

    variant: {
      padding: "6px 12px",
      background: "rgba(0, 0, 0, 0.08)",
      borderRadius: "20px",
      fontSize: "0.85rem",
      fontWeight: "600",
      color: "#333333",
    },

    itemPrice: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      marginTop: "12px",
      flexWrap: "wrap",
    },

    price: {
      fontSize: "1.5rem",
      fontWeight: "800",
      color: "#000000",
    },

    comparePrice: {
      fontSize: "1.2rem",
      color: "#999999",
      textDecoration: "line-through",
      fontWeight: "500",
    },

    itemActions: {
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-end",
      gap: "16px",
      minWidth: "140px",
    },

    quantityControls: {
      display: "flex",
      alignItems: "center",
      background: "#f8f9fa",
      borderRadius: "12px",
      border: "2px solid #e9ecef",
      overflow: "hidden",
      transition: "all 0.3s ease",
    },

    quantityBtn: {
      width: "44px",
      height: "44px",
      border: "none",
      background: "transparent",
      color: "#000000",
      fontSize: "1.2rem",
      fontWeight: "700",
      cursor: "pointer",
      transition: "all 0.3s ease",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },

    quantity: {
      width: "60px",
      height: "44px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: "700",
      fontSize: "1rem",
      borderLeft: "1px solid #e9ecef",
      borderRight: "1px solid #e9ecef",
    },

    itemTotal: {
      fontSize: "1.4rem",
      fontWeight: "800",
      color: "#000000",
    },

    removeBtn: {
      padding: "8px 16px",
      background: "transparent",
      border: "2px solid #dc3545",
      color: "#dc3545",
      borderRadius: "8px",
      fontSize: "0.9rem",
      fontWeight: "600",
      cursor: "pointer",
      transition: "all 0.3s ease",
      whiteSpace: "nowrap",
    },

    cartSummary: {
      position: "sticky",
      top: "160px",
    },

    summaryCard: {
      background: "#ffffff",
      borderRadius: "24px",
      padding: "32px",
      boxShadow: "0 20px 60px rgba(0, 0, 0, 0.1)",
      border: "1px solid rgba(0, 0, 0, 0.05)",
    },

    summaryTitle: {
      fontSize: "1.8rem",
      fontWeight: "800",
      color: "#000000",
      marginBottom: "32px",
      textAlign: "center",
    },

    promoSection: {
      marginBottom: "24px",
      padding: "20px",
      background: "linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)",
      borderRadius: "16px",
      border: "1px solid #dee2e6",
    },

    promoTitle: {
      fontSize: "1rem",
      fontWeight: "600",
      color: "#000000",
      marginBottom: "12px",
    },

    promoInputGroup: {
      display: "flex",
      gap: "8px",
      marginBottom: "8px",
    },

    promoInput: {
      flex: 1,
      padding: "12px 16px",
      border: "2px solid #e9ecef",
      borderRadius: "8px",
      fontSize: "0.95rem",
      fontWeight: "500",
      transition: "border-color 0.3s ease",
    },

    promoBtn: {
      padding: "12px 20px",
      background: "#000000",
      color: "#ffffff",
      border: "none",
      borderRadius: "8px",
      fontSize: "0.9rem",
      fontWeight: "600",
      cursor: "pointer",
      transition: "all 0.3s ease",
      whiteSpace: "nowrap",
    },

    promoApplied: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "8px 12px",
      background: "rgba(40, 167, 69, 0.1)",
      border: "1px solid #28a745",
      borderRadius: "8px",
      fontSize: "0.85rem",
      color: "#28a745",
      fontWeight: "500",
    },

    removePromoBtn: {
      background: "none",
      border: "none",
      color: "#dc3545",
      cursor: "pointer",
      fontSize: "0.8rem",
      fontWeight: "600",
    },

    summaryRow: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "16px 0",
      fontSize: "1rem",
      fontWeight: "500",
    },

    summaryRowTotal: {
      borderTop: "2px solid #000000",
      marginTop: "16px",
      paddingTop: "24px",
      fontSize: "1.3rem",
      fontWeight: "800",
      color: "#000000",
    },

    freeShippingNotice: {
      padding: "16px",
      background: "linear-gradient(135deg, #28a745 0%, #20c997 100%)",
      color: "#ffffff",
      borderRadius: "12px",
      textAlign: "center",
      margin: "20px 0",
      fontSize: "0.95rem",
      fontWeight: "600",
    },

    checkoutBtn: {
      width: "100%",
      padding: "18px 24px",
      background: "linear-gradient(135deg, #000000 0%, #333333 100%)",
      color: "#ffffff",
      border: "none",
      borderRadius: "14px",
      fontSize: "1.2rem",
      fontWeight: "700",
      cursor: "pointer",
      transition: "all 0.3s ease",
      marginBottom: "20px",
      boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
      position: "relative",
      overflow: "hidden",
    },

    continueShopping: {
      display: "block",
      textAlign: "center",
      color: "#666666",
      textDecoration: "none",
      fontSize: "1rem",
      fontWeight: "500",
      padding: "12px",
      borderRadius: "8px",
      transition: "all 0.3s ease",
    },

    securityBadges: {
      display: "flex",
      justifyContent: "center",
      gap: "16px",
      marginTop: "24px",
      paddingTop: "24px",
      borderTop: "1px solid #e9ecef",
      flexWrap: "wrap",
    },

    securityBadge: {
      display: "flex",
      alignItems: "center",
      gap: "6px",
      fontSize: "0.8rem",
      color: "#666666",
      fontWeight: "500",
    },
  };

  // Keyframes and responsive CSS
  const responsiveStyles = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    /* Large Desktops (1400px+) */
    @media (min-width: 1400px) {
      .cart-wrapper {
        padding: 0 48px !important;
      }
    }

    /* Desktop (1200px - 1399px) */
    @media (max-width: 1399px) {
      .cart-title {
        font-size: 2.8rem !important;
      }
      
      .cart-content {
        grid-template-columns: 1fr 380px !important;
        gap: 40px !important;
      }
    }

    /* Tablet Landscape (992px - 1199px) */
    @media (max-width: 1199px) {
      .cart-container {
        padding-top: 100px !important;
      }
      
      .cart-title {
        font-size: 2.5rem !important;
      }
      
      .cart-content {
        grid-template-columns: 1fr !important;
        gap: 32px !important;
      }
      
      .cart-summary {
        position: static !important;
      }
      
      .summary-card {
        max-width: 600px !important;
        margin: 0 auto !important;
      }
      
      .cart-item {
        padding: 24px !important;
      }
    }

    /* Tablet Portrait (768px - 991px) */
    @media (max-width: 991px) {
      .cart-container {
        padding-top: 90px !important;
      }
      
      .cart-wrapper {
        padding: 0 20px !important;
      }
      
      .cart-title {
        font-size: 2.2rem !important;
      }
      
      .cart-subtitle {
        font-size: 1.1rem !important;
      }
      
      .cart-header {
        margin-bottom: 36px !important;
      }
      
      .breadcrumb {
        font-size: 0.9rem !important;
        margin-bottom: 24px !important;
      }
      
      .cart-item {
        padding: 20px !important;
        gap: 20px !important;
      }
      
      .item-image {
        width: 100px !important;
        height: 100px !important;
      }
      
      .item-title {
        font-size: 1.2rem !important;
      }
      
      .price {
        font-size: 1.3rem !important;
      }
      
      .item-total {
        font-size: 1.2rem !important;
      }
      
      .summary-card {
        padding: 24px !important;
      }
      
      .summary-title {
        font-size: 1.6rem !important;
        margin-bottom: 24px !important;
      }
      
      .checkout-btn {
        font-size: 1.1rem !important;
        padding: 16px 20px !important;
      }
      
      .empty-cart {
        padding: 60px 20px !important;
      }
      
      .empty-cart-icon {
        font-size: 4rem !important;
      }
      
      .empty-cart-title {
        font-size: 2rem !important;
      }
    }

    /* Mobile Landscape (576px - 767px) */
    @media (max-width: 767px) {
      .cart-container {
        padding-top: 80px !important;
      }
      
      .cart-wrapper {
        padding: 0 16px !important;
      }
      
      .cart-title {
        font-size: 2rem !important;
        margin-bottom: 8px !important;
      }
      
      .cart-subtitle {
        font-size: 1rem !important;
      }
      
      .cart-header {
        margin-bottom: 28px !important;
      }
      
      .breadcrumb {
        font-size: 0.85rem !important;
        gap: 6px !important;
      }
      
      .cart-item {
        flex-direction: column !important;
        padding: 20px !important;
        gap: 16px !important;
      }
      
      .item-image {
        width: 100% !important;
        height: 200px !important;
        border-radius: 12px !important;
      }
      
      .item-title {
        font-size: 1.15rem !important;
      }
      
      .item-sku {
        font-size: 0.8rem !important;
      }
      
      .item-variants {
        gap: 12px !important;
      }
      
      .variant {
        padding: 5px 10px !important;
        font-size: 0.8rem !important;
      }
      
      .price {
        font-size: 1.25rem !important;
      }
      
      .compare-price {
        font-size: 1.1rem !important;
      }
      
      .item-actions {
        flex-direction: row !important;
        justify-content: space-between !important;
        align-items: center !important;
        width: 100% !important;
        min-width: auto !important;
        gap: 12px !important;
      }
      
      .quantity-controls {
        order: 1;
      }
      
      .item-total {
        order: 2;
        font-size: 1.15rem !important;
      }
      
      .remove-btn {
        order: 3;
        padding: 8px 12px !important;
        font-size: 0.85rem !important;
      }
      
      .quantity-btn {
        width: 40px !important;
        height: 40px !important;
        font-size: 1.1rem !important;
      }
      
      .quantity {
        width: 50px !important;
        height: 40px !important;
        font-size: 0.95rem !important;
      }
      
      .summary-card {
        padding: 20px !important;
        border-radius: 20px !important;
      }
      
      .summary-title {
        font-size: 1.5rem !important;
        margin-bottom: 20px !important;
      }
      
      .promo-section {
        padding: 16px !important;
      }
      
      .promo-input {
        padding: 10px 14px !important;
        font-size: 0.9rem !important;
      }
      
      .promo-btn {
        padding: 10px 16px !important;
        font-size: 0.85rem !important;
      }
      
      .summary-row {
        padding: 12px 0 !important;
        font-size: 0.95rem !important;
      }
      
      .summary-row-total {
        font-size: 1.2rem !important;
        padding-top: 20px !important;
      }
      
      .free-shipping-notice {
        padding: 14px !important;
        font-size: 0.9rem !important;
      }
      
      .checkout-btn {
        font-size: 1rem !important;
        padding: 16px 20px !important;
      }
      
      .continue-shopping {
        font-size: 0.95rem !important;
      }
      
      .security-badges {
        gap: 12px !important;
      }
      
      .security-badge {
        font-size: 0.75rem !important;
        gap: 4px !important;
      }
      
      .empty-cart {
        padding: 50px 16px !important;
        border-radius: 20px !important;
      }
      
      .empty-cart-icon {
        font-size: 3.5rem !important;
        margin-bottom: 24px !important;
      }
      
      .empty-cart-title {
        font-size: 1.8rem !important;
      }
      
      .empty-cart-text {
        font-size: 1rem !important;
        margin-bottom: 32px !important;
      }
      
      .continue-shopping-btn {
        padding: 14px 28px !important;
        font-size: 1rem !important;
        gap: 10px !important;
      }
    }

    /* Mobile Portrait (up to 575px) */
    @media (max-width: 575px) {
      .cart-container {
        padding-top: 70px !important;
      }
      
      .cart-wrapper {
        padding: 0 12px !important;
      }
      
      .cart-title {
        font-size: 1.75rem !important;
      }
      
      .cart-subtitle {
        font-size: 0.95rem !important;
      }
      
      .cart-header {
        margin-bottom: 24px !important;
      }
      
      .breadcrumb {
        font-size: 0.8rem !important;
      }
      
      .cart-items {
        gap: 16px !important;
      }
      
      .cart-item {
        padding: 16px !important;
        border-radius: 16px !important;
      }
      
      .item-image {
        height: 180px !important;
        border-radius: 12px !important;
      }
      
      .item-title {
        font-size: 1.1rem !important;
      }
      
      .item-variants {
        flex-wrap: wrap !important;
        gap: 8px !important;
      }
      
      .variant {
        padding: 4px 8px !important;
        font-size: 0.75rem !important;
      }
      
      .item-price {
        flex-wrap: wrap !important;
        gap: 8px !important;
      }
      
      .price {
        font-size: 1.2rem !important;
      }
      
      .compare-price {
        font-size: 1rem !important;
      }
      
      .item-actions {
        flex-wrap: wrap !important;
        gap: 10px !important;
      }
      
      .quantity-controls {
        flex: 1 1 auto !important;
      }
      
      .item-total {
        flex: 1 1 auto !important;
        text-align: center !important;
        font-size: 1.1rem !important;
      }
      
      .remove-btn {
        width: 100% !important;
        order: 4 !important;
      }
      
      .quantity-btn {
        width: 36px !important;
        height: 36px !important;
        font-size: 1rem !important;
      }
      
      .quantity {
        width: 45px !important;
        height: 36px !important;
        font-size: 0.9rem !important;
      }
      
      .summary-card {
        padding: 16px !important;
        border-radius: 16px !important;
      }
      
      .summary-title {
        font-size: 1.4rem !important;
        margin-bottom: 16px !important;
      }
      
      .promo-section {
        padding: 14px !important;
        border-radius: 12px !important;
      }
      
      .promo-title {
        font-size: 0.95rem !important;
      }
      
      .promo-input-group {
        flex-direction: column !important;
        gap: 8px !important;
      }
      
      .promo-input {
        width: 100% !important;
      }
      
      .promo-btn {
        width: 100% !important;
      }
      
      .summary-row {
        padding: 10px 0 !important;
        font-size: 0.9rem !important;
      }
      
      .summary-row-total {
        font-size: 1.15rem !important;
        padding-top: 16px !important;
      }
      
      .free-shipping-notice {
        padding: 12px !important;
        font-size: 0.85rem !important;
        margin: 16px 0 !important;
      }
      
      .checkout-btn {
        font-size: 0.95rem !important;
        padding: 14px 18px !important;
        border-radius: 12px !important;
      }
      
      .continue-shopping {
        font-size: 0.9rem !important;
      }
      
      .security-badges {
        flex-direction: column !important;
        gap: 8px !important;
        margin-top: 16px !important;
        padding-top: 16px !important;
      }
      
      .security-badge {
        font-size: 0.7rem !important;
      }
      
      .empty-cart {
        padding: 40px 12px !important;
      }
      
      .empty-cart-icon {
        font-size: 3rem !important;
        margin-bottom: 20px !important;
      }
      
      .empty-cart-title {
        font-size: 1.6rem !important;
        margin-bottom: 12px !important;
      }
      
      .empty-cart-text {
        font-size: 0.95rem !important;
        margin-bottom: 28px !important;
      }
      
      .continue-shopping-btn {
        padding: 12px 24px !important;
        font-size: 0.95rem !important;
      }
      
      .loading-spinner {
        width: 50px !important;
        height: 50px !important;
      }
      
      .loading-text {
        font-size: 1.1rem !important;
      }
    }

    /* Extra Small Devices (up to 375px) */
    @media (max-width: 375px) {
      .cart-title {
        font-size: 1.6rem !important;
      }
      
      .cart-subtitle {
        font-size: 0.9rem !important;
      }
      
      .item-title {
        font-size: 1.05rem !important;
      }
      
      .price {
        font-size: 1.15rem !important;
      }
      
      .summary-title {
        font-size: 1.3rem !important;
      }
      
      .checkout-btn {
        font-size: 0.9rem !important;
      }
      
      .empty-cart-title {
        font-size: 1.5rem !important;
      }
    }

    /* Landscape Orientation */
    @media (max-height: 600px) and (orientation: landscape) {
      .cart-container {
        padding-top: 60px !important;
      }
      
      .cart-header {
        margin-bottom: 20px !important;
      }
      
      .empty-cart {
        padding: 30px 20px !important;
      }
      
      .empty-cart-icon {
        font-size: 2.5rem !important;
        margin-bottom: 16px !important;
      }
    }
  `;

  if (loading && (!cart || cart.items.length === 0)) {
    return (
      <>
        <style>{responsiveStyles}</style>
        <div style={styles.cartContainer} className="cart-container">
          <div style={styles.cartWrapper} className="cart-wrapper">
            <div style={styles.loadingContainer} className="loading-container">
              <div
                style={styles.loadingSpinner}
                className="loading-spinner"
              ></div>
              <p style={styles.loadingText} className="loading-text">
                Loading your cart...
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{responsiveStyles}</style>
      <div style={styles.cartContainer} className="cart-container">
        <div style={styles.cartWrapper} className="cart-wrapper">
          {/* Breadcrumb */}
          <div style={styles.breadcrumb} className="breadcrumb">
            <Link to="/" style={styles.breadcrumbLink}>
              Home
            </Link>
            <span>›</span>
            <Link to="/clothing-shop" style={styles.breadcrumbLink}>
              Shop
            </Link>
            <span>›</span>
            <span>Shopping Cart</span>
          </div>

          {/* Cart Header */}
          <div style={styles.cartHeader} className="cart-header">
            <h1 style={styles.cartTitle} className="cart-title">
              Shopping Cart
            </h1>
            <p style={styles.cartSubtitle} className="cart-subtitle">
              {cart.totalItems} {cart.totalItems === 1 ? "item" : "items"} in
              your cart
            </p>
          </div>

          {!cart.items || cart.items.length === 0 ? (
            <div style={styles.emptyCart} className="empty-cart">
              <div style={styles.emptyCartIcon} className="empty-cart-icon">
                🛒
              </div>
              <h2 style={styles.emptyCartTitle} className="empty-cart-title">
                Your cart is empty
              </h2>
              <p style={styles.emptyCartText} className="empty-cart-text">
                Looks like you haven't added anything to your cart yet. Start
                shopping to fill it up!
              </p>
              <Link
                to="/clothing-shop"
                style={styles.continueShoppingBtn}
                className="continue-shopping-btn"
                onMouseEnter={(e) => {
                  e.target.style.transform = "translateY(-2px)";
                  e.target.style.boxShadow = "0 8px 25px rgba(0, 0, 0, 0.3)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = "translateY(0)";
                  e.target.style.boxShadow = "0 4px 15px rgba(0, 0, 0, 0.2)";
                }}
              >
                <span>🛍️</span>
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div style={styles.cartContent} className="cart-content">
              {/* Cart Items */}
              <div style={styles.cartItems} className="cart-items">
                {cart.items.map((item) => (
                  <div
                    key={item._id}
                    style={styles.cartItem}
                    className="cart-item"
                    onMouseEnter={(e) => {
                      Object.assign(
                        e.currentTarget.style,
                        styles.cartItemHover,
                      );
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow =
                        "0 8px 32px rgba(0, 0, 0, 0.08)";
                    }}
                  >
                    {/* Item Image */}
                    <div style={styles.itemImage} className="item-image">
                      <img
                        src={getImageUrl(item)}
                        alt={item.product?.title || "Product"}
                        style={styles.itemImageImg}
                        onError={(e) => {
                          e.target.src = "/placeholder-image.jpg";
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.transform = "scale(1.05)";
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.transform = "scale(1)";
                        }}
                      />
                    </div>

                    {/* Item Details */}
                    <div style={styles.itemDetails} className="item-details">
                      <h3 style={styles.itemTitle} className="item-title">
                        {item.product?.title || "Product"}
                      </h3>
                      <p style={styles.itemSku} className="item-sku">
                        SKU: {item.product?.sku || "N/A"}
                      </p>

                      <div
                        style={styles.itemVariants}
                        className="item-variants"
                      >
                        <span style={styles.variant} className="variant">
                          Size: {item.size}
                        </span>
                        <span style={styles.variant} className="variant">
                          Color: {item.color}
                        </span>
                      </div>

                      <div style={styles.itemPrice} className="item-price">
                        <span style={styles.price} className="price">
                          $0.00
                        </span>
                        {item.product?.comparePrice && (
                          <span
                            style={styles.comparePrice}
                            className="compare-price"
                          >
                            ${item.product.comparePrice.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Item Actions */}
                    <div style={styles.itemActions} className="item-actions">
                      <div
                        style={styles.quantityControls}
                        className="quantity-controls"
                      >
                        <button
                          style={styles.quantityBtn}
                          className="quantity-btn"
                          onClick={() =>
                            handleQuantityChange(item._id, item.quantity - 1)
                          }
                          disabled={
                            item.quantity <= 1 || updatingItems[item._id]
                          }
                          onMouseEnter={(e) => {
                            if (!e.target.disabled) {
                              e.target.style.background = "#000000";
                              e.target.style.color = "#ffffff";
                            }
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = "transparent";
                            e.target.style.color = "#000000";
                          }}
                        >
                          -
                        </button>
                        <span style={styles.quantity} className="quantity">
                          {updatingItems[item._id] ? "..." : item.quantity}
                        </span>
                        <button
                          style={styles.quantityBtn}
                          className="quantity-btn"
                          onClick={() =>
                            handleQuantityChange(item._id, item.quantity + 1)
                          }
                          disabled={updatingItems[item._id]}
                          onMouseEnter={(e) => {
                            if (!e.target.disabled) {
                              e.target.style.background = "#000000";
                              e.target.style.color = "#ffffff";
                            }
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = "transparent";
                            e.target.style.color = "#000000";
                          }}
                        >
                          +
                        </button>
                      </div>

                      <div style={styles.itemTotal} className="item-total">
                        $0.00
                      </div>

                      <button
                        style={styles.removeBtn}
                        className="remove-btn"
                        onClick={() => handleRemoveItem(item._id)}
                        disabled={updatingItems[item._id]}
                        onMouseEnter={(e) => {
                          e.target.style.background = "#dc3545";
                          e.target.style.color = "#ffffff";
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = "transparent";
                          e.target.style.color = "#dc3545";
                        }}
                      >
                        {updatingItems[item._id] ? "Removing..." : "🗑️ Remove"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Cart Summary */}
              <div style={styles.cartSummary} className="cart-summary">
                <div style={styles.summaryCard} className="summary-card">
                  <h3 style={styles.summaryTitle} className="summary-title">
                    Order Summary
                  </h3>

                  {/* Summary Rows */}
                  <div style={styles.summaryRow} className="summary-row">
                    <span>Subtotal ({cart.totalItems} items)</span>
                    <span>$0.00</span>
                  </div>

                  {promoDiscount > 0 && (
                    <div style={styles.summaryRow} className="summary-row">
                      <span>Promo Discount</span>
                      <span>-${calculatePromoDiscount().toFixed(2)}</span>
                    </div>
                  )}

                  <div style={styles.summaryRow} className="summary-row">
                    <span>Shipping</span>
                    <span>$0.00</span>
                  </div>

                  <div style={styles.summaryRow} className="summary-row">
                    <span>Tax (estimated)</span>
                    <span>$0.00</span>
                  </div>

                  <div
                    style={{ ...styles.summaryRow, ...styles.summaryRowTotal }}
                    className="summary-row summary-row-total"
                  >
                    <span>Total</span>
                    <span>$0.00</span>
                  </div>

                  {cart.totalPrice < 100 && (
                    <div
                      style={styles.freeShippingNotice}
                      className="free-shipping-notice"
                    >
                      <p>🚚 Add $0.00 more for FREE shipping!</p>
                    </div>
                  )}

                  <button
                    style={styles.checkoutBtn}
                    className="checkout-btn"
                    onClick={handleCheckout}
                    disabled={loading}
                    onMouseEnter={(e) => {
                      if (!e.target.disabled) {
                        e.target.style.transform = "translateY(-2px)";
                        e.target.style.boxShadow =
                          "0 12px 40px rgba(0, 0, 0, 0.3)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = "translateY(0)";
                      e.target.style.boxShadow =
                        "0 8px 32px rgba(0, 0, 0, 0.2)";
                    }}
                  >
                    {loading ? "⏳ Processing..." : "🔒 Proceed to Checkout"}
                  </button>

                  <Link
                    to="/clothing-shop"
                    style={styles.continueShopping}
                    className="continue-shopping"
                    onMouseEnter={(e) => {
                      e.target.style.background = "rgba(0, 0, 0, 0.05)";
                      e.target.style.color = "#000000";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = "transparent";
                      e.target.style.color = "#666666";
                    }}
                  >
                    ← Continue Shopping
                  </Link>

                  {/* Security Badges */}
                  <div
                    style={styles.securityBadges}
                    className="security-badges"
                  >
                    <div
                      style={styles.securityBadge}
                      className="security-badge"
                    >
                      <span>🔒</span>
                      <span>Secure Checkout</span>
                    </div>
                    <div
                      style={styles.securityBadge}
                      className="security-badge"
                    >
                      <span>📱</span>
                      <span>Mobile Friendly</span>
                    </div>
                    <div
                      style={styles.securityBadge}
                      className="security-badge"
                    >
                      <span>💳</span>
                      <span>Safe Payment</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        <ClothingFooter />
      </div>
    </>
  );
};

export default ClothingCart;
