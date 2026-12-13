import React, { useState, useEffect } from 'react';
import './GenderSection.css';

const GenderSection = () => {
  const [hovered, setHovered] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const getBackgroundClass = () => {
    if (hovered === 'MEN') return 'showcase men-bg';
    if (hovered === 'WOMEN') return 'showcase women-bg';
    return 'showcase default-bg';
  };

  const handleOptionClick = (gender) => {
    // Add navigation logic here
    console.log(`Navigate to ${gender} section`);
  };

  const handleOptionTouch = (gender) => {
    if (isMobile) {
      setHovered(gender);
      setTimeout(() => setHovered(null), 2000); // Reset after 2 seconds
    }
  };

  return (
    <div className={getBackgroundClass()}>
      {/* Background overlay for better contrast */}
      <div className="background-overlay"></div>
      
      <div className="content-container">
        <div className="overlay">
          <div
            className={`option ${hovered === 'MEN' ? 'active' : ''}`}
            onMouseEnter={() => !isMobile && setHovered('MEN')}
            onMouseLeave={() => !isMobile && setHovered(null)}
            onTouchStart={() => handleOptionTouch('MEN')}
            onClick={() => handleOptionClick('MEN')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                handleOptionClick('MEN');
              }
            }}
          >
            <span className="label">MEN</span>
            <div className="underline"></div>
            <div className="ripple"></div>
          </div>

          <div
            className={`option ${hovered === 'WOMEN' ? 'active' : ''}`}
            onMouseEnter={() => !isMobile && setHovered('WOMEN')}
            onMouseLeave={() => !isMobile && setHovered(null)}
            onTouchStart={() => handleOptionTouch('WOMEN')}
            onClick={() => handleOptionClick('WOMEN')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                handleOptionClick('WOMEN');
              }
            }}
          >
            <span className="label">WOMEN</span>
            <div className="underline"></div>
            <div className="ripple"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GenderSection;