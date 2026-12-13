import React, { useState, useEffect, useRef } from 'react';

const ClothingProductCategories = () => {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const containerRef = useRef(null);
  const titleRef = useRef(null);
  const cardsRef = useRef([]);

  const categories = [
    {
      id: 1,
      name: 'RACING SUITS',
      subtitle: 'Professional Grade',
      defaultImage: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500&h=700&fit=crop',
      hoverImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&h=700&fit=crop',
      color: '#ff4757',
      products: [
        { name: 'Apex Racing Suit Pro', price: '$899.99', rating: 4.9 },
        { name: 'Circuit Master Elite', price: '$1299.99', rating: 4.8 },
        { name: 'Speed Demon Pro', price: '$749.99', rating: 4.7 }
      ]
    },
    {
      id: 2,
      name: 'LEATHER JACKETS',
      subtitle: 'Premium Collection',
      defaultImage: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=500&h=700&fit=crop',
      hoverImage: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5c?w=500&h=700&fit=crop',
      color: '#3742fa',
      products: [
        { name: 'Urban Rider Jacket', price: '$399.99', rating: 4.8 },
        { name: 'Classic Biker Leather', price: '$549.99', rating: 4.9 },
        { name: 'Street King Premium', price: '$699.99', rating: 4.7 }
      ]
    },
    {
      id: 3,
      name: 'KEVLAR JEANS',
      subtitle: 'Street Protection',
      defaultImage: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&h=700&fit=crop',
      hoverImage: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500&h=700&fit=crop',
      color: '#2ed573',
      products: [
        { name: 'Armored Kevlar Slim', price: '$299.99', rating: 4.6 },
        { name: 'Street Guard Regular', price: '$349.99', rating: 4.8 },
        { name: 'Urban Shield Pro', price: '$399.99', rating: 4.7 }
      ]
    },
    {
      id: 4,
      name: 'RACING GLOVES',
      subtitle: 'Precision Control',
      defaultImage: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500&h=700&fit=crop',
      hoverImage: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&h=700&fit=crop',
      color: '#ffa502',
      products: [
        { name: 'Grip Master Pro', price: '$149.99', rating: 4.9 },
        { name: 'Track Elite Gloves', price: '$199.99', rating: 4.8 },
        { name: 'Speed Control Premium', price: '$249.99', rating: 4.7 }
      ]
    },
    
  ];

  useEffect(() => {
    if (typeof window !== 'undefined' && window.gsap && window.ScrollTrigger) {
      const gsap = window.gsap;
      const ScrollTrigger = window.ScrollTrigger;
      
      gsap.registerPlugin(ScrollTrigger);

      // Initial setup - hide elements
      gsap.set([titleRef.current, ...cardsRef.current], { 
        opacity: 0, 
        y: 100,
        scale: 0.8
      });

      // Title animation
      gsap.to(titleRef.current, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: titleRef.current,
          start: "top 80%",
          end: "bottom 20%",
          toggleActions: "play none none reverse"
        }
      });

      // Cards stagger animation
      gsap.to(cardsRef.current, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.8,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 70%",
          end: "bottom 20%",
          toggleActions: "play none none reverse"
        }
      });

      // Parallax effect for cards
      cardsRef.current.forEach((card, index) => {
        if (card) {
          gsap.to(card, {
            y: -30,
            scrollTrigger: {
              trigger: card,
              start: "top bottom",
              end: "bottom top",
              scrub: 1
            }
          });
        }
      });

      return () => {
        ScrollTrigger.getAll().forEach(trigger => trigger.kill());
      };
    }
  }, []);

  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
    if (typeof window !== 'undefined' && window.gsap) {
      const gsap = window.gsap;
      gsap.from('.modal-content', {
        scale: 0.5,
        opacity: 0,
        duration: 0.5,
        ease: "back.out(1.7)"
      });
    }
  };

  const closeModal = () => {
    if (typeof window !== 'undefined' && window.gsap) {
      const gsap = window.gsap;
      gsap.to('.modal-content', {
        scale: 0.5,
        opacity: 0,
        duration: 0.3,
        ease: "power2.in",
        onComplete: () => setSelectedCategory(null)
      });
    } else {
      setSelectedCategory(null);
    }
  };

  const handleCardHover = (categoryId, isHovering) => {
    setHoveredCategory(isHovering ? categoryId : null);
    
    if (typeof window !== 'undefined' && window.gsap) {
      const gsap = window.gsap;
      const card = cardsRef.current.find(c => c && c.dataset.id == categoryId);
      
      if (card) {
        gsap.to(card, {
          scale: isHovering ? 1.08 : 1,
          rotationY: isHovering ? 5 : 0,
          z: isHovering ? 50 : 0,
          duration: 0.4,
          ease: "power2.out"
        });

        const overlay = card.querySelector('.category-overlay');
        gsap.to(overlay, {
          opacity: isHovering ? 1 : 0.8,
          duration: 0.3
        });
      }
    }
  };

  return (
    <div style={styles.container}>
      {/* Animated background particles */}
      <div style={styles.particlesContainer}>
        {[...Array(20)].map((_, i) => (
          <div 
            key={i} 
            style={{
              ...styles.particle,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 20}s`,
              animationDuration: `${15 + Math.random() * 10}s`
            }}
          />
        ))}
      </div>

      <div ref={containerRef} style={styles.content}>
        <div ref={titleRef} style={styles.header}>
          <div style={styles.titleContainer}>
            <span style={styles.subtitle}>PREMIUM COLLECTION</span>
            <h1 style={styles.title}>EXPLORE OUR RANGE</h1>
            <div style={styles.titleUnderline}></div>
            <p style={styles.description}>Discover professional-grade motorcycle gear crafted for performance and style</p>
          </div>
        </div>
        
        <div style={styles.categoriesGrid}>
          {categories.map((category, index) => (
            <div
              key={category.id}
              ref={el => cardsRef.current[index] = el}
              data-id={category.id}
              style={{
                ...styles.categoryCard,
                '--accent-color': category.color
              }}
              onClick={() => handleCategoryClick(category)}
              onMouseEnter={() => handleCardHover(category.id, true)}
              onMouseLeave={() => handleCardHover(category.id, false)}
            >
              <div style={styles.cardInner}>
                <img
                  src={hoveredCategory === category.id ? category.hoverImage : category.defaultImage}
                  alt={category.name}
                  style={styles.categoryImage}
                />
                <div className="category-overlay" style={styles.categoryOverlay}>
                  <div style={styles.categoryContent}>
                    <span style={styles.categorySubtitle}>{category.subtitle}</span>
                    <h2 style={styles.categoryName}>{category.name}</h2>
                    <div style={styles.categoryAccent}></div>
                    <span style={styles.exploreText}>EXPLORE COLLECTION</span>
                  </div>
                </div>
                <div style={{...styles.cardGlow, backgroundColor: category.color}}></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedCategory && (
        <div style={styles.modal} onClick={closeModal}>
          <div 
            className="modal-content"
            style={{...styles.modalContent, borderColor: selectedCategory.color}} 
            onClick={(e) => e.stopPropagation()}
          >
            <button style={styles.closeButton} onClick={closeModal}>×</button>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>{selectedCategory.name}</h2>
              <span style={{...styles.modalSubtitle, color: selectedCategory.color}}>
                {selectedCategory.subtitle}
              </span>
            </div>
            
            <div style={styles.productsList}>
              {selectedCategory.products.map((product, index) => (
                <div key={index} style={styles.productItem}>
                  <div style={styles.productInfo}>
                    <h3 style={styles.productName}>{product.name}</h3>
                    <div style={styles.productRating}>
                      {'★'.repeat(Math.floor(product.rating))} {product.rating}
                    </div>
                  </div>
                  <div style={styles.productActions}>
                    <span style={styles.productPrice}>{product.price}</span>
                    <button 
                      style={{...styles.addToCartButton, backgroundColor: selectedCategory.color}}
                      onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                      onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                    >
                      ADD TO CART
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0c0c0c 0%, #1a1a1a 50%, #0c0c0c 100%)',
    color: '#fff',
    fontFamily: "'Poppins', 'Arial', sans-serif",
    position: 'relative',
    overflow: 'hidden'
  },
  particlesContainer: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: 1
  },
  particle: {
    position: 'absolute',
    width: '2px',
    height: '2px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '50%',
    animation: 'float 20s infinite linear'
  },
  content: {
    position: 'relative',
    zIndex: 2,
    padding: '60px 20px'
  },
  header: {
    textAlign: 'center',
    marginBottom: '80px'
  },
  titleContainer: {
    position: 'relative'
  },
  subtitle: {
    fontSize: '0.9rem',
    letterSpacing: '4px',
    color: '#888',
    fontWeight: '300',
    display: 'block',
    marginBottom: '10px'
  },
  title: {
    fontSize: 'clamp(3rem, 8vw, 5rem)',
    fontWeight: '700',
    letterSpacing: '8px',
    margin: '0',
    textTransform: 'uppercase',
    background: 'linear-gradient(45deg, #ff4757, #3742fa, #2ed573, #ffa502)',
    backgroundSize: '400% 400%',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    animation: 'gradient 8s ease infinite'
  },
  titleUnderline: {
    width: '100px',
    height: '4px',
    background: 'linear-gradient(90deg, #ff4757, #3742fa)',
    margin: '20px auto',
    borderRadius: '2px'
  },
  description: {
    fontSize: '1.1rem',
    color: '#ccc',
    maxWidth: '600px',
    margin: '20px auto 0',
    lineHeight: '1.6',
    fontWeight: '300'
  },
  categoriesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '40px',
    maxWidth: '1600px',
    margin: '0 auto',
    padding: '0 20px'
  },
  categoryCard: {
    position: 'relative',
    height: '500px',
    borderRadius: '20px',
    overflow: 'hidden',
    cursor: 'pointer',
    transformStyle: 'preserve-3d',
    perspective: '1000px'
  },
  cardInner: {
    position: 'relative',
    width: '100%',
    height: '100%',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
    border: '1px solid rgba(255,255,255,0.1)'
  },
  categoryImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    filter: 'brightness(0.8) saturate(1.2)'
  },
  categoryOverlay: {
    position: 'absolute',
    bottom: '0',
    left: '0',
    right: '0',
    background: 'linear-gradient(transparent, rgba(0,0,0,0.9))',
    padding: '60px 30px 30px',
    opacity: 0.8,
    transition: 'all 0.4s ease'
  },
  categoryContent: {
    position: 'relative'
  },
  categorySubtitle: {
    fontSize: '0.8rem',
    letterSpacing: '2px',
    color: '#ccc',
    fontWeight: '300',
    display: 'block',
    marginBottom: '8px'
  },
  categoryName: {
    fontSize: '1.8rem',
    fontWeight: '700',
    margin: '0 0 15px 0',
    letterSpacing: '3px',
    textTransform: 'uppercase',
    textShadow: '2px 2px 8px rgba(0,0,0,0.7)'
  },
  categoryAccent: {
    width: '60px',
    height: '3px',
    backgroundColor: 'var(--accent-color)',
    marginBottom: '15px',
    borderRadius: '2px'
  },
  exploreText: {
    fontSize: '0.9rem',
    letterSpacing: '1px',
    color: '#fff',
    fontWeight: '500',
    opacity: 0.9
  },
  cardGlow: {
    position: 'absolute',
    top: '0',
    left: '0',
    right: '0',
    bottom: '0',
    opacity: 0,
    filter: 'blur(20px)',
    transition: 'opacity 0.4s ease',
    pointerEvents: 'none'
  },
  modal: {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100%',
    height: '100%',
    background: 'rgba(0,0,0,0.9)',
    backdropFilter: 'blur(10px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: '1000',
    padding: '20px'
  },
  modalContent: {
    background: 'linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)',
    padding: '50px',
    borderRadius: '25px',
    maxWidth: '700px',
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto',
    position: 'relative',
    border: '2px solid',
    boxShadow: '0 50px 100px rgba(0,0,0,0.8)'
  },
  closeButton: {
    position: 'absolute',
    top: '20px',
    right: '25px',
    background: 'none',
    border: 'none',
    color: '#fff',
    fontSize: '2.5rem',
    cursor: 'pointer',
    padding: '5px 10px',
    borderRadius: '50%',
    transition: 'all 0.3s ease',
    width: '50px',
    height: '50px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  modalHeader: {
    textAlign: 'center',
    marginBottom: '40px'
  },
  modalTitle: {
    fontSize: '2.5rem',
    margin: '0 0 10px 0',
    letterSpacing: '3px',
    fontWeight: '700'
  },
  modalSubtitle: {
    fontSize: '1rem',
    letterSpacing: '2px',
    fontWeight: '300'
  },
  productsList: {
    display: 'grid',
    gap: '25px'
  },
  productItem: {
    background: 'rgba(255,255,255,0.05)',
    padding: '25px',
    borderRadius: '15px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '15px',
    border: '1px solid rgba(255,255,255,0.1)',
    transition: 'all 0.3s ease'
  },
  productInfo: {
    flex: '1',
    minWidth: '200px'
  },
  productName: {
    fontSize: '1.3rem',
    margin: '0 0 8px 0',
    fontWeight: '600'
  },
  productRating: {
    fontSize: '0.9rem',
    color: '#ffa502'
  },
  productActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  productPrice: {
    fontSize: '1.3rem',
    fontWeight: '700',
    color: '#fff'
  },
  addToCartButton: {
    border: 'none',
    padding: '12px 25px',
    borderRadius: '25px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '600',
    letterSpacing: '1px',
    color: '#fff',
    transition: 'all 0.3s ease',
    textTransform: 'uppercase'
  }
};

// Add global styles for animations
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes gradient {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }
    
    @keyframes float {
      0% { transform: translateY(100vh) rotate(0deg); }
      100% { transform: translateY(-100px) rotate(360deg); }
    }
    
    .modal-content::-webkit-scrollbar {
      width: 8px;
    }
    
    .modal-content::-webkit-scrollbar-track {
      background: rgba(255,255,255,0.1);
      border-radius: 4px;
    }
    
    .modal-content::-webkit-scrollbar-thumb {
      background: rgba(255,255,255,0.3);
      border-radius: 4px;
    }
  `;
  document.head.appendChild(style);
}

export default ClothingProductCategories;