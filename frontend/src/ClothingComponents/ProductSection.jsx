import React, { useEffect, useRef, useState } from "react";
import {
  ShoppingCart,
  Heart,
  Eye,
  Star,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/ClothingCartContext";
import { toast } from "react-toastify";
import axios from "axios";
import CLOTHING_API_ENDPOINTS from "../clothingadmin/config/clothingapi";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ProductSection = () => {
  const navigate = useNavigate();
  const { addToCart, isInCart, getCartItemQuantity } = useCart();

  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const productsRef = useRef(null);
  const ctaRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hoveredProduct, setHoveredProduct] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState({});
  const [addingToCart, setAddingToCart] = useState({});
  const [wishlist, setWishlist] = useState(new Set());

  useEffect(() => {
    fetchProducts();
    const savedWishlist = localStorage.getItem("wishlist");
    if (savedWishlist) {
      setWishlist(new Set(JSON.parse(savedWishlist)));
    }
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("clothingAdminToken");
      const config = { headers: {} };
      if (token) config.headers.Authorization = `Bearer ${token}`;
      const response = await axios.get(CLOTHING_API_ENDPOINTS.PRODUCTS, config);
      if (response.data.success) {
        const activeProducts = (response.data.products || []).filter(
          (p) => p.isActive !== false,
        );
        const sortedProducts = activeProducts.sort((a, b) => {
          if (a.isFeatured && !b.isFeatured) return -1;
          if (!a.isFeatured && b.isFeatured) return 1;
          if (a.isNewArrival && !b.isNewArrival) return -1;
          if (!a.isNewArrival && b.isNewArrival) return 1;
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
        setProducts(sortedProducts.slice(0, 8));
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setError("Failed to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // 360 Image Rotation on hover
  useEffect(() => {
    let interval;
    if (hoveredProduct) {
      const product = products.find((p) => p._id === hoveredProduct);
      if (product) {
        const allImages = getProductImages(product);
        if (allImages.length > 1) {
          interval = setInterval(() => {
            setCurrentImageIndex((prev) => ({
              ...prev,
              [hoveredProduct]:
                ((prev[hoveredProduct] || 0) + 1) % allImages.length,
            }));
          }, 600);
        }
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [hoveredProduct, products]);

  const handleProductHover = (productId, isEntering) => {
    if (isEntering) {
      setHoveredProduct(productId);
      setCurrentImageIndex((prev) => ({ ...prev, [productId]: 0 }));
    } else {
      setHoveredProduct(null);
      setCurrentImageIndex((prev) => ({ ...prev, [productId]: 0 }));
    }
  };

  useEffect(() => {
    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      const tl = window.gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          end: "bottom 20%",
          toggleActions: "play none none reverse",
        },
      });
      tl.fromTo(
        titleRef.current,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" },
      ).fromTo(
        subtitleRef.current,
        { opacity: 0, y: 25 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
        "-=0.3",
      );
      if (productsRef.current && productsRef.current.children.length > 0) {
        tl.fromTo(
          productsRef.current.children,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: "power2.out",
            stagger: 0.08,
          },
          "-=0.2",
        );
      }
      tl.fromTo(
        ctaRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
        "-=0.1",
      );
    }
  }, [loading, products]);

  const getProductImages = (product) => {
    const images = [];
    if (product.images?.main) {
      const mainImg = product.images.main.startsWith("http")
        ? product.images.main
        : `${API_BASE_URL}/${product.images.main}`;
      images.push(mainImg);
    }
    if (product.images?.gallery) {
      const galleryImages = product.images.gallery.map((img) =>
        img.startsWith("http") ? img : `${API_BASE_URL}/${img}`,
      );
      images.push(...galleryImages);
    }
    return images;
  };

  const getCurrentImage = (product) => {
    const images = getProductImages(product);
    if (images.length === 0) return null;
    const currentIndex = currentImageIndex[product._id] || 0;
    return images[currentIndex] || images[0];
  };

  const formatPrice = (price) => parseFloat(price).toFixed(2);

  const calculateDiscount = (price, comparePrice) => {
    if (!comparePrice || comparePrice <= price) return 0;
    return Math.round(((comparePrice - price) / comparePrice) * 100);
  };

  const generateStars = (rating = 4.5) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        size={12}
        style={{
          color: i < Math.floor(rating) ? "#f59e0b" : "#d1d5db",
          fill: i < Math.floor(rating) ? "#f59e0b" : "none",
        }}
      />
    ));
  };

  const handleAddToCart = async (e, product) => {
    e.stopPropagation();
    e.preventDefault();
    if (!product || !product._id) {
      toast.error("Product information not available");
      return;
    }
    if (
      !product.sizes ||
      !product.colors ||
      product.sizes.length === 0 ||
      product.colors.length === 0
    ) {
      handleQuickView(product);
      return;
    }
    const defaultSize =
      product.sizes.find((s) => s && s.stock > 0)?.size ||
      product.sizes[0]?.size;
    const defaultColor = product.colors[0]?.name;
    if (!defaultSize || !defaultColor) {
      toast.error("Product options not available");
      return;
    }
    setAddingToCart((prev) => ({ ...prev, [product._id]: true }));
    try {
      const price = product.salePrice || product.price;
      if (!price) {
        toast.error("Product price not available");
        return;
      }
      const result = await addToCart(
        product._id,
        1,
        defaultSize,
        defaultColor,
        price,
      );
      if (result.success) {
        toast.success(`${product.title} added to cart!`);
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent("cartUpdated"));
        }, 100);
      } else {
        toast.error(result.message || "Failed to add to cart");
      }
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error("Failed to add item to cart");
    } finally {
      setAddingToCart((prev) => ({ ...prev, [product._id]: false }));
    }
  };

  const handleQuickView = (product) => {
    if (product.slug) navigate(`/clothing-product/${product.slug}`);
    else navigate(`/clothing-product/${product._id}`);
  };

  const handleWishlist = (e, product) => {
    e.stopPropagation();
    e.preventDefault();
    const newWishlist = new Set(wishlist);
    if (newWishlist.has(product._id)) {
      newWishlist.delete(product._id);
      toast.success("Removed from wishlist");
    } else {
      newWishlist.add(product._id);
      toast.success(`${product.title} added to wishlist!`);
    }
    setWishlist(newWishlist);
    localStorage.setItem("wishlist", JSON.stringify([...newWishlist]));
  };

  const isProductInCart = (product) => {
    if (!product || !product._id) return false;
    const defaultSize =
      product.sizes?.find((s) => s && s.stock > 0)?.size ||
      product.sizes?.[0]?.size;
    const defaultColor = product.colors?.[0]?.name;
    if (!defaultSize || !defaultColor) return false;
    return isInCart(product._id, defaultSize, defaultColor);
  };

  const getProductCartQuantity = (product) => {
    if (!product || !product._id) return 0;
    const defaultSize =
      product.sizes?.find((s) => s && s.stock > 0)?.size ||
      product.sizes?.[0]?.size;
    const defaultColor = product.colors?.[0]?.name;
    if (!defaultSize || !defaultColor) return 0;
    return getCartItemQuantity(product._id, defaultSize, defaultColor);
  };

  return (
    <>
      <style jsx>{`
        @import url("https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600&family=DM+Sans:wght@300;400;500;600&display=swap");

        .ps-section * {
          box-sizing: border-box;
          font-family: "DM Sans", sans-serif;
        }

        .ps-section {
          padding: 64px 0 80px;
          background: #ffffff;
        }

        .ps-container {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 24px;
        }

        /* Header */
        .ps-header {
          text-align: center;
          margin-bottom: 48px;
        }

        .ps-title {
          font-family: "Playfair Display", serif;
          font-size: clamp(2rem, 4vw, 2.8rem);
          font-weight: 500;
          color: #111;
          margin: 0 0 10px;
          letter-spacing: -0.01em;
        }

        .ps-subtitle {
          font-size: 0.95rem;
          color: #888;
          font-weight: 400;
          margin: 0;
        }

        /* Grid - 4 columns like reference */
        .ps-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 10px;
          margin-bottom: 48px;
        }

        /* Card */
        .ps-card {
          position: relative;
          cursor: pointer;
          background: white;
          border: 1px solid black;
          overflow: hidden;
          border-radius: 10px !important;
        }

        .ps-card:hover {
          z-index: 2;
        }

        /* Image Area */
        .ps-img-wrap {
          position: relative;
          width: 100%;
          height: 350px !important;
          object-fit: cover !important;
          overflow: hidden;
          background-color: white;
          border: 1px solid #eee;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .ps-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          transition: transform 0.5s ease;
          display: block;
        }

        .ps-card:hover .ps-img {
          transform: scale(1.04);
        }

        .ps-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #bbb;
          font-size: 0.85rem;
          gap: 8px;
        }

        /* Discount badge - top left red pill */
        .ps-discount-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          background: #e53e3e;
          color: #fff;
          font-size: 0.72rem;
          font-weight: 600;
          padding: 4px 9px;
          border-radius: 20px;
          z-index: 3;
          letter-spacing: 0.2px;
        }

        /* Pre-order / New badge - top right green pill */
        .ps-tag-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          color: #fff;
          font-size: 0.72rem;
          font-weight: 600;
          padding: 4px 9px;
          border-radius: 20px;
          z-index: 3;
          letter-spacing: 0.2px;
        }

        .ps-tag-featured {
          background: #2d6a4f;
        }
        .ps-tag-new {
          background: #2d6a4f;
        }
        .ps-tag-trending {
          background: #6c63ff;
        }
        .ps-tag-preorder {
          background: #2d6a4f;
        }

        /* Countdown timer bar */
        .ps-timer {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: rgba(0, 0, 0, 0.72);
          color: #fff;
          font-size: 0.78rem;
          font-weight: 500;
          text-align: center;
          padding: 7px 0;
          letter-spacing: 0.5px;
          z-index: 3;
          backdrop-filter: blur(4px);
        }

        /* Hover action buttons (center overlay) */
        .ps-hover-actions {
          position: absolute;
          bottom: 48px;
          left: 50%;
          transform: translateX(-50%) translateY(12px);
          display: flex;
          align-items: center;
          gap: 6px;
          opacity: 0;
          transition:
            opacity 0.25s ease,
            transform 0.25s ease;
          z-index: 4;
          white-space: nowrap;
        }

        .ps-card:hover .ps-hover-actions {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }

        .ps-ha-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 1.5px solid rgba(255, 255, 255, 0.85);
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(8px);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition:
            background 0.2s ease,
            border-color 0.2s ease;
          flex-shrink: 0;
        }

        .ps-ha-btn:hover {
          background: rgba(255, 255, 255, 0.9);
          color: #111;
        }

        .ps-ha-btn.wishlist-active {
          background: #e53e3e;
          border-color: #e53e3e;
          color: #fff;
        }

        .ps-ha-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* Add to cart button on hover (text) */
        .ps-hover-cart {
          background: black;
          color: white;
          border: none;
          border-radius: 20px;
          padding: 8px 16px;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 5px;
          transition: background 0.2s ease;
          letter-spacing: 0.2px;
          white-space: nowrap;
        }

        .ps-hover-cart:hover {
          background: black;
        }

        .ps-hover-cart:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* 360 indicator */
        .ps-360-indicator {
          position: absolute;
          bottom: 48px;
          right: 12px;
          background: rgba(0, 0, 0, 0.5);
          color: #fff;
          font-size: 0.65rem;
          font-weight: 600;
          padding: 3px 7px;
          border-radius: 10px;
          z-index: 3;
          display: flex;
          align-items: center;
          gap: 3px;
          letter-spacing: 0.3px;
          display:none;
        }

        /* Image dots */
        .ps-img-dots {
          position: absolute;
          bottom: 52px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 4px;
          z-index: 3;
          opacity: 0;
          transition: opacity 0.2s ease;
        }

        .ps-card:hover .ps-img-dots {
          opacity: 1;
        }

        .ps-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.5);
          transition: background 0.2s;
        }

        .ps-dot.active {
          background: #fff;
        }

        /* Product Info */
        .ps-info {
          padding: 14px 14px 18px;
        }

        .ps-stars-row {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-bottom: 5px;
        }

        .ps-stars {
          display: flex;
          gap: 1px;
        }

        .ps-review-count {
          font-size: 0.75rem;
          color: #999;
        }

        .ps-name {
          font-size: 0.92rem;
          font-weight: 500;
          color: #1a1a1a;
          margin: 0 0 8px;
          line-height: 1.4;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .ps-price-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .ps-price-current {
          font-size: 0.95rem;
          font-weight: 700;
          color: #e53e3e;
        }

        .ps-price-original {
          font-size: 0.85rem;
          color: #bbb;
          text-decoration: line-through;
          font-weight: 400;
        }

        /* Color swatches */
        .ps-colors {
          display: flex;
          gap: 5px;
          margin-top: 9px;
          flex-wrap: wrap;
        }

        .ps-color-dot {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: 1.5px solid #e0e0e0;
          cursor: pointer;
          transition: border-color 0.15s;
        }

        .ps-color-dot:hover {
          border-color: #555;
        }

        /* Loading */
        .ps-loading {
          text-align: center;
          padding: 100px 20px;
          color: #555;
        }

        .ps-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #f0f0f0;
          border-top: 3px solid #111;
          border-radius: 50%;
          animation: psSpin 0.9s linear infinite;
          margin: 0 auto 20px;
        }

        @keyframes psSpin {
          to {
            transform: rotate(360deg);
          }
        }

        .ps-btn-spinner {
          width: 12px;
          height: 12px;
          border: 2px solid transparent;
          border-top: 2px solid currentColor;
          border-radius: 50%;
          animation: psSpin 0.8s linear infinite;
        }

        /* CTA */
        .ps-cta {
          text-align: center;
        }

        .ps-load-more {
          padding: 12px 40px;
          background: #fff;
          color: #111;
          border: 1.5px solid #111;
          border-radius: 4px;
          font-size: 0.9rem;
          font-weight: 500;
          cursor: pointer;
          transition:
            background 0.2s ease,
            color 0.2s ease;
          letter-spacing: 0.3px;
        }

        .ps-load-more:hover {
          background: #111;
          color: #fff;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .ps-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        @media (max-width: 768px) {
          .ps-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .ps-section {
            padding: 40px 0 60px;
          }
        }

        @media (max-width: 480px) {
          .ps-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .ps-container {
            padding: 0 12px;
          }
          .ps-title {
            font-size: 1.6rem;
          }
          .ps-hover-actions {
            gap: 4px;
          }
        }
      `}</style>

      <section ref={sectionRef} className="ps-section">
        <div className="ps-container">
          <div className="ps-header">
            <h2 ref={titleRef} className="ps-title">
              Best Seller
            </h2>
            <p ref={subtitleRef} className="ps-subtitle">
              Shop the Latest Styles: Stay ahead of the curve with our newest
              arrivals
            </p>
          </div>

          {loading ? (
            <div className="ps-loading">
              <div className="ps-spinner" />
              <p>Loading products...</p>
            </div>
          ) : error ? (
            <div className="ps-loading" style={{ color: "#dc2626" }}>
              <p>{error}</p>
              <button
                onClick={fetchProducts}
                className="ps-load-more"
                style={{ marginTop: 16 }}
              >
                Try Again
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="ps-loading">
              <p style={{ fontSize: "2.5rem", marginBottom: 12 }}>👗</p>
              <p>No products available</p>
            </div>
          ) : (
            <>
              <div ref={productsRef} className="ps-grid">
                {products.map((product) => {
                  const currentImage = getCurrentImage(product);
                  const allImages = getProductImages(product);
                  const discount = calculateDiscount(
                    product.price,
                    product.comparePrice,
                  );
                  const totalStock =
                    product.sizes?.reduce(
                      (acc, s) => acc + (s.stock || 0),
                      0,
                    ) || 0;
                  const has360 = allImages.length > 1;
                  const isInWishlist = wishlist.has(product._id);
                  const productInCart = isProductInCart(product);
                  const cartQuantity = getProductCartQuantity(product);
                  const isAddingProduct = addingToCart[product._id];
                  const currentIdx = currentImageIndex[product._id] || 0;
                  const rating = product.rating || 4.5;
                  const reviewCount = product.reviewCount || 0;

                  return (
                    <div
                      key={product._id}
                      className="ps-card"
                      onMouseEnter={() => handleProductHover(product._id, true)}
                      onMouseLeave={() =>
                        handleProductHover(product._id, false)
                      }
                      onClick={() => handleQuickView(product)}
                    >
                      {/* Image Area */}
                      <div className="ps-img-wrap">
                        {currentImage ? (
                          <img
                            src={currentImage}
                            alt={product.title}
                            className="ps-img"
                            loading="lazy"
                            onError={(e) => {
                              e.target.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="ps-placeholder">
                            <span style={{ fontSize: "2rem" }}>👗</span>
                            <span>No image</span>
                          </div>
                        )}

                        {/* Discount badge top-left */}
                        {discount > 0 && (
                          <span className="ps-discount-badge">
                            -{discount}%
                          </span>
                        )}

                        {/* Tag badge top-right */}
                        {product.isFeatured && !product.isNewArrival && (
                          <span className="ps-tag-badge ps-tag-featured">
                            Featured
                          </span>
                        )}
                        {product.isNewArrival && (
                          <span className="ps-tag-badge ps-tag-new">New</span>
                        )}
                        {product.isTrending &&
                          !product.isFeatured &&
                          !product.isNewArrival && (
                            <span className="ps-tag-badge ps-tag-trending">
                              Trending
                            </span>
                          )}

                        {/* 360 indicator */}
                        {has360 && (
                          <div className="ps-360-indicator">
                            <RotateCcw size={9} />
                          </div>
                        )}

                        {/* Image dots for multiple images */}
                        {allImages.length > 1 && (
                          <div className="ps-img-dots">
                            {allImages.slice(0, 5).map((_, i) => (
                              <div
                                key={i}
                                className={`ps-dot ${i === currentIdx ? "active" : ""}`}
                              />
                            ))}
                          </div>
                        )}

                        {/* Countdown timer - simulated like reference */}
                        

                        {/* Hover action buttons */}
                        <div
                          className="ps-hover-actions"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* Wishlist */}
                          
                          {/* View Details text button */}
                          <button
                            className="ps-hover-cart"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleQuickView(product);
                            }}
                          >
                            <ShoppingCart size={13} style={{ display: "none" }} /> View Details
                          </button>
                        </div>
                      </div>

                      {/* Product Info */}
                      <div className="ps-info">
                        {/* Stars */}
                       

                        {/* Name */}
                        <h3 className="ps-name">{product.title}</h3>

                        {/* Price */}
                        <div className="ps-price-row">
                          {product.comparePrice &&
                          product.comparePrice > product.price ? (
                            <>
                              <span className="ps-price-original">
                                ${formatPrice(product.comparePrice)}
                              </span>
                              <span className="ps-price-current">
                                ${formatPrice(product.price)}
                              </span>
                            </>
                          ) : (
                            <span className="ps-price-current">
                              ${formatPrice(product.price)}
                            </span>
                          )}
                        </div>

                        {/* Color swatches */}
                        {product.colors && product.colors.length > 0 && (
                          <div className="ps-colors">
                            {product.colors.slice(0, 5).map((color, i) => (
                              <div
                                key={i}
                                className="ps-color-dot"
                                title={color.name}
                                style={{
                                  background:
                                    color.hex ||
                                    color.code ||
                                    color.name?.toLowerCase() ||
                                    "#ccc",
                                }}
                                onClick={(e) => e.stopPropagation()}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div ref={ctaRef} className="ps-cta">
                <button
                  className="ps-load-more"
                  onClick={() => navigate("/clothing-shop")}
                >
                  Load more
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
};

export default ProductSection;
