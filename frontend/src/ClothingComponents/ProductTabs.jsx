import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/ClothingCartContext';
import { toast } from 'react-toastify';
import axios from 'axios';

// Fixed environment variable for Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const ProductTabs = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [activeTab, setActiveTab] = useState(0);
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState({});
  
  const tabsRef = useRef([]);
  const contentRef = useRef([]);
  const indicatorRef = useRef(null);
  const containerRef = useRef(null);

  const tabs = [
    {
      id: 'jackets',
      title: 'Jackets',
      category: 'jacket',
      image: '/assets/img/nike3.jpg',
      content: {
        title: 'Premium Jacket Collection',
        description: 'Discover our meticulously crafted jackets that seamlessly blend contemporary design with uncompromising functionality. Each piece is engineered for the modern lifestyle.',
        features: [
          'Weather-resistant technology',
          'Sustainable materials',
          'Ergonomic fit system',
          'Lifetime quality guarantee'
        ],
        stats: { items: '150+', rating: '4.9/5', customers: '10K+' }
      }
    },
    {
      id: 't-shirts',
      title: 'T-Shirts',
      category: 't-shirt',
      image: '/assets/img/nike4.jpg',
      content: {
        title: 'Premium T-Shirt Series',
        description: 'Engineered for comfort and style, our t-shirts deliver exceptional quality across all occasions. Experience the perfect fusion of comfort and contemporary design.',
        features: [
          'Premium cotton blend',
          'Breathable fabric technology',
          'Reinforced stitching',
          'Color-fast guarantee'
        ],
        stats: { items: '200+', rating: '4.8/5', customers: '15K+' }
      }
    },
    {
      id: 'footwear',
      title: 'Footwear',
      category: 'shoes',
      image: '/assets/img/nike2.jpg',
      content: {
        title: 'Elite Footwear Collection',
        description: 'Step into excellence with our revolutionary footwear line. Combining innovative cushioning technology with sophisticated aesthetics for the discerning individual.',
        features: [
          'Responsive cushioning',
          'Adaptive fit technology',
          'Premium leather construction',
          'All-terrain performance'
        ],
        stats: { items: '180+', rating: '4.9/5', customers: '20K+' }
      }
    },
    {
      id: 'accessories',
      title: 'Accessories',
      category: 'accessory',
      image: '/assets/img/nike3.jpg',
      content: {
        title: 'Luxury Accessories Line',
        description: 'Complete your look with our premium accessories collection. Precision-crafted details that elevate your style with sophisticated functionality.',
        features: [
          'Premium materials',
          'Handcrafted details',
          'Versatile designs',
          'Professional quality'
        ],
        stats: { items: '120+', rating: '4.7/5', customers: '8K+' }
      }
    }
  ];

  // Fetch products for each category
  useEffect(() => {
    fetchProductsForAllTabs();
  }, []);

  const fetchProductsForAllTabs = async () => {
    try {
      setLoading(true);
      const productsByTab = {};
      
      for (const tab of tabs) {
        try {
          const response = await axios.get(`${API_BASE_URL}/api/clothingproducts?limit=6&category=${tab.category}`);
          if (response.data.success) {
            productsByTab[tab.id] = response.data.products || [];
          } else {
            productsByTab[tab.id] = [];
          }
        } catch (error) {
          console.error(`Error fetching ${tab.id} products:`, error);
          productsByTab[tab.id] = [];
        }
      }
      
      setProducts(productsByTab);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabClick = (index) => {
    setActiveTab(index);
  };

  const handleAddToCart = async (product, e) => {
    e.stopPropagation();
    e.preventDefault();
    
    if (!product || !product._id) {
      toast.error('Product information not available');
      return;
    }

    const productStock = getProductStock(product);
    if (productStock <= 0) {
      toast.error('This item is out of stock');
      return;
    }

    setAddingToCart(prev => ({ ...prev, [product._id]: true }));

    try {
      const availableSize = product.sizes?.find(s => s.stock > 0)?.size || 
                           product.sizes?.[0]?.size || 'M';
      const availableColor = product.colors?.[0]?.name || 'Default';

      const result = await addToCart(
        product._id,
        1,
        availableSize,
        availableColor,
        product.salePrice || product.price
      );

      if (result.success) {
        toast.success(`${product.title} added to cart!`);
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('cartUpdated'));
        }, 100);
      } else {
        toast.error(result.message || 'Failed to add to cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add item to cart');
    } finally {
      setAddingToCart(prev => ({ ...prev, [product._id]: false }));
    }
  };

  const handleExploreCollection = (tabId) => {
    navigate(`/clothing-products/${tabId}`);
  };

  const handleViewDetails = (product) => {
    if (product.slug) {
      navigate(`/clothing-product/${product.slug}`);
    } else {
      navigate(`/clothing-product/${product._id}`);
    }
  };

  const getProductImageUrl = (product) => {
    if (!product || !product.images) {
      return '/assets/img/placeholder.jpg';
    }

    if (product.images.main) {
      const mainImage = product.images.main;
      if (mainImage.startsWith('http://') || mainImage.startsWith('https://')) {
        return mainImage;
      }
      return `${API_BASE_URL}/${mainImage.replace(/^\/+/, '')}`;
    }

    if (product.images.gallery && product.images.gallery.length > 0) {
      const galleryImage = product.images.gallery[0];
      if (galleryImage.startsWith('http://') || galleryImage.startsWith('https://')) {
        return galleryImage;
      }
      return `${API_BASE_URL}/${galleryImage.replace(/^\/+/, '')}`;
    }
    
    return '/assets/img/placeholder.jpg';
  };

  const getProductStock = (product) => {
    if (!product.sizes || !Array.isArray(product.sizes)) return 0;
    return product.sizes.reduce((total, size) => total + (size.stock || 0), 0);
  };

  const styles = {
    container: {
      position: 'relative',
      background: '#ffffff',
      minHeight: '100vh',
      padding: '2rem',
      overflow: 'hidden',
      fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    floatingElement: {
      position: 'absolute',
      borderRadius: '50%',
      background: 'linear-gradient(45deg, rgba(0, 0, 0, 0.02), rgba(0, 0, 0, 0.05))',
      border: '1px solid rgba(0, 0, 0, 0.05)',
      zIndex: 1
    },
    floating1: {
      width: '200px',
      height: '200px',
      top: '10%',
      right: '10%',
      animation: 'float1 8s ease-in-out infinite'
    },
    floating2: {
      width: '150px',
      height: '150px',
      bottom: '20%',
      left: '5%',
      animation: 'float2 6s ease-in-out infinite'
    },
    floating3: {
      width: '100px',
      height: '100px',
      top: '60%',
      right: '20%',
      animation: 'float3 7s ease-in-out infinite'
    },
    header: {
      textAlign: 'center',
      marginBottom: '4rem',
      position: 'relative',
      zIndex: 2
    },
    mainTitle: {
      fontSize: '3.5rem',
      fontWeight: '800',
      marginBottom: '3rem',
      color: '#000',
      textAlign: 'center',
      letterSpacing: '-0.02em',
      fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    tabsNav: {
      position: 'relative',
      display: 'inline-flex',
      background: 'rgba(255, 255, 255, 0.9)',
      backdropFilter: 'blur(20px)',
      borderRadius: '20px',
      padding: '8px',
      border: '1px solid rgba(0, 0, 0, 0.1)',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)'
    },
    tabButton: {
      position: 'relative',
      background: 'transparent',
      border: 'none',
      color: 'rgba(0, 0, 0, 0.7)',
      padding: '1.2rem 2.5rem',
      fontSize: '1rem',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      borderRadius: '16px',
      zIndex: 3,
      fontFamily: '"SF Pro Text", "SF Pro Display", -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
      letterSpacing: '0.5px',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap'
    },
    tabButtonActive: {
      color: '#fff',
      fontWeight: '700'
    },
    tabIndicator: {
      position: 'absolute',
      top: '8px',
      left: '8px',
      height: 'calc(100% - 16px)',
      background: '#000',
      borderRadius: '16px',
      zIndex: 2,
      boxShadow: '0 8px 25px rgba(0, 0, 0, 0.3)',
      transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
      width: '0px',
      transform: 'translateX(0px)'
    },
    tabsContent: {
      position: 'relative',
      zIndex: 2
    },
    tabContent: {
      display: 'none',
      animation: 'fadeInUp 0.6s ease-out'
    },
    tabContentActive: {
      display: 'block'
    },
    contentWrapper: {
      maxWidth: '1400px',
      margin: '0 auto',
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '6rem',
      alignItems: 'center'
    },
    contentLeft: {
      padding: '2rem 0'
    },
    contentBadge: {
      display: 'inline-block',
      background: '#000',
      color: '#fff',
      padding: '0.5rem 1.5rem',
      borderRadius: '50px',
      fontSize: '0.9rem',
      fontWeight: '600',
      marginBottom: '1.5rem',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      fontFamily: '"SF Pro Text", "SF Pro Display", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    contentTitle: {
      fontSize: '3rem',
      fontWeight: '800',
      marginBottom: '1.5rem',
      color: '#000',
      lineHeight: '1.1',
      letterSpacing: '-0.02em',
      fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    contentDescription: {
      fontSize: '1.2rem',
      lineHeight: '1.7',
      color: 'rgba(0, 0, 0, 0.8)',
      marginBottom: '2.5rem',
      fontWeight: '400',
      fontFamily: '"SF Pro Text", "SF Pro Display", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    contentStats: {
      display: 'flex',
      gap: '3rem',
      marginBottom: '3rem'
    },
    statItem: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center'
    },
    statNumber: {
      fontSize: '2rem',
      fontWeight: '800',
      color: '#000',
      marginBottom: '0.5rem',
      fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    statLabel: {
      fontSize: '0.9rem',
      color: 'rgba(0, 0, 0, 0.6)',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      fontWeight: '500',
      fontFamily: '"SF Pro Text", "SF Pro Display", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    contentFeatures: {
      marginBottom: '3rem'
    },
    featureItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      marginBottom: '1rem',
      padding: '1rem 0',
      borderBottom: '1px solid rgba(0, 0, 0, 0.05)'
    },
    featureIcon: {
      width: '40px',
      height: '40px',
      background: '#000',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#fff',
      fontWeight: '600',
      fontSize: '1.2rem'
    },
    featureText: {
      color: 'rgba(0, 0, 0, 0.9)',
      fontSize: '1.1rem',
      fontWeight: '500',
      fontFamily: '"SF Pro Text", "SF Pro Display", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    contentActions: {
      display: 'flex',
      gap: '1.5rem'
    },
    primaryBtn: {
      background: '#000',
      color: '#fff',
      border: 'none',
      padding: '1.2rem 2.5rem',
      fontSize: '1.1rem',
      fontWeight: '600',
      borderRadius: '12px',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      fontFamily: '"SF Pro Text", "SF Pro Display", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    secondaryBtn: {
      background: 'transparent',
      color: '#000',
      border: '2px solid #000',
      padding: '1.2rem 2.5rem',
      fontSize: '1.1rem',
      fontWeight: '600',
      borderRadius: '12px',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      fontFamily: '"SF Pro Text", "SF Pro Display", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    contentRight: {
      position: 'relative'
    },
    imageContainer: {
      position: 'relative',
      borderRadius: '24px',
      overflow: 'hidden',
      boxShadow: '0 25px 50px rgba(0, 0, 0, 0.2)',
      background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.1))',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(0, 0, 0, 0.1)'
    },
    productImage: {
      width: '100%',
      height: '500px',
      objectFit: 'cover',
      transition: 'transform 0.6s ease'
    },
    imageOverlay: {
      position: 'absolute',
      bottom: '0',
      left: '0',
      right: '0',
      background: 'linear-gradient(transparent, rgba(0, 0, 0, 0.8))',
      padding: '2rem',
      transform: 'translateY(100%)',
      transition: 'transform 0.4s ease'
    },
    overlayTitle: {
      fontSize: '1.5rem',
      fontWeight: '700',
      marginBottom: '0.5rem',
      color: '#fff',
      fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    overlayText: {
      color: 'rgba(255, 255, 255, 0.8)',
      fontSize: '1rem',
      fontFamily: '"SF Pro Text", "SF Pro Display", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    productsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '1.5rem',
      marginTop: '2rem',
      padding: '2rem',
      background: 'rgba(248, 250, 252, 0.5)',
      borderRadius: '20px'
    },
    productCard: {
      background: '#fff',
      borderRadius: '16px',
      padding: '1.5rem',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
      transition: 'all 0.3s ease',
      cursor: 'pointer'
    },
    productCardImage: {
      width: '100%',
      height: '200px',
      objectFit: 'cover',
      borderRadius: '12px',
      marginBottom: '1rem'
    },
    productCardTitle: {
      fontSize: '1.1rem',
      fontWeight: '600',
      marginBottom: '0.5rem',
      color: '#000',
      fontFamily: '"SF Pro Text", "SF Pro Display", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    productCardPrice: {
      fontSize: '1.2rem',
      fontWeight: '700',
      color: '#000',
      marginBottom: '1rem',
      fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    productCardBtn: {
      width: '100%',
      padding: '0.8rem 1.5rem',
      background: '#000',
      color: '#fff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '0.9rem',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      fontFamily: '"SF Pro Text", "SF Pro Display", -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    },
    loadingSpinner: {
      width: '20px',
      height: '20px',
      border: '2px solid transparent',
      borderTop: '2px solid #fff',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      marginRight: '0.5rem'
    }
  };

  // Calculate indicator position
  useEffect(() => {
    if (indicatorRef.current && tabsRef.current[activeTab]) {
      const activeTabEl = tabsRef.current[activeTab];
      const indicator = indicatorRef.current;
      
      indicator.style.width = `${activeTabEl.offsetWidth}px`;
      indicator.style.transform = `translateX(${activeTabEl.offsetLeft}px)`;
    }
  }, [activeTab]);

  const currentTab = tabs[activeTab];
  const currentProducts = products[currentTab?.id] || [];

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <div style={styles.loadingSpinner}></div>
          <span style={{ marginLeft: '1rem', fontSize: '1.2rem', color: '#666' }}>Loading collections...</span>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container} ref={containerRef}>
      <style>
        {`
          @keyframes float1 {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-30px) rotate(180deg); }
          }
          @keyframes float2 {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(-180deg); }
          }
          @keyframes float3 {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-25px) rotate(90deg); }
          }
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          @media (max-width: 768px) {
            .content-wrapper-mobile {
              grid-template-columns: 1fr !important;
              gap: 3rem !important;
            }
            .main-title-mobile {
              font-size: 2.5rem !important;
            }
            .content-title-mobile {
              font-size: 2rem !important;
            }
            .tabs-nav-mobile {
              flex-wrap: wrap !important;
              gap: 0.5rem !important;
            }
            .tab-button-mobile {
              padding: 1rem 1.5rem !important;
              font-size: 0.9rem !important;
            }
          }
        `}
      </style>
      
      <div style={{...styles.floatingElement, ...styles.floating1}}></div>
      <div style={{...styles.floatingElement, ...styles.floating2}}></div>
      <div style={{...styles.floatingElement, ...styles.floating3}}></div>
      
      <div style={styles.header}>
        <h1 style={styles.mainTitle} className="main-title-mobile">Premium Collections</h1>
        <div style={styles.tabsNav} className="tabs-nav-mobile">
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              ref={el => tabsRef.current[index] = el}
              style={{
                ...styles.tabButton,
                ...(activeTab === index ? styles.tabButtonActive : {})
              }}
              className="tab-button-mobile"
              onClick={() => handleTabClick(index)}
              onMouseEnter={(e) => {
                if (activeTab !== index) {
                  e.target.style.color = '#000';
                  e.target.style.transform = 'translateY(-2px)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== index) {
                  e.target.style.color = 'rgba(0, 0, 0, 0.7)';
                  e.target.style.transform = 'translateY(0)';
                }
              }}
            >
              <span>{tab.title}</span>
            </button>
          ))}
          <div style={styles.tabIndicator} ref={indicatorRef}></div>
        </div>
      </div>
      
      <div style={styles.tabsContent}>
        {tabs.map((tab, index) => (
          <div
            key={tab.id}
            ref={el => contentRef.current[index] = el}
            style={{
              ...styles.tabContent,
              ...(activeTab === index ? styles.tabContentActive : {})
            }}
          >
            <div style={styles.contentWrapper} className="content-wrapper-mobile">
              <div style={styles.contentLeft}>
                <div style={styles.contentBadge}>Premium Quality</div>
                <h2 style={styles.contentTitle} className="content-title-mobile">{tab.content.title}</h2>
                <p style={styles.contentDescription}>{tab.content.description}</p>
                
                <div style={styles.contentStats}>
                  <div style={styles.statItem}>
                    <span style={styles.statNumber}>{currentProducts.length || tab.content.stats.items}</span>
                    <span style={styles.statLabel}>Products</span>
                  </div>
                  <div style={styles.statItem}>
                    <span style={styles.statNumber}>{tab.content.stats.rating}</span>
                    <span style={styles.statLabel}>Rating</span>
                  </div>
                  <div style={styles.statItem}>
                    <span style={styles.statNumber}>{tab.content.stats.customers}</span>
                    <span style={styles.statLabel}>Customers</span>
                  </div>
                </div>

                <div style={styles.contentFeatures}>
                  {tab.content.features.map((feature, idx) => (
                    <div key={idx} style={styles.featureItem}>
                      <div style={styles.featureIcon}>✓</div>
                      <span style={styles.featureText}>{feature}</span>
                    </div>
                  ))}
                </div>

                <div style={styles.contentActions}>
                  <button 
                    style={styles.primaryBtn}
                    onClick={() => handleExploreCollection(tab.id)}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-3px)';
                      e.target.style.boxShadow = '0 15px 40px rgba(0, 0, 0, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.3)';
                    }}
                  >
                    Explore Collection
                  </button>
                  <button 
                    style={styles.secondaryBtn}
                    onClick={() => navigate(`/clothing-products/${tab.id}`)}
                    onMouseEnter={(e) => {
                      e.target.style.background = '#000';
                      e.target.style.borderColor = 'transparent';
                      e.target.style.color = '#fff';
                      e.target.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'transparent';
                      e.target.style.borderColor = '#000';
                      e.target.style.color = '#000';
                      e.target.style.transform = 'translateY(0)';
                    }}
                  >
                    View All
                  </button>
                </div>

                {/* Products Grid */}
                {currentProducts.length > 0 && (
                  <div style={styles.productsGrid}>
                    {currentProducts.slice(0, 3).map((product) => (
                      <div
                        key={product._id}
                        style={styles.productCard}
                        onClick={() => handleViewDetails(product)}
                        onMouseEnter={(e) => {
                          e.target.style.transform = 'translateY(-5px)';
                          e.target.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.transform = 'translateY(0)';
                          e.target.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
                        }}
                      >
                        <img
                          src={getProductImageUrl(product)}
                          alt={product.title}
                          style={styles.productCardImage}
                          onError={(e) => {
                            e.target.src = '/assets/img/placeholder.jpg';
                          }}
                        />
                        <h4 style={styles.productCardTitle}>
                          {product.title?.length > 30 
                            ? product.title.substring(0, 30) + '...' 
                            : product.title}
                        </h4>
                        <div style={styles.productCardPrice}>
                          ${(product.salePrice || product.price || 0).toFixed(2)}
                        </div>
                        <button
                          style={styles.productCardBtn}
                          onClick={(e) => handleAddToCart(product, e)}
                          disabled={addingToCart[product._id] || getProductStock(product) <= 0}
                          onMouseEnter={(e) => {
                            if (!e.target.disabled) {
                              e.target.style.background = '#333';
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (!e.target.disabled) {
                              e.target.style.background = '#000';
                            }
                          }}
                        >
                          {addingToCart[product._id] ? (
                            <>
                              <div style={styles.loadingSpinner}></div>
                              Adding...
                            </>
                          ) : getProductStock(product) <= 0 ? (
                            'Out of Stock'
                          ) : (
                            'Add to Cart'
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div style={styles.contentRight}>
                <div 
                  style={styles.imageContainer}
                  onMouseEnter={(e) => {
                    const img = e.currentTarget.querySelector('img');
                    const overlay = e.currentTarget.querySelector('[data-overlay]');
                    if (img) img.style.transform = 'scale(1.05)';
                    if (overlay) overlay.style.transform = 'translateY(0)';
                  }}
                  onMouseLeave={(e) => {
                    const img = e.currentTarget.querySelector('img');
                    const overlay = e.currentTarget.querySelector('[data-overlay]');
                    if (img) img.style.transform = 'scale(1)';
                    if (overlay) overlay.style.transform = 'translateY(100%)';
                  }}
                >
                  <img 
                    src={currentProducts[0] ? getProductImageUrl(currentProducts[0]) : tab.image} 
                    alt={tab.title}
                    style={styles.productImage}
                    onError={(e) => {
                      e.target.src = tab.image;
                    }}
                  />
                  <div style={styles.imageOverlay} data-overlay="true">
                    <div>
                      <h3 style={styles.overlayTitle}>Premium {tab.title}</h3>
                      <p style={styles.overlayText}>Exceptional Quality & Design</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductTabs;