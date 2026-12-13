import React, { useState, useEffect, useRef } from 'react';

const ProductTabs = () => {
  const [activeTab, setActiveTab] = useState(0);
  const tabsRef = useRef([]);
  const contentRef = useRef([]);
  const indicatorRef = useRef(null);
  const containerRef = useRef(null);

  const tabs = [
    {
      id: 'jacket',
      title: 'Jacket',
      image: '/assets/img/jackets.jpg',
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
      id: 'glove',
      title: 'Glove',
      image: '/assets/img/glove.png',
      content: {
        title: 'Professional Glove Series',
        description: 'Engineered for precision and comfort, our gloves deliver exceptional performance across all conditions. Experience the perfect fusion of protection and dexterity.',
        features: [
          'Advanced grip technology',
          'Breathable membrane',
          'Reinforced palm design',
          'Temperature regulation'
        ],
        stats: { items: '85+', rating: '4.8/5', customers: '7K+' }
      }
    },
    {
      id: 'footwear',
      title: 'Footwear',
      image: '/assets/img/rst3.webp',
      content: {
        title: 'Elite Footwear Collection',
        description: 'Step into excellence with our revolutionary footwear line. Combining innovative cushioning technology with sophisticated aesthetics for the discerning individual.',
        features: [
          'Responsive cushioning',
          'Adaptive fit technology',
          'Premium leather construction',
          'All-terrain performance'
        ],
        stats: { items: '200+', rating: '4.9/5', customers: '15K+' }
      }
    },
    {
      id: 'sportswheel',
      title: 'Sportswheel',
      image: '/assets/img/rst1.webp',
      content: {
        title: 'Advanced Sportswheel Systems',
        description: 'Revolutionize your performance with our cutting-edge sportswheel technology. Precision-engineered for speed, control, and unmatched durability.',
        features: [
          'Precision bearing system',
          'Lightweight composite',
          'Shock absorption core',
          'Professional grade quality'
        ],
        stats: { items: '75+', rating: '4.7/5', customers: '5K+' }
      }
    }
  ];

  const handleTabClick = (index) => {
    setActiveTab(index);
  };

  const styles = {
    container: {
      position: 'relative',
      background: '#F5F5F5',
      minHeight: '100vh',
      padding: '3rem 2rem',
      overflow: 'hidden',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    },
    floatingElement: {
      position: 'absolute',
      borderRadius: '50%',
      background: 'linear-gradient(45deg, rgba(0, 0, 0, 0.02), rgba(0, 0, 0, 0.05))',
      border: '1px solid rgba(0, 0, 0, 0.1)',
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
      letterSpacing: '-0.02em'
    },
    tabsNav: {
      position: 'relative',
      display: 'inline-flex',
      background: 'rgba(255, 255, 255, 0.8)',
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
      fontFamily: 'Inter, sans-serif',
      letterSpacing: '0.5px',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap'
    },
    tabButtonActive: {
      color: '#fff',
      fontWeight: '700'
    },
    tabButtonHover: {
      color: '#000',
      transform: 'translateY(-2px)'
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
      display: 'none'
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
      border: '1px solid #000',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    contentTitle: {
      fontSize: '3rem',
      fontWeight: '800',
      marginBottom: '1.5rem',
      color: '#000',
      lineHeight: '1.1',
      letterSpacing: '-0.02em'
    },
    contentDescription: {
      fontSize: '1.2rem',
      lineHeight: '1.7',
      color: 'rgba(0, 0, 0, 0.8)',
      marginBottom: '2.5rem',
      fontWeight: '400'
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
      marginBottom: '0.5rem'
    },
    statLabel: {
      fontSize: '0.9rem',
      color: 'rgba(0, 0, 0, 0.6)',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      fontWeight: '500'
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
      fontWeight: '500'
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
      fontFamily: 'Inter, sans-serif'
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
      fontFamily: 'Inter, sans-serif'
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
      height: '100%',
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
      color: '#fff'
    },
    overlayText: {
      color: 'rgba(255, 255, 255, 0.8)',
      fontSize: '1rem'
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
        `}
      </style>
      
      <div style={{...styles.floatingElement, ...styles.floating1}}></div>
      <div style={{...styles.floatingElement, ...styles.floating2}}></div>
      <div style={{...styles.floatingElement, ...styles.floating3}}></div>
      
      <div style={styles.header}>
        <h1 style={styles.mainTitle}>Premium Collections</h1>
        <div style={styles.tabsNav}>
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              ref={el => tabsRef.current[index] = el}
              style={{
                ...styles.tabButton,
                ...(activeTab === index ? styles.tabButtonActive : {})
              }}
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
            <div style={styles.contentWrapper}>
              <div style={styles.contentLeft}>
                <div style={styles.contentBadge}>Premium Quality</div>
                <h2 style={styles.contentTitle}>{tab.content.title}</h2>
                <p style={styles.contentDescription}>{tab.content.description}</p>
                
                <div style={styles.contentStats}>
                  <div style={styles.statItem}>
                    <span style={styles.statNumber}>{tab.content.stats.items}</span>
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
                      <div style={styles.featureIcon}>→</div>
                      <span style={styles.featureText}>{feature}</span>
                    </div>
                  ))}
                </div>

                <div style={styles.contentActions}>
                  <button 
                    style={styles.primaryBtn}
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
                    View Details
                  </button>
                </div>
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
                    src={tab.image} 
                    alt={tab.title}
                    style={styles.productImage}
                  />
                  <div style={styles.imageOverlay} data-overlay="true">
                    <div>
                      <h3 style={styles.overlayTitle}>Premium {tab.title}</h3>
                      <p style={styles.overlayText}>Exceptional Quality</p>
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