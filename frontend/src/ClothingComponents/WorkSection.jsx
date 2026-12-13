import React, { useEffect, useRef } from "react";

export default function WorkSection() {
  const marqueeRef = useRef(null);

  useEffect(() => {
    const gsap = window.gsap;

    if (!gsap) {
      console.warn("❌ GSAP not found.");
      return;
    }

    const el = marqueeRef.current;

    // Duplicate marquee text for seamless scroll
    const texts = el.querySelectorAll(".dsn-text-marquee");

    texts.forEach((text, index) => {
      gsap.fromTo(
        text,
        { xPercent: 0 },
        {
          xPercent: -100,
          duration: 15,
          ease: "none",
          repeat: -1,
          delay: index * 0.2,
        }
      );
    });

    return () => {
      gsap.killTweensOf(texts);
    };
  }, []);

  return (
    <section className="our-work work-massonary section-margin not-filter dsn-filter">
      <div className="p-relative dsn-marquee over-hidden mb-70" ref={marqueeRef}>
        <div className="dsn-text-marquee-wrapper" style={{ display: "flex", gap: "60px" }}>
          <h2 className="dsn-text-marquee d-flex title-lg text-upper" style={{ whiteSpace: "nowrap" }}>
            RIDE WITH US AND GET THE LATEST OFFER&nbsp;&nbsp;&nbsp;
          </h2>
          <h2 className="dsn-text-marquee d-flex title-lg text-upper" style={{ whiteSpace: "nowrap" }}>
            RIDE WITH US AND GET THE LATEST OFFER&nbsp;&nbsp;&nbsp;
          </h2>
        </div>
      </div>
    </section>
  );
}
