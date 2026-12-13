import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './ScrollImageGrid.css';
import { Link } from 'react-router-dom';

gsap.registerPlugin(ScrollTrigger);

const ClothingScrollImageGrid = () => {
  const leftRef = useRef(null);
  const rightRef = useRef(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    // Only apply rotation for devices >= 768px
    mm.add("(min-width: 768px)", () => {
      gsap.to(leftRef.current, {
        rotation: -25,
        y: 80,
        scrollTrigger: { trigger: leftRef.current, scrub: 1, start: 'top bottom', end: 'bottom top' },
      });

      gsap.to(rightRef.current, {
        rotation: 25,
        y: 80,
        scrollTrigger: { trigger: rightRef.current, scrub: 1, start: 'top bottom', end: 'bottom top' },
      });
    });

    // For mobile devices, no rotation (only slight vertical animation)
    mm.add("(max-width: 767px)", () => {
      gsap.to(leftRef.current, {
        rotation: 0,
        y: 50,
        scrollTrigger: { trigger: leftRef.current, scrub: 1, start: 'top bottom', end: 'bottom top' },
      });

      gsap.to(rightRef.current, {
        rotation: 0,
        y: 50,
        scrollTrigger: { trigger: rightRef.current, scrub: 1, start: 'top bottom', end: 'bottom top' },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <div className="section-margin">
      <h1 className="creative-title text-center">OUR SUITS COLLECTION</h1>
      <div className="container">
        <div className="image-grid">
          <div className="img-left" ref={leftRef}>
            <img src="assets/img/h1.jpg" alt="Left" className="cover-bg-img" />
          </div>

          <div className="img-center">
            <img src="assets/img/c1.jpg" alt="Center" className="cover-bg-img" />
          </div>

          <div className="img-right" ref={rightRef}>
            <img src="assets/img/h2.jpg" alt="Right" className="cover-bg-img" />
          </div>
        </div>

        <div className="shop-button-container">
          <Link to="/clothing-shop" className="shop-button">
            Shop All
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ClothingScrollImageGrid;
