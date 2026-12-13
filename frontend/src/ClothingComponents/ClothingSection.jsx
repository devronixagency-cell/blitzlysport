import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/ClothingCartContext';
import { toast } from 'react-toastify';
import axios from 'axios';
import './ClothingSection.css';

// Fixed environment variable for Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

const ClothingSection = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState({});
  const [wishlist, setWishlist] = useState(new Set());

  // Fetch products from backend
  useEffect(() => {
    fetchProducts();
    
    // Load wishlist from localStorage
    const savedWishlist = localStorage.getItem('wishlist');
    if (savedWishlist) {
      setWishlist(new Set(JSON.parse(savedWishlist)));
    }
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/clothingproducts?limit=10&featured=true`);
      
      if (response.data.success) {
        const productsData = response.data.products || [];
        
        // Transform backend data to match your existing structure
        const transformedProducts = productsData.map(product => ({
          id: product._id,
          name: product.title || 'Premium Product',
          price: `$${(product.salePrice || product.price || 0).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`,
          originalPrice: product.comparePrice ? `$${product.comparePrice.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}` : null,
          image: getProductImageUrl(product),
          category: getCategoryName(product),
          colors: getProductColors(product),
          sizes: getProductSizes(product),
          description: product.description || 'Premium quality product with modern design',
          rating: 4.5 + Math.random() * 0.5, // Generate random rating between 4.5-5.0
          reviews: Math.floor(Math.random() * 300) + 50, // Random reviews 50-350
          backendProduct: product,
          inStock: getProductStock(product) > 0
        }));
        
        setProducts(transformedProducts.slice(0, 5)); // Limit to 5 products for slider
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get proper image URL from backend
  const getProductImageUrl = (product) => {
    try {
      if (!product || !product.images) {
        return '/assets/img/placeholder.jpg';
      }

      // Try main image first
      if (product.images.main) {
        const mainImage = product.images.main;
        
        if (mainImage.startsWith('http://') || mainImage.startsWith('https://')) {
          return mainImage;
        }
        
        if (mainImage.startsWith('/')) {
          return `${API_BASE_URL}${mainImage}`;
        }
        
        return `${API_BASE_URL}/${mainImage}`;
      }

      // Try gallery images
      if (product.images.gallery && product.images.gallery.length > 0) {
        const galleryImage = product.images.gallery[0];
        
        if (galleryImage.startsWith('http://') || galleryImage.startsWith('https://')) {
          return galleryImage;
        }
        
        if (galleryImage.startsWith('/')) {
          return `${API_BASE_URL}${galleryImage}`;
        }
        
        return `${API_BASE_URL}/${galleryImage}`;
      }
      
      return '/assets/img/placeholder.jpg';
    } catch (error) {
      return '/assets/img/placeholder.jpg';
    }
  };

  // Get category name for display
  const getCategoryName = (product) => {
    if (product.category?.name) {
      return product.category.name.toUpperCase();
    }
    
    if (product.parentCategory) {
      return product.parentCategory.toUpperCase();
    }
    
    return 'PREMIUM';
  };

  // Get product colors
  const getProductColors = (product) => {
    if (product.colors && product.colors.length > 0) {
      return product.colors.map(color => {
        // Map color names to hex codes
        const colorMap = {
          'black': '#000000',
          'white': '#ffffff',
          'red': '#ff0000',
          'blue': '#0000ff',
          'green': '#008000',
          'yellow': '#ffff00',
          'orange': '#ffa500',
          'purple': '#800080',
          'pink': '#ffc0cb',
          'brown': '#a52a2a',
          'gray': '#808080',
          'grey': '#808080'
        };
        
        return colorMap[color.name?.toLowerCase()] || '#333333';
      });
    }
    
    return ['#000000', '#333333', '#666666', '#999999']; // Default colors
  };

  // Get product sizes
  const getProductSizes = (product) => {
    if (product.sizes && product.sizes.length > 0) {
      return product.sizes.map(size => size.size);
    }
    
    return ['S', 'M', 'L', 'XL']; // Default sizes
  };

  // Get total stock for a product
  const getProductStock = (product) => {
    if (!product.sizes || !Array.isArray(product.sizes)) return 0;
    return product.sizes.reduce((total, size) => total + (size.stock || 0), 0);
  };

  // Auto-play slider
  useEffect(() => {
    let interval;
    if (isAutoPlaying && products.length > 0) {
      interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % products.length);
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isAutoPlaying, products.length]);

  // Slider navigation functions
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % products.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + products.length) % products.length);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  // Add to cart functionality
  const handleAddToCart = async (product, e) => {
    e.stopPropagation();
    
    if (!product.inStock) {
      toast.error('This item is out of stock');
      return;
    }

    if (!product.backendProduct) {
      toast.error('Product information not available');
      return;
    }

    setAddingToCart(prev => ({ ...prev, [product.id]: true }));

    try {
      // Get available size and color
      const availableSize = product.backendProduct.sizes?.find(s => s.stock > 0)?.size || 
                           product.backendProduct.sizes?.[0]?.size || 'M';
      const availableColor = product.backendProduct.colors?.[0]?.name || 'Default';

      const result = await addToCart(
        product.backendProduct._id,
        1,
        availableSize,
        availableColor,
        parseFloat(product.price.replace('$', '').replace(',', ''))
      );

      if (result.success) {
        toast.success(`${product.name} added to cart!`);
        // Trigger cart update event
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
      setAddingToCart(prev => ({ ...prev, [product.id]: false }));
    }
  };

  // Quick view functionality
  const handleQuickView = (product) => {
    if (product.backendProduct.slug) {
      navigate(`/clothing-product/${product.backendProduct.slug}`);
    } else {
      navigate(`/clothing-product/${product.backendProduct._id}`);
    }
  };

  // Wishlist functionality
  const handleWishlist = (product, e) => {
    e.stopPropagation();
    
    const newWishlist = new Set(wishlist);
    
    if (newWishlist.has(product.id)) {
      newWishlist.delete(product.id);
      toast.success('Removed from wishlist');
    } else {
      newWishlist.add(product.id);
      toast.success(`${product.name} added to wishlist!`);
    }
    
    setWishlist(newWishlist);
    localStorage.setItem('wishlist', JSON.stringify([...newWishlist]));
  };

  // Loading state
  if (loading) {
    return (
      <div className="clothing-section" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif' }}>
        <div className="container">
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            minHeight: '400px',
            flexDirection: 'column',
            gap: '20px'
          }}>
            <div style={{
              width: '50px',
              height: '50px',
              border: '3px solid #f3f3f3',
              borderTop: '3px solid #000',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
            <p style={{ fontSize: '1.2rem', color: '#666' }}>Loading featured products...</p>
          </div>
        </div>
      </div>
    );
  }

  // Empty state
  if (products.length === 0) {
    return (
      <div className="clothing-section" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif' }}>
        <div className="container">
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            color: '#666'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '20px', opacity: '0.5' }}>👕</div>
            <h3>No featured products available</h3>
            <p>Check back later for our latest featured collection.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="clothing-section" 
      style={{ 
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif' 
      }}
    >
      <div className="container">
        {/* Product Slider Section */}
        <div className="slider-section">
          <div className="slider-header">
            <h2>Featured Products</h2>
            <div className="slider-controls">
              <button 
                className="control-btn prev" 
                onClick={prevSlide}
                onMouseEnter={() => setIsAutoPlaying(false)}
                onMouseLeave={() => setIsAutoPlaying(true)}
              >
                ‹
              </button>
              <button 
                className="control-btn next" 
                onClick={nextSlide}
                onMouseEnter={() => setIsAutoPlaying(false)}
                onMouseLeave={() => setIsAutoPlaying(true)}
              >
                ›
              </button>
            </div>
          </div>

          <div className="slider-container">
            <div 
              className="slider-wrapper"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {products.map((product, index) => (
                <div key={product.id} className="slide">
                  <div className="product-showcase">
                    <div className="product-image-container">
                      <img 
                        src={product.image} 
                        alt={product.name}
                        onError={(e) => {
                          e.target.src = '/assets/img/placeholder.jpg';
                        }}
                      />
                    </div>
                    
                    <div className="product-details">
                      <h3 className="product-name">{product.name}</h3>
                      <p 
                        className="product-description"
                        style={{
                          display: '-webkit-box',
                          WebkitLineClamp: 6,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          lineHeight: '1.5',
                          maxHeight: '9em' // 6 lines × 1.5 line-height = 9em
                        }}
                      >
                        {product.description}
                      </p>
                      
                      <div className="product-options">
                        <div className="color-selector">
                          <span className="option-label">Colors:</span>
                          <div className="color-options">
                            {product.colors.map((color, idx) => (
                              <div 
                                key={idx} 
                                className="color-option"
                                style={{ backgroundColor: color }}
                              ></div>
                            ))}
                          </div>
                        </div>
                        
                        <div className="size-selector">
                          <span className="option-label">Sizes:</span>
                          <div className="size-options">
                            {product.sizes.map((size, idx) => (
                              <span key={idx} className="size-option">{size}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      <div className="product-pricing">
                        <span className="current-price">{product.price}</span>
                        {product.originalPrice && (
                          <>
                            <span className="original-price">{product.originalPrice}</span>
                            <span className="discount">
                              {Math.round((1 - parseInt(product.price.replace('$', '').replace(',', '')) / parseInt(product.originalPrice.replace('$', '').replace(',', ''))) * 100)}% OFF
                            </span>
                          </>
                        )}
                      </div>
                      
                      <div className="product-actions">
                        <button 
                          className={`btn-primary ${!product.inStock || addingToCart[product.id] ? 'disabled' : ''}`}
                          onClick={(e) => handleAddToCart(product, e)}
                          disabled={!product.inStock || addingToCart[product.id]}
                        >
                          {addingToCart[product.id] ? (
                            <>
                              <div style={{
                                width: '16px',
                                height: '16px',
                                border: '2px solid transparent',
                                borderTop: '2px solid white',
                                borderRadius: '50%',
                                animation: 'spin 1s linear infinite',
                                marginRight: '8px'
                              }}></div>
                              Adding...
                            </>
                          ) : !product.inStock ? (
                            'Out of Stock'
                          ) : (
                            'Add to Cart'
                          )}
                        </button>
                        <button 
                          className="btn-secondary"
                          onClick={() => handleQuickView(product)}
                        >
                          Quick View
                        </button>
                        <button 
                          className={`btn-wishlist ${wishlist.has(product.id) ? 'active' : ''}`}
                          onClick={(e) => handleWishlist(product, e)}
                        >
                          {wishlist.has(product.id) ? '♥' : '♡'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Slide Indicators */}
          <div className="slide-indicators">
            {products.map((_, index) => (
              <button
                key={index}
                className={`indicator ${index === currentSlide ? 'active' : ''}`}
                onClick={() => goToSlide(index)}
              ></button>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        /* Font family applied to all text elements */
        .clothing-section * {
          font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif !important;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .btn-primary.disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .btn-wishlist.active {
          color: #ff4757;
        }
      `}</style>
    </div>
  );
};

export default ClothingSection;