import React, { useEffect, useRef } from "react";
import "./AirbagIntro.css";

const AirbagIntro = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);

      window.gsap.from(sectionRef.current, {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%", // animate when top of section hits 80% viewport
          toggleActions: "play none none reverse",
        },
        opacity: 0,
        y: 100,
        duration: 1,
        ease: "power2.out",
      });
    }
  }, []);

  return (
    <div className="airbag-section" ref={sectionRef}>
      <div className="airbag-wrapper">
        <div className="airbag-image">
          <img src="/assets/img/service.webp" alt="Airbag Suit" />
        </div>
        <div className="airbag-text-box">
          <h2>2020 – FIRST AIRBAG PRODUCT INTRODUCED</h2>
          <p>
            After a long and comprehensive development period RST launched its
            first range of Airbag products in the Autumn of 2020. Working with
            our technology partners In&motion we decided to truly democratise
            airbags and launched a range of garments covering all riding styles
            with the airbag built-in. Making the enhanced safety of airbag
            garments available to everyone.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AirbagIntro;
