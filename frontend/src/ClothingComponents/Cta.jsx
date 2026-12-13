import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./Cta.css";

export default function Cta() {
  const sectionRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("cta-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 },
    );
    if (contentRef.current) io.observe(contentRef.current);
    return () => io.disconnect();
  }, []);

  return (
    <section className="cta-section" ref={sectionRef}>
      {/* ── Full bleed image bg ── */}
      <div className="cta-img-wrap">
        <img
          src="/assets/img/gallery/uniform.png"
          alt="Custom sportswear craftsmanship"
          className="cta-img"
        />
        {/* layered overlays for depth */}
        <div className="cta-overlay-dark" />
        <div className="cta-overlay-gradient" />
        <div className="cta-overlay-noise" aria-hidden />
      </div>

      {/* ── Diagonal slice decoration ── */}
      <div className="cta-slice-top" aria-hidden />
      <div className="cta-slice-bottom" aria-hidden />

      {/* ── Content ── */}
      <div className="cta-content" ref={contentRef}>
        {/* Eyebrow */}
        <div className="cta-eyebrow">
          <span className="cta-eyebrow-dot" />
          <span>READY TO BEGIN</span>
          <span className="cta-eyebrow-dot" />
        </div>

        {/* Heading */}
        <h2 className="cta-heading">
          <span className="cta-heading-line">Elevate Your</span>
          <span className="cta-heading-line cta-heading-accent">
            Team's Identity
          </span>
        </h2>

        {/* Body */}
        <p className="cta-body">
          Custom sportswear crafted for champions. From concept to delivery — we
          handle every detail so your team can focus on winning.
        </p>

        {/* Stats row */}
        <div className="cta-stats">
          <div className="cta-stat">
            <span className="cta-stat-num">500+</span>
            <span className="cta-stat-label">Teams Outfitted</span>
          </div>
          <div className="cta-stat-divider" />
          <div className="cta-stat">
            <span className="cta-stat-num">15+</span>
            <span className="cta-stat-label">Years of Craft</span>
          </div>
          <div className="cta-stat-divider" />
          <div className="cta-stat">
            <span className="cta-stat-num">30+</span>
            <span className="cta-stat-label">Sports Covered</span>
          </div>
        </div>

        {/* CTA buttons */}
        <div className="cta-actions">
          <Link to="/clothing-contact" className="cta-btn cta-btn--primary">
            <span>Get Started</span>
            <svg
              className="cta-btn-icon"
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
            >
              <path
                d="M4 9H14M10 5L14 9L10 13"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          <Link to="/clothing-contact" className="cta-btn cta-btn--ghost">
            <span>View Portfolio</span>
          </Link>
        </div>

        {/* Trust line */}
      </div>
    </section>
  );
}
