import React, { useState, useEffect } from "react";
import "./Navbar.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import {
  FaShoppingCart,
  FaSearch,
  FaUser,
  FaHeart,
  FaBars,
  FaTimes,
  FaChevronDown,
  FaUserCircle,
  FaSignOutAlt,
  FaChevronRight,
} from "react-icons/fa";
import axios from "axios";
import API_ENDPOINTS from "../admin/config/api";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [desktopActiveDropdown, setDesktopActiveDropdown] = useState(null); // Desktop only
  const [mobileActiveDropdown, setMobileActiveDropdown] = useState(null);   // Mobile only
  const [activeSubDropdown, setActiveSubDropdown] = useState(null);
  const [categories, setCategories] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const { cart } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const totalItems = cart?.totalItems || 0;
  const location = useLocation();
  const navigate = useNavigate();

  const topBarMessages = [
    "Free shipping on orders over $50 - Limited time offer!",
    "New arrivals: Up to 40% off selected items",
    "Customer Support: 1-800-123-4567 - Available 24/7",
    "Track your order easily - Real-time updates",
    "30-day returns - Shop with confidence",
  ];

  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % topBarMessages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [topBarMessages.length]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsOpen(false);
        setMobileActiveDropdown(null);
        setActiveSubDropdown(null);
        setUserDropdownOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setMobileActiveDropdown(null);
    setDesktopActiveDropdown(null);
    setActiveSubDropdown(null);
    setSearchOpen(false);
    setUserDropdownOpen(false);
    document.body.style.overflow = "unset";
  }, [location]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".user-dropdown-container")) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.CATEGORIES);
      setCategories(response.data.categories || {});
      setLoading(false);
    } catch (error) {
      console.error("Error fetching categories:", error);
      setLoading(false);
    }
  };

  const toggleMobileMenu = () => {
    const newIsOpen = !isOpen;
    setIsOpen(newIsOpen);
    setMobileActiveDropdown(null);
    setActiveSubDropdown(null);
    setSearchOpen(false);
    setUserDropdownOpen(false);
    document.body.style.overflow = newIsOpen ? "hidden" : "unset";
  };

  const toggleSearch = () => {
    setSearchOpen(!searchOpen);
    if (!searchOpen) {
      setTimeout(() => {
        const searchInput = document.querySelector(".search-input-rst");
        if (searchInput) searchInput.focus();
      }, 300);
    }
  };

  // ✅ MOBILE ONLY - Toggle (open/close same)
  const handleMobileDropdownToggle = (dropdownName) => {
    if (mobileActiveDropdown === dropdownName) {
      setMobileActiveDropdown(null);
      setActiveSubDropdown(null);
    } else {
      setMobileActiveDropdown(dropdownName);
      setActiveSubDropdown(null);
    }
  };

  const handleSubDropdownToggle = (subDropdownName) => {
    setActiveSubDropdown(
      activeSubDropdown === subDropdownName ? null : subDropdownName
    );
  };

  // ✅ DESKTOP ONLY - Hover handlers (no touch interference)
  const handleMouseEnter = (dropdownName) => {
    setDesktopActiveDropdown(dropdownName);
  };

  const handleMouseLeave = () => {
    setDesktopActiveDropdown(null);
  };

  const handleUserDropdownToggle = () => {
    setUserDropdownOpen(!userDropdownOpen);
  };

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    navigate("/");
  };

  const createCategorySlug = (categoryName) => {
    return categoryName.toLowerCase().replace(/\s+/g, "-");
  };

  const createCategoryRoute = (parentCategory, categoryId, categoryName) => {
    const parentSlug = parentCategory.toLowerCase().replace(/\s+/g, "-");
    const categorySlug = createCategorySlug(categoryName);
    return `/products/${parentSlug}/${categorySlug}`;
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  const closeMobileMenu = () => {
    setIsOpen(false);
    setSearchOpen(false);
    setUserDropdownOpen(false);
    setMobileActiveDropdown(null);
    setActiveSubDropdown(null);
    document.body.style.overflow = "unset";
  };

  const navItems = [{ name: "HOME", path: "/home" }];

  const parentCategories = Object.keys(categories).map((key) => ({
    name: key.toUpperCase(),
    key: key,
  }));

  const menuOrder = [
    "protective gear",
    "riding gloves",
    "riding jackets",
    "riding jerseys",
    "riding pants",
    "riding suit",
  ];

  const filteredCategories = parentCategories
    .filter((cat) => !["men", "women"].includes(cat.key.toLowerCase()))
    .sort((a, b) => {
      const indexA = menuOrder.indexOf(a.key.toLowerCase());
      const indexB = menuOrder.indexOf(b.key.toLowerCase());
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA - indexB;
    });

  const bestSellingItem = { name: "Best Selling", path: "/shop" };
  const aboutUsItem = { name: "ABOUT", path: "/about" };
  const ContactUsItem = { name: "CONTACT", path: "/contact" };

  return (
    <>
      {/* Animated Top Bar */}
      <div className="navbar-top-rst">
        <div className="top-container-rst">
          <div className="top-slider-rst">
            <div
              className="slider-track-rst"
              style={{
                transform: `translateX(-${currentMessageIndex * 100}%)`,
                transition: "transform 0.5s ease-in-out",
              }}
            >
              {topBarMessages.map((message, index) => (
                <div key={index} className="slider-item-rst">
                  {message}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className={`navbar-rst ${scrolled ? "scrolled" : ""}`}>
        <div className="navbar-container-rst">
          <div className="navbar-content-rst">
            {/* Logo */}
            <div className="nb-logo">
              <Link to="/" className="logo-link-rst">
                <img
                  src="/assets/img/logo/logo.png"
                  alt="Brand Logo"
                  className="logo-image-rst"
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextSibling.style.display = "flex";
                  }}
                />
                <div className="logo-placeholder-rst">
                  <span className="logo-text-rst">BLITZLY</span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="desktop-nav-rst">
              <ul className="nav-menu-rst">
                {navItems.map((item) => (
                  <li key={item.name} className="nav-item-rst">
                    <Link
                      to={item.path}
                      className={`nav-link-rst ${location.pathname === item.path ? "active" : ""}`}
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}

                {/* ✅ Desktop Category Dropdowns - hover only */}
                {filteredCategories.map((parent) => (
                  <li
                    key={parent.key}
                    className="nav-item-rst dropdown-rst"
                    onMouseEnter={() => handleMouseEnter(parent.key.toLowerCase())}
                    onMouseLeave={handleMouseLeave}
                  >
                    <button
                      className={`nav-link-rst dropdown-btn-rst ${
                        desktopActiveDropdown === parent.key.toLowerCase() ? "active" : ""
                      }`}
                    >
                      {parent.name}
                      <FaChevronDown
                        className={`dropdown-icon-rst ${
                          desktopActiveDropdown === parent.key.toLowerCase() ? "rotated" : ""
                        }`}
                      />
                    </button>

                    {desktopActiveDropdown === parent.key.toLowerCase() && (
                      <div className="dropdown-menu-rst">
                        <div className="dropdown-content-rst">
                          <div className="dropdown-grid-rst">
                            <Link
                              to={`/products/${parent.key.toLowerCase()}`}
                              className="featured-category-rst"
                            >
                              <span className="featured-text-rst">
                                VIEW ALL {parent.name}'S
                              </span>
                              <span className="featured-desc-rst">
                                Complete Collection
                              </span>
                            </Link>

                            {!loading &&
                              categories[parent.key] &&
                              categories[parent.key].map((category) => (
                                <Link
                                  key={category._id}
                                  to={createCategoryRoute(
                                    parent.key,
                                    category._id,
                                    category.name
                                  )}
                                  className="category-link-rst"
                                >
                                  {category.name.toUpperCase()}
                                </Link>
                              ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </li>
                ))}

                <li className="nav-item-rst">
                  <Link
                    to={bestSellingItem.path}
                    className={`nav-link-rst ${location.pathname === bestSellingItem.path ? "active" : ""}`}
                  >
                    {bestSellingItem.name}
                  </Link>
                </li>
                <li className="nav-item-rst">
                  <Link
                    to={aboutUsItem.path}
                    className={`nav-link-rst ${location.pathname === aboutUsItem.path ? "active" : ""}`}
                  >
                    {aboutUsItem.name}
                  </Link>
                </li>
                <li className="nav-item-rst">
                  <Link
                    to={ContactUsItem.path}
                    className={`nav-link-rst ${location.pathname === ContactUsItem.path ? "active" : ""}`}
                  >
                    {ContactUsItem.name}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Right Actions */}
            <div className="navbar-actions-rst">
              <Link to="/cart" className="cart-btn-rst">
                <FaShoppingCart className="cart-icon-rst" />
                {totalItems > 0 && (
                  <span className="cart-badge-rst">{totalItems}</span>
                )}
              </Link>

              <div className="user-dropdown-container">
                {isAuthenticated ? (
                  <div className="user-account-rst">
                    <button
                      onClick={handleUserDropdownToggle}
                      className="user-btn-rst"
                      title="My Account"
                    >
                      {user?.profilePicture ? (
                        <img
                          src={`${API_BASE_URL}/${user.profilePicture}`}
                          alt="Profile"
                          className="user-avatar-rst"
                        />
                      ) : (
                        <FaUserCircle className="user-icon-rst" />
                      )}
                      <span className="user-name-rst">{user?.firstName}</span>
                      <FaChevronDown
                        className={`user-dropdown-icon-rst ${userDropdownOpen ? "rotated" : ""}`}
                      />
                    </button>

                    {userDropdownOpen && (
                      <div className="user-dropdown-menu-rst">
                        <div className="user-dropdown-header-rst">
                          <div className="user-info-rst">
                            <strong>
                              {user?.firstName} {user?.lastName}
                            </strong>
                            <span>{user?.email}</span>
                          </div>
                        </div>
                        <div className="user-dropdown-content-rst">
                          <Link
                            to="/user/dashboard"
                            className="user-dropdown-link-rst"
                          >
                            <FaUser />
                            <span>My Dashboard</span>
                          </Link>
                          <Link
                            to="/user/orders"
                            className="user-dropdown-link-rst"
                          >
                            <FaShoppingCart />
                            <span>My Orders</span>
                          </Link>
                          <button
                            onClick={handleLogout}
                            className="user-dropdown-link-rst logout-rst"
                          >
                            <FaSignOutAlt />
                            <span>Logout</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link to="/user/login" className="action-btn-rst" title="Login">
                    <FaUser />
                  </Link>
                )}
              </div>
            </div>

            {/* Mobile Menu Toggle */}
            <div className="mobile-toggle-rst">
              <button
                onClick={toggleMobileMenu}
                className="mobile-btn-rst"
                aria-label="Toggle Menu"
              >
                {isOpen ? <FaTimes /> : <FaBars />}
              </button>
            </div>
          </div>
        </div>

        {/* Search Overlay */}
        {searchOpen && (
          <div className="search-overlay-rst" onClick={toggleSearch}>
            <div
              className="search-container-rst"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="search-box-rst">
                <form onSubmit={handleSearch}>
                  <input
                    type="text"
                    placeholder="SEARCH PRODUCTS..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="search-input-rst"
                    autoFocus
                  />
                  <button type="submit" className="search-submit-rst">
                    <FaSearch />
                  </button>
                </form>
                <button onClick={toggleSearch} className="search-close-rst">
                  <FaTimes />
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="mobile-menu-rst">
          <div className="mobile-overlay-rst" onClick={closeMobileMenu}></div>
          <div className="mobile-content-rst">
            <div className="mobile-header-rst">
              <span className="mobile-logo-rst">BLITZLY</span>
              <button onClick={closeMobileMenu} className="mobile-close-rst">
                <FaTimes />
              </button>
            </div>

            {isAuthenticated && (
              <div className="mobile-user-info-rst">
                <div className="mobile-user-avatar-rst">
                  {user?.profilePicture ? (
                    <img
                      src={`${API_BASE_URL}/${user.profilePicture}`}
                      alt="Profile"
                    />
                  ) : (
                    <FaUserCircle size={24} />
                  )}
                </div>
                <div className="mobile-user-details-rst">
                  <strong>
                    {user?.firstName} {user?.lastName}
                  </strong>
                  <span>{user?.email}</span>
                </div>
              </div>
            )}

            <nav className="mobile-nav-rst">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`mobile-nav-link-rst ${location.pathname === item.path ? "active" : ""}`}
                  onClick={closeMobileMenu}
                >
                  {item.name}
                </Link>
              ))}

              {/* ✅ Mobile Category Dropdowns - click/tap only, uses mobileActiveDropdown */}
              {filteredCategories.map((parent) => (
                <div key={parent.key} className="mobile-dropdown-rst">
                  <button
                    className={`mobile-nav-link-rst mobile-dropdown-btn-rst ${
                      mobileActiveDropdown === parent.key.toLowerCase() ? "active" : ""
                    }`}
                    onClick={() => handleMobileDropdownToggle(parent.key.toLowerCase())}
                  >
                    {parent.name}
                    <FaChevronDown
                      className={`mobile-dropdown-icon-rst ${
                        mobileActiveDropdown === parent.key.toLowerCase() ? "rotated" : ""
                      }`}
                    />
                  </button>

                  {mobileActiveDropdown === parent.key.toLowerCase() && (
                    <div className="mobile-dropdown-content-rst">
                      <Link
                        to={`/products/${parent.key.toLowerCase()}`}
                        className="mobile-dropdown-link-rst featured-rst"
                        onClick={closeMobileMenu}
                      >
                        ALL {parent.name}'S PRODUCTS
                      </Link>

                      {!loading &&
                        categories[parent.key] &&
                        categories[parent.key].map((category) => (
                          <div key={category._id} className="mobile-sub-dropdown-rst">
                            <button
                              className={`mobile-dropdown-link-rst mobile-sub-dropdown-btn-rst ${
                                activeSubDropdown === `${parent.key}-${category._id}` ? "active" : ""
                              }`}
                              onClick={() =>
                                handleSubDropdownToggle(
                                  `${parent.key}-${category._id}`
                                )
                              }
                            >
                              {category.name.toUpperCase()}
                              <FaChevronRight
                                className={`mobile-sub-dropdown-icon-rst ${
                                  activeSubDropdown === `${parent.key}-${category._id}` ? "rotated" : ""
                                }`}
                              />
                            </button>

                            {activeSubDropdown ===
                              `${parent.key}-${category._id}` && (
                              <div className="mobile-sub-dropdown-content-rst">
                                <Link
                                  to={createCategoryRoute(
                                    parent.key,
                                    category._id,
                                    category.name
                                  )}
                                  className="mobile-sub-dropdown-link-rst"
                                  onClick={closeMobileMenu}
                                >
                                  VIEW ALL {category.name.toUpperCase()}
                                </Link>
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              ))}

              <Link
                to={bestSellingItem.path}
                className={`mobile-nav-link-rst ${location.pathname === bestSellingItem.path ? "active" : ""}`}
                onClick={closeMobileMenu}
              >
                {bestSellingItem.name}
              </Link>

              <Link
                to={aboutUsItem.path}
                className={`mobile-nav-link-rst ${location.pathname === aboutUsItem.path ? "active" : ""}`}
                onClick={closeMobileMenu}
              >
                {aboutUsItem.name}
              </Link>
            </nav>

            <div className="mobile-footer-rst">
              <div className="mobile-actions-rst">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/user/dashboard"
                      className="mobile-action-rst"
                      onClick={closeMobileMenu}
                    >
                      <FaUser />
                      <span>MY DASHBOARD</span>
                    </Link>
                    <Link
                      to="/user/orders"
                      className="mobile-action-rst"
                      onClick={closeMobileMenu}
                    >
                      <FaShoppingCart />
                      <span>MY ORDERS</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="mobile-action-rst logout-rst"
                    >
                      <FaSignOutAlt />
                      <span>LOGOUT</span>
                    </button>
                  </>
                ) : (
                  <Link
                    to="/user/login"
                    className="mobile-action-rst"
                    onClick={closeMobileMenu}
                  >
                    <FaUser />
                    <span>LOGIN</span>
                  </Link>
                )}

                <Link
                  to="/cart"
                  className="mobile-action-rst cart-rst"
                  onClick={closeMobileMenu}
                >
                  <FaShoppingCart />
                  <span>CART ({totalItems})</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;