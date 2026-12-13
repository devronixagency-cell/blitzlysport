import React, { useState, useRef, useEffect } from 'react';

const ClothingFactoryRidersSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const sliderRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const riders = [
    {
      id: 1,
      name: "ALEX LOWES",
      title: "RST FACTORY RIDER",
      image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=600&fit=crop&crop=face",
      bgGradient: "linear-gradient(135deg, #dc2626, #991b1b)"
    },
    {
      id: 2,
      name: "CONOR CUMMINS",
      title: "RST FACTORY RIDER",
      image: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=600&fit=crop&crop=face",
      bgGradient: "linear-gradient(135deg, #ea580c, #eab308)"
    },
    {
      id: 3,
      name: "IAN HUTCHINSON",
      title: "RST FACTORY RIDER",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop&crop=face",
      bgGradient: "linear-gradient(135deg, #2563eb, #1e40af)"
    },
    {
      id: 4,
      name: "LEE JOHNSTON",
      title: "RST FACTORY RIDER",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=600&fit=crop&crop=face",
      bgGradient: "linear-gradient(135deg, #9333ea, #ec4899)"
    }
  ];

  const slideWidth = 320;

  const nextSlide = () => {
    if (currentSlide < riders.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - sliderRef.current.offsetLeft);
    setScrollLeft(sliderRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - sliderRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    sliderRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleWheel = (e) => {
    e.preventDefault();
    sliderRef.current.scrollLeft += e.deltaY;
  };

  useEffect(() => {
    if (sliderRef.current) {
      sliderRef.current.scrollTo({
        left: currentSlide * slideWidth,
        behavior: 'smooth'
      });
    }
  }, [currentSlide]);

  return (
    <div style={styles.container}>
      <div style={styles.backgroundPattern}></div>
      
      <div style={styles.maxWidth}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.mainTitle}>
            OUR FACTORY
          </h1>
          <h2 style={styles.ridersTitle}>
            RIDERS
          </h2>
        </div>

        {/* Slider Container */}
        <div style={styles.sliderContainer}>
          {/* Navigation Buttons */}
          <button
            onClick={prevSlide}
            disabled={currentSlide === 0}
            style={{
              ...styles.navButton,
              ...styles.prevButton,
              ...(currentSlide === 0 ? styles.disabledButton : {})
            }}
          >
            &#8249;
          </button>

          <button
            onClick={nextSlide}
            disabled={currentSlide >= riders.length - 3}
            style={{
              ...styles.navButton,
              ...styles.nextButton,
              ...(currentSlide >= riders.length - 3 ? styles.disabledButton : {})
            }}
          >
            &#8250;
          </button>

          {/* Slider */}
          <div
            ref={sliderRef}
            style={styles.slider}
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
            onWheel={handleWheel}
          >
            {riders.map((rider, index) => (
              <div
                key={rider.id}
                style={styles.riderCard}
              >
                {/* Card Container */}
                <div style={styles.cardContainer}>
                  {/* Background Gradient */}
                  <div style={{
                    ...styles.backgroundGradient,
                    background: rider.bgGradient
                  }}></div>
                  
                  {/* Rider Image */}
                  <div style={styles.imageContainer}>
                    <img
                      src={rider.image}
                      alt={rider.name}
                      style={styles.riderImage}
                      draggable={false}
                    />
                  </div>

                  {/* Overlay Effects */}
                  <div style={styles.overlay}></div>
                  
                  {/* Speed Lines Effect */}
                  <div style={styles.speedLines}>
                    <div style={{...styles.speedLine, top: '0px'}}></div>
                    <div style={{...styles.speedLine, top: '16px'}}></div>
                    <div style={{...styles.speedLine, top: '32px'}}></div>
                  </div>

                  {/* Content */}
                  <div style={styles.content}>
                    <h3 style={styles.riderName}>
                      {rider.name}
                    </h3>
                    <p style={styles.riderTitle}>
                      {rider.title}
                    </p>
                  </div>

                  {/* Hover Overlay */}
                  <div style={styles.hoverOverlay}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Button */}
        <div style={styles.ctaContainer}>
          <button style={styles.ctaButton}>
            RST FACTORY RIDERS &#8250;
          </button>
        </div>

        {/* Slide Indicators */}
        <div style={styles.indicators}>
          {riders.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              style={{
                ...styles.indicator,
                ...(Math.floor(currentSlide) === index ? styles.activeIndicator : {})
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: 'white',
    padding: '64px 16px',
    position: 'relative',
    overflow: 'hidden'
  },
  backgroundPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(to right, #111827, #374151)',
    opacity: 0.05
  },
  maxWidth: {
    maxWidth: '1280px',
    margin: '0 auto',
    position: 'relative'
  },
  header: {
    textAlign: 'center',
    marginBottom: '48px'
  },
  mainTitle: {
    fontSize: '72px',
    fontWeight: '900',
    margin: '0 0 16px 0',
    color: 'black',
    fontFamily: 'Arial, sans-serif'
  },
  ridersTitle: {
    fontSize: '72px',
    fontWeight: '900',
    margin: 0,
    background: 'linear-gradient(to right, #f87171, #fb7185)',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '0.1em',
    fontFamily: 'Arial, sans-serif'
  },
  sliderContainer: {
    position: 'relative'
  },
  navButton: {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    zIndex: 10,
    backgroundColor: '#dc2626',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '50px',
    height: '50px',
    fontSize: '24px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  prevButton: {
    left: '16px'
  },
  nextButton: {
    right: '16px'
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
    cursor: 'not-allowed'
  },
  slider: {
    display: 'flex',
    gap: '24px',
    overflowX: 'auto',
    paddingBottom: '16px',
    cursor: 'grab',
    scrollbarWidth: 'none',
    msOverflowStyle: 'none'
  },
  riderCard: {
    flexShrink: 0,
    width: '320px',
    height: '384px',
    position: 'relative',
    cursor: 'pointer',
    transition: 'transform 0.5s ease',
    '&:hover': {
      transform: 'scale(1.05)'
    }
  },
  cardContainer: {
    position: 'relative',
    width: '100%',
    height: '100%',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.9
  },
  imageContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0
  },
  riderImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    mixBlendMode: 'overlay'
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.2)'
  },
  speedLines: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.3
  },
  speedLine: {
    position: 'absolute',
    left: 0,
    width: '100%',
    height: '4px',
    background: 'linear-gradient(to right, transparent, white, transparent)',
    transform: 'skewY(-12deg)'
  },
  content: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: '24px',
    background: 'linear-gradient(to top, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0.8), transparent)'
  },
  riderName: {
    fontSize: '24px',
    fontWeight: '900',
    color: 'white',
    margin: '0 0 8px 0',
    letterSpacing: '0.05em',
    fontFamily: 'Arial, sans-serif'
  },
  riderTitle: {
    fontSize: '14px',
    color: '#d1d5db',
    margin: 0,
    fontWeight: '600',
    letterSpacing: '0.1em',
    fontFamily: 'Arial, sans-serif'
  },
  hoverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(to top, rgba(220, 38, 38, 0.2), transparent)',
    opacity: 0,
    transition: 'opacity 0.3s ease'
  },
  ctaContainer: {
    textAlign: 'center',
    marginTop: '48px'
  },
  ctaButton: {
    backgroundColor: '#dc2626',
    color: 'white',
    border: 'none',
    fontWeight: 'bold',
    padding: '16px 32px',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    fontSize: '16px',
    fontFamily: 'Arial, sans-serif'
  },
  indicators: {
    display: 'flex',
    justifyContent: 'center',
    marginTop: '32px',
    gap: '8px'
  },
  indicator: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    border: 'none',
    backgroundColor: '#d1d5db',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  activeIndicator: {
    backgroundColor: '#dc2626',
    transform: 'scale(1.25)'
  }
};

// Add hover effects using CSS-in-JS approach
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  .slider::-webkit-scrollbar {
    display: none;
  }
  .nav-button:hover:not(:disabled) {
    background-color: #b91c1c !important;
  }
  .rider-card:hover {
    transform: scale(1.05) !important;
  }
  .rider-card:hover .hover-overlay {
    opacity: 1 !important;
  }
  .cta-button:hover {
    background-color: #b91c1c !important;
    transform: scale(1.05) !important;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1) !important;
  }
  .indicator:hover {
    background-color: #9ca3af !important;
  }
`;
document.head.appendChild(styleSheet);

export default ClothingFactoryRidersSlider;