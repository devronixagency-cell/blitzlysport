import React, { useState, useEffect } from 'react';
import './Navbar.css'; // Import your CSS styles
import { Link } from 'react-router-dom';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);

  // Close mobile menu when screen size changes
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleMobileMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleDropdownToggle = (dropdownName) => {
    setActiveDropdown(activeDropdown === dropdownName ? null : dropdownName);
  };

  const menCategories = [
    'Suits', 'Jackets', 'Jeans', 'Footwear', 'Gloves', 'Base Layers', 'Impact Protectors'
  ];

  const womenCategories = [
    'Suits', 'Jackets', 'Jeans', 'Footwear', 'Gloves', 'Base Layers', 'Impact Protectors'
  ];

 

  const discoverPages = [
    'Riders', 'About', 'History', 'Careers', 'FAQs', 'Sizing Guides'
  ];

  return (
    <>
      <nav className="navbar">
        <div className="navbar-container">
          <div className="navbar-content">
            {/* Logo */}
            <div className="navbar-logo">
              <img 
                src="/assets/img/logos.png" 
                alt="Logo" 
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
              <div className="logo-placeholder">
                Logo
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="desktop-nav">
              <a href="#home" className="nav-link">
                Home
              </a>

              {/* Sports Wear Link */}
              <Link to="/sportswear" className="nav-link">
                Sports Wear
              </Link>

              {/* Men Dropdown */}
              <div className="dropdown">
                <button className="dropdown-button">
                  Men
                  <svg className="chevron" viewBox="0 0 24 24">
                    <polyline points="6,9 12,15 18,9"></polyline>
                  </svg>
                </button>
                
                <div className="dropdown-menu">
                  <div className="dropdown-grid">
                    {menCategories.map((category, index) => (
                      <a
                        key={index}
                        href={`#men-${category.toLowerCase().replace(' ', '-')}`}
                        className="dropdown-link"
                      >
                        {category}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Women Dropdown */}
              <div className="dropdown">
                <button className="dropdown-button">
                  Women
                  <svg className="chevron" viewBox="0 0 24 24">
                    <polyline points="6,9 12,15 18,9"></polyline>
                  </svg>
                </button>
                
                <div className="dropdown-menu">
                  <div className="dropdown-grid">
                    {womenCategories.map((category, index) => (
                      <a
                        key={index}
                        href={`#women-${category.toLowerCase().replace(' ', '-')}`}
                        className="dropdown-link"
                      >
                        {category}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

            
              {/* Discover Dropdown */}
              <div className="dropdown">
                <button className="dropdown-button">
                  Discover
                  <svg className="chevron" viewBox="0 0 24 24">
                    <polyline points="6,9 12,15 18,9"></polyline>
                  </svg>
                </button>
                
                <div className="dropdown-menu">
                  <div className="dropdown-grid">
                    {discoverPages.map((page, index) => (
                      <a
                        key={index}
                        href={`#discover-${page.toLowerCase().replace(' ', '-')}`}
                        className="dropdown-link"
                      >
                        {page}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile menu button */}
            <button onClick={toggleMobileMenu} className="mobile-menu-button">
              {isOpen ? (
                <svg className="menu-icon" viewBox="0 0 24 24">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              ) : (
                <svg className="menu-icon" viewBox="0 0 24 24">
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
              )}
            </button>
          </div>

          {/* Mobile Navigation */}
          <div className={`mobile-nav ${isOpen ? 'open' : ''}`}>
            <div className="mobile-nav-content">
              <a href="#home" className="mobile-nav-link">
                Home
              </a>

              {/* Mobile Sports Wear Link */}
              <a href="/sportswear" className="mobile-nav-link">
                Sports Wear
              </a>

              {/* Mobile Men Dropdown */}
              <div>
                <button 
                  onClick={() => handleDropdownToggle('men')}
                  className="mobile-dropdown-button"
                >
                  Men
                  <svg className={`mobile-chevron ${activeDropdown === 'men' ? 'rotated' : ''}`} viewBox="0 0 24 24">
                    <polyline points="6,9 12,15 18,9"></polyline>
                  </svg>
                </button>
                {activeDropdown === 'men' && (
                  <div className="mobile-dropdown-content">
                    {menCategories.map((category, index) => (
                      <a
                        key={index}
                        href={`#men-${category.toLowerCase().replace(' ', '-')}`}
                        className="mobile-dropdown-link"
                      >
                        {category}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Women Dropdown */}
              <div>
                <button 
                  onClick={() => handleDropdownToggle('women')}
                  className="mobile-dropdown-button"
                >
                  Women
                  <svg className={`mobile-chevron ${activeDropdown === 'women' ? 'rotated' : ''}`} viewBox="0 0 24 24">
                    <polyline points="6,9 12,15 18,9"></polyline>
                  </svg>
                </button>
                {activeDropdown === 'women' && (
                  <div className="mobile-dropdown-content">
                    {womenCategories.map((category, index) => (
                      <a
                        key={index}
                        href={`#women-${category.toLowerCase().replace(' ', '-')}`}
                        className="mobile-dropdown-link"
                      >
                        {category}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Sport Wheel Dropdown */}
              <div>
                <button 
                  onClick={() => handleDropdownToggle('sport-wheel')}
                  className="mobile-dropdown-button"
                >
                  Sport Wheel
                  <svg className={`mobile-chevron ${activeDropdown === 'sport-wheel' ? 'rotated' : ''}`} viewBox="0 0 24 24">
                    <polyline points="6,9 12,15 18,9"></polyline>
                  </svg>
                </button>
                {activeDropdown === 'sport-wheel' && (
                  <div className="mobile-dropdown-content">
                    {sportWheelCategories.map((category, index) => (
                      <a
                        key={index}
                        href={`#sport-wheel-${category.toLowerCase().replace(' ', '-')}`}
                        className="mobile-dropdown-link"
                      >
                        {category}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Discover Dropdown */}
              <div>
                <button 
                  onClick={() => handleDropdownToggle('discover')}
                  className="mobile-dropdown-button"
                >
                  Discover
                  <svg className={`mobile-chevron ${activeDropdown === 'discover' ? 'rotated' : ''}`} viewBox="0 0 24 24">
                    <polyline points="6,9 12,15 18,9"></polyline>
                  </svg>
                </button>
                {activeDropdown === 'discover' && (
                  <div className="mobile-dropdown-content">
                    {discoverPages.map((page, index) => (
                      <a
                        key={index}
                        href={`#discover-${page.toLowerCase().replace(' ', '-')}`}
                        className="mobile-dropdown-link"
                      >
                        {page}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;