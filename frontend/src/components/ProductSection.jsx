import React, { useEffect, useRef, useState } from "react";
import { ShoppingCart, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useCart } from "../context/CartContext";
import Swal from "sweetalert2";
import "./ProductSection.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ProductSection = () => {
  const sectionRef = useRef(null);
  const productsRef = useRef(null);
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const getImageUrl = (product) => {
    try {
      if (!product || !product.images) return "/placeholder-image.jpg";
      const mainImage = product.images.main;
      if (!mainImage) return "/placeholder-image.jpg";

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
          return `${process.env.NODE_ENV === "production" ? API_BASE_URL : "http://localhost:5001"}/${mainImage}`;
        }
        return `${process.env.NODE_ENV === "production" ? API_BASE_URL : "http://localhost:5001"}/uploads/products/${mainImage}`;
      }
      return "/placeholder-image.jpg";
    } catch (error) {
      return "/placeholder-image.jpg";
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_BASE_URL}/api/products?page=1&limit=8&sort=newest`,
      );
      const productsData = response.data.products || [];

      const sanitizedProducts = productsData.map((product) => {
        const basePrice = 0;
        const hasDiscount = Math.random() > 0.7;
        const comparePrice = hasDiscount ? Math.floor(basePrice * 1.25) : 0;

        return {
          ...product,
          price: basePrice,
          comparePrice: comparePrice,
          title: product.title || "Premium Rider Gear",
          brand: product.specifications?.brand || "BLITZLY",
          images: product.images || { main: null, gallery: [] },
        };
      });

      setProducts(sanitizedProducts);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message) => {
    const notification = document.createElement("div");
    notification.className = "decent-toast";
    notification.innerHTML = `<p>${message}</p>`;
    document.body.appendChild(notification);
    setTimeout(() => {
      notification.classList.add("fade-out");
      setTimeout(() => notification.remove(), 300);
    }, 2500);
  };

  return (
    <section ref={sectionRef} className="decent-shop-section">
      <div className="decent-container">
        <div className="decent-header">
          <span className="decent-tagline">LATEST DROPS</span>
          <h2 className="decent-title">Featured New Arrivals</h2>
        </div>

        {loading ? (
          <div className="decent-loader-wrap">
            <div className="decent-spinner"></div>
          </div>
        ) : (
          <>
            <div ref={productsRef} className="decent-products-grid">
              {products.slice(0, 8).map((product, index) => {
                if (!product || !product._id) return null;

                const discount =
                  product.comparePrice > product.price
                    ? Math.round(
                        ((product.comparePrice - product.price) /
                          product.comparePrice) *
                          100,
                      )
                    : 0;

                return (
                  <div
                    key={`decent-${product._id}-${index}`}
                    className="decent-product-card"
                    onClick={() => navigate(`/product/${product.slug}`)}
                  >
                    {/* Image Container with Hover Action Overlay */}
                    <div className="decent-media-wrapper">
                      <img
                        src={getImageUrl(product)}
                        alt={product.title}
                        className="decent-product-img"
                        loading="lazy"
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.parentNode.querySelector(
                            ".decent-fallback",
                          ).style.display = "flex";
                        }}
                      />

                      <div
                        className="decent-fallback"
                        style={{ display: "none" }}
                      >
                        <span>IMAGE NOT AVAILABLE</span>
                      </div>

                      {discount > 0 && (
                        <span className="decent-sale-tag">-{discount}%</span>
                      )}

                      {/* Smooth Hover Slide-up Button */}
                      <div className="decent-hover-overlay">
                        <button
                          className="decent-action-btn"
                          onClick={async (e) => {
                            e.stopPropagation();
                            const size = product.sizes?.[0]?.size || "M";
                            const color = product.colors?.[0]?.name || "";
                            const result = await addToCart(
                              product._id,
                              1,
                              size,
                              color,
                            );
                            if (!result.success) {
                              Swal.fire({
                                icon: "error",
                                title: "Unable to add product",
                                text: result.message || "Failed to add product",
                              });
                              return;
                            }
                            showNotification(
                              "Added to your inquiry cart. Keep browsing and use the cart bar when ready.",
                              "success",
                            );
                          }}
                        >
                          <ShoppingCart size={15} />
                          <span>Quick Add to Cart</span>
                        </button>
                      </div>
                    </div>

                    {/* Minimalist Description Text Details */}
                    <div className="decent-details">
                      <span className="decent-brand">{product.brand}</span>
                      <h3 className="decent-product-title">{product.title}</h3>

                      <div className="decent-pricing">
                        <span className="decent-price-current">
                          ${product.price.toFixed(2)}
                        </span>
                        {product.comparePrice > product.price && (
                          <span className="decent-price-old">
                            ${product.comparePrice.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="decent-footer">
              <button
                className="decent-view-all-btn"
                onClick={() => navigate("/shop")}
              >
                <span>View All Products</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default ProductSection;
