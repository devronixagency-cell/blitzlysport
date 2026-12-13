import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const ClothingAboutSection = () => {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hoveredImg, setHoveredImg] = useState(null);
  const [btnHovered, setBtnHovered] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.08 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&display=swap');

        *, *::before, *::after {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
          -webkit-font-smoothing: antialiased;
        }

        .cabs-root {
          font-family: 'Syne', sans-serif;
          background: #ffffff;
          color: #0a0a0a;
        }

        /* ── Section ── */
        .cabs-section {
          background: #ffffff;
          padding: 100px 24px;
          position: relative;
          overflow: hidden;
        }

        /* subtle grain texture */
        .cabs-section::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E");
          pointer-events: none;
          z-index: 0;
        }

        .cabs-container {
          max-width: 1320px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }

        /* ── Grid ── */
        .cabs-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 72px;
          align-items: center;
        }

        /* ── Images side ── */
        .cabs-images {
          position: relative;
        }

        .cabs-img-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 16px;
        }

        .cabs-img-box {
          position: relative;
          overflow: hidden;
          border-radius: 4px;
          cursor: pointer;
          background: #f0f0f0;
        }

        .cabs-img-box::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(160deg, transparent 50%, rgba(0,0,0,0.18) 100%);
          z-index: 1;
          transition: opacity 0.4s ease;
        }

        .cabs-img-box:hover::after {
          opacity: 0.6;
        }

        .cabs-img-sq {
          aspect-ratio: 1 / 1;
        }

        .cabs-img-wide {
          aspect-ratio: 16 / 7;
        }

        .cabs-img-box img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          transition: transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }

        
        /* Number tag on images */
        .cabs-img-tag {
          position: absolute;
          bottom: 12px;
          left: 12px;
          z-index: 2;
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #fff;
          background: rgba(0,0,0,0.55);
          padding: 4px 10px;
          border-radius: 2px;
          backdrop-filter: blur(6px);
        }

        /* Decorative side accent */
        .cabs-side-accent {
          position: absolute;
          top: 0;
          left: -28px;
          width: 3px;
          height: 100%;
          background: linear-gradient(180deg, #0a0a0a 0%, transparent 100%);
          border-radius: 2px;
          opacity: 0.15;
        }

        /* ── Content card ── */
        .cabs-card {
          position: relative;
          padding: 56px 52px;
          background: #0a0a0a;
          border-radius: 6px;
          overflow: hidden;
        }

        /* big decorative letter */
        .cabs-deco-letter {
          position: absolute;
          top: -24px;
          right: -12px;
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: clamp(100px, 14vw, 180px);
          color: white;
          line-height: 1;
          pointer-events: none;
          user-select: none;
          letter-spacing: -4px;
          opacity: 0.5;
        }

        .cabs-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 3px;
          text-transform: uppercase;
          color: #ffffff;
          margin-bottom: 28px;
        }

        .cabs-eyebrow-line {
          display: inline-block;
          width: 32px;
          height: 2px;
          background: #fff;
          border-radius: 2px;
          flex-shrink: 0;
        }

        .cabs-title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(32px, 4vw, 52px);
          font-weight: 800;
          line-height: 1.1;
          color: #ffffff;
          margin-bottom: 24px;
          letter-spacing: -1px;
        }

        .cabs-title em {
          font-style: normal;
          -webkit-text-stroke: 1px #ffffff;
          color: transparent;
        }

        .cabs-para {
          font-family: 'Syne', sans-serif;
          font-size: clamp(14px, 1.5vw, 16px);
          font-weight: 400;
          line-height: 1.85;
          color: #a0a0a0;
          margin-bottom: 40px;
          max-width: 460px;
        }

        /* ── Button ── */
        .cabs-btn-wrap {
          display: inline-block;
        }

        .cabs-btn {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          padding: 15px 28px 15px 20px;
          background: #ffffff;
          color: #0a0a0a;
          border: none;
          border-radius: 3px;
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          cursor: pointer;
          text-decoration: none;
          transition: background 0.25s, color 0.25s, transform 0.25s;
          position: relative;
          overflow: hidden;
        }

        .cabs-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: #0a0a0a;
          transform: translateX(-101%);
          transition: transform 0.35s cubic-bezier(0.77,0,0.18,1);
          z-index: 0;
        }

        .cabs-btn:hover::before {
          transform: translateX(0);
        }

        .cabs-btn:hover {
          color: #ffffff;
          outline: 1px solid #ffffff;
        }

        .cabs-btn span,
        .cabs-btn-icon {
          position: relative;
          z-index: 1;
        }

        .cabs-btn-icon {
          width: 32px;
          height: 32px;
          background: #0a0a0a;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.25s, transform 0.3s;
          flex-shrink: 0;
        }

        .cabs-btn:hover .cabs-btn-icon {
          background: #ffffff;
          transform: rotate(45deg);
        }

        .cabs-btn:hover .cabs-btn-icon svg {
          stroke: #0a0a0a;
        }

        .cabs-btn-icon svg {
          stroke: #ffffff;
          transition: stroke 0.25s;
        }

        /* ── Stats ── */
        .cabs-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0;
          margin-top: 48px;
          border-top: 1px solid rgba(255,255,255,0.1);
          padding-top: 32px;
        }

        .cabs-stat {
          padding-right: 24px;
          border-right: 1px solid rgba(255,255,255,0.08);
        }

        .cabs-stat:last-child {
          border-right: none;
          padding-left: 24px;
          padding-right: 0;
        }

        .cabs-stat:nth-child(2) {
          padding-left: 24px;
        }

        .cabs-stat-num {
          font-family: 'Syne', sans-serif;
          font-size: clamp(26px, 3vw, 36px);
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -1px;
          line-height: 1;
          margin-bottom: 6px;
        }

        .cabs-stat-label {
          font-family: 'Syne', sans-serif;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #555;
        }

        /* ── Animations ── */
        .cabs-fade-up {
          transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.9s ease;
          opacity: 0;
          transform: translateY(50px);
        }

        .cabs-fade-up.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .cabs-fade-right {
          transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.9s ease;
          opacity: 0;
          transform: translateX(60px);
        }

        .cabs-fade-right.visible {
          opacity: 1;
          transform: translateX(0);
        }

        .delay-1 { transition-delay: 0.1s; }
        .delay-2 { transition-delay: 0.2s; }
        .delay-3 { transition-delay: 0.35s; }
        .delay-4 { transition-delay: 0.5s; }
        .delay-5 { transition-delay: 0.65s; }
        .delay-6 { transition-delay: 0.8s; }
        .delay-7 { transition-delay: 0.95s; }

        /* ── Section header (above grid) ── */
        .cabs-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 64px;
          border-bottom: 1px solid #e8e8e8;
          padding-bottom: 32px;
        }

        .cabs-header-label {
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 3px;
          text-transform: uppercase;
          color: #888;
        }

        .cabs-header-title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(38px, 5.5vw, 72px);
          font-weight: 800;
          letter-spacing: -2px;
          line-height: 1;
          color: #0a0a0a;
        }

        .cabs-header-note {
          font-family: 'Syne', sans-serif;
          font-size: 13px;
          font-weight: 500;
          color: #999;
          max-width: 220px;
          line-height: 1.6;
          text-align: right;
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 1199px) {
          .cabs-section { padding: 80px 24px; }
          .cabs-grid { gap: 48px; }
          .cabs-card { padding: 44px 40px; }
        }

        @media (max-width: 991px) {
          .cabs-grid {
            grid-template-columns: 1fr;
            gap: 40px;
          }
          .cabs-header { flex-direction: column; align-items: flex-start; gap: 12px; }
          .cabs-header-note { text-align: left; }
          .cabs-side-accent { display: none; }
          .cabs-fade-right {
            transform: translateY(50px);
          }
          .cabs-fade-right.visible {
            transform: translateY(0);
          }
        }

        @media (max-width: 767px) {
          .cabs-section { padding: 64px 20px; }
          .cabs-header { margin-bottom: 40px; padding-bottom: 24px; }
          .cabs-header-title { font-size: clamp(32px, 9vw, 52px); }
          .cabs-card { padding: 36px 28px; }
          .cabs-deco-letter { font-size: 110px; }
          .cabs-stats { grid-template-columns: repeat(3, 1fr); gap: 0; }
        }

        @media (max-width: 575px) {
          .cabs-section { padding: 52px 16px; }
          .cabs-img-grid { gap: 10px; margin-bottom: 10px; }
          .cabs-card { padding: 28px 22px; border-radius: 4px; }
          .cabs-title { font-size: 28px; }
          .cabs-btn { width: 100%; justify-content: center; }
          .cabs-stats {
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            border-top: none;
            padding-top: 24px;
          }
          .cabs-stat { border-right: none; padding: 0; }
          .cabs-stat:last-child { padding-left: 0; }
          .cabs-stat:nth-child(2) { padding-left: 0; }
          .cabs-header { margin-bottom: 32px; }
        }

        @media (max-width: 400px) {
          .cabs-section { padding: 40px 14px; }
          .cabs-card { padding: 22px 18px; }
          .cabs-title { font-size: 24px; }
          .cabs-para { font-size: 13px; }
          .cabs-stats { grid-template-columns: 1fr 1fr; }
        }

        /* XL / XXL / XXXL */
        @media (min-width: 1400px) {
          .cabs-container { max-width: 1440px; }
          .cabs-grid { gap: 96px; }
        }
        @media (min-width: 1800px) {
          .cabs-container { max-width: 1700px; }
          .cabs-section { padding: 120px 48px; }
          .cabs-grid { gap: 120px; }
        }
        @media (min-width: 2200px) {
          .cabs-container { max-width: 2000px; }
          .cabs-section { padding: 140px 64px; }
        }

        /* Reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .cabs-fade-up, .cabs-fade-right {
            transition: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>

      <div className="cabs-root">
        <section ref={sectionRef} className="cabs-section">
          <div className="cabs-container">
            {/* Section Header */}
            <div
              className={`cabs-header cabs-fade-up ${isVisible ? "visible" : ""} delay-1`}
            >
              <div>
                <p className="cabs-header-label">About the brand</p>
                <h2 className="cabs-header-title">BLITZLY</h2>
              </div>
              <p className="cabs-header-note">
                Motorcycle gear engineered for those who ride with purpose.
              </p>
            </div>

            <div className="cabs-grid">
              {/* Images */}
              <div className="cabs-images">
                <div className="cabs-side-accent" />

                <div className="cabs-img-grid">
                  <div
                    className={`cabs-img-box cabs-img-sq cabs-fade-up ${isVisible ? "visible" : ""} delay-2`}
                    onMouseEnter={() => setHoveredImg(1)}
                    onMouseLeave={() => setHoveredImg(null)}
                  >
                    <img
                      src="/assets/img/tracks.jpg"
                      alt="Premium Motorcycle Jacket"
                      loading="lazy"
                    />
                    <span className="cabs-img-tag">01 — Tracks</span>
                  </div>

                  <div
                    className={`cabs-img-box cabs-img-sq cabs-fade-up ${isVisible ? "visible" : ""} delay-3`}
                    onMouseEnter={() => setHoveredImg(2)}
                    onMouseLeave={() => setHoveredImg(null)}
                  >
                    <img
                      src="/assets/img/sweat.jpg"
                      alt="Riding Gloves"
                      loading="lazy"
                    />
                    <span className="cabs-img-tag">02 — Sweat</span>
                  </div>
                </div>

                <div
                  className={`cabs-img-box cabs-img-wide cabs-fade-up ${isVisible ? "visible" : ""} delay-4`}
                  onMouseEnter={() => setHoveredImg(3)}
                  onMouseLeave={() => setHoveredImg(null)}
                >
                  <img
                    src="/assets/img/newl.jpg"
                    alt="Complete Motorcycle Gear"
                    loading="lazy"
                  />
                  <span className="cabs-img-tag">03 — Leather</span>
                </div>
              </div>

              {/* Content Card */}
              <div
                className={`cabs-fade-right ${isVisible ? "visible" : ""} delay-3`}
              >
                <div className="cabs-card">
                  <div className="cabs-deco-letter">B</div>

                  <div className="cabs-eyebrow">
                    <span className="cabs-eyebrow-line" />
                    Premium Clothing Collection
                  </div>

                  <h3 className="cabs-title">
                    Why People
                    <br />
                    Choose <em>BLITZLY?</em>
                  </h3>

                  <p className="cabs-para">
                    Since 2020, BLITZLY has been the trusted choice for
                    motorcycle enthusiasts worldwide. We specialize in premium
                    riding suits, protective gloves, and cutting-edge gear
                    designed for safety, comfort, and style. Every product is
                    crafted with precision and tested by professionals to ensure
                    maximum protection on every ride.
                  </p>

                  <div className="cabs-btn-wrap">
                    <Link
                      to="/clothing-shop"
                      style={{ textDecoration: "none" }}
                    >
                      <button
                        className="cabs-btn"
                        onMouseEnter={() => setBtnHovered(true)}
                        onMouseLeave={() => setBtnHovered(false)}
                        aria-label="Explore our Collection"
                      >
                        <div className="cabs-btn-icon">
                          <svg
                            width="14"
                            height="14"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2.5}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M7 17L17 7M17 7H7M17 7V17" />
                          </svg>
                        </div>
                        <span>Explore Collection</span>
                      </button>
                    </Link>
                  </div>

                  <div className="cabs-stats">
                    <div className="cabs-stat">
                      <div className="cabs-stat-num">100%</div>
                      <div className="cabs-stat-label">Client Satisfaction</div>
                    </div>
                    <div className="cabs-stat">
                      <div className="cabs-stat-num">4.9★</div>
                      <div className="cabs-stat-label">Avg Rating</div>
                    </div>
                    <div className="cabs-stat">
                      <div className="cabs-stat-num">5 Yrs</div>
                      <div className="cabs-stat-label">Of Excellence</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default ClothingAboutSection;
