import React, { useState, useEffect, useRef } from 'react';
import './WebsiteLoader.css';

const WebsiteLoader = () => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const loaderRef = useRef(null);
  const optionsRef = useRef([]);
  const titleRef = useRef(null);

  useEffect(() => {
    // Clear refs array on mount
    optionsRef.current = [];
    
    // Wait for component to mount completely
    const timer = setTimeout(() => {
      // GSAP animations for initial load
      if (typeof window !== 'undefined' && window.gsap) {
        const tl = window.gsap.timeline();
        
        // Animate title
        if (titleRef.current) {
          tl.from(titleRef.current, {
            duration: 1,
            y: -50,
            opacity: 0,
            ease: "power3.out"
          });
        }
        
        // Animate options
        if (optionsRef.current.length > 0) {
          tl.from(optionsRef.current, {
            duration: 0.8,
            y: 100,
            opacity: 0,
            stagger: 0.2,
            ease: "power3.out"
          }, "-=0.5");
        }
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const handleOptionClick = (option) => {
    setSelectedOption(option);
    setIsLoading(true);

    if (typeof window !== 'undefined' && window.gsap) {
      const tl = window.gsap.timeline();
      
      // Animate clicked option
      const clickedElement = optionsRef.current.find(el => 
        el && el.textContent.includes(option)
      );
      
      if (clickedElement) {
        tl.to(clickedElement, {
          duration: 0.3,
          scale: 1.1,
          ease: "power2.out"
        })
        .to(clickedElement, {
          duration: 0.3,
          scale: 1,
          ease: "power2.out"
        });
      }
      
      // Fade out other elements and show loading
      tl.to(optionsRef.current.filter(el => el !== clickedElement), {
        duration: 0.5,
        opacity: 0,
        y: -30,
        ease: "power2.in"
      }, "-=0.3")
      .to(titleRef.current, {
        duration: 0.5,
        opacity: 0,
        y: -30,
        ease: "power2.in"
      }, "-=0.5");
    }

    // Simulate loading and redirect
    setTimeout(() => {
      // Redirect to appropriate page
      if (option === 'Clothing') {
        window.location.href = '/home';
      } else if (option === 'sportswear') {
        window.location.href = '/home';
      }
    }, 1500);
  };

  const addToRefs = (el) => {
    if (el && !optionsRef.current.includes(el)) {
      optionsRef.current.push(el);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="loader-container" ref={loaderRef}>
      <div className="loader-content">
        {!isLoading ? (
          <>
            <h1 ref={titleRef} className="loader-title">
              Choose Your Category
            </h1>
            <div className="options-container">
              <div
                ref={addToRefs}
                className="option-card"
                onClick={() => handleOptionClick('Clothing')}
              >
                <div className="option-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2L8 6V22H16V6L12 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M8 6H16" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </div>
                <h2 className="option-title">Clothing</h2>
                <p className="option-description">Fashion & Apparel</p>
              </div>
              
              <div
                ref={addToRefs}
                className="option-card"
                onClick={() => handleOptionClick('SportsWear')}
              >
                <div className="option-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 5.5V9.5L21 11V9ZM3 9V7L9 5.5V9.5L3 11V9ZM9 12V22H15V12H9Z" fill="white"/>
                  </svg>
                </div>
                <h2 className="option-title">SportsWear</h2>
                <p className="option-description">Athletic & Sports</p>
              </div>
            </div>
          </>
        ) : (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <h2 className="loading-text">Loading {selectedOption}...</h2>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebsiteLoader;