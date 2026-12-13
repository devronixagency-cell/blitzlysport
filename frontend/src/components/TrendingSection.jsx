import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import axios from 'axios';
import './TrendingSection.css';

// Fixed environment variable for Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const TrendingSection = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [activeTab, setActiveTab] = useState('suits');
  const [hoveredContainer, setHoveredContainer] = useState(false);
  const [activeCard, setActiveCard] = useState(null);
  const [imageErrors, setImageErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [allProducts, setAllProducts] = useState([]);
  const [addingToCart, setAddingToCart] = useState({});

  const tabs = [
    { id: 'suits', label: 'Suits', },
    { id: 'jeans', label: 'Jeans',  },
    { id: 'gloves', label: 'Gloves', },
    { id: 'footwear', label: 'Footwear',  }
  ];

  // All your existing methods remain the same...
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/products?limit=50`);
      const productsData = response.data.products || [];
      
      const transformedProducts = productsData.map(product => ({
        id: product._id,
        title: product.title || 'Premium Product',
        image: getProductImageUrl(product),
        price: `$0`,
        originalPrice: product.comparePrice ? `$${product.comparePrice}` : null,
        discount: product.comparePrice ? calculateDiscount(product.price, product.comparePrice) : null,
        category: determineCategory(product),
        inStock: getProductStock(product) > 0,
        sizes: product.sizes || [],
        colors: product.colors || [],
        slug: product.slug,
        backendProduct: product
      }));
      
      setAllProducts(transformedProducts);
    } catch (error) {
      console.error('Error fetching products:', error);
      setAllProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const getProductImageUrl = (product) => {
    try {
      if (!product.images || !product.images.main) {
        return '/assets/img/placeholder.jpg';
      }

      const mainImage = product.images.main;
      
      if (typeof mainImage === 'object' && mainImage.url) {
        return mainImage.url;
      }
      
      if (typeof mainImage === 'string') {
        if (mainImage.startsWith('http://') || mainImage.startsWith('https://')) {
          return mainImage;
        }
        if (mainImage.includes('cloudinary.com')) {
          return mainImage.startsWith('//') ? `https:${mainImage}` : mainImage;
        }
      }
      
      return '/assets/img/placeholder.jpg';
    } catch (error) {
      return '/assets/img/placeholder.jpg';
    }
  };

  const determineCategory = (product) => {
    const title = (product.title || '').toLowerCase();
    const categoryName = (product.category?.name || '').toLowerCase();
    
    if (categoryName.includes('suit') || title.includes('suit')) return 'suits';
    if (categoryName.includes('jean') || title.includes('jean') || title.includes('denim')) return 'jeans';
    if (categoryName.includes('glove') || title.includes('glove')) return 'gloves';
    if (categoryName.includes('shoe') || categoryName.includes('footwear') || title.includes('shoe') || title.includes('boot')) return 'footwear';
    
    if (title.includes('jacket') || title.includes('blazer')) return 'suits';
    if (title.includes('pant') || title.includes('trouser')) return 'jeans';
    
    return 'suits';
  };

  const calculateDiscount = (price, comparePrice) => {
    if (!comparePrice || comparePrice <= price) return null;
    const discount = Math.round(((comparePrice - price) / comparePrice) * 100);
    return `${discount}% OFF`;
  };

  const getProductStock = (product) => {
    if (!product.sizes || !Array.isArray(product.sizes)) return 0;
    return product.sizes.reduce((total, size) => total + (size.stock || 0), 0);
  };

  const products = {
    suits: allProducts.filter(p => p.category === 'suits').slice(0, 6),
    jeans: allProducts.filter(p => p.category === 'jeans').slice(0, 6),
    gloves: allProducts.filter(p => p.category === 'gloves').slice(0, 6),
    footwear: allProducts.filter(p => p.category === 'footwear').slice(0, 6)
  };

  const handleAddToCart = async (product, e) => {
    e.stopPropagation();
    
    if (!product.inStock) {
      showNotification('This item is out of stock', 'error');
      return;
    }

    setAddingToCart(prev => ({ ...prev, [product.id]: true }));

    try {
      const availableSize = product.sizes?.find(s => s.stock > 0)?.size || 'M';
      const availableColor = product.colors?.[0]?.name || 'Default';

      const result = await addToCart(
        product.backendProduct._id,
        1,
        availableSize,
        availableColor,
      );

      if (result.success) {
        showNotification(
          'Added to your inquiry cart. Keep browsing and use the cart bar when ready.',
          'success',
        );
      } else {
        showNotification(result.message || 'Failed to add to cart', 'error');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      showNotification('Failed to add item to cart', 'error');
    } finally {
      setAddingToCart(prev => ({ ...prev, [product.id]: false }));
    }
  };

  const showNotification = (message, type = 'success') => {
    const notification = document.createElement('div');
    notification.className = `trending-notification trending-notification-${type}`;
    notification.style.cssText = `
      position: fixed;
      top: 100px;
      right: 24px;
      z-index: 10000;
      min-width: 300px;
      padding: 16px 20px;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
      background: ${type === 'success' ? '#10B981' : '#EF4444'};
      color: white;
      font-family: 'Inter', sans-serif;
      font-weight: 500;
    `;
    
    notification.innerHTML = `
      <div style="display: flex; align-items: center; gap: 12px;">
        <span style="font-size: 1.2rem;">${type === 'success' ? '✓' : '⚠'}</span>
        <span style="flex: 1;">${message}</span>
        <button onclick="this.parentElement.parentElement.remove()" 
                style="background: none; border: none; color: inherit; cursor: pointer;">×</button>
      </div>
    `;
    
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 4000);
  };

  const handleProductClick = (product) => {
    navigate(`/product/${product.slug || product.backendProduct._id}`);
  };

  const handleImageError = (cardId) => {
    setImageErrors(prev => ({...prev, [cardId]: true}));
  };

  const handleContainerEnter = () => {
    setHoveredContainer(true);
  };

  const handleContainerLeave = () => {
    setHoveredContainer(false);
    setActiveCard(null);
  };

  const handleCardEnter = (cardId) => {
    setActiveCard(cardId);
  };

  const handleCardLeave = () => {
    setActiveCard(null);
  };

  if (loading) {
    return (
      <div className="trending-section">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading trending products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="trending-section">
      <div className="tab-navigation">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      <div 
        className={`cards-container ${hoveredContainer ? 'spread' : 'scattered'}`}
        onMouseEnter={handleContainerEnter}
        onMouseLeave={handleContainerLeave}
      >
        <div className="cards-wrapper">
          {products[activeTab] && products[activeTab].length > 0 ? (
            products[activeTab].map((product, index) => (
              <div
                key={product.id}
                className={`fashion-card card-${index + 1} ${activeCard === product.id ? 'active' : ''} ${activeCard && activeCard !== product.id ? 'dimmed' : ''}`}
                onMouseEnter={() => handleCardEnter(product.id)}
                onMouseLeave={handleCardLeave}
              >
                <div className="card-wrapper">
                  <div className="image-section">
                    <div className="image-container" onClick={() => handleProductClick(product)}>
                      <img 
                        src={imageErrors[product.id] ? '/assets/img/placeholder.jpg' : product.image}
                        alt={product.title}
                        className="product-image"
                        onError={() => handleImageError(product.id)}
                        loading="lazy"
                      />
                      <div className="image-overlay"></div>
                      
                      {product.discount && (
                        <div className="discount-badge">{product.discount}</div>
                      )}

                      {!product.inStock && (
                        <div className="stock-badge">Out of Stock</div>
                      )}
                    </div>
                  </div>

                  <div className="content-section">
                    <h3 className="product-title" onClick={() => handleProductClick(product)}>
                      {product.title}
                    </h3>
                    
                    <div className="price-section">
                      <span className="current-price">{product.price}</span>
                      {product.originalPrice && (
                        <span className="original-price">{product.originalPrice}</span>
                      )}
                    </div>

                    <button 
                      className={`add-to-cart-btn ${!product.inStock || addingToCart[product.id] ? 'disabled' : ''}`}
                      onClick={(e) => handleAddToCart(product, e)}
                      disabled={!product.inStock || addingToCart[product.id]}
                    >
                      {addingToCart[product.id] ? (
                        <>
                          <div className="loading-spinner-small"></div>
                          Adding...
                        </>
                      ) : !product.inStock ? (
                        'Out of Stock'
                      ) : (
                        <>
                          <svg className="cart-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <circle cx="9" cy="21" r="1"/>
                            <circle cx="20" cy="21" r="1"/>
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                          </svg>
                          Add to Cart
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-products">
              <div className="no-products-icon">📦</div>
              <h3>No products found in {activeTab}</h3>
              <p>Products will appear here once they are added to this category.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrendingSection;