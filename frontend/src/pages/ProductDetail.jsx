import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

import Footer from "../components/Footer";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import "./Font.css";
import { useCart } from "../context/CartContext";
// Fixed environment variable for Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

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

  // New state for zoom functionality
  const [isZooming, setIsZooming] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [zoomLevel, setZoomLevel] = useState(1);
  const [swipeStart, setSwipeStart] = useState(null);
  const imageRefs = useRef([]);
  const zoomContainerRef = useRef(null);

  // Enhanced color palette with proper hex codes
  const colorPalette = {
    Black: "#000000",
    White: "#FFFFFF",
    Red: "#FF0000",
    Blue: "#0000FF",
    Green: "#008000",
    Yellow: "#FFFF00",
    Orange: "#FFA500",
    Purple: "#800080",
    Pink: "#FFC0CB",
    Brown: "#8B4513",
    Gray: "#808080",
    Grey: "#808080",
    Navy: "#000080",
    Maroon: "#800000",
    Olive: "#808000",
    Lime: "#00FF00",
    Aqua: "#00FFFF",
    Teal: "#008080",
    Silver: "#C0C0C0",
    Charcoal: "#36454F",
    Beige: "#F5F5DC",
    Ivory: "#FFFFF0",
    Crimson: "#DC143C",
    Magenta: "#FF00FF",
    Cyan: "#00FFFF",
  };

  // Function to parse combined colors
  const parseColorName = (colorName) => {
    if (!colorName) return null;

    const separators = [" and ", " & ", "/", "-", "+", ","];
    let colors = [colorName];

    for (const separator of separators) {
      if (colorName.toLowerCase().includes(separator.toLowerCase())) {
        colors = colorName
          .split(new RegExp(separator, "gi"))
          .map((c) => c.trim());
        break;
      }
    }

    return colors.length > 1 ? colors : null;
  };

  // Function to get color hex code
  const getColorHex = (colorName) => {
    if (!colorName) return "#E5E5E5";
    if (colorName.startsWith("#")) return colorName;

    const normalizedName =
      colorName.charAt(0).toUpperCase() + colorName.slice(1).toLowerCase();
    return colorPalette[normalizedName] || colorPalette[colorName] || "#E5E5E5";
  };

  // Function to create gradient for combined colors
  const createColorGradient = (colors) => {
    if (colors.length === 1) {
      return getColorHex(colors[0]);
    } else if (colors.length === 2) {
      const color1 = getColorHex(colors[0]);
      const color2 = getColorHex(colors[1]);
      return `linear-gradient(45deg, ${color1} 50%, ${color2} 50%)`;
    } else if (colors.length > 2) {
      const colorStops = colors
        .map((color, index) => {
          const percentage = (index / (colors.length - 1)) * 100;
          return `${getColorHex(color)} ${percentage}%`;
        })
        .join(", ");
      return `linear-gradient(45deg, ${colorStops})`;
    }
    return "#E5E5E5";
  };

  // Enhanced getImageUrl function
  const getImageUrl = (image) => {
    try {
      if (!image) return "/api/placeholder/800/800";

      if (typeof image === "object" && image.url) return image.url;
      if (typeof image === "string") {
        if (image.startsWith("http://") || image.startsWith("https://"))
          return image;
        if (
          image.includes("cloudinary.com") ||
          image.includes("res.cloudinary.com")
        ) {
          return image.startsWith("//") ? `https:${image}` : image;
        }
        if (image.startsWith("uploads/")) {
          return `${process.env.NODE_ENV === "production" ? `${API_BASE_URL}` : "http://localhost:5001"}/${image}`;
        }
        return `${process.env.NODE_ENV === "production" ? `${API_BASE_URL}` : "http://localhost:5001"}/uploads/products/${image}`;
      }

      return "/api/placeholder/800/800";
    } catch (error) {
      console.error("Error getting image URL:", error);
      return "/api/placeholder/800/800";
    }
  };

  // NEW: Function to check if image matches selected color
  const imageMatchesColor = (image, colorName) => {
    if (!image || !colorName) return true;

    // If image has a color property, check if it matches
    if (typeof image === "object" && image.color) {
      const imageColor = image.color.toLowerCase();
      const selectedColorLower = colorName.toLowerCase();

      // Check for exact match or partial match
      return (
        imageColor.includes(selectedColorLower) ||
        selectedColorLower.includes(imageColor)
      );
    }

    // If image is a string with color in filename
    if (typeof image === "string") {
      const imageName = image.toLowerCase();
      const selectedColorLower = colorName.toLowerCase();

      // Split color name into parts for compound colors
      const colorParts = selectedColorLower.split(/[\s\-_\/&,]+/);

      // Check if any part of the color name is in the image filename
      return colorParts.some((part) => imageName.includes(part));
    }

    return true;
  };

  // NEW: Get filtered images based on selected color
  const getFilteredImages = () => {
    if (!product?.images) return [];

    const allImages = [];

    if (product.images.main) {
      allImages.push(product.images.main);
    }

    if (product.images.gallery && Array.isArray(product.images.gallery)) {
      allImages.push(...product.images.gallery);
    }

    const validImages = allImages.filter(Boolean);

    // If a color is selected, filter images
    if (selectedColor) {
      const filtered = validImages.filter((img) =>
        imageMatchesColor(img, selectedColor),
      );

      // If we have filtered images, return them; otherwise return all images
      return filtered.length > 0 ? filtered : validImages;
    }

    return validImages;
  };

  // Get all product images (unfiltered - for color selection)
  const getAllImages = () => {
    return getFilteredImages();
  };

  // NEW: Zoom functionality - Handle mouse move
  const handleMouseMove = (e) => {
    if (!imageRefs.current[activeImageIndex]) return;

    const img = imageRefs.current[activeImageIndex];
    const rect = img.getBoundingClientRect();

    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setZoomPosition({ x, y });
  };

  // NEW: Handle zoom on mouse enter
  const handleMouseEnter = () => {
    if (window.innerWidth >= 1024) {
      // Only enable zoom on desktop
      setIsZooming(true);
      if (zoomLevel === 1) {
        setZoomLevel(2); // Default to 2x zoom
      }
    }
  };

  // NEW: Handle zoom on mouse leave
  const handleMouseLeave = () => {
    setIsZooming(false);
    setZoomLevel(1);
  };

  // Navigation functions for image carousel
  const nextImage = () => {
    const allImages = getAllImages();
    setActiveImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    const allImages = getAllImages();
    setActiveImageIndex(
      (prev) => (prev - 1 + allImages.length) % allImages.length,
    );
  };

  // NEW: Handle color selection with image filtering
  const handleColorSelect = (colorName) => {
    setSelectedColor(colorName);
    // Reset to first image when color changes
    setActiveImageIndex(0);
  };

  const handleAddToCart = async () => {
    if (!selectedSize) {
      Swal.fire({
        icon: "warning",
        title: "Size required",
        text: "Please select a size before adding to cart",
      });
      return;
    }

    if (product.colors && product.colors.length > 0 && !selectedColor) {
      Swal.fire({
        icon: "warning",
        title: "Color required",
        text: "Please select a color before adding to cart",
      });
      return;
    }

    setAddingToCart(true);
    try {
      const result = await addToCart(
        product._id,
        quantity,
        selectedSize,
        selectedColor,
      );

      if (result.success) {
        toast.success(
          "Added to inquiry cart. Keep browsing, then use the bottom bar to review products or contact us.",
        );
      } else {
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: result.message || "Failed to add to cart",
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "An error occurred",
      });
    } finally {
      setAddingToCart(false);
    }
  };

  // Responsive styles with proper mobile optimization
  const styles = {
    // Base Container
    container: {
      minHeight: "100vh",
      background: "#FFFFFF",
      fontFamily: "Open Sans, sans-serif",
      color: "#000000",
      lineHeight: 1.6,
    },

    // Loading Screen
    loadingScreen: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "100vh",
      flexDirection: "column",
      gap: "24px",
      background: "#FFFFFF",
      color: "#000000",
    },

    loadingSpinner: {
      width: window.innerWidth < 768 ? "32px" : "48px",
      height: window.innerWidth < 768 ? "32px" : "48px",
      border: "3px solid #F5F5F5",
      borderTop: "3px solid #000000",
      borderRadius: "50%",
      animation: "spin 1s linear infinite",
    },

    // Breadcrumb Navigation
    breadcrumb: {
      padding: window.innerWidth < 768 ? "12px 0" : "20px 0",
      background: "#FFFFFF",
      borderBottom: "1px solid #E5E5E5",
      position: "sticky",
      top: "0",
      zIndex: "100",
      backdropFilter: "blur(10px)",
    },

    breadcrumbContainer: {
      maxWidth: "1400px",
      margin: "0 auto",
      padding: window.innerWidth < 768 ? "0 16px" : "0 24px",
      display: "flex",
      alignItems: "center",
      gap: window.innerWidth < 768 ? "6px" : "8px",
      fontSize: window.innerWidth < 768 ? "11px" : "13px",
      fontWeight: "500",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    },

    breadcrumbLink: {
      color: "#666666",
      textDecoration: "none",
      padding: "6px 0",
      transition: "color 0.2s ease",
      cursor: "pointer",
    },

    breadcrumbSeparator: {
      color: "#CCCCCC",
      margin: window.innerWidth < 768 ? "0 4px" : "0 8px",
      fontSize: window.innerWidth < 768 ? "10px" : "12px",
    },

    breadcrumbCurrent: {
      color: "#000000",
      fontWeight: "600",
    },

    // Main Product Layout
    productLayout: {
      maxWidth: window.innerWidth < 768 ? "100%" : "80%",
      margin: "0 auto",
      padding:
        window.innerWidth < 480
          ? "20px 12px"
          : window.innerWidth < 768
            ? "40px 16px"
            : "60px 24px",
    },

    productGrid: {
      display: "grid",
      gridTemplateColumns: window.innerWidth < 1024 ? "1fr" : "1fr 1fr",
      gap:
        window.innerWidth < 768
          ? "32px"
          : window.innerWidth < 1024
            ? "40px"
            : "80px",
      alignItems: "start",
    },

    // Image Gallery Section
    imageSection: {
      position: window.innerWidth < 1024 ? "static" : "sticky",
      top: "120px",
      display: "flex",
      gap: window.innerWidth < 768 ? "12px" : "24px",
      flexDirection: window.innerWidth < 768 ? "column" : "row",
    },

    thumbnailColumn: {
      display: "flex",
      flexDirection: window.innerWidth < 768 ? "row" : "column",
      gap: window.innerWidth < 768 ? "8px" : "12px",
      width: window.innerWidth < 768 ? "100%" : "80px",
      flexShrink: 0,
      overflowX: window.innerWidth < 768 ? "auto" : "visible",
      paddingBottom: window.innerWidth < 768 ? "8px" : "0",
    },

    thumbnail: {
      width:
        window.innerWidth < 480
          ? "50px"
          : window.innerWidth < 768
            ? "60px"
            : "80px",
      height:
        window.innerWidth < 480
          ? "50px"
          : window.innerWidth < 768
            ? "60px"
            : "80px",
      borderRadius: "4px",
      overflow: "hidden",
      cursor: "pointer",
      border: "2px solid transparent",
      transition: "all 0.2s ease",
      background: "#FAFAFA",
      flexShrink: 0,
    },

    thumbnailActive: {
      borderColor: "#000000",
    },

    thumbnailImage: {
      width: "100%",
      height: "100%",
      objectFit: "contain",
    },

    // Main Image Container - UPDATED with zoom
    mainImageContainer: {
      position: "relative",
      width: "100%",
      height:
        window.innerWidth < 480
          ? "250px"
          : window.innerWidth < 768
            ? "350px"
            : window.innerWidth < 1024
              ? "450px"
              : "600px",
      background: "#FAFAFA",
      borderRadius: "8px",
      overflow: "hidden",
      flex: 1,
      cursor: isZooming ? "zoom-in" : "pointer",
    },

    mainCarousel: {
      width: "100%",
      height: "100%",
      overflow: "hidden",
      position: "relative",
    },

    innerCarousel: {
      display: "flex",
      height: "100%",
      transition: "transform 0.3s ease-in-out",
    },

    carouselSlide: {
      flex: "0 0 100%",
      height: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#FAFAFA",
      transition: "opacity 0.6s ease-in-out", // Added for premium fade
    },

    carouselImage: {
      width: "100%",
      height: "100%",
      objectFit: "contain",
      transition: "transform 0.02s ease-out",
      transformOrigin: "center center",
    },

    // Zoom Controls
    zoomControls: {
      position: "absolute",
      bottom: window.innerWidth < 768 ? "60px" : "70px",
      left: "50%",
      transform: "translateX(-50%)",
      display: "flex",
      gap: "8px",
      background: "rgba(0, 0, 0, 0.7)",
      padding: "8px 12px",
      borderRadius: "20px",
      zIndex: "20",
      opacity: isZooming ? 1 : 0,
      transition: "opacity 0.1s ease",
      pointerEvents: isZooming ? "auto" : "none",
    },

    zoomButton: {
      width: "32px",
      height: "32px",
      borderRadius: "50%",
      border: "1px solid #FFFFFF",
      background: "rgba(255, 255, 255, 0.2)",
      color: "#FFFFFF",
      cursor: "pointer",
      fontSize: "14px",
      fontWeight: "600",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transition: "all 0.2s ease",
    },

    zoomButtonActive: {
      background: "#FFFFFF",
      color: "#000000",
    },

    // NEW: Zoom overlay indicator
    zoomIndicator: {
      position: "absolute",
      bottom: "16px",
      left: "50%",
      transform: "translateX(-50%)",
      background: "rgba(0, 0, 0, 0.7)",
      color: "#FFFFFF",
      padding: "6px 12px",
      borderRadius: "4px",
      fontSize: "11px",
      fontWeight: "500",
      letterSpacing: "0.5px",
      textTransform: "uppercase",
      pointerEvents: "none",
      opacity: isZooming ? 0 : 1,
      transition: "opacity 0.2s ease",
    },

    imageNavigation: {
      position: "absolute",
      top: "50%",
      transform: "translateY(-50%)",
      width: window.innerWidth < 768 ? "32px" : "40px",
      height: window.innerWidth < 768 ? "32px" : "40px",
      borderRadius: "50%",
      border: "1px solid #E5E5E5",
      background: "#FFFFFF",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      transition: "all 0.2s ease",
      fontSize: window.innerWidth < 768 ? "14px" : "16px",
      color: "#000000",
      fontWeight: "600",
      zIndex: "10",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
    },

    navLeft: {
      left: window.innerWidth < 768 ? "8px" : "16px",
    },

    navRight: {
      right: window.innerWidth < 768 ? "8px" : "16px",
    },

    imageActions: {
      position: "absolute",
      top: window.innerWidth < 768 ? "8px" : "16px",
      right: window.innerWidth < 768 ? "8px" : "16px",
      display: "flex",
      gap: window.innerWidth < 768 ? "6px" : "8px",
    },

    actionButton: {
      width: window.innerWidth < 768 ? "32px" : "40px",
      height: window.innerWidth < 768 ? "32px" : "40px",
      borderRadius: "50%",
      border: "1px solid #E5E5E5",
      background: "#FFFFFF",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      transition: "all 0.2s ease",
      fontSize: window.innerWidth < 768 ? "14px" : "16px",
      color: "#000000",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
    },

    badge: {
      position: "absolute",
      top: window.innerWidth < 768 ? "8px" : "16px",
      left: window.innerWidth < 768 ? "8px" : "16px",
      padding: window.innerWidth < 768 ? "4px 8px" : "6px 12px",
      borderRadius: "4px",
      fontSize: window.innerWidth < 768 ? "10px" : "11px",
      fontWeight: "700",
      letterSpacing: "0.5px",
      textTransform: "uppercase",
      background: "#000000",
      color: "#FFFFFF",
    },

    // Product Information Section
    productInfo: {
      paddingTop: "0",
    },

    // Brand and Rating
    productHeader: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: window.innerWidth < 768 ? "wrap" : "nowrap",
      gap: window.innerWidth < 768 ? "12px" : "0",
      marginBottom: window.innerWidth < 768 ? "16px" : "24px",
      paddingBottom: window.innerWidth < 768 ? "16px" : "24px",
      borderBottom: "1px solid #E5E5E5",
    },

    brand: {
      fontSize: window.innerWidth < 768 ? "12px" : "14px",
      fontWeight: "600",
      color: "#666666",
      textTransform: "uppercase",
      letterSpacing: "1px",
    },

    rating: {
      display: "flex",
      alignItems: "center",
      gap: window.innerWidth < 768 ? "6px" : "8px",
    },

    stars: {
      display: "flex",
      gap: "2px",
    },

    star: {
      color: "#E5E5E5",
      fontSize: window.innerWidth < 768 ? "12px" : "14px",
    },

    starFilled: {
      color: "#000000",
    },

    ratingText: {
      fontSize: window.innerWidth < 768 ? "11px" : "13px",
      color: "#666666",
      fontWeight: "500",
    },

    // Product Title
    productTitle: {
      fontSize:
        window.innerWidth < 480
          ? "20px"
          : window.innerWidth < 768
            ? "24px"
            : window.innerWidth < 1024
              ? "28px"
              : "36px",
      fontWeight: "500",
      lineHeight: "1.2",
      color: "#000000",
      marginBottom: window.innerWidth < 768 ? "20px" : "32px",
      letterSpacing: "-0.5px",
    },

    // Price Section
    priceContainer: {
      display: "flex",
      alignItems: "baseline",
      gap: window.innerWidth < 768 ? "12px" : "16px",
      flexWrap: "wrap",
      marginBottom: window.innerWidth < 768 ? "24px" : "40px",
      paddingBottom: window.innerWidth < 768 ? "20px" : "32px",
      borderBottom: "1px solid #E5E5E5",
    },

    currentPrice: {
      fontSize:
        window.innerWidth < 480
          ? "20px"
          : window.innerWidth < 768
            ? "24px"
            : "28px",
      fontWeight: "600",
      color: "#000000",
    },

    originalPrice: {
      fontSize:
        window.innerWidth < 480
          ? "16px"
          : window.innerWidth < 768
            ? "18px"
            : "20px",
      color: "#999999",
      textDecoration: "line-through",
      fontWeight: "400",
    },

    savingsTag: {
      padding: window.innerWidth < 768 ? "3px 6px" : "4px 8px",
      background: "#000000",
      color: "#FFFFFF",
      borderRadius: "4px",
      fontSize: window.innerWidth < 768 ? "10px" : "11px",
      fontWeight: "600",
      letterSpacing: "0.5px",
      textTransform: "uppercase",
    },

    // Option Sections
    optionGroup: {
      marginBottom: window.innerWidth < 768 ? "20px" : "32px",
      paddingBottom: window.innerWidth < 768 ? "20px" : "32px",
      borderBottom: "1px solid #E5E5E5",
    },

    optionHeader: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: window.innerWidth < 768 ? "8px" : "0",
      marginBottom: window.innerWidth < 768 ? "12px" : "16px",
    },

    optionLabel: {
      fontSize: window.innerWidth < 768 ? "12px" : "14px",
      fontWeight: "600",
      color: "#000000",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    },

    optionHelper: {
      fontSize: window.innerWidth < 768 ? "11px" : "12px",
      color: "#666666",
      cursor: "pointer",
      textDecoration: "underline",
      fontWeight: "500",
    },

    optionGrid: {
      display: "flex",
      flexWrap: "wrap",
      gap: window.innerWidth < 768 ? "6px" : "8px",
    },

    // Size Options
    sizeOption: {
      padding:
        window.innerWidth < 480
          ? "8px 12px"
          : window.innerWidth < 768
            ? "10px 14px"
            : "12px 16px",
      border: "1px solid #E5E5E5",
      borderRadius: "4px",
      background: "#FFFFFF",
      cursor: "pointer",
      transition: "all 0.2s ease",
      fontSize: window.innerWidth < 768 ? "12px" : "14px",
      fontWeight: "500",
      minWidth: window.innerWidth < 768 ? "35px" : "50px",
      textAlign: "center",
      color: "#000000",
    },

    sizeOptionActive: {
      borderColor: "#000000",
      background: "#000000",
      color: "#FFFFFF",
    },

    sizeOptionDisabled: {
      opacity: "0.4",
      cursor: "not-allowed",
      background: "#F5F5F5",
    },

    // Color Options
    colorOption: {
      display: "flex",
      alignItems: "center",
      gap: window.innerWidth < 768 ? "8px" : "12px",
      padding:
        window.innerWidth < 480
          ? "8px 12px"
          : window.innerWidth < 768
            ? "10px 14px"
            : "12px 16px",
      border: "1px solid #E5E5E5",
      borderRadius: "4px",
      background: "#FFFFFF",
      cursor: "pointer",
      transition: "all 0.2s ease",
      minWidth:
        window.innerWidth < 480
          ? "80px"
          : window.innerWidth < 768
            ? "100px"
            : "120px",
    },

    colorOptionActive: {
      borderColor: "#000000",
      background: "#FAFAFA",
    },

    colorSwatch: {
      width: window.innerWidth < 768 ? "16px" : "20px",
      height: window.innerWidth < 768 ? "16px" : "20px",
      borderRadius: "50%",
      border: "1px solid #E5E5E5",
      flexShrink: 0,
    },

    colorName: {
      fontSize: window.innerWidth < 768 ? "11px" : "13px",
      fontWeight: "500",
      color: "#000000",
      textTransform: "capitalize",
    },

    // Quantity Section
    quantityContainer: {
      display: "flex",
      alignItems: "center",
      gap: window.innerWidth < 768 ? "16px" : "24px",
      flexWrap: window.innerWidth < 480 ? "wrap" : "nowrap",
      marginBottom: window.innerWidth < 768 ? "20px" : "32px",
      paddingBottom: window.innerWidth < 768 ? "20px" : "32px",
      borderBottom: "1px solid #E5E5E5",
    },

    quantityGroup: {
      display: "flex",
      flexDirection: "column",
      gap: window.innerWidth < 768 ? "8px" : "12px",
    },

    quantityControls: {
      display: "flex",
      border: "1px solid #E5E5E5",
      borderRadius: "4px",
      overflow: "hidden",
    },

    quantityButton: {
      width: window.innerWidth < 768 ? "32px" : "40px",
      height: window.innerWidth < 768 ? "32px" : "40px",
      border: "none",
      background: "#FFFFFF",
      cursor: "pointer",
      transition: "background-color 0.2s ease",
      fontSize: window.innerWidth < 768 ? "14px" : "16px",
      fontWeight: "600",
      color: "#000000",
    },

    quantityInput: {
      width: window.innerWidth < 768 ? "50px" : "60px",
      height: window.innerWidth < 768 ? "32px" : "40px",
      border: "none",
      borderLeft: "1px solid #E5E5E5",
      borderRight: "1px solid #E5E5E5",
      textAlign: "center",
      fontSize: window.innerWidth < 768 ? "12px" : "14px",
      fontWeight: "600",
      background: "#FFFFFF",
      color: "#000000",
    },

    stockIndicator: {
      display: "flex",
      alignItems: "center",
      gap: window.innerWidth < 768 ? "6px" : "8px",
      fontSize: window.innerWidth < 768 ? "11px" : "13px",
      color: "#666666",
      fontWeight: "500",
      width: window.innerWidth < 480 ? "100%" : "auto",
    },

    stockDot: {
      width: "6px",
      height: "6px",
      borderRadius: "50%",
      background: "#00C853",
    },

    // Action Buttons
    actionButtonsContainer: {
      display: "flex",
      gap: window.innerWidth < 768 ? "8px" : "12px",
      marginBottom: window.innerWidth < 768 ? "24px" : "40px",
      flexDirection: window.innerWidth < 480 ? "column" : "row",
    },

    primaryButton: {
      flex: "1",
      height: window.innerWidth < 768 ? "44px" : "48px",
      background: "#000000",
      color: "#FFFFFF",
      border: "none",
      borderRadius: "4px",
      fontSize: window.innerWidth < 768 ? "12px" : "14px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "all 0.2s ease",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: window.innerWidth < 768 ? "6px" : "8px",
    },

    secondaryButton: {
      flex: "1",
      height: window.innerWidth < 768 ? "44px" : "48px",
      background: "#FFFFFF",
      color: "#000000",
      border: "1px solid #000000",
      borderRadius: "4px",
      fontSize: window.innerWidth < 768 ? "12px" : "14px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "all 0.2s ease",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: window.innerWidth < 768 ? "6px" : "8px",
    },

    buttonDisabled: {
      opacity: "0.5",
      cursor: "not-allowed",
    },

    // Features Section
    featuresSection: {
      padding:
        window.innerWidth < 480
          ? "16px"
          : window.innerWidth < 768
            ? "20px"
            : "32px",
      border: "1px solid #000000ff",
      borderRadius: "10px",
    },

    featuresTitle: {
      fontSize: window.innerWidth < 768 ? "16px" : "20px",
      fontWeight: "600",
      color: "#000000",
      marginBottom: window.innerWidth < 768 ? "16px" : "20px",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    },

    featuresGrid: {
      display: "grid",
      gridTemplateColumns:
        window.innerWidth < 768
          ? "1fr"
          : "repeat(auto-fit, minmax(300px, 1fr))",
      gap: window.innerWidth < 768 ? "20px" : "30px",
    },

    featureItem: {
      display: "flex",
      alignItems: "flex-start",
      gap: window.innerWidth < 768 ? "8px" : "12px",
    },

    featureIcon: {
      fontSize: window.innerWidth < 768 ? "14px" : "16px",
      width: window.innerWidth < 768 ? "28px" : "32px",
      height: window.innerWidth < 768 ? "28px" : "32px",
      background: "#000000",
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#FFFFFF",
      flexShrink: 0,
    },

    featureContent: {
      flex: "1",
    },

    featureTitle: {
      fontSize: window.innerWidth < 768 ? "14px" : "17px",
      fontWeight: "500",
      color: "#000000",
      marginBottom: "4px",
      textAlign: "left",
    },

    featureDescription: {
      fontSize: window.innerWidth < 768 ? "11px" : "13px",
      color: "#666666",
      lineHeight: "1.4",
    },

    // Tabs Section
    tabsSection: {
      marginTop: window.innerWidth < 768 ? "32px" : "60px",
      background: "#FFFFFF",
      padding:
        window.innerWidth < 480
          ? "20px 12px"
          : window.innerWidth < 768
            ? "24px 16px"
            : "40px 24px",
      border: "1px solid #E5E5E5",
      borderRadius: "8px",
    },

    tabNavigation: {
      display: "flex",
      gap: "0",
      marginBottom: window.innerWidth < 768 ? "20px" : "32px",
      borderBottom: "1px solid #E5E5E5",
      overflowX: window.innerWidth < 768 ? "auto" : "visible",
      scrollbarWidth: "none",
      msOverflowStyle: "none",
    },

    tabButton: {
      padding:
        window.innerWidth < 480
          ? "8px 12px"
          : window.innerWidth < 768
            ? "10px 16px"
            : "12px 20px",
      background: "transparent",
      border: "none",
      borderBottom: "2px solid transparent",
      fontSize:
        window.innerWidth < 480
          ? "12px"
          : window.innerWidth < 768
            ? "14px"
            : "19px",
      fontWeight: "600",
      color: "#000000ff",
      cursor: "pointer",
      transition: "all 0.2s ease",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      whiteSpace: "nowrap",
      flexShrink: 0,
    },

    tabButtonActive: {
      color: "#000000",
      borderBottomColor: "#000000",
    },

    tabContent: {
      paddingTop: window.innerWidth < 768 ? "16px" : "24px",
      color: "#000000",
      lineHeight: "1.6",
      fontSize: window.innerWidth < 768 ? "13px" : "14px",
    },

    tabTitle: {
      fontSize:
        window.innerWidth < 480
          ? "18px"
          : window.innerWidth < 768
            ? "20px"
            : "24px",
      fontWeight: "300",
      color: "#000000",
      marginBottom: window.innerWidth < 768 ? "12px" : "16px",
      letterSpacing: "-0.5px",
    },

    tabSubtitle: {
      fontSize:
        window.innerWidth < 480
          ? "14px"
          : window.innerWidth < 768
            ? "16px"
            : "18px",
      color: "#000000ff",
      marginBottom: window.innerWidth < 768 ? "16px" : "24px",
      lineHeight: "1.5",
    },

    // Specifications Table
    specsTable: {
      width: "100%",
      borderCollapse: "collapse",
      background: "#FFFFFF",
      border: "1px solid #E5E5E5",
      fontSize: window.innerWidth < 768 ? "12px" : "14px",
    },

    specsRow: {
      borderBottom: "1px solid #E5E5E5",
    },

    specsLabel: {
      padding: window.innerWidth < 768 ? "12px 8px" : "16px",
      fontWeight: "600",
      color: "#000000",
      fontSize: window.innerWidth < 768 ? "11px" : "14px",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
      background: "#FAFAFA",
      width: window.innerWidth < 768 ? "120px" : "200px",
    },

    specsValue: {
      padding: window.innerWidth < 768 ? "12px 8px" : "16px",
      color: "#000000ff",
      fontSize: window.innerWidth < 768 ? "12px" : "16px",
      fontWeight: "500",
    },

    // Modal Styles
    modal: {
      position: "fixed",
      top: "0",
      left: "0",
      right: "0",
      bottom: "0",
      background: "rgba(0, 0, 0, 0.9)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: "9999",
      padding: window.innerWidth < 768 ? "10px" : "20px",
    },

    modalContent: {
      position: "relative",
      maxWidth: "95vw",
      maxHeight: "95vh",
    },

    modalImage: {
      maxWidth: "100%",
      maxHeight: window.innerWidth < 768 ? "80vh" : "90vh",
      objectFit: "contain",
    },

    modalCloseButton: {
      position: "absolute",
      top: window.innerWidth < 768 ? "-40px" : "-50px",
      right: "0",
      width: window.innerWidth < 768 ? "32px" : "40px",
      height: window.innerWidth < 768 ? "32px" : "40px",
      background: "#FFFFFF",
      border: "none",
      borderRadius: "50%",
      cursor: "pointer",
      fontSize: window.innerWidth < 768 ? "16px" : "18px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#000000",
      fontWeight: "600",
    },
  };

  const keyframes = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    .tabNavigation::-webkit-scrollbar {
      display: none;
    }
  `;

  const swatchStyles = `
    .premium-swatch {
      position: relative;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px;
      border-radius: 50%;
      border: 2px solid transparent;
    }
    
    .premium-swatch:hover {
      transform: scale(1.15);
    }
    
    .premium-swatch.active {
      border-color: #000;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }

    .swatch-circle {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 1px solid rgba(0,0,0,0.05);
      position: relative;
      overflow: hidden;
      box-shadow: inset 0 2px 4px rgba(0,0,0,0.1);
    }

    .swatch-tooltip {
      position: absolute;
      bottom: 125%;
      left: 50%;
      transform: translateX(-50%) translateY(10px);
      background: rgba(0, 0, 0, 0.9);
      color: #fff;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 500;
      white-space: nowrap;
      opacity: 0;
      visibility: hidden;
      transition: all 0.2s ease;
      z-index: 100;
      backdrop-filter: blur(4px);
    }

    .swatch-tooltip::after {
      content: '';
      position: absolute;
      top: 100%;
      left: 50%;
      margin-left: -5px;
      border-width: 5px;
      border-style: solid;
      border-color: rgba(0,0,0,0.9) transparent transparent transparent;
    }

    .premium-swatch:hover .swatch-tooltip {
      opacity: 1;
      visibility: visible;
      transform: translateX(-50%) translateY(0);
    }
  `;

  useEffect(() => {
    fetchProduct();
  }, [slug]);

  useEffect(() => {
    imageRefs.current = imageRefs.current.slice(0, getAllImages().length);
  }, [selectedColor, product]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/products/${slug}`);
      setProduct(response.data.product);

      if (response.data.product.sizes?.length > 0) {
        setSelectedSize(response.data.product.sizes[0].size);
      }
      if (response.data.product.colors?.length > 0) {
        setSelectedColor(response.data.product.colors[0].name);
      }
    } catch (error) {
      console.error("Error fetching product:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOrderOnWhatsApp = () => {
    if (!selectedSize || !selectedColor) {
      Swal.fire({
        icon: "warning",
        title: "Select Size & Color",
        text: "Please select size and color before ordering.",
        timer: 1800,
        showConfirmButton: false,
      });
      return;
    }
    const message = buildWhatsAppMessage();
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  const getAvailableStock = () => {
    if (!product || !selectedSize) return 0;
    const sizeObj = product.sizes?.find((s) => s.size === selectedSize);
    return sizeObj ? sizeObj.stock : 0;
  };

  const calculateDiscount = () => {
    if (!product?.comparePrice || !product?.price) return 0;
    return Math.round(
      ((product.comparePrice - product.price) / product.comparePrice) * 100,
    );
  };

  const handleTouchStart = (e) => {
    setSwipeStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e) => {
    if (swipeStart === null) return;
    const delta = swipeStart - e.touches[0].clientX;
    if (Math.abs(delta) > 50) {
      if (delta > 0) {
        nextImage();
      } else {
        prevImage();
      }
      setSwipeStart(null);
    }
  };

  const handleTouchEnd = () => {
    setSwipeStart(null);
  };

  if (loading) {
    return (
      <>
        <style>{keyframes + swatchStyles}</style>
        <div style={styles.container}>
          <div style={styles.loadingScreen}>
            <div style={styles.loadingSpinner}></div>
            <p
              style={{
                fontSize: window.innerWidth < 768 ? "12px" : "14px",
                fontWeight: "500",
                letterSpacing: "1px",
                textTransform: "uppercase",
              }}
            >
              Loading Product
            </p>
          </div>
        </div>
      </>
    );
  }

  if (!product) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingScreen}>
          <h2
            style={{
              fontSize: window.innerWidth < 768 ? "20px" : "28px",
              fontWeight: "300",
              letterSpacing: "1px",
              marginBottom: "16px",
            }}
          >
            Product Not Found
          </h2>
          <p
            style={{
              color: "#666666",
              textAlign: "center",
              maxWidth: "400px",
              fontSize: window.innerWidth < 768 ? "12px" : "14px",
              marginBottom: "24px",
            }}
          >
            The product you're looking for doesn't exist or has been moved.
          </p>
          <button
            onClick={() => navigate("/products")}
            style={styles.primaryButton}
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  const allImages = getAllImages();

  return (
    <>
      <style>{keyframes + swatchStyles}</style>
      <div style={styles.container}>
        {/* Breadcrumb Navigation */}
        <nav style={styles.breadcrumb}>
          <div style={styles.breadcrumbContainer}>
            <span
              onClick={() => navigate("/")}
              style={styles.breadcrumbLink}
              onMouseEnter={(e) => (e.target.style.color = "#000000")}
              onMouseLeave={(e) => (e.target.style.color = "#666666")}
            >
              Home
            </span>
            <span style={styles.breadcrumbSeparator}>•</span>
            <span
              onClick={() => navigate("/products")}
              style={styles.breadcrumbLink}
              onMouseEnter={(e) => (e.target.style.color = "#000000")}
              onMouseLeave={(e) => (e.target.style.color = "#666666")}
            >
              Products
            </span>
            <span style={styles.breadcrumbSeparator}>•</span>
            <span style={styles.breadcrumbCurrent}>
              {window.innerWidth < 480 && product.title.length > 20
                ? product.title.substring(0, 20) + "..."
                : product.title}
            </span>
          </div>
        </nav>

        {/* Main Product Layout */}
        <div style={styles.productLayout}>
          <div style={styles.productGrid}>
            {/* Image Gallery Section */}
            <div style={styles.imageSection}>
              {/* Thumbnail Column */}
              {allImages.length > 1 && (
                <div style={styles.thumbnailColumn}>
                  {allImages
                    .slice(0, window.innerWidth < 768 ? 4 : 15)
                    .map((image, index) => (
                      <div
                        key={index}
                        style={{
                          ...styles.thumbnail,
                          ...(activeImageIndex === index &&
                            styles.thumbnailActive),
                        }}
                        onClick={() => setActiveImageIndex(index)}
                        onMouseEnter={(e) => {
                          if (activeImageIndex !== index) {
                            e.currentTarget.style.borderColor = "#CCCCCC";
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (activeImageIndex !== index) {
                            e.currentTarget.style.borderColor = "transparent";
                          }
                        }}
                      >
                        <img
                          src={getImageUrl(image)}
                          alt={`${product.title} thumbnail ${index + 1}`}
                          style={styles.thumbnailImage}
                        />
                      </div>
                    ))}
                </div>
              )}

              {/* Main Image Carousel Container */}
              <div
                ref={zoomContainerRef}
                style={styles.mainImageContainer}
                onMouseMove={handleMouseMove}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                onClick={() =>
                  window.innerWidth < 1024 && setShowFullscreen(true)
                }
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                <div style={styles.mainCarousel}>
                  <div
                    style={{
                      ...styles.innerCarousel,
                      transform: `translateX(-${activeImageIndex * 100}%)`,
                    }}
                  >
                    {allImages.map((image, index) => (
                      <div key={index} style={styles.carouselSlide}>
                        <img
                          ref={(el) => (imageRefs.current[index] = el)}
                          src={getImageUrl(image)}
                          alt={`${product.title} ${index + 1}`}
                          style={{
                            ...styles.carouselImage,
                            transform:
                              isZooming &&
                              window.innerWidth >= 1024 &&
                              activeImageIndex === index &&
                              zoomLevel > 1
                                ? `scale(${zoomLevel}) translate(${(50 - zoomPosition.x) * 0.5}%, ${(50 - zoomPosition.y) * 0.5}%)`
                                : "scale(1)",
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Zoom Indicator (Desktop only) */}
                {window.innerWidth >= 1024 && (
                  <div style={styles.zoomIndicator}>Hover to Zoom</div>
                )}

                {/* Zoom Controls */}
                {window.innerWidth >= 1024 && isZooming && (
                  <div style={styles.zoomControls}>
                    <button
                      style={{
                        ...styles.zoomButton,
                        ...(zoomLevel === 1 && styles.zoomButtonActive),
                      }}
                      onClick={() => setZoomLevel(1)}
                      title="1x Zoom"
                    >
                      1x
                    </button>
                    <button
                      style={{
                        ...styles.zoomButton,
                        ...(zoomLevel === 2 && styles.zoomButtonActive),
                      }}
                      onClick={() => setZoomLevel(2)}
                      title="2x Zoom"
                    >
                      2x
                    </button>
                    <button
                      style={{
                        ...styles.zoomButton,
                        ...(zoomLevel === 3 && styles.zoomButtonActive),
                      }}
                      onClick={() => setZoomLevel(3)}
                      title="3x Zoom"
                    >
                      3x
                    </button>
                    <button
                      style={{
                        ...styles.zoomButton,
                        ...(zoomLevel === 4 && styles.zoomButtonActive),
                      }}
                      onClick={() => setZoomLevel(4)}
                      title="4x Zoom"
                    >
                      4x
                    </button>
                  </div>
                )}

                {/* Navigation Arrows */}
                {allImages.length > 1 && (
                  <>
                    <button
                      style={{ ...styles.imageNavigation, ...styles.navLeft }}
                      onClick={(e) => {
                        e.stopPropagation();
                        prevImage();
                      }}
                      onMouseEnter={(e) =>
                        (e.target.style.background = "#F5F5F5")
                      }
                      onMouseLeave={(e) =>
                        (e.target.style.background = "#FFFFFF")
                      }
                    >
                      ‹
                    </button>

                    <button
                      style={{ ...styles.imageNavigation, ...styles.navRight }}
                      onClick={(e) => {
                        e.stopPropagation();
                        nextImage();
                      }}
                      onMouseEnter={(e) =>
                        (e.target.style.background = "#F5F5F5")
                      }
                      onMouseLeave={(e) =>
                        (e.target.style.background = "#FFFFFF")
                      }
                    >
                      ›
                    </button>
                  </>
                )}

                {/* Sale Badge */}
                {calculateDiscount() > 0 && (
                  <div style={styles.badge}>Save {calculateDiscount()}%</div>
                )}

                {/* Action Buttons */}
                <div style={styles.imageActions}>
                  <button
                    style={{
                      ...styles.actionButton,
                      ...(isWishlisted && {
                        background: "#000000",
                        color: "#FFFFFF",
                      }),
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsWishlisted(!isWishlisted);
                    }}
                    onMouseEnter={(e) => {
                      if (!isWishlisted) {
                        e.target.style.background = "#F5F5F5";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isWishlisted) {
                        e.target.style.background = "#FFFFFF";
                      }
                    }}
                  >
                    ♡
                  </button>

                  <button
                    style={styles.actionButton}
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowFullscreen(true);
                    }}
                    onMouseEnter={(e) =>
                      (e.target.style.background = "#F5F5F5")
                    }
                    onMouseLeave={(e) =>
                      (e.target.style.background = "#FFFFFF")
                    }
                  >
                    ⌕
                  </button>
                </div>
              </div>
            </div>

            {/* Product Information Section */}
            <div style={styles.productInfo}>
              {/* Product Header */}
              <div style={styles.productHeader}>
                <span style={styles.brand}>
                  {product.specifications?.brand || "Premium Brand"}
                </span>
                <div style={styles.rating}>
                  <div style={styles.stars}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        style={{
                          ...styles.star,
                          ...(star <= 4.8 && styles.starFilled),
                        }}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <span style={styles.ratingText}>4.8 (127)</span>
                </div>
              </div>

              {/* Product Title */}
              <h1 style={styles.productTitle}>{product.title}</h1>

              {/* Price Section */}
              <div style={styles.priceContainer}>
                <span style={styles.currentPrice}>
                  $0.00
                </span>
                {product.comparePrice &&
                  product.comparePrice >
                    (product.variations?.find(
                      (v) => v.colorName === selectedColor,
                    )?.price || product.price) && (
                    <>
                      <span style={styles.originalPrice}>
                        ${product.comparePrice.toFixed(2)}
                      </span>
                      <span style={styles.savingsTag}>
                        Save $
                        {(
                          (product.comparePrice || 0) -
                          (product.variations?.find(
                            (v) => v.colorName === selectedColor,
                          )?.price || product.price)
                        ).toFixed(2)}
                      </span>
                    </>
                  )}
              </div>

              {/* Size Selection */}
              {product.sizes && product.sizes.length > 0 && (
                <div style={styles.optionGroup}>
                  <div style={styles.optionHeader}>
                    <span style={styles.optionLabel}>Size: {selectedSize}</span>
                    <span
                      style={styles.optionHelper}
                      onClick={() => setShowSizeGuide(true)}
                    >
                      Size Guide
                    </span>
                  </div>
                  <div style={styles.optionGrid}>
                    {product.sizes.map((sizeObj) => {
                      const size = sizeObj.size || sizeObj;
                      const stock = sizeObj.stock || 0;

                      return (
                        <button
                          key={size}
                          style={{
                            ...styles.sizeOption,
                            ...(selectedSize === size &&
                              styles.sizeOptionActive),
                            ...(stock === 0 && styles.sizeOptionDisabled),
                          }}
                          onClick={() => stock > 0 && setSelectedSize(size)}
                          disabled={stock === 0}
                          onMouseEnter={(e) => {
                            if (stock > 0 && selectedSize !== size) {
                              e.target.style.borderColor = "#CCCCCC";
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (selectedSize !== size) {
                              e.target.style.borderColor = "#E5E5E5";
                            }
                          }}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Color Selection - UPDATED with image filtering */}
              {product.colors && product.colors.length > 0 && (
                <div style={styles.optionGroup}>
                  <div style={styles.optionHeader}>
                    <span style={styles.optionLabel}>
                      Color:{" "}
                      {window.innerWidth < 480 && selectedColor.length > 10
                        ? selectedColor.substring(0, 10) + "..."
                        : selectedColor}
                    </span>
                    <span
                      style={{
                        ...styles.optionHelper,
                        fontSize: window.innerWidth < 768 ? "10px" : "12px",
                      }}
                    >
                      {product.colors.length} options
                    </span>
                  </div>
                  <div style={styles.optionGrid}>
                    {(product.variations || product.colors || []).map(
                      (variation, index) => {
                        const colorName =
                          variation.colorName || variation.name || variation;
                        const combinedColors = parseColorName(colorName);

                        // Using the user's colorCode structure if available, else falling back
                        const colorCodes = variation.colorCode ||
                          combinedColors || [colorName];

                        let backgroundStyle;
                        if (colorCodes.length > 1) {
                          const c1 = getColorHex(colorCodes[0]);
                          const c2 = getColorHex(colorCodes[1]);
                          backgroundStyle = {
                            background: `linear-gradient(135deg, ${c1} 50%, ${c2} 50%)`,
                          };
                        } else {
                          backgroundStyle = {
                            backgroundColor: getColorHex(colorCodes[0]),
                          };
                        }

                        return (
                          <div
                            key={index}
                            className={`premium-swatch ${selectedColor === colorName ? "active" : ""}`}
                            onClick={() => handleColorSelect(colorName)}
                          >
                            <div
                              className="swatch-circle"
                              style={backgroundStyle}
                            />
                            <div className="swatch-tooltip">{colorName}</div>
                          </div>
                        );
                      },
                    )}
                  </div>
                </div>
              )}

              {/* Quantity and Stock */}
              <div style={styles.quantityContainer}>
                <div style={styles.quantityGroup}>
                  <span style={styles.optionLabel}>Quantity</span>
                  <div style={styles.quantityControls}>
                    <button
                      style={{
                        ...styles.quantityButton,
                        ...(quantity <= 1 && {
                          opacity: "0.4",
                          cursor: "not-allowed",
                        }),
                      }}
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={quantity <= 1}
                      onMouseEnter={(e) => {
                        if (quantity > 1) {
                          e.target.style.background = "#F5F5F5";
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = "#FFFFFF";
                      }}
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 1;
                        setQuantity(
                          Math.min(Math.max(1, val), getAvailableStock()),
                        );
                      }}
                      style={styles.quantityInput}
                      min="1"
                      max={getAvailableStock()}
                    />
                    <button
                      style={{
                        ...styles.quantityButton,
                        ...(quantity >= getAvailableStock() && {
                          opacity: "0.4",
                          cursor: "not-allowed",
                        }),
                      }}
                      onClick={() =>
                        setQuantity(Math.min(getAvailableStock(), quantity + 1))
                      }
                      disabled={quantity >= getAvailableStock()}
                      onMouseEnter={(e) => {
                        if (quantity < getAvailableStock()) {
                          e.target.style.background = "#F5F5F5";
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = "#FFFFFF";
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div style={styles.stockIndicator}>
                  <div style={styles.stockDot}></div>
                  <span>{getAvailableStock()} in stock</span>
                </div>
              </div>

              <div style={styles.actionButtonsContainer}>
                <button
                  style={{
                    ...styles.primaryButton,
                    background: getAvailableStock() === 0 ? "#ccc" : "#000000",
                    color: "#FFFFFF",
                    fontSize: window.innerWidth < 768 ? "13px" : "15px",
                    gap: "8px",
                    ...((getAvailableStock() === 0 ||
                      !selectedSize ||
                      !selectedColor) &&
                      styles.buttonDisabled),
                  }}
                  onClick={handleAddToCart}
                  disabled={
                    getAvailableStock() === 0 ||
                    !selectedSize ||
                    !selectedColor ||
                    addingToCart
                  }
                  onMouseEnter={(e) => {
                    if (!e.target.disabled)
                      e.target.style.background = "#333333";
                  }}
                  onMouseLeave={(e) => {
                    if (!e.target.disabled)
                      e.target.style.background = "#000000";
                  }}
                >
                  {addingToCart
                    ? "Adding to Cart..."
                    : getAvailableStock() === 0
                      ? "Out of Stock"
                      : "Add to Cart"}
                </button>
              </div>

              {/* Features Section */}
              <div style={styles.featuresSection}>
                <div style={styles.featuresTitle}>Key Features</div>
                <div style={styles.featuresGrid}>
                  {Array.isArray(product.features) &&
                  product.features.length > 0 ? (
                    product.features.map((feature, idx) => (
                      <div key={idx} style={styles.featureItem}>
                        <div style={styles.featureIcon}>⭐</div>
                        <div style={styles.featureContent}>
                          <div style={styles.featureTitle}>
                            {feature.title || feature}
                          </div>
                          {feature.description && (
                            <div style={styles.featureDescription}>
                              {feature.description}
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <>
                      <div style={styles.featureItem}>
                        <div style={styles.featureIcon}>🚚</div>
                        <div style={styles.featureContent}>
                          <div style={styles.featureTitle}>Free Shipping</div>
                          <div style={styles.featureDescription}>
                            Complimentary delivery on orders over $75
                          </div>
                        </div>
                      </div>
                      <div style={styles.featureItem}>
                        <div style={styles.featureIcon}>↩</div>
                        <div style={styles.featureContent}>
                          <div style={styles.featureTitle}>Easy Returns</div>
                          <div style={styles.featureDescription}>
                            60-day return policy with free returns
                          </div>
                        </div>
                      </div>
                      <div style={styles.featureItem}>
                        <div style={styles.featureIcon}>🔒</div>
                        <div style={styles.featureContent}>
                          <div style={styles.featureTitle}>Secure Payment</div>
                          <div style={styles.featureDescription}>
                            Bank-level security for all transactions
                          </div>
                        </div>
                      </div>
                      <div style={styles.featureItem}>
                        <div style={styles.featureIcon}>⭐</div>
                        <div style={styles.featureContent}>
                          <div style={styles.featureTitle}>Premium Quality</div>
                          <div style={styles.featureDescription}>
                            Authentic products with warranty
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Product Details Tabs */}
          <div style={styles.tabsSection}>
            <div style={styles.tabNavigation} className="tabNavigation">
              {[
                {
                  id: "description",
                  label: window.innerWidth < 480 ? "Info" : "Description",
                },
                {
                  id: "specifications",
                  label: window.innerWidth < 480 ? "Specs" : "Specifications",
                },
                {
                  id: "reviews",
                  label: window.innerWidth < 480 ? "Reviews" : "Reviews (127)",
                },
                {
                  id: "shipping",
                  label:
                    window.innerWidth < 480 ? "Shipping" : "Shipping & Returns",
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  style={{
                    ...styles.tabButton,
                    ...(activeTab === tab.id && styles.tabButtonActive),
                  }}
                  onClick={() => setActiveTab(tab.id)}
                  onMouseEnter={(e) => {
                    if (activeTab !== tab.id) {
                      e.target.style.color = "#000000";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (activeTab !== tab.id) {
                      e.target.style.color = "#666666";
                    }
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={styles.tabContent}>
              {activeTab === "description" && (
                <div>
                  <h3 style={styles.tabTitle}>Product Description</h3>
                  <p style={styles.tabSubtitle}>
                    Crafted with precision and designed for the modern
                    lifestyle.
                  </p>
                  <div
                    style={{
                      fontSize: window.innerWidth < 768 ? "13px" : "16px",
                      lineHeight: "1.6",
                      color: "#000000ff",
                    }}
                  >
                    <p style={{ marginBottom: "20px" }}>
                      {product.description ||
                        "This premium product represents the perfect blend of contemporary design and exceptional quality. Each piece is meticulously crafted using the finest materials and attention to detail that defines BLITZLY."}
                    </p>
                    <ul
                      style={{
                        paddingLeft: window.innerWidth < 768 ? "16px" : "20px",
                        marginBottom: "20px",
                      }}
                    >
                      <li style={{ marginBottom: "8px" }}>
                        Premium materials and construction
                      </li>
                      <li style={{ marginBottom: "8px" }}>
                        Timeless design suitable for any occasion
                      </li>
                      <li style={{ marginBottom: "8px" }}>
                        Exceptional comfort and durability
                      </li>
                      <li style={{ marginBottom: "8px" }}>
                        Easy care and maintenance
                      </li>
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === "specifications" && (
                <div>
                  <h3 style={styles.tabTitle}>Specifications</h3>
                  <p style={styles.tabSubtitle}>
                    Detailed product information and technical specifications.
                  </p>
                  <div style={{ overflowX: "auto" }}>
                    <table style={styles.specsTable}>
                      <tbody>
                        <tr style={styles.specsRow}>
                          <td style={styles.specsLabel}>Material</td>
                          <td style={styles.specsValue}>
                            {product.specifications?.material ||
                              "Premium quality materials"}
                          </td>
                        </tr>
                        <tr style={styles.specsRow}>
                          <td style={styles.specsLabel}>Care</td>
                          <td style={styles.specsValue}>
                            {product.specifications?.care ||
                              "Professional care recommended"}
                          </td>
                        </tr>
                        <tr style={styles.specsRow}>
                          <td style={styles.specsLabel}>Origin</td>
                          <td style={styles.specsValue}>
                            {product.specifications?.origin || "Imported"}
                          </td>
                        </tr>
                        <tr style={styles.specsRow}>
                          <td style={styles.specsLabel}>Warranty</td>
                          <td style={styles.specsValue}>
                            1-year manufacturer warranty
                          </td>
                        </tr>
                        <tr style={styles.specsRow}>
                          <td style={styles.specsLabel}>Sizes</td>
                          <td style={styles.specsValue}>
                            {product.sizes
                              ?.map((s) => s.size || s)
                              .join(", ") || "Multiple sizes available"}
                          </td>
                        </tr>
                        <tr style={styles.specsRow}>
                          <td style={styles.specsLabel}>Colors</td>
                          <td style={styles.specsValue}>
                            {product.colors
                              ?.map((c) => c.name || c)
                              .join(", ") || "Multiple colors available"}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === "reviews" && (
                <div>
                  <h3 style={styles.tabTitle}>Customer Reviews</h3>
                  <p style={styles.tabSubtitle}>
                    What our customers say about this product.
                  </p>
                  <div
                    style={{
                      textAlign: "center",
                      padding:
                        window.innerWidth < 768 ? "40px 16px" : "60px 20px",
                      background: "#FAFAFA",
                      border: "1px solid #E5E5E5",
                      borderRadius: "4px",
                    }}
                  >
                    <h4
                      style={{
                        fontSize: window.innerWidth < 768 ? "16px" : "18px",
                        fontWeight: "300",
                        color: "#000000",
                        marginBottom: "12px",
                      }}
                    >
                      No Reviews Yet
                    </h4>
                    <p
                      style={{
                        color: "#666666",
                        marginBottom: "24px",
                        fontSize: window.innerWidth < 768 ? "12px" : "14px",
                      }}
                    >
                      Be the first to review this product and help others make
                      informed decisions.
                    </p>
                    <button
                      style={{
                        ...styles.primaryButton,
                        width: "auto",
                        minWidth: window.innerWidth < 768 ? "140px" : "160px",
                      }}
                    >
                      Write Review
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "shipping" && (
                <div>
                  <h3 style={styles.tabTitle}>Shipping & Returns</h3>
                  <p style={styles.tabSubtitle}>
                    Delivery options and return policy information.
                  </p>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        window.innerWidth < 768
                          ? "1fr"
                          : "repeat(auto-fit, minmax(280px, 1fr))",
                      gap: window.innerWidth < 768 ? "24px" : "32px",
                    }}
                  >
                    <div>
                      <h4
                        style={{
                          fontSize: window.innerWidth < 768 ? "14px" : "16px",
                          fontWeight: "600",
                          marginBottom: "16px",
                          color: "#000000",
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                        }}
                      >
                        Shipping Options
                      </h4>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "16px",
                        }}
                      >
                        {[
                          {
                            title: "Standard Shipping",
                            time: "5-7 business days",
                            price: "FREE over $75",
                          },
                          {
                            title: "Express Shipping",
                            time: "2-3 business days",
                            price: "$15.00",
                          },
                          {
                            title: "Next Day Delivery",
                            time: "Next business day",
                            price: "$25.00",
                          },
                        ].map((option, index) => (
                          <div
                            key={index}
                            style={{
                              paddingBottom: "12px",
                              borderBottom: "1px solid #E5E5E5",
                            }}
                          >
                            <div
                              style={{
                                fontWeight: "600",
                                color: "#000000",
                                marginBottom: "4px",
                                fontSize:
                                  window.innerWidth < 768 ? "12px" : "13px",
                              }}
                            >
                              {option.title}
                            </div>
                            <div
                              style={{
                                fontSize:
                                  window.innerWidth < 768 ? "11px" : "12px",
                                color: "#666666",
                                marginBottom: "4px",
                              }}
                            >
                              {option.time}
                            </div>
                            <div
                              style={{
                                fontWeight: "600",
                                color: "#000000",
                                fontSize:
                                  window.innerWidth < 768 ? "12px" : "13px",
                              }}
                            >
                              {option.price}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4
                        style={{
                          fontSize: window.innerWidth < 768 ? "14px" : "16px",
                          fontWeight: "600",
                          marginBottom: "16px",
                          color: "#000000",
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                        }}
                      >
                        Returns Policy
                      </h4>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "12px",
                        }}
                      >
                        <div
                          style={{
                            paddingBottom: "12px",
                            borderBottom: "1px solid #E5E5E5",
                          }}
                        >
                          <div
                            style={{
                              fontWeight: "600",
                              color: "#000000",
                              marginBottom: "4px",
                              fontSize:
                                window.innerWidth < 768 ? "12px" : "13px",
                            }}
                          >
                            60-Day Returns
                          </div>
                          <div
                            style={{
                              fontSize:
                                window.innerWidth < 768 ? "11px" : "12px",
                              color: "#666666",
                            }}
                          >
                            Extended return period for your peace of mind
                          </div>
                        </div>
                        <div
                          style={{
                            paddingBottom: "12px",
                            borderBottom: "1px solid #E5E5E5",
                          }}
                        >
                          <div
                            style={{
                              fontWeight: "600",
                              color: "#000000",
                              marginBottom: "4px",
                              fontSize:
                                window.innerWidth < 768 ? "12px" : "13px",
                            }}
                          >
                            Free Return Shipping
                          </div>
                          <div
                            style={{
                              fontSize:
                                window.innerWidth < 768 ? "11px" : "12px",
                              color: "#666666",
                            }}
                          >
                            We cover all return shipping costs
                          </div>
                        </div>
                        <div
                          style={{
                            paddingBottom: "12px",
                            borderBottom: "1px solid #E5E5E5",
                          }}
                        >
                          <div
                            style={{
                              fontWeight: "600",
                              color: "#000000",
                              marginBottom: "4px",
                              fontSize:
                                window.innerWidth < 768 ? "12px" : "13px",
                            }}
                          >
                            Full Refund Guarantee
                          </div>
                          <div
                            style={{
                              fontSize:
                                window.innerWidth < 768 ? "11px" : "12px",
                              color: "#666666",
                            }}
                          >
                            100% money back on eligible returns
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Fullscreen Image Modal */}
        {showFullscreen && (
          <div style={styles.modal} onClick={() => setShowFullscreen(false)}>
            <div
              style={styles.modalContent}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={getImageUrl(
                  allImages[activeImageIndex] || product.images?.main,
                )}
                alt={product.title}
                style={styles.modalImage}
              />
              <button
                style={styles.modalCloseButton}
                onClick={() => setShowFullscreen(false)}
                onMouseEnter={(e) => (e.target.style.background = "#F5F5F5")}
                onMouseLeave={(e) => (e.target.style.background = "#FFFFFF")}
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Size Guide Modal */}
        {showSizeGuide && (
          <div style={styles.modal} onClick={() => setShowSizeGuide(false)}>
            <div
              style={{
                background: "#FFFFFF",
                border: "1px solid #E5E5E5",
                borderRadius: "8px",
                padding:
                  window.innerWidth < 480
                    ? "16px"
                    : window.innerWidth < 768
                      ? "20px"
                      : "32px",
                maxWidth: window.innerWidth < 768 ? "95vw" : "700px",
                width: "90%",
                maxHeight: "85vh",
                overflow: "auto",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: window.innerWidth < 768 ? "16px" : "24px",
                  paddingBottom: "16px",
                  borderBottom: "1px solid #E5E5E5",
                  flexWrap: "wrap",
                  gap: "12px",
                }}
              >
                <h3
                  style={{
                    fontSize:
                      window.innerWidth < 480
                        ? "16px"
                        : window.innerWidth < 768
                          ? "18px"
                          : "24px",
                    fontWeight: "300",
                    color: "#000000",
                    letterSpacing: "1px",
                    margin: "0",
                  }}
                >
                  Size Guide
                </h3>
                <button
                  style={{
                    ...styles.modalCloseButton,
                    position: "static",
                    width: window.innerWidth < 768 ? "28px" : "32px",
                    height: window.innerWidth < 768 ? "28px" : "32px",
                    fontSize: window.innerWidth < 768 ? "14px" : "16px",
                  }}
                  onClick={() => setShowSizeGuide(false)}
                  onMouseEnter={(e) => (e.target.style.background = "#F5F5F5")}
                  onMouseLeave={(e) => (e.target.style.background = "#FFFFFF")}
                >
                  ✕
                </button>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table style={styles.specsTable}>
                  <thead>
                    <tr style={{ background: "#FAFAFA" }}>
                      <th
                        style={{ ...styles.specsLabel, background: "#FAFAFA" }}
                      >
                        Size
                      </th>
                      <th
                        style={{ ...styles.specsLabel, background: "#FAFAFA" }}
                      >
                        Chest (in)
                      </th>
                      <th
                        style={{ ...styles.specsLabel, background: "#FAFAFA" }}
                      >
                        Waist (in)
                      </th>
                      <th
                        style={{ ...styles.specsLabel, background: "#FAFAFA" }}
                      >
                        Length (in)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["XS", "32-34", "28-30", "26"],
                      ["S", "34-36", "30-32", "27"],
                      ["M", "36-38", "32-34", "28"],
                      ["L", "38-40", "34-36", "29"],
                      ["XL", "40-42", "36-38", "30"],
                      ["XXL", "42-44", "38-40", "31"],
                    ].map((row, index) => (
                      <tr key={index} style={styles.specsRow}>
                        {row.map((cell, cellIndex) => (
                          <td
                            key={cellIndex}
                            style={{
                              ...styles.specsValue,
                              fontWeight: cellIndex === 0 ? "600" : "400",
                              color: cellIndex === 0 ? "#000000" : "#666666",
                            }}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div
                style={{
                  marginTop: window.innerWidth < 768 ? "16px" : "24px",
                  paddingTop: window.innerWidth < 768 ? "16px" : "24px",
                  borderTop: "1px solid #E5E5E5",
                }}
              >
                <h4
                  style={{
                    fontSize: window.innerWidth < 768 ? "14px" : "16px",
                    fontWeight: "600",
                    marginBottom: "16px",
                    color: "#000000",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  How to Measure
                </h4>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      window.innerWidth < 480
                        ? "1fr"
                        : "repeat(auto-fit, minmax(140px, 1fr))",
                    gap: "12px",
                  }}
                >
                  {[
                    { label: "Chest", desc: "Measure around the fullest part" },
                    {
                      label: "Waist",
                      desc: "Measure around natural waistline",
                    },
                    { label: "Length", desc: "Measure from shoulder to hem" },
                    { label: "Shoulder", desc: "Measure point to point" },
                  ].map((tip, index) => (
                    <div
                      key={index}
                      style={{
                        padding: window.innerWidth < 768 ? "8px" : "12px",
                        background: "#FAFAFA",
                        border: "1px solid #E5E5E5",
                        borderRadius: "4px",
                      }}
                    >
                      <div
                        style={{
                          fontWeight: "600",
                          color: "#000000",
                          marginBottom: "4px",
                          fontSize: window.innerWidth < 768 ? "10px" : "12px",
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                        }}
                      >
                        {tip.label}
                      </div>
                      <div
                        style={{
                          fontSize: window.innerWidth < 768 ? "10px" : "11px",
                          color: "#666666",
                          lineHeight: "1.3",
                        }}
                      >
                        {tip.desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <Footer />
      </div>
    </>
  );
};

export default ProductDetail;
