import React, { useEffect, useRef, useState } from "react";
import "./RiderOurWorkSection.css";

export default function RiderOurWorkSection() {
  const sliderRef = useRef(null);
  const titleRef = useRef(null);
  const progressThumbRef = useRef(null);

  const [isDown, setIsDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const cardData = [
    { video: "/assets/img/1.mp4", heading: "Race", tag: "" },
    { video: "/assets/img/2.mp4", heading: "Road", tag: "" },
    { video: "/assets/img/1.mp4", heading: "ADV", tag: "" },
    { video: "/assets/img/urban.mp4", heading: "Urban", tag: "" },
    { video: "/assets/img/motorider.mp4", heading: "Classic", tag: "" },
  ];

  useEffect(() => {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (!gsap || !ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);
    gsap.fromTo(
      titleRef.current,
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: { trigger: titleRef.current, start: "top 85%" },
      },
    );
  }, []);

  const handleScroll = () => {
    const slider = sliderRef.current;
    if (!slider) return;

    const maxScroll = slider.scrollWidth - slider.clientWidth;
    const percent = maxScroll > 0 ? slider.scrollLeft / maxScroll : 0;
    if (progressThumbRef.current) {
      progressThumbRef.current.style.width = `${percent * 100}%`;
    }

    const cards = slider.querySelectorAll(".video-card");
    const sliderCenter =
      slider.getBoundingClientRect().left + slider.clientWidth / 2;

    let closestIndex = 0;
    let closestDistance = Infinity;

    cards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const distance = Math.abs(sliderCenter - cardCenter);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    if (closestIndex !== activeIndex) {
      setActiveIndex(closestIndex);
    }
  };

  const handleMouseDown = (e) => {
    setIsDown(true);
    setStartX(e.pageX - sliderRef.current.offsetLeft);
    setScrollLeft(sliderRef.current.scrollLeft);
  };

  return (
    <section className="premium-work-section">
      {/* Background Soft Depth Flare */}
      <div className="glow-backdrop" />

      {/* TITLE CONTAINER */}
      <div ref={titleRef} className="work-title-area">
        <span className="section-subtitle">Curated Disciplines</span>
        <h2>FIND YOUR STYLE</h2>
      </div>

      {/* CAROUSEL TRACK */}
      <div
        ref={sliderRef}
        onMouseDown={handleMouseDown}
        onMouseUp={() => setIsDown(false)}
        onMouseLeave={() => setIsDown(false)}
        onMouseMove={(e) => {
          if (!isDown) return;
          e.preventDefault();
          const x = e.pageX - sliderRef.current.offsetLeft;
          const walk = (x - startX) * 1.8;
          sliderRef.current.scrollLeft = scrollLeft - walk;
        }}
        onScroll={handleScroll}
        className={`work-slider-track ${isDown ? "is-grabbing" : ""}`}
      >
        <div className="slider-spacer" />

        {cardData.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={idx}
              className={`video-card ${isActive ? "active-card" : ""}`}
            >
              <div className="video-wrapper">
                <video autoPlay muted loop playsInline>
                  <source src={item.video} type="video/mp4" />
                </video>
                <div className="card-tint-overlay" />
              </div>

              <div className="card-info-overlay">
                <span className="card-tag">{item.tag}</span>
                <h3 className="card-title">{item.heading}</h3>
              </div>
            </div>
          );
        })}

        <div className="slider-spacer" />
      </div>

      {/* PROGRESS TRACKER */}
      <div className="custom-progress-container">
        <div className="custom-progress-track">
          <div ref={progressThumbRef} className="custom-progress-thumb" />
        </div>
      </div>
    </section>
  );
}
