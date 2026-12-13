// src/pages/ClothingProductListing.jsx
import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useCart } from "../context/ClothingCartContext";
import { toast } from "react-toastify";
import ClothingSocialBar from "../ClothingComponents/ClothingSocialBar";
import ClothingFooter from "../ClothingComponents/ClothingFooter";
import "./ClothingProductListing.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ClothingProductListing = () => {
  const { parentCategory, category } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInCart, getCartItemQuantity } = useCart();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    minPrice: "",
    maxPrice: "",
    sort: "newest",
    inStock: false,
    onSale: false,
    size: "",
    brand: "",
    color: "",
    search: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [wishlist, setWishlist] = useState(new Set());
  const [addingToCart, setAddingToCart] = useState({});
  const [hoveredProduct, setHoveredProduct] = useState(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [openSections, setOpenSections] = useState({
    search: true,
    price: true,
    color: true,
    size: true,
    brand: false,
    availability: false,
  });

  const productsPerPage = 24;
  const prevParamsRef = useRef({ parentCategory: null, category: null });

  const colorOptions = [
    { name: "Black", hex: "#000000" },
    { name: "White", hex: "#FFFFFF" },
    { name: "Red", hex: "#EF4444" },
    { name: "Blue", hex: "#3B82F6" },
    { name: "Green", hex: "#10B981" },
    { name: "Yellow", hex: "#F59E0B" },
    { name: "Orange", hex: "#F97316" },
    { name: "Purple", hex: "#8B5CF6" },
    { name: "Pink", hex: "#EC4899" },
    { name: "Brown", hex: "#A3845A" },
    { name: "Gray", hex: "#6B7280" },
    { name: "Navy", hex: "#1E40AF" },
    { name: "Beige", hex: "#D2B48C" },
    { name: "Maroon", hex: "#991B1B" },
    { name: "Teal", hex: "#0D9488" },
    { name: "Olive", hex: "#84CC16" },
  ];
  const sizeOptions = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
  const brandOptions = ["BLITZLY SPORTS"];

  /* ─ Effects ─ */
  useEffect(() => {
    fetchCategories();
    const saved = localStorage.getItem("wishlist");
    if (saved) setWishlist(new Set(JSON.parse(saved)));
  }, []);

  useEffect(() => {
    const changed =
      prevParamsRef.current.parentCategory !== parentCategory ||
      prevParamsRef.current.category !== category;
    if (changed) {
      setFilters({
        minPrice: "",
        maxPrice: "",
        sort: "newest",
        inStock: false,
        onSale: false,
        size: "",
        brand: "",
        color: "",
        search: "",
      });
      setCurrentPage(1);
      prevParamsRef.current = { parentCategory, category };
    }
  }, [parentCategory, category]);

  useEffect(() => {
    if (Object.keys(categories).length > 0) fetchProducts();
  }, [parentCategory, category, categories, filters, currentPage]);

  useEffect(() => {
    document.body.style.overflow = mobileSidebarOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileSidebarOpen]);

  /* ─ API ─ */
  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/Clothingcategory`);
      if (res.data.success) setCategories(res.data.categories || {});
    } catch {
      setCategories({});
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const p = new URLSearchParams();
      p.append("page", currentPage);
      p.append("limit", productsPerPage);

      let apiPC = null;
      const normalizeCategoryKey = (key) => {
        if (!key) return "";
        const normalized = key.replace(/-/g, " ").toLowerCase();
        const words = normalized.split(/\s+/).filter(Boolean);
        return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
      };
      if (parentCategory) {
        const map = {
          men: "Men",
          women: "Women",
          kids: "Kids",
          "sports uniform": "Sports Uniform",
          accessories: "Accessories",
          "team-wears": "Team Wears",
          "team wears": "Team Wears",
          "leisure-wears": "Leisure Wears",
          "leisure wears": "Leisure Wears",
          "fitness-wears": "Fitness Wears",
          "fitness wears": "Fitness Wears",
          compression: "Compression",
        };
        const key = parentCategory.toLowerCase();
        apiPC = map[key] || normalizeCategoryKey(parentCategory);
        p.append("parentCategory", apiPC);
      }
      if (category && apiPC && categories[apiPC]) {
        const slug = category.toLowerCase().replace(/\s+/g, "-");
        const obj = categories[apiPC].find(
          (c) => c?.name?.toLowerCase().replace(/\s+/g, "-") === slug,
        );
        if (obj?._id) p.append("category", obj._id);
      }
      if (filters.search?.trim()) p.append("search", filters.search.trim());
      if (filters.minPrice && !isNaN(filters.minPrice))
        p.append("minPrice", filters.minPrice);
      if (filters.maxPrice && !isNaN(filters.maxPrice))
        p.append("maxPrice", filters.maxPrice);
      if (filters.color?.trim()) p.append("color", filters.color.trim());
      if (filters.size?.trim()) p.append("size", filters.size.trim());
      if (filters.brand?.trim()) p.append("brand", filters.brand.trim());
      if (filters.inStock) p.append("inStock", "true");
      if (filters.onSale) p.append("onSale", "true");
      p.append("sortBy", filters.sort || "newest");

      const res = await axios.get(`${API_BASE_URL}/api/Clothingproducts?${p}`);
      if (res.data.success) {
        setProducts(res.data.products || []);
        setTotalProducts(res.data.pagination?.totalCount || 0);
      } else {
        setProducts([]);
        setTotalProducts(0);
        setError("Failed to load products");
      }
    } catch (e) {
      setError(e.response?.data?.message || "Failed to load products.");
      setProducts([]);
      setTotalProducts(0);
    } finally {
      setLoading(false);
    }
  };

  /* ─ Handlers ─ */
  const handleAddToCart = async (e, product) => {
    e.stopPropagation();
    if (!product?._id) {
      toast.error("Product not available");
      return;
    }
    if (!product.sizes?.length || !product.colors?.length) {
      navigate(`/clothing-product/${product.slug || product._id}`);
      return;
    }
    const ds =
      product.sizes.find((s) => s?.stock > 0)?.size || product.sizes[0]?.size;
    const dc = product.colors[0]?.name;
    if (!ds || !dc) {
      toast.error("Options not available");
      return;
    }

    setAddingToCart((prev) => ({ ...prev, [product._id]: true }));
    try {
      const res = await addToCart(
        product._id,
        1,
        ds,
        dc,
        product.salePrice || product.price || 0,
      );
      if (res.success) {
        toast.success(`${product.title} added to cart!`);
        setTimeout(
          () => window.dispatchEvent(new CustomEvent("cartUpdated")),
          100,
        );
      } else toast.error(res.message || "Failed");
    } catch {
      toast.error("Failed to add item");
    } finally {
      setAddingToCart((prev) => ({ ...prev, [product._id]: false }));
    }
  };

  const handleToggleWishlist = (e, id, title) => {
    e.stopPropagation();
    const nw = new Set(wishlist);
    if (nw.has(id)) {
      nw.delete(id);
      toast.success("Removed from wishlist");
    } else {
      nw.add(id);
      toast.success(`${title} added to wishlist!`);
    }
    setWishlist(nw);
    localStorage.setItem("wishlist", JSON.stringify([...nw]));
  };

  const handleFilterChange = (key, val) => {
    setFilters((p) => ({ ...p, [key]: val }));
    setCurrentPage(1);
  };
  const clearFilters = () => {
    setFilters({
      minPrice: "",
      maxPrice: "",
      sort: "newest",
      inStock: false,
      onSale: false,
      size: "",
      brand: "",
      color: "",
      search: "",
    });
    setCurrentPage(1);
  };
  const toggleSection = (k) => setOpenSections((p) => ({ ...p, [k]: !p[k] }));

  /* ─ Helpers ─ */
  const getDisplayCategory = () => {
    if (category)
      return category
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
    if (parentCategory)
      return parentCategory
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
    return "All Products";
  };
  const calcDiscount = (price, compare) =>
    !compare || compare <= price
      ? 0
      : Math.round(((compare - price) / compare) * 100);
  const getProductImage = (product, idx = 0) => {
    if (!product) return null;
    const toUrl = (s) =>
      s.startsWith("http") ? s : `${API_BASE_URL}/${s.replace(/^\/+/, "")}`;
    if (product.images?.gallery?.length > 1)
      return toUrl(product.images.gallery[idx % product.images.gallery.length]);
    if (product.images?.main) return toUrl(product.images.main);
    if (product.images?.gallery?.length > 0)
      return toUrl(product.images.gallery[0]);
    return "https://via.placeholder.com/400x400/f8f9fa/333333?text=PRODUCT";
  };
  const isProductInCart = (product) => {
    if (!product?._id) return false;
    const s =
      product.sizes?.find((s) => s?.stock > 0)?.size ||
      product.sizes?.[0]?.size;
    const c = product.colors?.[0]?.name;
    return s && c ? isInCart(product._id, s, c) : false;
  };
  const getProductCartQty = (product) => {
    if (!product?._id) return 0;
    const s =
      product.sizes?.find((s) => s?.stock > 0)?.size ||
      product.sizes?.[0]?.size;
    const c = product.colors?.[0]?.name;
    return s && c ? getCartItemQuantity(product._id, s, c) : 0;
  };
  const activeCount = Object.entries(filters).filter(
    ([k, v]) => k !== "sort" && (typeof v === "boolean" ? v : v !== ""),
  ).length;
  const totalPages = Math.ceil(totalProducts / productsPerPage);

  /* ─ Sidebar ─ */
  const Sidebar = () => (
    <aside className="cpl-sidebar">
      <div className="cpl-sb-header">
        <span className="cpl-sb-title">Filters</span>
        {activeCount > 0 && (
          <button className="cpl-sb-clear" onClick={clearFilters}>
            Clear ({activeCount})
          </button>
        )}
      </div>

      {/* Search */}
      <div className="cpl-sb-block">
        <button
          className="cpl-sb-toggle"
          onClick={() => toggleSection("search")}
        >
          <span>Search</span>
          <span className={`cpl-chev ${openSections.search ? "open" : ""}`}>
            ›
          </span>
        </button>
        {openSections.search && (
          <div className="cpl-sb-body">
            <div className="cpl-search-box">
              <span className="cpl-search-ico">🔍</span>
              <input
                type="text"
                placeholder="Search products..."
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                className="cpl-search-inp"
              />
              {filters.search && (
                <button
                  className="cpl-search-x"
                  onClick={() => handleFilterChange("search", "")}
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Price */}
      <div className="cpl-sb-block">
        <button
          className="cpl-sb-toggle"
          onClick={() => toggleSection("price")}
        >
          <span>Price Range</span>
          <span className={`cpl-chev ${openSections.price ? "open" : ""}`}>
            ›
          </span>
        </button>
        {openSections.price && (
          <div className="cpl-sb-body">
            <div className="cpl-price-row">
              <div className="cpl-price-field">
                <label className="cpl-price-label">Min</label>
                <div className="cpl-price-input-box">
                  <span className="cpl-dollar">$</span>
                  <input
                    type="number"
                    placeholder="0"
                    value={filters.minPrice}
                    min="0"
                    onChange={(e) =>
                      handleFilterChange("minPrice", e.target.value)
                    }
                    className="cpl-price-inp"
                  />
                </div>
              </div>
              <span className="cpl-price-dash">—</span>
              <div className="cpl-price-field">
                <label className="cpl-price-label">Max</label>
                <div className="cpl-price-input-box">
                  <span className="cpl-dollar">$</span>
                  <input
                    type="number"
                    placeholder="999"
                    value={filters.maxPrice}
                    min="0"
                    onChange={(e) =>
                      handleFilterChange("maxPrice", e.target.value)
                    }
                    className="cpl-price-inp"
                  />
                </div>
              </div>
            </div>
            {(filters.minPrice || filters.maxPrice) && (
              <button
                className="cpl-field-reset"
                onClick={() => {
                  handleFilterChange("minPrice", "");
                  handleFilterChange("maxPrice", "");
                }}
              >
                Reset price
              </button>
            )}
          </div>
        )}
      </div>

      {/* Color */}
      <div className="cpl-sb-block">
        <button
          className="cpl-sb-toggle"
          onClick={() => toggleSection("color")}
        >
          <span>
            Color{" "}
            {filters.color && <em className="cpl-hint">· {filters.color}</em>}
          </span>
          <span className={`cpl-chev ${openSections.color ? "open" : ""}`}>
            ›
          </span>
        </button>
        {openSections.color && (
          <div className="cpl-sb-body">
            <div className="cpl-color-grid">
              {colorOptions.map((c) => (
                <button
                  key={c.name}
                  className={`cpl-color-btn ${filters.color === c.name ? "active" : ""}`}
                  onClick={() =>
                    handleFilterChange(
                      "color",
                      filters.color === c.name ? "" : c.name,
                    )
                  }
                  title={c.name}
                >
                  <span
                    className="cpl-color-dot"
                    style={{
                      background: c.hex,
                      border: c.name === "White" ? "1.5px solid #ccc" : "none",
                    }}
                  />
                  <span className="cpl-color-name">{c.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Size */}
      <div className="cpl-sb-block">
        <button className="cpl-sb-toggle" onClick={() => toggleSection("size")}>
          <span>
            Size{" "}
            {filters.size && <em className="cpl-hint">· {filters.size}</em>}
          </span>
          <span className={`cpl-chev ${openSections.size ? "open" : ""}`}>
            ›
          </span>
        </button>
        {openSections.size && (
          <div className="cpl-sb-body">
            <div className="cpl-size-grid">
              {sizeOptions.map((s) => (
                <button
                  key={s}
                  className={`cpl-size-btn ${filters.size === s ? "active" : ""}`}
                  onClick={() =>
                    handleFilterChange("size", filters.size === s ? "" : s)
                  }
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Brand */}
      <div className="cpl-sb-block">
        <button
          className="cpl-sb-toggle"
          onClick={() => toggleSection("brand")}
        >
          <span>
            Brand{" "}
            {filters.brand && <em className="cpl-hint">· {filters.brand}</em>}
          </span>
          <span className={`cpl-chev ${openSections.brand ? "open" : ""}`}>
            ›
          </span>
        </button>
        {openSections.brand && (
          <div className="cpl-sb-body">
            <div className="cpl-brand-list">
              {brandOptions.map((b) => (
                <label key={b} className="cpl-brand-row">
                  <input
                    type="radio"
                    name="sbrand"
                    checked={filters.brand === b}
                    onChange={() =>
                      handleFilterChange("brand", filters.brand === b ? "" : b)
                    }
                  />
                  <span>{b}</span>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Availability */}
      <div className="cpl-sb-block">
        <button
          className="cpl-sb-toggle"
          onClick={() => toggleSection("availability")}
        >
          <span>Availability</span>
          <span
            className={`cpl-chev ${openSections.availability ? "open" : ""}`}
          >
            ›
          </span>
        </button>
        {openSections.availability && (
          <div className="cpl-sb-body">
            <label className="cpl-toggle-row">
              <span>In Stock Only</span>
              <div className="cpl-tog-wrap">
                <input
                  type="checkbox"
                  checked={filters.inStock}
                  onChange={(e) =>
                    handleFilterChange("inStock", e.target.checked)
                  }
                />
                <span className="cpl-tog-slider" />
              </div>
            </label>
            <label className="cpl-toggle-row">
              <span>On Sale</span>
              <div className="cpl-tog-wrap">
                <input
                  type="checkbox"
                  checked={filters.onSale}
                  onChange={(e) =>
                    handleFilterChange("onSale", e.target.checked)
                  }
                />
                <span className="cpl-tog-slider" />
              </div>
            </label>
          </div>
        )}
      </div>
    </aside>
  );

  if (error && !products.length)
    return (
      <div className="cpl-error-wrap">
        <span>⚠️</span>
        <h2>Something Went Wrong</h2>
        <p>{error}</p>
        <button
          onClick={() => {
            setError("");
            fetchCategories();
            fetchProducts();
          }}
        >
          Try Again
        </button>
      </div>
    );

  return (
    <>
      <ClothingSocialBar />
      <div className="cpl-page">
        {/* Breadcrumb */}
        <nav className="cpl-breadcrumb">
          <div className="cpl-bc-inner">
            <Link to="/clothing" className="cpl-bc-link">
              Home
            </Link>
            {parentCategory && (
              <>
                <span className="cpl-bc-sep">›</span>
                <Link
                  to={`/clothing-products/${parentCategory}`}
                  className="cpl-bc-link"
                >
                  {parentCategory
                    .split("-")
                    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                    .join(" ")}
                </Link>
              </>
            )}
            {category && (
              <>
                <span className="cpl-bc-sep">›</span>
                <span className="cpl-bc-cur">{getDisplayCategory()}</span>
              </>
            )}
            <span className="cpl-bc-count">
              {totalProducts.toLocaleString()} products
            </span>
          </div>
        </nav>

        <div className="cpl-body">
          {/* SIDEBAR – desktop always visible */}
          <Sidebar />

          {/* Mobile sidebar overlay */}
          {mobileSidebarOpen && (
            <div
              className="cpl-mob-overlay"
              onClick={() => setMobileSidebarOpen(false)}
            >
              <div
                className="cpl-mob-panel"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="cpl-mob-panel-head">
                  <span>Filters</span>
                  <button onClick={() => setMobileSidebarOpen(false)}>✕</button>
                </div>
                <div className="cpl-mob-panel-body">
                  <Sidebar />
                </div>
                <div className="cpl-mob-panel-foot">
                  <button
                    className="cpl-mob-apply"
                    onClick={() => setMobileSidebarOpen(false)}
                  >
                    Show {totalProducts} Results
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MAIN CONTENT */}
          <div className="cpl-main">
            {/* Topbar */}
            <div className="cpl-topbar">
              <div className="cpl-topbar-left">
                <button
                  className="cpl-mob-filter-btn"
                  onClick={() => setMobileSidebarOpen(true)}
                >
                  ⚙ Filters{" "}
                  {activeCount > 0 && (
                    <span className="cpl-mob-badge">{activeCount}</span>
                  )}
                </button>
                <h1 className="cpl-page-title">{getDisplayCategory()}</h1>
              </div>
              <div className="cpl-topbar-right">
                {activeCount > 0 && (
                  <button className="cpl-top-clear" onClick={clearFilters}>
                    ✕ Clear all
                  </button>
                )}
                <select
                  value={filters.sort}
                  onChange={(e) => handleFilterChange("sort", e.target.value)}
                  className="cpl-sort"
                >
                  <option value="newest">Latest Arrivals</option>
                  <option value="price_low">Price: Low → High</option>
                  <option value="price_high">Price: High → Low</option>
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                  <option value="discount">Best Deals</option>
                </select>
              </div>
            </div>

            {/* Active filter chips */}
            {activeCount > 0 && (
              <div className="cpl-chips">
                {filters.search && (
                  <span className="cpl-chip">
                    "{filters.search}"{" "}
                    <button onClick={() => handleFilterChange("search", "")}>
                      ✕
                    </button>
                  </span>
                )}
                {filters.color && (
                  <span className="cpl-chip">
                    {filters.color}{" "}
                    <button onClick={() => handleFilterChange("color", "")}>
                      ✕
                    </button>
                  </span>
                )}
                {filters.size && (
                  <span className="cpl-chip">
                    Size: {filters.size}{" "}
                    <button onClick={() => handleFilterChange("size", "")}>
                      ✕
                    </button>
                  </span>
                )}
                {filters.brand && (
                  <span className="cpl-chip">
                    {filters.brand}{" "}
                    <button onClick={() => handleFilterChange("brand", "")}>
                      ✕
                    </button>
                  </span>
                )}
                {filters.minPrice && (
                  <span className="cpl-chip">
                    Min ${filters.minPrice}{" "}
                    <button onClick={() => handleFilterChange("minPrice", "")}>
                      ✕
                    </button>
                  </span>
                )}
                {filters.maxPrice && (
                  <span className="cpl-chip">
                    Max ${filters.maxPrice}{" "}
                    <button onClick={() => handleFilterChange("maxPrice", "")}>
                      ✕
                    </button>
                  </span>
                )}
                {filters.inStock && (
                  <span className="cpl-chip">
                    In Stock{" "}
                    <button
                      onClick={() => handleFilterChange("inStock", false)}
                    >
                      ✕
                    </button>
                  </span>
                )}
                {filters.onSale && (
                  <span className="cpl-chip">
                    On Sale{" "}
                    <button onClick={() => handleFilterChange("onSale", false)}>
                      ✕
                    </button>
                  </span>
                )}
              </div>
            )}

            {/* States */}
            {loading ? (
              <div className="cpl-loading">
                <div className="cpl-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <p>Loading collection...</p>
              </div>
            ) : products.length === 0 ? (
              <div className="cpl-empty">
                <span className="cpl-empty-icon">📦</span>
                <h3>No Products Found</h3>
                <p>Try adjusting your filters.</p>
                <button onClick={clearFilters}>Clear Filters</button>
              </div>
            ) : (
              <>
                <p className="cpl-showing">
                  Showing {(currentPage - 1) * productsPerPage + 1}–
                  {Math.min(currentPage * productsPerPage, totalProducts)} of{" "}
                  {totalProducts} products
                </p>

                <div className="cpl-grid">
                  {products.map((product, index) => {
                    if (!product?._id) return null;
                    const discount = calcDiscount(
                      product.price,
                      product.comparePrice,
                    );
                    const inWishlist = wishlist.has(product._id);
                    const inCart = isProductInCart(product);
                    const cartQty = getProductCartQty(product);
                    const isAdding = addingToCart[product._id];
                    const totalStock =
                      product.totalStock !== undefined
                        ? product.totalStock
                        : (product.sizes || []).reduce(
                            (sum, s) => sum + (s.stock || 0),
                            0,
                          );
                    const oos = totalStock <= 0;

                    return (
                      <div
                        key={product._id}
                        className="cpl-card"
                        onClick={() =>
                          navigate(
                            `/clothing-product/${product.slug || product._id}`,
                          )
                        }
                        onMouseEnter={() => setHoveredProduct(product._id)}
                        onMouseLeave={() => setHoveredProduct(null)}
                        style={{ animationDelay: `${index * 0.035}s` }}
                      >
                        <div className="cpl-card-img-wrap">
                          <Product360View
                            product={product}
                            getProductImage={getProductImage}
                            isHovered={hoveredProduct === product._id}
                          />
                          <div className="cpl-card-badges">
                            {discount > 0 && (
                              <span className="cpl-bdg-sale">-{discount}%</span>
                            )}
                            {product.isNewArrival && (
                              <span className="cpl-bdg-new">NEW</span>
                            )}
                          </div>
                          <button
                            className={`cpl-wishlist ${inWishlist ? "active" : ""}`}
                            onClick={(e) =>
                              handleToggleWishlist(
                                e,
                                product._id,
                                product.title,
                              )
                            }
                          >
                            {inWishlist ? "♥" : "♡"}
                          </button>
                        </div>
                        <div className="cpl-card-body">
                          {product.brand && (
                            <span className="cpl-card-brand">
                              {product.brand}
                            </span>
                          )}
                          <h3 className="cpl-card-title" style={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical'
                          }}>
                            {product.title || "Product"}
                          </h3>

                          <div className="cpl-card-price">
                            <span className="cpl-price-now">
                              $0.00
                            </span>
                            {product.comparePrice && (
                              <span className="cpl-price-was">
                                ${product.comparePrice.toFixed(2)}
                              </span>
                            )}
                          </div>
                          <button
                            className="cpl-cart-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/clothing-product/${product.slug || product._id}`);
                            }}
                          >
                            <span>View Details</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {totalPages > 1 && (
                  <div className="cpl-pagination">
                    <button
                      className="cpl-pg-btn"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      ← Prev
                    </button>
                    <div className="cpl-pg-nums">
                      {[...Array(Math.min(totalPages, 7))].map((_, i) => {
                        const start = Math.max(
                          1,
                          Math.min(currentPage - 3, totalPages - 6),
                        );
                        const page = totalPages <= 7 ? i + 1 : start + i;
                        if (page > totalPages) return null;
                        return (
                          <button
                            key={page}
                            className={`cpl-pg-num ${currentPage === page ? "active" : ""}`}
                            onClick={() => setCurrentPage(page)}
                          >
                            {page}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      className="cpl-pg-btn"
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={currentPage === totalPages}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <ClothingFooter />
      </div>
    </>
  );
};

const Product360View = ({ product, getProductImage, isHovered }) => {
  const [idx, setIdx] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    if (isHovered && product.images?.gallery?.length > 1) {
      ref.current = setInterval(
        () => setIdx((p) => (p + 1) % product.images.gallery.length),
        320,
      );
    } else {
      setIdx(0);
      clearInterval(ref.current);
    }
    return () => clearInterval(ref.current);
  }, [isHovered, product.images?.gallery]);
  return (
    <img
      src={getProductImage(product, idx)}
      alt={product.title || "Product"}
      className="cpl-card-img"
      onError={(e) => {
        e.target.src =
          "https://via.placeholder.com/400x400/f8f9fa/333333?text=PRODUCT";
      }}
    />
  );
};

export default ClothingProductListing;
