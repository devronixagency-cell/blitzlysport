import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, ShoppingCart, Heart, Star, Menu, X, Search, User } from 'lucide-react';

const SportsWearHomepage = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const heroSlides = [
    {
      id: 1,
      title: "Premium Sports Collection",
      subtitle: "Unleash Your Athletic Potential",
      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
      buttonText: "Shop Now"
    },
    {
      id: 2,
      title: "New Arrivals",
      subtitle: "Latest Sports Fashion Trends",
      image: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
      buttonText: "Explore Collection"
    },
    {
      id: 3,
      title: "Performance Wear",
      subtitle: "Engineered for Champions",
      image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
      buttonText: "View Products"
    }
  ];

  const categories = [
    {
      name: "Hoodies",
      image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      count: "25+ Items"
    },
    {
      name: "T-Shirts",
      image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      count: "40+ Items"
    },
    {
      name: "Track Suits",
      image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      count: "18+ Items"
    },
    {
      name: "Shorts",
      image: "https://images.unsplash.com/photo-1506629905963-b33971865306?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      count: "30+ Items"
    },
    {
      name: "Jackets",
      image: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      count: "15+ Items"
    },
    {
      name: "Accessories",
      image: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      count: "20+ Items"
    }
  ];

  const featuredProducts = [
    {
      id: 1,
      name: "Premium Sport Hoodie",
      price: "$89.99",
      originalPrice: "$119.99",
      image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
      rating: 4.8,
      reviews: 124,
      badge: "Sale"
    },
    {
      id: 2,
      name: "Athletic Performance Tee",
      price: "$34.99",
      originalPrice: "$49.99",
      image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
      rating: 4.6,
      reviews: 89,
      badge: "New"
    },
    {
      id: 3,
      name: "Pro Track Suit",
      price: "$129.99",
      originalPrice: "$159.99",
      image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
      rating: 4.9,
      reviews: 156,
      badge: "Popular"
    },
    {
      id: 4,
      name: "Training Shorts",
      price: "$39.99",
      originalPrice: "$54.99",
      image: "https://images.unsplash.com/photo-1506629905963-b33971865306?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
      rating: 4.7,
      reviews: 203,
      badge: "Sale"
    }
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const styles = {
    container: {
      fontFamily: 'Arial, sans-serif',
      margin: 0,
      padding: 0,
      backgroundColor: '#000',
      color: '#fff'
    },
    header: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      backgroundColor: '#000',
      borderBottom: '1px solid #333',
      zIndex: 1000,
      padding: '1rem 0'
    },
    nav: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '0 2rem'
    },
    logo: {
      fontSize: '1.5rem',
      fontWeight: 'bold',
      color: '#fff',
      textDecoration: 'none'
    },
    navLinks: {
      display: 'flex',
      gap: '2rem',
      alignItems: 'center'
    },
    navLink: {
      color: '#fff',
      textDecoration: 'none',
      fontSize: '1rem',
      transition: 'color 0.3s ease',
      cursor: 'pointer'
    },
    navIcons: {
      display: 'flex',
      gap: '1rem',
      alignItems: 'center'
    },
    iconButton: {
      background: 'none',
      border: 'none',
      color: '#fff',
      cursor: 'pointer',
      padding: '0.5rem'
    },
    heroSection: {
      position: 'relative',
      height: '100vh',
      overflow: 'hidden',
      marginTop: '80px'
    },
    heroSlide: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'opacity 0.5s ease'
    },
    heroOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)'
    },
    heroContent: {
      textAlign: 'center',
      zIndex: 2,
      maxWidth: '600px',
      padding: '0 2rem'
    },
    heroTitle: {
      fontSize: '3.5rem',
      fontWeight: 'bold',
      marginBottom: '1rem',
      lineHeight: '1.2'
    },
    heroSubtitle: {
      fontSize: '1.5rem',
      marginBottom: '2rem',
      opacity: 0.9
    },
    heroButton: {
      backgroundColor: '#fff',
      color: '#000',
      border: 'none',
      padding: '1rem 2rem',
      fontSize: '1.1rem',
      fontWeight: 'bold',
      cursor: 'pointer',
      borderRadius: '5px',
      transition: 'transform 0.3s ease'
    },
    heroControls: {
      position: 'absolute',
      bottom: '2rem',
      left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex',
      gap: '1rem',
      zIndex: 3
    },
    heroArrow: {
      backgroundColor: 'rgba(255, 255, 255, 0.3)',
      border: 'none',
      color: '#fff',
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background-color 0.3s ease'
    },
    section: {
      padding: '4rem 0'
    },
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '0 2rem'
    },
    sectionTitle: {
      fontSize: '2.5rem',
      fontWeight: 'bold',
      textAlign: 'center',
      marginBottom: '3rem'
    },
    categoriesGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '2rem',
      marginTop: '2rem'
    },
    categoryCard: {
      position: 'relative',
      height: '250px',
      borderRadius: '10px',
      overflow: 'hidden',
      cursor: 'pointer',
      transition: 'transform 0.3s ease'
    },
    categoryImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    },
    categoryOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.4)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    },
    categoryName: {
      fontSize: '1.5rem',
      fontWeight: 'bold',
      marginBottom: '0.5rem'
    },
    categoryCount: {
      fontSize: '1rem',
      opacity: 0.9
    },
    productsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: '2rem',
      marginTop: '2rem'
    },
    productCard: {
      backgroundColor: '#111',
      borderRadius: '10px',
      overflow: 'hidden',
      transition: 'transform 0.3s ease'
    },
    productImage: {
      width: '100%',
      height: '250px',
      objectFit: 'cover'
    },
    productInfo: {
      padding: '1.5rem'
    },
    productName: {
      fontSize: '1.2rem',
      fontWeight: 'bold',
      marginBottom: '0.5rem'
    },
    productPrice: {
      fontSize: '1.1rem',
      fontWeight: 'bold',
      color: '#fff'
    },
    productOriginalPrice: {
      fontSize: '0.9rem',
      color: '#888',
      textDecoration: 'line-through',
      marginLeft: '0.5rem'
    },
    productRating: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      marginTop: '0.5rem'
    },
    productBadge: {
      position: 'absolute',
      top: '1rem',
      left: '1rem',
      backgroundColor: '#fff',
      color: '#000',
      padding: '0.25rem 0.5rem',
      borderRadius: '3px',
      fontSize: '0.8rem',
      fontWeight: 'bold'
    },
    aboutSection: {
      backgroundColor: '#111',
      padding: '4rem 0'
    },
    aboutContent: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '3rem',
      alignItems: 'center'
    },
    aboutText: {
      fontSize: '1.1rem',
      lineHeight: '1.6',
      color: '#ccc'
    },
    aboutImage: {
      width: '100%',
      height: '400px',
      objectFit: 'cover',
      borderRadius: '10px'
    },
    footer: {
      backgroundColor: '#000',
      borderTop: '1px solid #333',
      padding: '3rem 0 1rem'
    },
    footerContent: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '2rem'
    },
    footerSection: {
      marginBottom: '2rem'
    },
    footerTitle: {
      fontSize: '1.2rem',
      fontWeight: 'bold',
      marginBottom: '1rem'
    },
    footerLink: {
      color: '#ccc',
      textDecoration: 'none',
      display: 'block',
      marginBottom: '0.5rem',
      transition: 'color 0.3s ease'
    },
    footerBottom: {
      borderTop: '1px solid #333',
      marginTop: '2rem',
      paddingTop: '2rem',
      textAlign: 'center',
      color: '#888'
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <nav style={styles.nav}>
          <a href="#" style={styles.logo}>RST-MOTO</a>
          <div style={styles.navLinks}>
            <a href="#" style={styles.navLink}>Home</a>
            <a href="#" style={styles.navLink}>Sports Wear</a>
            <a href="#" style={styles.navLink}>Categories</a>
            <a href="#" style={styles.navLink}>About</a>
            <a href="#" style={styles.navLink}>Contact</a>
          </div>
          <div style={styles.navIcons}>
            <button style={styles.iconButton}>
              <Search size={20} />
            </button>
            <button style={styles.iconButton}>
              <User size={20} />
            </button>
            <button style={styles.iconButton}>
              <ShoppingCart size={20} />
            </button>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section style={styles.heroSection}>
        {heroSlides.map((slide, index) => (
          <div
            key={slide.id}
            style={{
              ...styles.heroSlide,
              backgroundImage: `url(${slide.image})`,
              opacity: index === currentSlide ? 1 : 0
            }}
          >
            <div style={styles.heroOverlay}></div>
            <div style={styles.heroContent}>
              <h1 style={styles.heroTitle}>{slide.title}</h1>
              <p style={styles.heroSubtitle}>{slide.subtitle}</p>
              <button style={styles.heroButton}>{slide.buttonText}</button>
            </div>
          </div>
        ))}
        <div style={styles.heroControls}>
          <button style={styles.heroArrow} onClick={prevSlide}>
            <ChevronLeft size={24} />
          </button>
          <button style={styles.heroArrow} onClick={nextSlide}>
            <ChevronRight size={24} />
          </button>
        </div>
      </section>

      {/* Categories Section */}
      <section style={styles.section}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>Shop by Category</h2>
          <div style={styles.categoriesGrid}>
            {categories.map((category, index) => (
              <div key={index} style={styles.categoryCard}>
                <img 
                  src={category.image} 
                  alt={category.name}
                  style={styles.categoryImage}
                />
                <div style={styles.categoryOverlay}>
                  <h3 style={styles.categoryName}>{category.name}</h3>
                  <p style={styles.categoryCount}>{category.count}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section style={styles.section}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>Featured Products</h2>
          <div style={styles.productsGrid}>
            {featuredProducts.map((product) => (
              <div key={product.id} style={styles.productCard}>
                <div style={{ position: 'relative' }}>
                  <img 
                    src={product.image} 
                    alt={product.name}
                    style={styles.productImage}
                  />
                  <div style={styles.productBadge}>{product.badge}</div>
                </div>
                <div style={styles.productInfo}>
                  <h3 style={styles.productName}>{product.name}</h3>
                  <div>
                    <span style={styles.productPrice}>{product.price}</span>
                    <span style={styles.productOriginalPrice}>{product.originalPrice}</span>
                  </div>
                  <div style={styles.productRating}>
                    <Star size={16} fill="#ffd700" color="#ffd700" />
                    <span>{product.rating}</span>
                    <span style={{ color: '#888' }}>({product.reviews} reviews)</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section style={styles.aboutSection}>
        <div style={styles.container}>
          <div style={styles.aboutContent}>
            <div>
              <h2 style={styles.sectionTitle}>About RST-MOTO Sports</h2>
              <p style={styles.aboutText}>
                We are passionate about providing high-quality sports wear that combines performance, 
                comfort, and style. Our collection features premium materials and cutting-edge designs 
                that help athletes and fitness enthusiasts achieve their best performance.
              </p>
              <p style={styles.aboutText}>
                From professional athletes to weekend warriors, our sports wear is designed to meet 
                the demands of every activity. Experience the difference with RST-MOTO Sports.
              </p>
            </div>
            <img 
              src="https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80"
              alt="About Us"
              style={styles.aboutImage}
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={styles.footer}>
        <div style={styles.container}>
          <div style={styles.footerContent}>
            <div style={styles.footerSection}>
              <h3 style={styles.footerTitle}>RST-MOTO Sports</h3>
              <p style={styles.aboutText}>
                Your premier destination for high-quality sports wear and athletic apparel.
              </p>
            </div>
            <div style={styles.footerSection}>
              <h3 style={styles.footerTitle}>Quick Links</h3>
              <a href="#" style={styles.footerLink}>Home</a>
              <a href="#" style={styles.footerLink}>Sports Wear</a>
              <a href="#" style={styles.footerLink}>Categories</a>
              <a href="#" style={styles.footerLink}>About Us</a>
            </div>
            <div style={styles.footerSection}>
              <h3 style={styles.footerTitle}>Categories</h3>
              <a href="#" style={styles.footerLink}>Hoodies</a>
              <a href="#" style={styles.footerLink}>T-Shirts</a>
              <a href="#" style={styles.footerLink}>Track Suits</a>
              <a href="#" style={styles.footerLink}>Accessories</a>
            </div>
            <div style={styles.footerSection}>
              <h3 style={styles.footerTitle}>Customer Service</h3>
              <a href="#" style={styles.footerLink}>Contact Us</a>
              <a href="#" style={styles.footerLink}>Size Guide</a>
              <a href="#" style={styles.footerLink}>Returns</a>
              <a href="#" style={styles.footerLink}>FAQ</a>
            </div>
          </div>
          <div style={styles.footerBottom}>
            <p>&copy; 2024 RST-MOTO Sports. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SportsWearHomepage;