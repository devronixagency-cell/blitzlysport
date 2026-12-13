import React, { useState, useEffect } from "react";

const categories = [
  {
    label: "MEN",
    desc: "Sportswheel Jacket for Men",
    bg: "/assets/img/nc3.jpg",
  },
  {
    label: "WOMEN",
    desc: "Aerowind Performance Jacket",
    bg: "/assets/img/nc2.jpg",
  },
  {
    label: "SPORTSWHEEL",
    desc: "Ultimate Track Performance Gear",
    bg: "/assets/img/nc4.jpg",
  },
  {
    label: "URBAN",
    desc: "Everyday Casual Protection",
    bg: "/assets/img/nc5.jpg",
  },
];

const CategoryShowcase = () => {
  const [hovered, setHovered] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(true);
  }, []);

  const styles = {
    showcaseWrapper: {
      width: '100%',
      minHeight: '100vh',
      overflow: 'hidden',
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
    
    },

    geometricPattern: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      zIndex: 1,
    },

    headerSection: {
      padding: '5rem 2rem 3rem',
      textAlign: 'center',
      position: 'relative',
      zIndex: 10,
      transform: loaded ? 'translateY(0)' : 'translateY(-50px)',
      opacity: loaded ? 1 : 0,
      transition: 'all 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
    },

    mainHeading: {
      fontSize: 'clamp(2.5rem, 8vw, 5rem)',
      fontWeight: '900',
      letterSpacing: '6px',
      color: 'black',
      marginBottom: '1.5rem',
  
      position: 'relative',
      display: 'inline-block',
    },

    headingGlow: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: '120%',
      height: '120%',
     
      borderRadius: '50%',
      zIndex: -1,
      animation: 'pulse 3s ease-in-out infinite',
    },

    headerLine: {
      width: '150px',
      height: '4px',
      background: 'linear-gradient(90deg, transparent, #ff4141, transparent)',
      margin: '2rem auto',
      borderRadius: '3px',
      position: 'relative',
      overflow: 'hidden',
    },

    headerLineGlow: {
      position: 'absolute',
      top: '-2px',
      left: '-100%',
      width: '100%',
      height: '8px',
      background: 'linear-gradient(90deg, transparent, rgba(255, 65, 65, 0.8), transparent)',
      animation: 'slide 2s ease-in-out infinite',
    },

    headerSubtitle: {
      fontSize: '1.3rem',
      color: 'black',
      fontWeight: '300',
      letterSpacing: '2px',
      marginTop: '1rem',
      maxWidth: '600px',
      margin: '0 auto',
      lineHeight: 1.6,
    },

    categoryContainer: {
      flex: 1,
      display: 'flex',
      position: 'relative',
      width: '100%',
      minHeight: '75vh',
      margin: '2rem 0',
      overflow: 'hidden',
      padding: '0 2rem',
    },

    dynamicBackground: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      zIndex: 1,
      overflow: 'hidden',
      pointerEvents: 'none',
    },

    dynamicBgImg: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      objectPosition: 'center',
      
   
      
    },

    dynamicOverlay: {
      position: 'absolute',
      width: '100%',
      height: '100%',
     
    },

    categorySection: {
      flex: 1,
      position: 'relative',
      overflow: 'hidden',
      cursor: 'pointer',
      transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
      zIndex: 2,
      margin: '0 0.5rem',
      borderRadius: '20px',
     
      border: '1px solid rgba(255, 255, 255, 0.05)',
      transform: loaded ? 'translateY(0)' : 'translateY(100px)',
      opacity: loaded ? 1 : 0,
    },

    categoryBgImg: {
      position: 'absolute',
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      objectPosition: 'center',
      transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
      borderRadius: '20px',
   
    
    },

    categoryOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 3,
      
      borderRadius: '20px',
      transition: 'all 0.6s ease',
    },

    contentWrapper: {
      textAlign: 'center',
      padding: '2rem',
      transform: 'translateY(20px)',
      transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
    },

    categoryTitle: {
      fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
      fontWeight: '800',
      color: '#ffffff',
      textTransform: 'uppercase',
      letterSpacing: '3px',
      marginBottom: '1rem',
      textShadow: '0 4px 15px rgba(0, 0, 0, 0.8)',
      position: 'relative',
    },

    titleUnderline: {
      width: '60px',
      height: '3px',
      background: 'linear-gradient(90deg, #ff4141, #ff6b6b)',
      margin: '0 auto 1.5rem',
      borderRadius: '3px',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      position: 'relative',
      overflow: 'hidden',
    },

    categoryDesc: {
      fontSize: '1.1rem',
      fontWeight: '400',
      color: 'rgba(255, 255, 255, 0.9)',
      maxWidth: '300px',
      margin: '0 auto 2rem',
      lineHeight: 1.6,
      letterSpacing: '0.5px',
      opacity: 0,
      transform: 'translateY(30px)',
      transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
    },

    exploreIndicator: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      color: '#ffffff',
      fontWeight: '600',
      gap: '0.5rem',
      opacity: 0.9,
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      fontSize: '0.95rem',
      letterSpacing: '1px',
    },

    arrow: {
      fontSize: '1.3rem',
      transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      color: '#ff4141',
    },

    hoverBorder: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      borderRadius: '20px',
    
      zIndex: 4,
      transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
      pointerEvents: 'none',
    },

    glowEffect: {
      position: 'absolute',
      top: '-2px',
      left: '-2px',
      right: '-2px',
      bottom: '-2px',
     
      borderRadius: '22px',
      opacity: 0,
      transition: 'opacity 0.6s ease',
      zIndex: -1,
    },
  };

  // Add keyframes for animations
  useEffect(() => {
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
      @keyframes pulse {
        0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.15; }
        50% { transform: translate(-50%, -50%) scale(1.1); opacity: 0.3; }
      }
      
      @keyframes slide {
        0% { left: -100%; }
        100% { left: 100%; }
      }
      
      @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
      }
      
      .glow-active {
        opacity: 0.3 !important;
      }
    `;
    document.head.appendChild(styleSheet);
    return () => document.head.removeChild(styleSheet);
  }, []);

  const getHoverStyles = (isHovered, index) => ({
    ...styles.categorySection,
    flex: isHovered ? 1.8 : 1,
    transform: `translateY(${isHovered ? '-15px' : '0'}) ${loaded ? 'translateY(0)' : 'translateY(100px)'}`,
    transitionDelay: `${index * 0.1}s`,
   
  });

  const getContentStyles = (isHovered) => ({
    ...styles.contentWrapper,
    transform: isHovered ? 'translateY(0)' : 'translateY(20px)',
  });

  const getDescStyles = (isHovered) => ({
    ...styles.categoryDesc,
    opacity: isHovered ? 1 : 0,
    transform: isHovered ? 'translateY(0)' : 'translateY(30px)',
  });

  const getUnderlineStyles = (isHovered) => ({
    ...styles.titleUnderline,
    width: isHovered ? '120px' : '60px',
   
  });

  const getArrowStyles = (isHovered) => ({
    ...styles.arrow,
    transform: isHovered ? 'translateX(8px)' : 'translateX(0)',
  });

  const getIndicatorStyles = (isHovered) => ({
    ...styles.exploreIndicator,
    opacity: isHovered ? 1 : 0.9,
    transform: isHovered ? 'translateY(-8px)' : 'translateY(0)',
  });

  const getBorderStyles = (isHovered) => ({
    ...styles.hoverBorder,
   
    
  });

  const getOverlayStyles = (isHovered) => ({
    ...styles.categoryOverlay,
   
  });

  const getImageStyles = (isHovered, isAnyHovered) => ({
    ...styles.categoryBgImg,
    transform: isHovered ? 'scale(1.1)' : 'scale(1.02)',
  
    opacity: isAnyHovered ? 0 : 1,
  });

  return (
    <div style={styles.showcaseWrapper}>
      <div style={styles.geometricPattern}></div>
      
      <div style={styles.headerSection}>
        <h1 style={styles.mainHeading}>
          <div style={styles.headingGlow}></div>
          EXPLORE OUR CATEGORIES
        </h1>
        <div style={styles.headerLine}>
          <div style={styles.headerLineGlow}></div>
        </div>
        <p style={styles.headerSubtitle}>
          Discover premium collections designed for every lifestyle
        </p>
      </div>

      <div style={styles.categoryContainer}>
        <div style={styles.dynamicBackground}>
          {hovered && (
            <img
              src={categories.find(cat => cat.label === hovered)?.bg}
              alt={hovered}
              style={styles.dynamicBgImg}
            />
          )}
          <div style={styles.dynamicOverlay}></div>
        </div>

        {categories.map((cat, index) => {
          const isHovered = hovered === cat.label;
          const isAnyHovered = hovered !== null;
          return (
            <div
              key={cat.label}
              style={getHoverStyles(isHovered, index)}
              onMouseEnter={() => setHovered(cat.label)}
              onMouseLeave={() => setHovered(null)}
            >
              <div style={styles.glowEffect} className={isHovered ? 'glow-active' : ''}></div>
              
              <img
                src={cat.bg}
                alt={cat.label}
                style={getImageStyles(isHovered, isAnyHovered)}
              />
              
              <div style={getOverlayStyles(isHovered)}>
                <div style={getContentStyles(isHovered)}>
                  <h2 style={styles.categoryTitle}>{cat.label}</h2>
                  <div style={getUnderlineStyles(isHovered)}></div>
                  <p style={getDescStyles(isHovered)}>{cat.desc}</p>
                  <div style={getIndicatorStyles(isHovered)}>
                    <span>EXPLORE</span>
                    <div style={getArrowStyles(isHovered)}>→</div>
                  </div>
                </div>
              </div>
              
              <div style={getBorderStyles(isHovered)}></div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryShowcase;