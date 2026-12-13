// src/pages/ClothingProductDetail.jsx
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useCart } from "../context/ClothingCartContext";
import { toast } from "react-toastify";
import ClothingFooter from "../ClothingComponents/ClothingFooter";
import ClothingSocialBar from "../ClothingComponents/ClothingSocialBar";
import "./ClothingProductDetail.css";
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ClothingProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInCart, getCartItemQuantity } = useCart();
  const imageRef = useRef(null);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState("description");
  const [addingToCart, setAddingToCart] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showFullscreen, setShowFullscreen] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({
    rating: 5,
    comment: "",
    name: "",
  });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [error, setError] = useState(null);
  const [isZooming, setIsZooming] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    fetchProduct();
  }, [slug]);

  useEffect(() => {
    if (product && product.colors && activeImageIndex < product.colors.length) {
      const colorObj = product.colors[activeImageIndex];
      const colorName = colorObj?.name || colorObj;
      if (colorName) {
        setSelectedColor(colorName);
      }
    }
  }, [activeImageIndex, product]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      setError(null);
      let response;
      try {
        response = await axios.get(
          `${API_BASE_URL}/api/clothingproducts/slug/${slug}`,
        );
      } catch {
        response = await axios.get(
          `${API_BASE_URL}/api/clothingproducts/${slug}`,
        );
      }
      if (response.data.success && response.data.product) {
        setProduct(response.data.product);
        if (response.data.product.sizes?.length > 0) {
          const avail = response.data.product.sizes.find(
            (s) => s && s.stock > 0,
          );
          setSelectedSize(
            avail?.size || response.data.product.sizes[0]?.size || "",
          );
        }
        if (response.data.product.colors?.length > 0) {
          setSelectedColor(response.data.product.colors[0]?.name || "");
        }
        fetchRelatedProducts();
        fetchReviews();
      } else {
        setError("Product not found");
      }
    } catch {
      setError("Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  const handleMouseMove = (e) => {
    if (!imageRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    setZoomPosition({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const fetchRelatedProducts = async () => {
    try {
      const r = await axios.get(`${API_BASE_URL}/api/clothingproducts?limit=4`);
      if (r.data.success) setRelatedProducts(r.data.products || []);
    } catch {}
  };

  const fetchReviews = () => {
    setReviews([
      {
        id: 1,
        name: "Sarah Johnson",
        rating: 5,
        comment:
          "Absolutely love this! The quality is exceptional and fits perfectly.",
        date: "2024-01-15",
        verified: true,
        helpful: 24,
      },
      {
        id: 2,
        name: "Mike Chen",
        rating: 4,
        comment: "Great product, fast shipping. The material is good quality.",
        date: "2024-01-10",
        verified: true,
        helpful: 18,
      },
    ]);
  };

  const handleAddToCart = async () => {
    if (!selectedSize || !selectedColor) {
      toast.error("Please select size and color");
      return;
    }
    setAddingToCart(true);
    try {
      const price = 0;
      const result = await addToCart(
        product._id,
        quantity,
        selectedSize,
        selectedColor,
        price,
      );
      if (result.success) {
        toast.success(`${product.title} added to cart!`);
        window.dispatchEvent(new CustomEvent("cartUpdated"));
      } else {
        toast.error(result.message || "Failed to add item to cart");
      }
    } catch {
      toast.error("Failed to add item to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    if (!selectedSize || !selectedColor) {
      toast.error("Please select size and color");
      return;
    }
    setAddingToCart(true);
    try {
      const price = 0;
      const result = await addToCart(
        product._id,
        quantity,
        selectedSize,
        selectedColor,
        price,
      );
      if (result.success) navigate("/clothing-cart");
      else toast.error(result.message || "Failed");
    } catch {
      toast.error("Failed");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!newReview.name || !newReview.comment) {
      toast.error("Please fill all fields");
      return;
    }
    setReviews([
      {
        id: reviews.length + 1,
        ...newReview,
        date: new Date().toISOString().split("T")[0],
        verified: false,
        helpful: 0,
      },
      ...reviews,
    ]);
    setNewReview({ rating: 5, comment: "", name: "" });
    setShowReviewForm(false);
    toast.success("Thank you for your review!");
  };

  const handleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    toast.success(
      isWishlisted ? "Removed from wishlist" : "Added to wishlist ❤️",
    );
  };

  const getAvailableStock = () => {
    if (!product || !selectedSize) return 0;
    const s = product.sizes?.find((s) => s && s.size === selectedSize);
    return s ? s.stock || 0 : 0;
  };

  const calculateDiscount = () => {
    if (!product?.comparePrice) return 0;
    return Math.round(
      ((product.comparePrice - product.price) / product.comparePrice) * 100,
    );
  };

  const calculateAverageRating = () => {
    if (!reviews.length) return 0;
    return (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(
      1,
    );
  };

  const getImageUrl = (img) => {
    if (!img) return "/placeholder-image.jpg";
    return img.startsWith("http") ? img : `${API_BASE_URL}/${img}`;
  };

  const prevImage = () =>
    setActiveImageIndex((i) => (i - 1 + allImages.length) % allImages.length);
  const nextImage = () =>
    setActiveImageIndex((i) => (i + 1) % allImages.length);

  if (loading)
    return (
      <div className="pd-loading">
        <div className="pd-spinner"></div>
        <p>Loading...</p>
      </div>
    );

  if (error || !product)
    return (
      <div className="pd-error">
        <h2>Product Not Found</h2>
        <p>The product you're looking for doesn't exist.</p>
        <button onClick={() => navigate("/clothing")} className="pd-btn-cart">
          Continue Shopping
        </button>
      </div>
    );

  const allImages = [
    product.images?.main,
    ...(product.images?.gallery || []),
  ].filter(Boolean);
  const avgRating = calculateAverageRating();
  const discount = calculateDiscount();
  const itemInCart = isInCart(product?._id, selectedSize, selectedColor);
  const stock = getAvailableStock();

  return (
    <>
      <ClothingSocialBar />

      <div className="pd-page">
        {/* ── Breadcrumb ── */}
        <div className="pd-breadcrumb">
          <div className="pd-container">
            <span onClick={() => navigate("/")} className="pd-bc-link">
              Home
            </span>
            <span className="pd-bc-sep">›</span>
            <span
              onClick={() => navigate("/clothing-shop")}
              className="pd-bc-link"
            >
              Women
            </span>
            <span className="pd-bc-sep">›</span>
            <span className="pd-bc-current">{product.title}</span>
          </div>
          <div className="pd-breadcrumb-nav">
            <button className="pd-nav-arrow">‹</button>
            <button className="pd-grid-toggle">⊞</button>
            <button className="pd-nav-arrow">›</button>
          </div>
        </div>

        {/* ── Main Product Grid ── */}
        <div className="pd-main">
          <div className="pd-container">
            <div className="pd-grid">
              {/* Left: Thumbnails + Main Image */}
              <div className="pd-gallery">
                {/* Vertical thumbnails */}
                <div className="pd-thumbs">
                  {allImages.map((img, i) => (
                    <div
                      key={i}
                      className={`pd-thumb ${activeImageIndex === i ? "active" : ""}`}
                      onClick={() => setActiveImageIndex(i)}
                    >
                      <img
                        src={getImageUrl(img)}
                        alt={`${product.title} ${i + 1}`}
                        onError={(e) =>
                          (e.target.src = "/placeholder-image.jpg")
                        }
                      />
                    </div>
                  ))}
                </div>

                {/* Main Image */}
                <div className="pd-main-image-wrap">
                  <div
                    className="pd-main-image"
                    ref={imageRef}
                    onMouseMove={handleMouseMove}
                    onMouseEnter={() =>
                      window.innerWidth >= 1024 && setIsZooming(true)
                    }
                    onMouseLeave={() => setIsZooming(false)}
                  >
                    <img
                      src={getImageUrl(allImages[activeImageIndex])}
                      alt={product.title}
                      onClick={() => setShowFullscreen(true)}
                      onError={(e) => (e.target.src = "/placeholder-image.jpg")}
                      style={
                        isZooming
                          ? {
                              transform: `scale(2)`,
                              transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                              transition: "transform 0.05s ease-out",
                            }
                          : {
                              transform: "scale(1)",
                              transition: "transform 0.3s ease",
                            }
                      }
                    />
                    {discount > 0 && (
                      <span className="pd-discount-badge">-{discount}%</span>
                    )}
                    <button
                      className="pd-fullscreen-btn"
                      onClick={() => setShowFullscreen(true)}
                    >
                      ⛶
                    </button>
                  </div>

                  {/* Prev / Next arrows */}
                  {allImages.length > 1 && (
                    <>
                      <button
                        className="pd-arrow pd-arrow-left"
                        onClick={prevImage}
                      >
                        ‹
                      </button>
                      <button
                        className="pd-arrow pd-arrow-right"
                        onClick={nextImage}
                      >
                        ›
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Right: Product Info */}
              <div className="pd-info">
                {/* Brand + Rating Row */}
                <div className="pd-brand-row">
                  <span className="pd-brand">
                    Brand:{" "}
                    <a href="#" className="pd-brand-link">
                      {product.brand || "BLITZLY SPORTS"}
                    </a>
                  </span>
                </div>

                {/* Title */}
                <h1 className="pd-title">{product.title}</h1>

                {/* In Stock Badge */}
                <div className="pd-stock-badge-row">
                  {stock > 0 ? (
                    <span className="pd-badge-instock">In Stock</span>
                  ) : (
                    <span className="pd-badge-outstock">Out of Stock</span>
                  )}
                </div>

                {/* Price */}
                <div className="pd-price-row">
                  <span className="pd-price">$0.00</span>
                  {product.comparePrice && (
                    <span className="pd-price-compare">
                      ${product.comparePrice.toFixed(2)}
                    </span>
                  )}
                  {discount > 0 && (
                    <span className="pd-price-save">
                      Save $0.00
                    </span>
                  )}
                </div>

                {/* Urgency */}

                <div className="pd-divider"></div>

                {/* Color Selection */}
                {product.colors && product.colors.length > 0 && (
                  <div className="pd-option-group">
                    <div className="pd-option-label">
                      Color: <strong>{selectedColor}</strong>
                    </div>
                    <div className="pd-color-options">
                      {product.colors.map((c, colorIndex) => {
                        const name = c.name || c;
                        const hex = c.hexCode || c;
                        return (
                          <button
                            key={name}
                            className={`pd-color-btn ${selectedColor === name ? "active" : ""}`}
                            onClick={() => {
                              setSelectedColor(name);
                              if (colorIndex < allImages.length) {
                                setActiveImageIndex(colorIndex);
                              }
                            }}
                            title={name}
                          >
                            <span
                              className="pd-color-swatch"
                              style={{ backgroundColor: hex }}
                            ></span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Size Selection */}
                {product.sizes && product.sizes.length > 0 && (
                  <div className="pd-option-group">
                    <div className="pd-option-label-row">
                      <span>
                        Size: <strong>{selectedSize}</strong>
                      </span>
                      <button
                        className="pd-size-guide-link"
                        onClick={() => setShowSizeGuide(true)}
                      >
                        Find your size
                      </button>
                    </div>
                    <div className="pd-size-options">
                      {product.sizes.map((s) => {
                        const size = s.size || s;
                        const inStock = (s.stock || 0) > 0;
                        return (
                          <button
                            key={size}
                            className={`pd-size-btn ${selectedSize === size ? "active" : ""} ${!inStock ? "out" : ""}`}
                            onClick={() => inStock && setSelectedSize(size)}
                            disabled={!inStock}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quantity + Add to Cart */}
                <div className="pd-option-group">
                  <div className="pd-option-label">Quantity:</div>
                  <div className="pd-cart-row">
                    <div className="pd-qty">
                      <button
                        className="pd-qty-btn"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        value={quantity}
                        min="1"
                        max={stock}
                        onChange={(e) =>
                          setQuantity(
                            Math.min(
                              Math.max(1, parseInt(e.target.value) || 1),
                              stock,
                            ),
                          )
                        }
                      />
                      <button
                        className="pd-qty-btn"
                        onClick={() =>
                          setQuantity(Math.min(stock, quantity + 1))
                        }
                        disabled={quantity >= stock}
                      >
                        +
                      </button>
                    </div>

                    <button
                      className="pd-btn-cart"
                      onClick={handleAddToCart}
                      disabled={
                        addingToCart ||
                        !selectedSize ||
                        !selectedColor ||
                        stock === 0
                      }
                    >
                      {addingToCart
                        ? "Adding..."
                        : itemInCart
                          ? `Add More — $0.00`
                          : `Add to cart — $0.00`}
                    </button>

                    <button
                      className="pd-wishlist-btn"
                      onClick={handleWishlist}
                      title="Wishlist"
                    >
                      {isWishlisted ? "♥" : "♡"}
                    </button>

                    <button className="pd-close-btn" title="Dismiss">
                      ✕
                    </button>
                  </div>
                </div>

                {/* Buy Now */}
                <button
                  className="pd-btn-buynow"
                  onClick={handleBuyNow}
                  disabled={
                    addingToCart ||
                    !selectedSize ||
                    !selectedColor ||
                    stock === 0
                  }
                >
                  BUY IT NOW ↗
                </button>

                {/* Utility Row */}
                <div className="pd-utility-row">
                  <button className="pd-util-btn">🎨 Compare color</button>
                  <button className="pd-util-btn">💬 Ask a question</button>
                  <button className="pd-util-btn">
                    🚚 Delivery &amp; Return
                  </button>
                  <button className="pd-util-btn">🔗 Share</button>
                </div>

                {/* Delivery Info Cards */}
                <div className="pd-delivery-cards">
                  <div className="pd-delivery-card">
                    <div className="pd-delivery-icon">📦</div>
                    <p>
                      Estimate delivery times: <strong>12–26 days</strong>{" "}
                      (International), <strong>3–6 days</strong> (United
                      States).
                    </p>
                  </div>
                  <div className="pd-delivery-card">
                    <div className="pd-delivery-icon">🔄</div>
                    <p>
                      Return within <strong>30 days</strong> of purchase. Duties
                      &amp; taxes are non-refundable.
                    </p>
                  </div>
                </div>

                {/* Payment Icons */}
                <div className="pd-payment-row">
                  <span className="pd-guarantee">
                    🛡 Guarantee Safe Checkout
                  </span>
                  <div className="pd-payment-icons">
                    <span className="pd-pay-icon pd-pay-visa">VISA</span>
                    <span className="pd-pay-icon pd-pay-paypal">PayPal</span>
                    <span className="pd-pay-icon pd-pay-mc">MC</span>
                    <span className="pd-pay-icon pd-pay-amex">AMEX</span>
                    <span className="pd-pay-icon pd-pay-diners">Diners</span>
                  </div>
                </div>

                {/* Key Features */}
              </div>
            </div>
          </div>
        </div>

        {/* ── Tabs Section ── */}
        <div className="pd-tabs-section">
          <div className="pd-container">
            <div className="pd-tabs">
              {[
                { key: "description", label: "Description" },
                { key: "additional", label: "Additional Information" },
                { key: "key features", label: "Key Features" },
                { key: "reviews", label: `Reviews (${reviews.length})` },
                { key: "shipping", label: "Return Policies" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  className={`pd-tab ${activeTab === tab.key ? "active" : ""}`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="pd-tab-content">
              {/* Description */}
              {activeTab === "description" && (
                <div className="pd-tab-panel">
                  <p className="pd-tab-intro">
                    {product.description ||
                      "Premium quality product crafted with attention to detail and modern style."}
                  </p>
                </div>
              )}

              {/* Additional Info */}
              {activeTab === "additional" && (
                <div className="pd-tab-panel">
                  <table className="pd-info-table">
                    <tbody>
                      {product.material && (
                        <tr>
                          <th>Material</th>
                          <td>{product.material}</td>
                        </tr>
                      )}
                      <tr>
                        <th>Care Instructions</th>
                        <td>Machine wash cold, tumble dry low</td>
                      </tr>
                      {selectedSize && (
                        <tr>
                          <th>Selected Size</th>
                          <td>{selectedSize}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
              {activeTab === "key features" && (
                <div className="pd-tab-panel">
                  <table className="pd-info-table">
                    <tbody>
                      <div className="pd-tab-two-col">
                        <div className="pd-key-features">
                          <h5 className="pd-feature-heading">Key Features</h5>

                          {product.features && product.features.length > 0 && (
                            <ul className="pd-feature-list">
                              {product.features.map((feature, index) => (
                                <li
                                  key={index}
                                  className="pd-feature-list-item"
                                >
                                  {feature}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </tbody>
                  </table>
                </div>
              )}

              {/* Reviews */}
              {activeTab === "reviews" && (
                <div className="pd-tab-panel">
                  <div className="pd-reviews-top">
                    <div className="pd-reviews-summary">
                      <div className="pd-rating-big">{avgRating}</div>
                      <div className="pd-stars">
                        {[...Array(5)].map((_, i) => (
                          <span
                            key={i}
                            className={
                              i < Math.floor(avgRating) ? "star filled" : "star"
                            }
                          >
                            ★
                          </span>
                        ))}
                      </div>
                      <span>Based on {reviews.length} reviews</span>
                    </div>
                    <button
                      className="pd-write-review-btn"
                      onClick={() => setShowReviewForm(!showReviewForm)}
                    >
                      Write a Review
                    </button>
                  </div>

                  {showReviewForm && (
                    <form
                      onSubmit={handleReviewSubmit}
                      className="pd-review-form"
                    >
                      <h4>Write Your Review</h4>
                      <div className="pd-form-group">
                        <label>Your Name</label>
                        <input
                          type="text"
                          value={newReview.name}
                          onChange={(e) =>
                            setNewReview({ ...newReview, name: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div className="pd-form-group">
                        <label>Rating</label>
                        <div className="pd-star-input">
                          {[...Array(5)].map((_, i) => (
                            <button
                              type="button"
                              key={i}
                              className={`pd-star-btn ${i < newReview.rating ? "active" : ""}`}
                              onClick={() =>
                                setNewReview({ ...newReview, rating: i + 1 })
                              }
                            >
                              ★
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="pd-form-group">
                        <label>Your Review</label>
                        <textarea
                          rows="4"
                          value={newReview.comment}
                          onChange={(e) =>
                            setNewReview({
                              ...newReview,
                              comment: e.target.value,
                            })
                          }
                          required
                        ></textarea>
                      </div>
                      <div className="pd-form-actions">
                        <button type="submit" className="pd-btn-cart">
                          Submit Review
                        </button>
                        <button
                          type="button"
                          className="pd-btn-outline"
                          onClick={() => setShowReviewForm(false)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="pd-reviews-list">
                    {reviews.map((rv) => (
                      <div key={rv.id} className="pd-review-item">
                        <div className="pd-review-avatar">
                          {rv.name.charAt(0)}
                        </div>
                        <div className="pd-review-body">
                          <div className="pd-review-meta">
                            <strong>{rv.name}</strong>
                            {rv.verified && (
                              <span className="pd-verified">✓ Verified</span>
                            )}
                            <span className="pd-review-date">
                              {new Date(rv.date).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="pd-stars">
                            {[...Array(5)].map((_, i) => (
                              <span
                                key={i}
                                className={
                                  i < rv.rating ? "star filled" : "star"
                                }
                              >
                                ★
                              </span>
                            ))}
                          </div>
                          <p>{rv.comment}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Shipping */}
              {activeTab === "shipping" && (
                <div className="pd-tab-panel">
                  <h3>Shipping Information</h3>
                  <p>
                    We offer multiple shipping options to ensure you receive
                    your order quickly and conveniently.
                  </p>
                  <div className="pd-shipping-option">
                    <strong>Standard Delivery (3–5 business days)</strong>
                    <span>Free for orders above $100</span>
                  </div>
                  <div className="pd-shipping-option">
                    <strong>Express Delivery (1–2 business days)</strong>
                    <span>$15</span>
                  </div>
                  <h3 style={{ marginTop: "2rem" }}>Returns &amp; Exchanges</h3>
                  <p>
                    We accept returns within 30 days of delivery. Items must be
                    unworn with original tags attached.
                  </p>
                  <ul className="pd-returns-list">
                    <li>Easy return process</li>
                    <li>Free return shipping</li>
                    <li>Refunds processed within 5–7 business days</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Related Products ── */}
        {relatedProducts.length > 0 && (
          <div className="pd-related">
            <div className="pd-container">
              <h2 className="pd-related-title">Related products</h2>
              <div className="pd-related-grid">
                {relatedProducts.map((rp) => {
                  const rpDiscount = rp.comparePrice
                    ? Math.round(
                        ((rp.comparePrice - rp.price) / rp.comparePrice) * 100,
                      )
                    : 0;
                  return (
                    <div
                      key={rp._id}
                      className="pd-related-card"
                      onClick={() =>
                        navigate(`/clothing-product/${rp.slug || rp._id}`)
                      }
                    >
                      <div className="pd-related-img">
                        {rpDiscount > 0 && (
                          <span className="pd-related-badge">
                            -{rpDiscount}%
                          </span>
                        )}
                        <img
                          src={getImageUrl(rp.images?.main)}
                          alt={rp.title}
                          onError={(e) =>
                            (e.target.src = "/placeholder-image.jpg")
                          }
                        />
                        <div className="pd-related-overlay">
                          <button className="pd-related-quick-btn">
                            Quick view
                          </button>
                        </div>
                      </div>
                      <div className="pd-related-info">
                        <div className="pd-stars pd-related-stars">
                          {[...Array(5)].map((_, i) => (
                            <span
                              key={i}
                              className={i < 4 ? "star filled" : "star"}
                            >
                              ★
                            </span>
                          ))}
                          <span className="pd-related-review-ct">(1)</span>
                        </div>
                        <h4 className="pd-related-name">{rp.title}</h4>
                        <div className="pd-related-price-row">
                          {rp.comparePrice ? (
                            <>
                              <span className="pd-related-price">
                                ${rp.price?.toFixed(2)} — $
                                {rp.comparePrice?.toFixed(2)}
                              </span>
                            </>
                          ) : (
                            <span className="pd-related-price">
                              ${rp.price?.toFixed(2)}
                            </span>
                          )}
                        </div>
                        {rp.colors && rp.colors.length > 0 && (
                          <div className="pd-related-colors">
                            {rp.colors.slice(0, 4).map((c, ci) => (
                              <span
                                key={ci}
                                className="pd-related-color-dot"
                                style={{ backgroundColor: c.hexCode || c }}
                              ></span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── Fullscreen Modal ── */}
        {showFullscreen && (
          <div
            className="pd-fullscreen"
            onClick={() => setShowFullscreen(false)}
          >
            <button className="pd-fullscreen-close">✕</button>
            <img
              src={getImageUrl(allImages[activeImageIndex])}
              alt={product.title}
            />
          </div>
        )}

        {/* ── Size Guide Modal ── */}
        {showSizeGuide && (
          <div
            className="pd-modal-overlay"
            onClick={() => setShowSizeGuide(false)}
          >
            <div className="pd-modal" onClick={(e) => e.stopPropagation()}>
              <div className="pd-modal-header">
                <h3>Size Guide</h3>
                <button onClick={() => setShowSizeGuide(false)}>✕</button>
              </div>
              <div className="pd-modal-body">
                <table className="pd-size-table">
                  <thead>
                    <tr>
                      <th>Size</th>
                      <th>Chest (in)</th>
                      <th>Waist (in)</th>
                      <th>Length (in)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["XS", "32–34", "26–28", "26"],
                      ["S", "34–36", "28–30", "27"],
                      ["M", "36–38", "30–32", "28"],
                      ["L", "38–40", "32–34", "29"],
                      ["XL", "40–42", "34–36", "30"],
                      ["XXL", "42–44", "36–38", "31"],
                    ].map(([s, ...r]) => (
                      <tr key={s}>
                        <td>{s}</td>
                        {r.map((v, i) => (
                          <td key={i}>{v}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <ClothingFooter />
      </div>
    </>
  );
};

export default ClothingProductDetail;
