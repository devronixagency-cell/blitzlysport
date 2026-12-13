// src/ClothingComponents/ClothingNavbar.jsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import "./ClothingNavbar.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/ClothingCartContext";
import { useAuth } from "../context/ClothingAuthContext";
import {
  FaShoppingCart,
  FaSearch,
  FaBars,
  FaTimes,
  FaChevronDown,
  FaUserCircle,
  FaHome,
  FaInfoCircle,
  FaPhone,
} from "react-icons/fa";
import axios from "axios";
import CLOTHING_API_ENDPOINTS from "../clothingadmin/config/clothingapi";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";
const slugify = (str) => str?.toLowerCase().replace(/\s+/g, "-") || "";

const MEGA_COLS = 5;

const ClothingNavbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [categories, setCategories] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState({});

  const { cart } = useCart() || { cart: { totalItems: 0 } };
  const { user, isAuthenticated, logout } = useAuth() || {
    user: null,
    isAuthenticated: false,
    logout: () => {},
  };

  const totalItems = cart?.totalItems || 0;
  const location = useLocation();
  const navigate = useNavigate();
  const leaveTimer = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const fn = () => {
      if (window.innerWidth >= 1024) {
        setIsOpen(false);
        setActiveDropdown(null);
        setUserDropdownOpen(false);
      }
    };
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setActiveDropdown(null);
    setSearchOpen(false);
    setUserDropdownOpen(false);
    document.body.style.overflow = "unset";
  }, [location]);

  useEffect(() => {
    const fn = (e) => {
      if (!e.target.closest(".nb-user-wrap")) setUserDropdownOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  useEffect(() => {
    axios
      .get(CLOTHING_API_ENDPOINTS.CATEGORIES)
      .then((r) => {
        setCategories(r.data.categories || {});
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (searchOpen && searchRef.current) {
      setTimeout(() => searchRef.current?.focus(), 100);
    }
  }, [searchOpen]);

  const handleMouseEnter = useCallback((key) => {
    clearTimeout(leaveTimer.current);
    setActiveDropdown(key);
  }, []);

  const handleMouseLeave = useCallback(() => {
    leaveTimer.current = setTimeout(() => setActiveDropdown(null), 150);
  }, []);

  const handleToggle = useCallback((key, e) => {
    e.preventDefault();
    e.stopPropagation();
    clearTimeout(leaveTimer.current);
    setActiveDropdown((prev) => (prev === key ? null : key));
  }, []);

  const toggleMobile = () => {
    const next = !isOpen;
    setIsOpen(next);
    setActiveDropdown(null);
    document.body.style.overflow = next ? "hidden" : "unset";
  };

  const closeMobile = () => {
    setIsOpen(false);
    setActiveDropdown(null);
    setMobileExpanded({});
    document.body.style.overflow = "unset";
  };

  const toggleMobileSection = (key) => {
    setMobileExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/clothing-search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    navigate("/clothing");
  };

  const chunkArray = (arr, size) => {
    const chunks = [];
    if (!arr) return chunks;
    for (let i = 0; i < arr.length; i += size)
      chunks.push(arr.slice(i, i + size));
    return chunks;
  };

  const getCategoryData = (key) => categories[key] || [];
  const getCategoryChunks = (key) => chunkArray(getCategoryData(key), MEGA_COLS);
  const getParentCategories = () => Object.keys(categories).sort();

  return (
    <>
      {/* ══════════════ MAIN NAV ══════════════ */}
      <nav className={`nb-nav${scrolled ? " nb-scrolled" : ""}`}>
        <div className="nb-inner">
          {/* Logo */}
          <Link to="/" className="nb-logo">
            <img
              src="/assets/img/logo/logo.png"
              alt="Blitzly Clothing"
              className="nb-logo__img"
            />
          </Link>

          {/* ── DESKTOP MENU ── */}
          <ul className="nb-menu">
            <li>
              <Link
                to="/clothing"
                className={`nb-link${location.pathname === "/clothing" ? " is-active" : ""}`}
              >
                Home
              </Link>
            </li>

            <li>
              <Link
                to="/clothing-about"
                className={`nb-link${location.pathname === "/clothing-about" ? " is-active" : ""}`}
              >
                About
              </Link>
            </li>

            {/* Dynamic Clothing Categories */}
            {getParentCategories().map((pKey) => (
              <li
                key={pKey}
                className="nb-item"
                onMouseEnter={() => handleMouseEnter(pKey)}
                onMouseLeave={handleMouseLeave}
              >
                <Link
                  to={`/clothing-products/${slugify(pKey)}`}
                  className={`nb-link${activeDropdown === pKey ? " is-active" : ""}`}
                  onClick={(e) => {
                    if (window.innerWidth < 1024) {
                      handleToggle(pKey, e);
                    }
                  }}
                >
                  {pKey}
                  <FaChevronDown
                    className={`nb-caret${activeDropdown === pKey ? " is-flipped" : ""}`}
                  />
                </Link>

                {/* ════ MEGA MENU ════ */}
                <div className={`nb-mega${activeDropdown === pKey ? " is-open" : ""}`}>
                  <div className="nb-mega__wrap">
                    <div className="nb-mega__content">
                      {!loading &&
                        getCategoryChunks(pKey).map((row, rowIdx) => (
                          <div key={rowIdx} className="nb-mega__row">
                            {row.map((cat) => (
                              <div key={cat._id} className="nb-mega__col">
                                {/* Column heading */}
                                <Link
                                  to={`/clothing-products/${slugify(pKey)}/${slugify(cat.name)}`}
                                  className="nb-mega__col-hd"
                                >
                                  {cat.name}
                                </Link>
                                {/* Sub-links */}
                                <div className="nb-mega__col-links">
                                  {(cat.subCategories || []).map((sc) => (
                                    <Link
                                      key={sc._id}
                                      to={`/clothing-products/${slugify(pKey)}/${slugify(sc.name)}`}
                                      className="nb-mega__col-link"
                                    >
                                      {sc.name}
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        ))}
                    </div>

                    {/* ── Mega Footer ── */}
                    {!loading && getCategoryData(pKey).length > 0 && (
                      <div className="nb-mega__footer">
                        {getCategoryData(pKey).slice(0, MEGA_COLS).map((cat) => (
                          <Link
                            key={cat._id}
                            to={`/clothing-products/${slugify(pKey)}/${slugify(cat.name)}`}
                            className="nb-mega__footer-link"
                          >
                            All {pKey}'s {cat.name} &rarr;
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </li>
            ))}

            <li>
              <Link
                to="/clothing-shop"
                className={`nb-link${location.pathname === "/clothing-shop" ? " is-active" : ""}`}
              >
                Shop
              </Link>
            </li>

            {/* Custom Your Own Menu */}
            <li
              className="nb-item"
              onMouseEnter={() => handleMouseEnter("custom")}
              onMouseLeave={handleMouseLeave}
            >
              <Link
                to="#"
                className={`nb-link${activeDropdown === "custom" ? " is-active" : ""}`}
                onClick={(e) => {
                  if (window.innerWidth < 1024) {
                    handleToggle("custom", e);
                  }
                }}
              >
                Custom Your Own
                <FaChevronDown
                  className={`nb-caret${activeDropdown === "custom" ? " is-flipped" : ""}`}
                />
              </Link>

              {/* Custom Menu Dropdown */}
              <div className={`nb-mega${activeDropdown === "custom" ? " is-open" : ""}`}>
                <div className="nb-mega__wrap">
                  <div className="nb-mega__content">
                    <div className="nb-mega__row">
                      <div className="nb-mega__col">
                        <Link
                          to="/clothing/custom/collars"
                          className="nb-mega__col-hd"
                        >
                          Collars
                        </Link>
                      </div>
                      <div className="nb-mega__col">
                        <Link
                          to="/clothing/custom/fabrics"
                          className="nb-mega__col-hd"
                        >
                          Fabrics
                        </Link>
                      </div>
                      <div className="nb-mega__col">
                        <Link
                          to="/clothing/custom/pantone-colours"
                          className="nb-mega__col-hd"
                        >
                          Pantone Colours
                        </Link>
                      </div>
                      <div className="nb-mega__col">
                        <Link
                          to="/clothing/custom/production-method"
                          className="nb-mega__col-hd"
                        >
                          Production Method
                        </Link>
                      </div>
                      <div className="nb-mega__col">
                        <Link
                          to="/clothing/custom/orders-fulfillment"
                          className="nb-mega__col-hd"
                        >
                          Orders Fulfillment
                        </Link>
                        
                      </div>
                      <div className="nb-mega__col">
                        <Link
                          to="/clothing/custom/gallery"
                          className="nb-mega__col-hd"
                        >
                          Gallery
                        </Link>
                        
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </li>

            <li>
              <Link
                to="/clothing-contact"
                className={`nb-link${location.pathname === "/clothing-contact" ? " is-active" : ""}`}
              >
                Contact
              </Link>
            </li>
          </ul>

          {/* ── ACTIONS ── */}
          <div className="nb-actions">
            <button
              className="nb-action-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
            >
              <FaSearch />
            </button>

            <span className="nb-actions__sep" />

            <Link
              to="/clothing-cart"
              className="nb-action-btn nb-cart"
              aria-label="Cart"
            >
              <FaShoppingCart />
              {totalItems > 0 && (
                <span className="nb-cart__badge">{totalItems}</span>
              )}
            </Link>

            <div className="nb-user-wrap">
              {isAuthenticated ? (
                <>
                  <button
                    className="nb-action-btn"
                    onClick={() => setUserDropdownOpen((p) => !p)}
                    aria-label="Account"
                  >
                    {user?.profilePicture ? (
                      <img
                        src={`${API_BASE_URL}/${user.profilePicture}`}
                        alt="avatar"
                        className="nb-avatar"
                      />
                    ) : (
                      <FaUserCircle />
                    )}
                  </button>

                  {userDropdownOpen && (
                    <div className="nb-user-menu">
                      <div className="nb-user-menu__head">
                        <div className="nb-user-menu__name">
                          {user?.firstName} {user?.lastName}
                        </div>
                      </div>
                      <div className="nb-user-menu__body">
                        <Link to="/clothing-user/dashboard" className="nb-user-menu__link">
                          Dashboard
                        </Link>
                        <Link to="/clothing-user/orders" className="nb-user-menu__link">
                          My Orders
                        </Link>
                        <button onClick={handleLogout} className="nb-user-menu__link nb-user-menu__link--out">
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <Link
                  to="/clothing-user/login"
                  className="nb-action-btn"
                  aria-label="Login"
                >
                  <FaUserCircle />
                </Link>
              )}
            </div>

            <button
              className="nb-burger"
              onClick={toggleMobile}
              aria-label="Menu"
            >
              {isOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>
      </nav>

      {/* ══════════════ SEARCH OVERLAY ══════════════ */}
      {searchOpen && (
        <div className="nb-search-overlay" onClick={() => setSearchOpen(false)}>
          <div className="nb-search-modal" onClick={(e) => e.stopPropagation()}>
            <form className="nb-search-form" onSubmit={handleSearch}>
              <FaSearch className="nb-search-icon" />
              <input
                ref={searchRef}
                type="text"
                className="nb-search-input"
                placeholder="Search premium collections..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="nb-search-submit">
                Search
              </button>
              <button
                type="button"
                className="nb-search-close"
                onClick={() => setSearchOpen(false)}
              >
                <FaTimes />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════ MOBILE PANEL ══════════════ */}
      {isOpen && (
        <div className="nb-mobile nb-mobile--open">
          <div className="nb-mobile__backdrop" onClick={closeMobile} />
          <div className="nb-mobile__panel">
            <div className="nb-mobile__head">
              <Link to="/clothing" className="nb-mobile__logo" onClick={closeMobile}>
                Blitzly Sports
              </Link>
              <button className="nb-mobile__close" onClick={closeMobile}>
                <FaTimes />
              </button>
            </div>

            <nav className="nb-mobile__nav">
              <Link to="/clothing" className="nb-m-item" onClick={closeMobile}>
              
                <span>Home</span>
              </Link>

              {getParentCategories().map((pKey) => (
                <div key={pKey} className="nb-m-section">
                  <button
                    className="nb-m-item nb-m-item--parent"
                    onClick={() => toggleMobileSection(pKey)}
                  >
                    <span>{pKey}</span>
                    <FaChevronDown
                      className={`nb-m-caret${mobileExpanded[pKey] ? " is-flipped" : ""}`}
                    />
                  </button>
                  {mobileExpanded[pKey] && (
                    <div className="nb-m-sub">
                      {getCategoryData(pKey).map((cat) => {
                        const hasSub = cat.subCategories && cat.subCategories.length > 0;
                        const subKey = `sub-${cat._id}`;
                        return (
                          <div key={cat._id} className="nb-m-sub-group">
                            {hasSub ? (
                              <button
                                className="nb-m-sub__link nb-m-sub__link--heading nb-m-sub__btn"
                                onClick={() => toggleMobileSection(subKey)}
                              >
                                <span>{cat.name}</span>
                                <FaChevronDown
                                  className={`nb-m-caret${mobileExpanded[subKey] ? " is-flipped" : ""}`}
                                />
                              </button>
                            ) : (
                              <Link
                                to={`/clothing-products/${slugify(pKey)}/${slugify(cat.name)}`}
                                className="nb-m-sub__link nb-m-sub__link--heading"
                                onClick={closeMobile}
                              >
                                {cat.name}
                              </Link>
                            )}

                            {hasSub && mobileExpanded[subKey] && (
                              <div className="nb-m-sub-links">
                                <Link
                                  to={`/clothing-products/${slugify(pKey)}/${slugify(cat.name)}`}
                                  className="nb-m-sub__link nb-m-sub__link--nested"
                                  onClick={closeMobile}
                                >
                                  All {cat.name}
                                </Link>
                                {cat.subCategories.map((sc) => (
                                  <Link
                                    key={sc._id}
                                    to={`/clothing-products/${slugify(pKey)}/${slugify(sc.name)}`}
                                    className="nb-m-sub__link nb-m-sub__link--nested"
                                    onClick={closeMobile}
                                  >
                                    {sc.name}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}

              <Link to="/clothing-about" className="nb-m-item" onClick={closeMobile}>
              
                <span>About</span>
              </Link>

              {/* Custom Your Own Mobile Menu */}
              <div className="nb-m-section">
                <button
                  className="nb-m-item nb-m-item--parent"
                  onClick={() => toggleMobileSection("custom")}
                >
                  <span>Custom Your Own</span>
                  <FaChevronDown
                    className={`nb-m-caret${mobileExpanded["custom"] ? " is-flipped" : ""}`}
                  />
                </button>
                {mobileExpanded["custom"] && (
                  <div className="nb-m-sub">
                    <Link
                      to="/clothing/custom/collars"
                      className="nb-m-sub__link"
                      onClick={closeMobile}
                    >
                      Collars
                    </Link>
                    <Link
                      to="/clothing/custom/fabrics"
                      className="nb-m-sub__link"
                      onClick={closeMobile}
                    >
                      Fabrics
                    </Link>
                    <Link
                      to="/clothing/custom/pantone-colours"
                      className="nb-m-sub__link"
                      onClick={closeMobile}
                    >
                      Pantone Colours
                    </Link>
                    <Link
                      to="/clothing/custom/production-method"
                      className="nb-m-sub__link"
                      onClick={closeMobile}
                    >
                      Production Method
                    </Link>
                    <Link
                      to="/clothing/custom/orders-fulfillment"
                      className="nb-m-sub__link"
                      onClick={closeMobile}
                    >
                      Orders Fulfillment
                    </Link>
                    <Link
                      to="/clothing/custom/gallery"
                      className="nb-m-sub__link"
                      onClick={closeMobile}
                    >
                      Gallery
                    </Link>
                  </div>
                )}
              </div>

              <Link to="/clothing-contact" className="nb-m-item" onClick={closeMobile}>
                
                <span>Contact</span>
              </Link>
            </nav>
          </div>
        </div>
      )}
    </>
  );
};

export default ClothingNavbar;