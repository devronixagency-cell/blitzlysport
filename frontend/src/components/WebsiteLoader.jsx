import React, { useState, useEffect, useRef } from 'react';
import './WebsiteLoader.css';

const Loaders = () => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const loaderRef = useRef(null);
  const optionsRef = useRef([]);
  const titleRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    optionsRef.current = [];
    
    const timer = setTimeout(() => {
      if (typeof window !== 'undefined' && window.gsap) {
        const tl = window.gsap.timeline();
        
        if (titleRef.current) {
          tl.from(titleRef.current, {
            duration: 1.5,
            y: -80,
            opacity: 0,
            scale: 0.8,
            ease: "power3.out"
          });
        }
        
        if (optionsRef.current.length > 0) {
          tl.from(optionsRef.current, {
            duration: 1.2,
            x: -100,
            opacity: 0,
            stagger: 0.4,
            ease: "power3.out",
            rotation: -10
          }, "-=0.8");
        }
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const handleOptionClick = (option) => {
    setSelectedOption(option);
    setIsLoading(true);
    setLoadingProgress(0);

    if (typeof window !== 'undefined' && window.gsap) {
      const tl = window.gsap.timeline();
      
      const clickedElement = optionsRef.current.find(el => 
        el && el.textContent.includes(option === 'Clothing' ? 'Fashion' : 'MotoGP')
      );
      
      if (clickedElement) {
        tl.to(clickedElement, {
          duration: 0.3,
          scale: 1.1,
          rotation: 5,
          ease: "power2.out"
        })
        .to(clickedElement, {
          duration: 0.4,
          scale: 1.05,
          rotation: 0,
          boxShadow: "0 20px 60px rgba(255, 255, 255, 0.3)",
          ease: "power2.out"
        });
      }
      
      tl.to(optionsRef.current.filter(el => el !== clickedElement), {
        duration: 0.8,
        opacity: 0,
        x: 100,
        rotation: 15,
        ease: "power2.in",
        stagger: 0.1
      }, "-=0.4")
      .to(titleRef.current, {
        duration: 0.8,
        opacity: 0,
        y: -60,
        scale: 0.7,
        ease: "power2.in"
      }, "-=0.6");
    }

    const progressInterval = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        const increment = Math.random() * 12 + 8;
        return Math.min(prev + increment, 100);
      });
    }, 200);

    setTimeout(() => {
      clearInterval(progressInterval);
      setLoadingProgress(100);
      
      setTimeout(() => {
        if (option === 'Clothing') {
          window.location.href = '/clothing';
        } else if (option === 'SportsWear') {
          window.location.href = '/home';
        }
      }, 1000);
    }, 2500);
  };

  const addToRefs = (el) => {
    if (el && !optionsRef.current.includes(el)) {
      optionsRef.current.push(el);
    }
  };

  const ClothingIcon = () => (
    <svg width="64" height="64" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="clothingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#667eea"/>
          <stop offset="50%" stopColor="#764ba2"/>
          <stop offset="100%" stopColor="#f093fb"/>
        </linearGradient>
      </defs>
      {/* Hanger */}
      <path 
        d="M20 25 L80 25 C82 25 83 26 83 28 C83 30 82 31 80 31 L75 31 L75 85 C75 88 73 90 70 90 L30 90 C27 90 25 88 25 85 L25 31 L20 31 C18 31 17 30 17 28 C17 26 18 25 20 25 Z" 
        fill="url(#clothingGrad)"
        opacity="0.9"
      />
      {/* Shirt collar */}
      <path 
        d="M35 25 C35 20 40 15 50 15 C60 15 65 20 65 25 L75 25 L75 35 L65 35 C65 32 57 30 50 30 C43 30 35 32 35 35 L25 35 L25 25 Z" 
        fill="url(#clothingGrad)"
      />
      {/* Details */}
      <circle cx="45" cy="50" r="2" fill="rgba(255,255,255,0.7)"/>
      <circle cx="45" cy="60" r="2" fill="rgba(255,255,255,0.7)"/>
      <circle cx="45" cy="70" r="2" fill="rgba(255,255,255,0.7)"/>
      {/* Sleeves */}
      <path 
        d="M25 35 L15 40 C12 41 10 44 12 47 L20 55 C22 57 25 56 25 53 Z" 
        fill="url(#clothingGrad)"
        opacity="0.8"
      />
      <path 
        d="M75 35 L85 40 C88 41 90 44 88 47 L80 55 C78 57 75 56 75 53 Z" 
        fill="url(#clothingGrad)"
        opacity="0.8"
      />
    </svg>
  );

  const MotoGPIcon = () => (
    <svg width="64" height="64" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="motoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ff6b6b"/>
          <stop offset="30%" stopColor="#ffd93d"/>
          <stop offset="70%" stopColor="#4ecdc4"/>
          <stop offset="100%" stopColor="#45b7d1"/>
        </linearGradient>
        <linearGradient id="helmetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2c3e50"/>
          <stop offset="100%" stopColor="#34495e"/>
        </linearGradient>
      </defs>
      {/* Motorcycle body */}
      <ellipse cx="50" cy="65" rx="35" ry="8" fill="url(#motoGrad)" opacity="0.9"/>
      {/* Wheels */}
      <circle cx="25" cy="75" r="12" fill="url(#motoGrad)" opacity="0.8"/>
      <circle cx="75" cy="75" r="12" fill="url(#motoGrad)" opacity="0.8"/>
      <circle cx="25" cy="75" r="8" fill="rgba(255,255,255,0.3)"/>
      <circle cx="75" cy="75" r="8" fill="rgba(255,255,255,0.3)"/>
      {/* Rider helmet */}
      <circle cx="50" cy="25" r="18" fill="url(#helmetGrad)"/>
      <path 
        d="M35 25 L65 25 C65 20 60 18 50 18 C40 18 35 20 35 25 Z" 
        fill="rgba(255,255,255,0.8)"
      />
      {/* Rider body */}
      <ellipse cx="50" cy="45" rx="12" ry="15" fill="url(#motoGrad)" opacity="0.7"/>
      {/* Handlebars */}
      <path 
        d="M30 40 L70 40 C72 40 73 39 73 37 C73 35 72 34 70 34 L30 34 C28 34 27 35 27 37 C27 39 28 40 30 40 Z" 
        fill="url(#motoGrad)"
      />
      {/* Speed lines */}
      <path d="M15 20 L25 22" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round"/>
      <path d="M10 30 L22 32" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round"/>
      <path d="M8 40 L20 42" stroke="rgba(255,255,255,0.6)" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );

  if (!isVisible) return null;

  return (
    <div className="loader-container" ref={loaderRef}>
      <video
        ref={videoRef}
        className="background-video"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onCanPlay={() => {
          if (videoRef.current) {
            videoRef.current.play().catch(e => {
              console.log('Video autoplay prevented:', e);
            });
          }
        }}
      >
        <source src="/assets/img/motogp.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      <div className="loader-content">
        {!isLoading ? (
          <>
            <div className="title-container">
              <h1 ref={titleRef} className="loader-title">
                <span className="title-text">Choose Your</span>
                <span className="title-accent">Journey</span>
              </h1>
              <div className="title-underline"></div>
            </div>
            
            <div className="options-container">
              <div
                ref={addToRefs}
                className="option-card fashion-card"
                onClick={() => handleOptionClick('Clothing')}
              >
                <div className="card-background"></div>
                <div className="option-icon-container">
                  <ClothingIcon />
                  <div className="icon-glow fashion-glow"></div>
                </div>
                <div className="option-content">
                  <h2 className="option-title">Fashion Collection</h2>
                  <p className="option-description">Premium Clothing & Luxury Accessories</p>
                  <div className="option-features">
                    <span>• Designer Collections</span>
                    <span>• Premium Materials</span>
                    <span>• Exclusive Styles</span>
                  </div>
                </div>
                <div className="option-arrow">→</div>
                <div className="card-shine"></div>
              </div>
              
              <div
                ref={addToRefs}
                className="option-card motogp-card"
                onClick={() => handleOptionClick('SportsWear')}
              >
                <div className="card-background"></div>
                <div className="option-icon-container">
                  <MotoGPIcon />
                  <div className="icon-glow motogp-glow"></div>
                </div>
                <div className="option-content">
                  <h2 className="option-title">MotoGP Racing</h2>
                  <p className="option-description">Professional Racing Gear & Equipment</p>
                  <div className="option-features">
                    <span>• Racing Suits</span>
                    <span>• Safety Gear</span>
                    <span>• Pro Equipment</span>
                  </div>
                </div>
                <div className="option-arrow">→</div>
                <div className="card-shine"></div>
              </div>
            </div>
          </>
        ) : (
          <div className="loading-container">
            {/* Sliding Loading Bar */}
            <div className="loading-header">
              <h2 className="loading-title">
                Preparing {selectedOption === 'Clothing' ? 'Fashion Collection' : 'MotoGP Experience'}
              </h2>
              <div className="loading-percentage">{Math.round(loadingProgress)}%</div>
            </div>

            {/* Main Progress Container */}
            <div className="progress-main-container">
              <div className="progress-track">
                <div 
                  className="progress-fill"
                  style={{ width: `${loadingProgress}%` }}
                >
                  <div className="progress-glow"></div>
                </div>
                <div className="progress-slider" style={{ left: `${loadingProgress}%` }}>
                  <div className="slider-icon">
                    {selectedOption === 'Clothing' ? '👔' : '🏍️'}
                  </div>
                </div>
              </div>
            </div>

            {/* Status Text */}
            <div className="loading-status">
              <p className="status-text">
                {loadingProgress < 25 ? 'Initializing systems...' : 
                 loadingProgress < 50 ? 'Loading premium content...' : 
                 loadingProgress < 75 ? 'Preparing experience...' : 
                 loadingProgress < 95 ? 'Almost ready...' : 'Finalizing...'}
              </p>
            </div>

            {/* Animated Particles */}
            <div className="particle-system">
              {[...Array(12)].map((_, i) => (
                <div 
                  key={i} 
                  className={`loading-particle particle-${i + 1}`}
                  style={{
                    animationDelay: `${i * 0.2}s`,
                    left: `${10 + (i * 7)}%`
                  }}
                ></div>
              ))}
            </div>

            {/* Side Animation Elements */}
            <div className="side-elements">
              <div className="left-beam"></div>
              <div className="right-beam"></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Loaders;