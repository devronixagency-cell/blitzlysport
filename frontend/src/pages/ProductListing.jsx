import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Heart,
  Eye,
  ArrowRight,
  X,
  Search,
  Check,
  Star,
  Sliders,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import axios from "axios";
import { useCart } from "../context/CartContext";
import Footer from "../components/Footer";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import SocialBar from "../components/SocialBar";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ProductListing = () => {
  const { parentCategory, category } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // Core State
  const [products, setProducts] = useState([]);
  const [allCategories, setAllCategories] = useState({});
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState({});

  // UI State
  const [quickView, setQuickView] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [wishlist, setWishlist] = useState(new Set());
  const [hoveredProduct, setHoveredProduct] = useState(null);
  const [imageIndices, setImageIndices] = useState({});
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [priceRangeValues, setPriceRangeValues] = useState([0, 1000]);

  const productsPerPage = 16;

  // Filters State
  const [filters, setFilters] = useState({
    searchQuery: "",
    selectedSizes: [],
    priceRange: [0, 1000],
    sortBy: "relevance",
    category: "",
    brand: "",
    rating: 0,
    inStock: false,
    onSale: false,
    newArrivals: false,
    trending: false,
    featured: false,
  });

  const getCategoryBannerImage = () => {
    const categoryLower = category?.toLowerCase() || "";
    const parentCategoryLower = parentCategory?.toLowerCase() || "";

    // Men's categories
    if (parentCategoryLower === "men") {
      if (categoryLower.includes("jacket"))
        return "/assets/img/men/menjackets.jpg";
      if (categoryLower.includes("suit")) return "/assets/img/mss.png";
      if (categoryLower.includes("jeans"))
        return "/assets/img/men/menjeans.jpg";
      if (categoryLower.includes("gloves") || categoryLower.includes("trouser"))
        return "/assets/img/mgg.png";
      if (categoryLower.includes("footwear"))
        return "/assets/img/men/menfootwear.jpeg";
      return "/assets/img/selling.png";
    }

    // Women's categories
    if (parentCategoryLower === "women") {
      if (categoryLower.includes("jacket"))
        return "/assets/img/women/womenjackets.jpg";
      if (categoryLower.includes("suit"))
        return "/assets/img/women/womensuits.jpg";
      if (categoryLower.includes("jean"))
        return "/assets/img/women/womenjeans.jpg";
      if (categoryLower.includes("glove"))
        return "/assets/img/women/womengloves.jpg";
      if (categoryLower.includes("footwear"))
        return "/assets/img/women/womenfootwear.jpg";
    }

    // Sports wear
    if (parentCategoryLower === "sports-wear") {
      if (categoryLower.includes("jacket"))
        return "/assets/img/sportsjacket.png";
      if (categoryLower.includes("shirt") || categoryLower.includes("top"))
        return "/assets/img/sportstop.png";
      if (categoryLower.includes("pant") || categoryLower.includes("short"))
        return "/assets/img/sportspants.png";
      if (categoryLower.includes("shoe")) return "/assets/img/sportsshoes.png";
      return "/assets/img/selling.png";
    }

    return "/assets/img/selling.png";
  };

  const getDisplayCategory = () => {
    if (category) {
      return category
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
    }
    if (parentCategory === "sports-wear") return "Sports Wear";
    if (parentCategory)
      return parentCategory.charAt(0).toUpperCase() + parentCategory.slice(1);
    return "All Equipment";
  };

  // Filter Options
  const sizeOptions = [
    { name: "XS", value: "xs" },
    { name: "S", value: "s" },
    { name: "M", value: "m" },
    { name: "L", value: "l" },
    { name: "XL", value: "xl" },
    { name: "XXL", value: "xxl" },
  ];

  const sortOptions = [
    { value: "relevance", label: "Most Relevant" },
    { value: "newest", label: "Latest Arrivals" },
    { value: "price-asc", label: "Price: Low to High" },
    { value: "price-desc", label: "Price: High to Low" },
    { value: "popular", label: "Most Popular" },
    { value: "rating", label: "Highest Rated" },
  ];

  const categoryOptions = [
    { name: "All Categories", value: "" },
    { name: "Jackets", value: "jackets" },
    { name: "Suits", value: "suits" },
    { name: "Pants", value: "pants" },
    { name: "Gloves", value: "gloves" },
    { name: "Footwear", value: "footwear" },
    { name: "Accessories", value: "accessories" },
  ];

  const brandOptions = [
    { name: "All Brands", value: "" },
    { name: "BLITZLY", value: "blitzly" },
    { name: "Elite Fashion", value: "elite" },
    { name: "Premium Line", value: "premium" },
  ];

  const quickFilters = [
    { name: "New Arrivals", key: "newArrivals" },
    { name: "On Sale", key: "onSale" },
    { name: "Trending", key: "trending" },
    { name: "In Stock", key: "inStock" },
  ];

  // Utility Functions
  const safeNumber = (value, fallback = 0) => {
    const num = parseFloat(value);
    return !isNaN(num) && isFinite(num) ? num : fallback;
  };

  const safeString = (value, fallback = "") => {
    return typeof value === "string" && value.trim() ? value.trim() : fallback;
  };

  const getImageUrl = (product) => {
    try {
      if (!product || !product.images) return null;
      const mainImage = product.images.main;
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
        if (mainImage.startsWith("uploads/"))
          return `${API_BASE_URL}/${mainImage}`;
        return `${API_BASE_URL}/uploads/products/${mainImage}`;
      }
      return null;
    } catch (error) {
      return null;
    }
  };

  const getGalleryImages = (product) => {
    try {
      if (
        !product ||
        !product.images ||
        !product.images.gallery ||
        !Array.isArray(product.images.gallery)
      )
        return [];
      return product.images.gallery
        .slice(0, 6)
        .map((image) => {
          if (typeof image === "object" && image.url) return image.url;
          if (typeof image === "string") {
            if (image.startsWith("http://") || image.startsWith("https://"))
              return image;
            if (image.includes("cloudinary.com"))
              return image.startsWith("//") ? `https:${image}` : image;
            if (image.startsWith("uploads/")) return `${API_BASE_URL}/${image}`;
            return `${API_BASE_URL}/uploads/products/${image}`;
          }
          return null;
        })
        .filter((url) => url !== null);
    } catch (error) {
      return [];
    }
  };

  // Filtered products logic
  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    if (filters.searchQuery.trim()) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter((product) => {
        const searchableFields = [
          safeString(product.title),
          safeString(product.brand),
          safeString(product.productCategory),
        ]
          .join(" ")
          .toLowerCase();
        return query
          .split(" ")
          .every((term) => searchableFields.includes(term));
      });
    }

    if (filters.category) {
      const selectedCat = filters.category.toLowerCase();
      filtered = filtered.filter((product) => {
        // Robust check across possible category fields
        const prodCat = (product.productCategory || "").toLowerCase();
        const catObjName = (product.category?.name || "").toLowerCase();
        const titleCat = (product.title || "").toLowerCase();

        return (
          prodCat.includes(selectedCat) ||
          catObjName.includes(selectedCat) ||
          titleCat.includes(selectedCat)
        );
      });
    }

    if (filters.brand) {
      filtered = filtered.filter(
        (product) =>
          product.brand &&
          product.brand.toLowerCase() === filters.brand.toLowerCase(),
      );
    }

    if (filters.selectedSizes.length > 0) {
      filtered = filtered.filter((product) => {
        if (product.sizes && Array.isArray(product.sizes)) {
          return filters.selectedSizes.some((selectedSize) =>
            product.sizes.some(
              (productSize) =>
                productSize.size &&
                productSize.size.toLowerCase() === selectedSize.toLowerCase(),
            ),
          );
        }
        return true;
      });
    }

    filtered = filtered.filter((product) => {
      const price = safeNumber(product.price);
      return price >= filters.priceRange[0] && price <= filters.priceRange[1];
    });

    if (filters.rating > 0)
      filtered = filtered.filter(
        (product) => (product.rating || 0) >= filters.rating,
      );
    if (filters.inStock)
      filtered = filtered.filter((product) => product.inStock);
    if (filters.onSale)
      filtered = filtered.filter(
        (product) =>
          safeNumber(product.comparePrice) > safeNumber(product.price),
      );
    if (filters.newArrivals)
      filtered = filtered.filter((product) => product.isNewArrival);
    if (filters.trending)
      filtered = filtered.filter((product) => product.isTrending);

    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case "price-asc":
          return safeNumber(a.price) - safeNumber(b.price);
        case "price-desc":
          return safeNumber(b.price) - safeNumber(a.price);
        case "popular":
          return (b.reviewCount || 0) - (a.reviewCount || 0);
        case "rating":
          return (b.rating || 0) - (a.rating || 0);
        case "newest":
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        case "relevance":
        default:
          const scoreA =
            (a.rating || 0) * 0.3 +
            (a.reviewCount || 0) * 0.2 +
            (a.isBestSeller ? 0.5 : 0);
          const scoreB =
            (b.rating || 0) * 0.3 +
            (b.reviewCount || 0) * 0.2 +
            (b.isBestSeller ? 0.5 : 0);
          return scoreB - scoreA;
      }
    });

    return filtered;
  }, [products, filters]);

  const toggleFilter = useCallback((filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: prev[filterType].includes(value)
        ? prev[filterType].filter((item) => item !== value)
        : [...prev[filterType], value],
    }));
  }, []);

  const toggleBooleanFilter = useCallback((filterType) => {
    setFilters((prev) => ({ ...prev, [filterType]: !prev[filterType] }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilters({
      searchQuery: "",
      selectedSizes: [],
      priceRange: [0, 1000],
      sortBy: "relevance",
      category: "",
      brand: "",
      rating: 0,
      inStock: false,
      onSale: false,
      newArrivals: false,
      trending: false,
      featured: false,
    });
    setPriceRangeValues([0, 1000]);
    setCurrentPage(1);
  }, []);

  const toggleWishlist = useCallback((productId) => {
    setWishlist((prev) => {
      const newWishlist = new Set(prev);
      if (newWishlist.has(productId)) newWishlist.delete(productId);
      else newWishlist.add(productId);
      return newWishlist;
    });
  }, []);

  const handleAddToCart = async (product, e) => {
    e?.stopPropagation();

    // Safety check incase inStock is undefined
    const isAvailable = product.inStock !== false;

    if (!isAvailable) {
      Swal.fire({
        icon: "error",
        title: "Out of Stock",
        timer: 1800,
        showConfirmButton: false,
        customClass: { popup: "pl-swal-popup" },
      });
      return;
    }

    setAddingToCart((prev) => ({ ...prev, [product._id]: true }));

    try {
      const availableSize =
        product.sizes?.find((s) => s.stock > 0)?.size || "M";
      const availableColor = product.colors?.[0]?.name || "";
      const result = await addToCart(
        product._id,
        1,
        availableSize,
        availableColor,
      );
      if (!result.success) {
        await Swal.fire({
          icon: "error",
          title: "Unable to add product",
          text: result.message || "Failed to add product",
          timer: 1800,
          showConfirmButton: false,
          customClass: { popup: "pl-swal-popup" },
        });
        return;
      }

      toast.success(
        "Added to inquiry cart. Keep browsing, then use the bottom bar to review products or contact us.",
      );
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to add product",
        timer: 1800,
        showConfirmButton: false,
      });
    } finally {
      setAddingToCart((prev) => ({ ...prev, [product._id]: false }));
    }
  };

  const handlePriceRangeChange = (value, index) => {
    const newRange = [...priceRangeValues];
    newRange[index] = value;
    if (index === 0 && value > newRange[1]) newRange[1] = value;
    if (index === 1 && value < newRange[0]) newRange[0] = value;
    setPriceRangeValues(newRange);
    setFilters((prev) => ({ ...prev, priceRange: newRange }));
  };

  // Fetch Data
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/categories`);
        setAllCategories(response.data.categories || {});
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        let url = `${API_BASE_URL}/api/products?limit=1000&`;
        let apiParentCategory = parentCategory;
        if (parentCategory === "sports-wear") apiParentCategory = "Sports Wear";
        else if (parentCategory === "men") apiParentCategory = "Men";
        else if (parentCategory === "women") apiParentCategory = "Women";

        if (apiParentCategory)
          url += `parentCategory=${encodeURIComponent(apiParentCategory)}&`;

        if (category && allCategories[apiParentCategory]) {
          const categoryObj = allCategories[apiParentCategory]?.find(
            (cat) => cat?.name?.toLowerCase().replace(/\s+/g, "-") === category,
          );
          if (categoryObj?._id) url += `category=${categoryObj._id}&`;
        }

        const response = await axios.get(url);
        const productsData = response.data.products || [];

        const sanitizedProducts = productsData.map((product) => {
          // Robust Category Detection
          let categoryName = "";
          if (product.category && typeof product.category === "object") {
            categoryName = product.category.name;
          } else if (product.category) {
            Object.values(allCategories).forEach((catList) => {
              const catObj = catList.find((c) => c._id === product.category);
              if (catObj) categoryName = catObj.name;
            });
          } else if (product.productCategory) {
            categoryName = product.productCategory;
          }

          // Robust Stock Detection
          const inStockStatus =
            product.countInStock !== undefined
              ? product.countInStock > 0
              : product.inStock !== false; // Default to true if undefined

          return {
            ...product,
            price: 0,
            comparePrice: safeNumber(product.comparePrice),
            title: safeString(product.title, "Premium Equipment"),
            rating: safeNumber(product.rating, 0),
            reviewCount: safeNumber(product.reviewCount, 0),
            isPremium: !!product.isPremium,
            isTrending: !!product.isTrending,
            isNewArrival: !!product.isNewArrival,
            inStock: inStockStatus,
            brand: product.brand || "Blitzly",
            productCategory: categoryName || "Other",
            images: product.images || { main: null, gallery: [] },
          };
        });

        setProducts(sanitizedProducts);
      } catch (error) {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    if (Object.keys(allCategories).length > 0 || !parentCategory) {
      fetchProducts();
    }
  }, [parentCategory, category, allCategories]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const currentProducts = filteredProducts.slice(
    (currentPage - 1) * productsPerPage,
    currentPage * productsPerPage,
  );
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.searchQuery) count++;
    if (filters.category) count++;
    if (filters.brand) count++;
    if (filters.selectedSizes.length) count++;
    if (filters.rating > 0) count++;
    if (filters.inStock) count++;
    if (filters.onSale) count++;
    if (filters.newArrivals) count++;
    if (filters.trending) count++;
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < 1000) count++;
    return count;
  };

  const Product360View = ({ product, hoveredProduct }) => {
    const imageUrl = getImageUrl(product);
    const galleryImages = getGalleryImages(product);
    const currentImageIndex = imageIndices[product._id] || 0;
    const displayImage =
      galleryImages.length > 0 && hoveredProduct === product._id
        ? galleryImages[currentImageIndex]
        : imageUrl;

    return (
      <div className="pl-img-wrap">
        {imageUrl ? (
          <img
            src={displayImage}
            alt={product.title}
            className="pl-main-img"
            loading="lazy"
            onError={(e) => {
              e.target.src = "/placeholder-image.jpg";
            }}
          />
        ) : (
          <div className="pl-no-img">NO IMAGE</div>
        )}
        {hoveredProduct === product._id && galleryImages.length > 1 && (
          <div className="pl-360-indicator">
            <div className="pl-360-bar">
              <div
                className="pl-360-fill"
                style={{
                  width: `${((currentImageIndex + 1) / galleryImages.length) * 100}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="pl-wrapper">
      <SocialBar />

      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&display=swap');

          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }

          .pl-wrapper {
            background-color: #ffffff;
            color: #000000;
            font-family: 'Syne', sans-serif;
            min-height: 100vh;
          }

          /* Pure Image Hero Banner */
          .pl-hero-banner {
            position: relative;
            width: 100%;
            height: clamp(300px, 45vh, 600px);
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: #f3f4f6;
            border-bottom: 1px solid #000000;
          }
          
          .pl-hero-img {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: center 20%;
          }

          /* Breadcrumbs & Controls */
          .pl-nav-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 24px clamp(20px, 4vw, 40px);
            border-bottom: 1px solid #E5E7EB;
            position: sticky;
            top: 0;
            background: #ffffff;
            z-index: 40;
          }

          .pl-breadcrumb {
            display: flex;
            align-items: center;
            gap: 12px;
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
          }

          .pl-breadcrumb a {
            color: #6B7280;
            text-decoration: none;
            transition: color 0.2s;
          }
          .pl-breadcrumb a:hover { color: #000000; }
          .pl-breadcrumb span.current { color: #000000; }

          .pl-mobile-filter-btn {
            display: none;
            align-items: center;
            gap: 8px;
            background: #000000;
            color: #ffffff;
            border: none;
            padding: 12px 20px;
            font-family: 'Syne', sans-serif;
            font-weight: 700;
            font-size: 12px;
            text-transform: uppercase;
            cursor: pointer;
          }

          /* Main Layout Split */
          .pl-main-container {
            display: flex;
            max-width: 1800px;
            margin: 0 auto;
            padding: 0 clamp(20px, 4vw, 40px);
            position: relative;
            align-items: flex-start;
          }

          /* Sidebar Filters */
          .pl-sidebar {
            flex: 0 0 280px;
            padding: 40px 40px 40px 0;
            position: sticky;
            top: 80px;
            height: calc(100vh - 80px);
            overflow-y: auto;
            border-right: 1px solid #E5E7EB;
          }
          
          .pl-sidebar::-webkit-scrollbar { width: 4px; }
          .pl-sidebar::-webkit-scrollbar-track { background: transparent; }
          .pl-sidebar::-webkit-scrollbar-thumb { background: #E5E7EB; }

          .pl-filter-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 32px;
          }

          .pl-filter-title {
            font-size: 14px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 1px;
          }

          .pl-clear-btn {
            background: none;
            border: none;
            color: #EF4444;
            font-family: 'Syne', sans-serif;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            cursor: pointer;
          }

          .pl-filter-group {
            margin-bottom: 32px;
          }

          .pl-filter-label {
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 16px;
            display: block;
            color: #6B7280;
          }

          .pl-search-input {
            width: 100%;
            padding: 12px 16px;
            border: 1px solid #D1D5DB;
            font-family: 'Syne', sans-serif;
            font-size: 13px;
            outline: none;
            border-radius: 0;
          }
          .pl-search-input:focus { border-color: #000000; }

          .pl-select {
            width: 100%;
            padding: 12px 16px;
            border: 1px solid #D1D5DB;
            font-family: 'Syne', sans-serif;
            font-size: 13px;
            outline: none;
            border-radius: 0;
            appearance: none;
            background: url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23000000%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E") no-repeat right 16px top 50%;
            background-size: 10px auto;
          }

          .pl-size-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
          }

          .pl-size-btn {
            border: 1px solid #D1D5DB;
            background: #ffffff;
            padding: 10px 0;
            font-family: 'Syne', sans-serif;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
          }
          .pl-size-btn.active {
            background: #000000;
            color: #ffffff;
            border-color: #000000;
          }

          .pl-checkbox-list {
            display: flex;
            flex-direction: column;
            gap: 12px;
          }

          .pl-checkbox-label {
            display: flex;
            align-items: center;
            gap: 12px;
            font-size: 13px;
            font-weight: 500;
            cursor: pointer;
          }

          .pl-checkbox-label input {
            width: 16px;
            height: 16px;
            accent-color: #000000;
            border-radius: 0;
          }

          /* Product Grid */
          .pl-grid-container {
            flex: 1;
            padding: 40px 0 40px clamp(20px, 4vw, 40px);
          }

          .pl-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
            gap: 40px;
          }

          .pl-card {
            display: flex;
            flex-direction: column;
            border: 1px solid transparent;
            transition: border-color 0.3s ease;
            position: relative;
            background: #ffffff;
             border-color: black;
             padding: 16px;
             border-radius: 8px;
          }
          
        

          .pl-img-wrap {
            position: relative;
            aspect-ratio: 3/4;
            background: #F3F4F6;
            overflow: hidden;
            margin-bottom: 16px;
          }

          .pl-main-img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            filter: grayscale(10%) contrast(105%);
          }

          .pl-no-img {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 1px;
            color: #9CA3AF;
          }

          /* 360 Indicator styling inside card */
          .pl-360-indicator {
            position: absolute;
            bottom: 0;
            left: 0;
            width: 100%;
            height: 4px;
            background: rgba(0,0,0,0.1);
          }
          .pl-360-fill {
            height: 100%;
            background: #000000;
            transition: width 0.1s linear;
          }

          .pl-badge {
            position: absolute;
            top: 12px;
            left: 12px;
            padding: 4px 8px;
            font-size: 10px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 1px;
            z-index: 2;
          }

          .pl-actions-overlay {
            position: absolute;
            top: 12px;
            right: 12px;
            display: flex;
            flex-direction: column;
            gap: 8px;
            opacity: 0;
            transform: translateX(10px);
            transition: all 0.3s ease;
            z-index: 2;
          }
          .pl-card:hover .pl-actions-overlay {
            opacity: 1;
            transform: translateX(0);
          }

          .pl-action-btn {
            width: 36px;
            height: 36px;
            background: #ffffff;
            border: 1px solid #000000;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: all 0.2s;
            color: #000000;
          }
          .pl-action-btn:hover {
            background: #000000;
            color: #ffffff;
          }
          .pl-action-btn.active {
            background: #000000;
            color: #ffffff;
          }

          .pl-info {
            padding: 0 8px;
            display: flex;
            flex-direction: column;
            flex: 1;
          }

          .pl-meta {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 8px;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #6B7280;
            font-weight: 700;
          }

          /* Two Line Title Constraint */
          .pl-card-title {
            font-size: 15px;
            font-weight: 700;
            line-height: 1.4;
            margin-bottom: 12px;
            cursor: pointer;
            text-transform: uppercase;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
            text-overflow: ellipsis;
            height: 2.8em; 
          }
          .pl-card-title:hover {
            text-decoration: underline;
          }

          .pl-price-row {
            margin-top: auto;
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 16px;
          }

          .pl-price {
            font-size: 16px;
            font-weight: 800;
          }
          .pl-compare {
            font-size: 13px;
            color: #9CA3AF;
            text-decoration: line-through;
            font-weight: 500;
          }

          .pl-add-btn {
            width: 100%;
            padding: 14px;
            background: #ffffff;
            color: #000000;
            border: 1px solid #000000;
            font-family: 'Syne', sans-serif;
            font-size: 12px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: 1px;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 8px;
          }
          .pl-add-btn:hover:not(:disabled) {
            background: #000000;
            color: #ffffff;
          }
          .pl-add-btn:disabled {
            border-color: #E5E7EB;
            color: #9CA3AF;
            cursor: not-allowed;
          }

          /* Pagination */
          .pl-pagination {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 8px;
            margin-top: 60px;
            border-top: 1px solid #E5E7EB;
            padding-top: 40px;
          }

          .pl-page-btn {
            width: 40px;
            height: 40px;
            border: 1px solid #D1D5DB;
            background: #ffffff;
            font-family: 'Syne', sans-serif;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .pl-page-btn:hover:not(:disabled) {
            border-color: #000000;
          }
          .pl-page-btn.active {
            background: #000000;
            color: #ffffff;
            border-color: #000000;
          }
          .pl-page-btn:disabled {
            opacity: 0.3;
            cursor: not-allowed;
          }

          /* Loading & Empty */
          .pl-status-msg {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 100px 20px;
            text-align: center;
            width: 100%;
          }
          .pl-status-msg h3 {
            font-size: 24px;
            font-weight: 800;
            text-transform: uppercase;
            margin-bottom: 12px;
          }
          .pl-status-msg p {
            color: #6B7280;
            font-size: 14px;
            margin-bottom: 24px;
          }
          .pl-status-spinner {
            width: 40px;
            height: 40px;
            border: 2px solid #E5E7EB;
            border-top: 2px solid #000000;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 24px;
          }

          /* Mobile Sidebar Overlay */
          .pl-mobile-overlay {
            display: none;
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.5);
            z-index: 50;
          }

          /* =========================================
             RESPONSIVE BREAKPOINTS
          ========================================= */
          @media (max-width: 1024px) {
            .pl-grid {
              grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
              gap: 24px;
            }
          }

          @media (max-width: 991px) {
            .pl-nav-bar {
              flex-wrap: wrap;
              gap: 16px;
            }
            .pl-mobile-filter-btn {
              display: flex;
            }
            
            /* Sidebar becomes a drawer on mobile */
            .pl-sidebar {
              position: fixed;
              top: 0;
              left: -100%;
              width: 320px;
              height: 100vh;
              background: #ffffff;
              z-index: 100;
              padding: 40px 24px;
              transition: left 0.3s ease;
              border-right: none;
            }
            .pl-sidebar.open {
              left: 0;
            }
            .pl-mobile-overlay.open {
              display: block;
            }
            .pl-grid-container {
              padding: 40px 0;
            }
          }

          @media (max-width: 575px) {
            .pl-hero-banner {
              height: 250px;
            }
            .pl-grid {
              /* Two columns on mobile to mimic the reference image */
              grid-template-columns: repeat(2, 1fr);
              gap: 16px;
            }
            .pl-actions-overlay {
              opacity: 1; 
              transform: translateX(0);
            }
            .pl-action-btn {
              width: 30px;
              height: 30px;
            }
            .pl-action-btn svg {
              width: 14px;
              height: 14px;
            }
            .pl-card-title {
              font-size: 12px;
            }
            .pl-price {
              font-size: 14px;
            }
            .pl-add-btn {
              font-size: 10px;
              padding: 10px;
            }
          }
        `}
      </style>

      {/* Pure Image Hero Banner (No Text Overlay) */}
      <div className="pl-hero-banner">
        <img
          src={getCategoryBannerImage()}
          className="pl-hero-img"
          onError={(e) => {
            e.target.src = "/assets/img/selling.png";
          }}
        />
      </div>

      {/* Control Bar */}
      <div className="pl-nav-bar">
        <div className="pl-breadcrumb">
          <Link to="/home">Home</Link>
          <span>/</span>
          {parentCategory && (
            <>
              <Link to={`/products/${parentCategory}`}>
                {parentCategory.replace("-", " ")}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="current">{getDisplayCategory()}</span>
        </div>

        <button
          className="pl-mobile-filter-btn"
          onClick={() => setShowMobileFilters(true)}
        >
          <Sliders size={14} /> Filters
        </button>
      </div>

      {/* Mobile Overlay */}
      <div
        className={`pl-mobile-overlay ${showMobileFilters ? "open" : ""}`}
        onClick={() => setShowMobileFilters(false)}
      ></div>

      {/* Main Content */}
      <div className="pl-main-container">
        {/* Left Filter Sidebar */}
        <div className={`pl-sidebar ${showMobileFilters ? "open" : ""}`}>
          {showMobileFilters && (
            <button
              className="pl-clear-btn"
              style={{ color: "#000", marginBottom: "24px" }}
              onClick={() => setShowMobileFilters(false)}
            >
              <X
                size={16}
                style={{ marginRight: "8px", verticalAlign: "middle" }}
              />{" "}
              Close Filters
            </button>
          )}

          <div className="pl-filter-header">
            <span className="pl-filter-title">
              Filters{" "}
              {getActiveFiltersCount() > 0 && `(${getActiveFiltersCount()})`}
            </span>
            {getActiveFiltersCount() > 0 && (
              <button className="pl-clear-btn" onClick={clearAllFilters}>
                Clear All
              </button>
            )}
          </div>

          <div className="pl-filter-group">
            <span className="pl-filter-label">Search</span>
            <input
              type="text"
              placeholder="Search equipment..."
              value={filters.searchQuery}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))
              }
              className="pl-search-input"
            />
          </div>

          <div className="pl-filter-group">
            <span className="pl-filter-label">Sort Order</span>
            <select
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, sortBy: e.target.value }))
              }
              className="pl-select"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="pl-filter-group">
            <span className="pl-filter-label">Category</span>
            <select
              value={filters.category}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, category: e.target.value }))
              }
              className="pl-select"
            >
              {categoryOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.name}
                </option>
              ))}
            </select>
          </div>

          <div className="pl-filter-group">
            <span className="pl-filter-label">Brand</span>
            <select
              value={filters.brand}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, brand: e.target.value }))
              }
              className="pl-select"
            >
              {brandOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.name}
                </option>
              ))}
            </select>
          </div>

          <div className="pl-filter-group">
            <span className="pl-filter-label">Size</span>
            <div className="pl-size-grid">
              {sizeOptions.map((size) => (
                <button
                  key={size.value}
                  className={`pl-size-btn ${filters.selectedSizes.includes(size.value) ? "active" : ""}`}
                  onClick={() => toggleFilter("selectedSizes", size.value)}
                >
                  {size.name}
                </button>
              ))}
            </div>
          </div>

          <div className="pl-filter-group">
            <span className="pl-filter-label">Status & Attributes</span>
            <div className="pl-checkbox-list">
              {quickFilters.map((filter) => (
                <label key={filter.key} className="pl-checkbox-label">
                  <input
                    type="checkbox"
                    checked={filters[filter.key]}
                    onChange={() => toggleBooleanFilter(filter.key)}
                  />
                  {filter.name}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right Product Grid */}
        <div className="pl-grid-container">
          {loading ? (
            <div className="pl-status-msg">
              <div className="pl-status-spinner"></div>
              <h3>Curating Collection</h3>
              <p>Retrieving high-performance equipment...</p>
            </div>
          ) : currentProducts.length === 0 ? (
            <div className="pl-status-msg">
              <Search
                size={48}
                color="#D1D5DB"
                style={{ marginBottom: "16px" }}
              />
              <h3>No Matches Found</h3>
              <p>Try adjusting your technical filters.</p>
              <button
                onClick={clearAllFilters}
                className="pl-clear-btn"
                style={{ color: "#000", marginTop: "16px" }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="pl-grid">
                {currentProducts.map((product) => {
                  if (!product?._id) return null;

                  const price = safeNumber(product.price);
                  const comparePrice = safeNumber(product.comparePrice);
                  const isInWishlist = wishlist.has(product._id);
                  const galleryImages = getGalleryImages(product);
                  const isAdding = addingToCart[product._id];
                  const inStockStatus = product.inStock !== false; // Derived default

                  return (
                    <div
                      key={product._id}
                      className="pl-card"
                      onMouseEnter={() => setHoveredProduct(product._id)}
                      onMouseLeave={() => {
                        setHoveredProduct(null);
                        setImageIndices((prev) => ({
                          ...prev,
                          [product._id]: 0,
                        }));
                      }}
                      onMouseMove={(e) => {
                        if (galleryImages.length > 1) {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const x = Math.max(0, e.clientX - rect.left);
                          const percentage = Math.min(
                            Math.max(x / rect.width, 0),
                            1,
                          );
                          const newIndex = Math.min(
                            Math.floor(percentage * galleryImages.length),
                            galleryImages.length - 1,
                          );
                          setImageIndices((prev) => ({
                            ...prev,
                            [product._id]: newIndex,
                          }));
                        }
                      }}
                    >
                      <div
                        className="pl-img-wrap"
                        onClick={() =>
                          navigate(`/product/${product.slug || product._id}`)
                        }
                        style={{ cursor: "pointer" }}
                      >
                        <Product360View
                          product={product}
                          hoveredProduct={hoveredProduct}
                        />

                        <div className="pl-actions-overlay">
                          <button
                            className={`pl-action-btn ${isInWishlist ? "active" : ""}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleWishlist(product._id);
                            }}
                          >
                            <Heart
                              size={16}
                              fill={isInWishlist ? "#ffffff" : "none"}
                            />
                          </button>
                        </div>
                      </div>

                      <div className="pl-info">
                        <div className="pl-meta">
                          <span>{product.brand}</span>
                          <span
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "4px",
                            }}
                          >
                            <Star size={10} fill="#000" /> {product.rating}
                          </span>
                        </div>

                        <h3
                          className="pl-card-title"
                          title={product.title}
                          onClick={() =>
                            navigate(`/product/${product.slug || product._id}`)
                          }
                        >
                          {product.title}
                        </h3>

                        <div className="pl-price-row">
                          <span className="pl-price">${price.toFixed(2)}</span>
                          {comparePrice > price && (
                            <span className="pl-compare">
                              ${comparePrice.toFixed(2)}
                            </span>
                          )}
                        </div>

                        <button
                          className="pl-add-btn"
                          disabled={!inStockStatus || isAdding}
                          onClick={(e) => handleAddToCart(product, e)}
                        >
                          {isAdding
                            ? "Adding..."
                            : !inStockStatus
                              ? "Unavailable"
                              : "Add to Cart"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="pl-pagination">
                  <button
                    className="pl-page-btn"
                    disabled={currentPage === 1}
                    onClick={() => {
                      setCurrentPage((prev) => Math.max(1, prev - 1));
                      window.scrollTo(0, 0);
                    }}
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (num) => {
                      if (
                        num === 1 ||
                        num === totalPages ||
                        (num >= currentPage - 1 && num <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={num}
                            className={`pl-page-btn ${currentPage === num ? "active" : ""}`}
                            onClick={() => {
                              setCurrentPage(num);
                              window.scrollTo(0, 0);
                            }}
                          >
                            {num}
                          </button>
                        );
                      } else if (
                        num === currentPage - 2 ||
                        num === currentPage + 2
                      ) {
                        return (
                          <span key={num} style={{ color: "#9CA3AF" }}>
                            ...
                          </span>
                        );
                      }
                      return null;
                    },
                  )}

                  <button
                    className="pl-page-btn"
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setCurrentPage((prev) => Math.min(totalPages, prev + 1));
                      window.scrollTo(0, 0);
                    }}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductListing;
