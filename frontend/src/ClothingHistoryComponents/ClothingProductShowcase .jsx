import React, { useEffect, useRef } from 'react';
import './ProductShowcase.css';

const ClothingProductShowcase  = () => {
  const sectionRef = useRef(null);
  const imageRef = useRef(null);
  const textBoxRef = useRef(null);
  const titleRef = useRef(null);
  const descriptionRef = useRef(null);

  useEffect(() => {
    // Register ScrollTrigger plugin
    gsap.registerPlugin(ScrollTrigger);

    // Main timeline for entrance animations
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 70%",
        end: "bottom 30%",
        toggleActions: "play none none reverse"
      }
    });

    // Image animation - slide in from right with scale
    tl.from(imageRef.current, {
      x: 200,
      opacity: 0,
      scale: 0.8,
      duration: 1.2,
      ease: "power3.out"
    });

    // Text box animation - slide in from left
    tl.from(textBoxRef.current, {
      x: -150,
      opacity: 0,
      duration: 1,
      ease: "power3.out"
    }, "-=0.8");

    // Title animation - fade in with slight movement
    tl.from(titleRef.current, {
      y: 30,
      opacity: 0,
      duration: 0.8,
      ease: "power2.out"
    }, "-=0.5");

    // Description animation - fade in with delay
    tl.from(descriptionRef.current, {
      y: 20,
      opacity: 0,
      duration: 0.8,
      ease: "power2.out"
    }, "-=0.3");

    // Parallax effect for the image
    gsap.to(imageRef.current, {
      y: -50,
      ease: "none",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: 1
      }
    });

    // Hover animations
    const imageElement = imageRef.current;
    const textBoxElement = textBoxRef.current;

    const handleImageHover = () => {
      gsap.to(imageElement, {
        scale: 1.05,
        duration: 0.4,
        ease: "power2.out"
      });
    };

    const handleImageLeave = () => {
      gsap.to(imageElement, {
        scale: 1,
        duration: 0.4,
        ease: "power2.out"
      });
    };

    const handleTextHover = () => {
      gsap.to(textBoxElement, {
        y: -5,
        duration: 0.3,
        ease: "power2.out"
      });
    };

    const handleTextLeave = () => {
      gsap.to(textBoxElement, {
        y: 0,
        duration: 0.3,
        ease: "power2.out"
      });
    };

    // Add event listeners
    if (imageElement) {
      imageElement.addEventListener('mouseenter', handleImageHover);
      imageElement.addEventListener('mouseleave', handleImageLeave);
    }

    if (textBoxElement) {
      textBoxElement.addEventListener('mouseenter', handleTextHover);
      textBoxElement.addEventListener('mouseleave', handleTextLeave);
    }

    // Cleanup
    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
      if (imageElement) {
        imageElement.removeEventListener('mouseenter', handleImageHover);
        imageElement.removeEventListener('mouseleave', handleImageLeave);
      }
      if (textBoxElement) {
        textBoxElement.removeEventListener('mouseenter', handleTextHover);
        textBoxElement.removeEventListener('mouseleave', handleTextLeave);
      }
    };
  }, []);

  return (
    <section className="product-showcase" ref={sectionRef}>
      <div className="container">
        <div className="showcase-grid">
          <div className="image-container">
            <div className="image-wrapper" ref={imageRef}>
              <img 
                src="/assets/img/about.jpg" 
                alt="Product Showcase" 
                className="showcase-image"
              />
            </div>
          </div>
          
          <div className="content-container">
            <div className="text-box" ref={textBoxRef}>
              <h2 className="showcase-title" ref={titleRef}>
                2020 - FIRST AIRBAG PRODUCT<br />
                INTRODUCED
              </h2>
              <p className="showcase-description" ref={descriptionRef}>
                After a long and comprehensive development period RST launched its first
                range of Airbag garments covering all riding styles with the airbag
                technology partners Helmetica we decided to truly demonstrate airbag
                and launched a range of garments covering all riding styles with the airbag
                built-in. Making the enhanced safety of airbag garments available to
                everyone.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Background decorative elements */}
      <div className="bg-decoration decoration-1"></div>
      <div className="bg-decoration decoration-2"></div>
      <div className="bg-decoration decoration-3"></div>
    </section>
  );
};

export default ClothingProductShowcase ;