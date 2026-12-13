import React, { useState } from "react";

const WebsiteLoaders = () => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);

  const handleOptionClick = (option) => {
    setSelectedOption(option);
    setIsLoading(true);
    setLoadingProgress(0);

    const interval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return Math.min(prev + Math.random() * 8 + 4, 100);
      });
    }, 100);

    setTimeout(() => {
      clearInterval(interval);
      setLoadingProgress(100);
      setTimeout(() => {
        window.location.href = option === "Clothing" ? "/clothing" : "/home";
      }, 800);
    }, 2200);
  };

  const features = [
    {
      title: "PREMIUM QUALITY",
      sub: "Built for Performance",
    },
    {
      title: "CUSTOM DESIGN",
      sub: "Your Vision, Our Craft",
    },
    {
      title: "FAST & RELIABLE",
      sub: "Worldwide Shipping",
    },
    {
      title: "EXPERT SUPPORT",
      sub: "Always Here to Help",
    },
  ];

  return (
    <div className="wl-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow+Condensed:wght@300;400;600;700&family=Barlow:wght@300;400;500&display=swap');

        .wl-root {
          position: fixed; top: 0; left: 0; width: 100%; height: 100vh;
          display: flex; flex-direction: column;
          font-family: 'Barlow Condensed', sans-serif;
          overflow: hidden; background: #0a0a0a;
          box-sizing: border-box;
        }
        .wl-root *, .wl-root *::before, .wl-root *::after {
          box-sizing: border-box;
        }

        /* Hide site navbar when loader is active */
        header, nav, .navbar, .site-header, #shopify-section-header,
        [class*="header"], [class*="nav-bar"] {
          display: none !important;
        }

        /* BACKGROUND */
        .wl-bg-image {
          position: absolute; inset: 0;
          background: url('/assets/img/mainhome.png') center/cover no-repeat;
          z-index: 0;
        }
        .wl-bg-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(
            to bottom,
            rgba(0,0,0,0.65) 0%,
            rgba(0,0,0,0.45) 40%,
            rgba(0,0,0,0.85) 100%
          );
          z-index: 1;
        }

        /* CONTENT WRAP */
        .wl-content-wrap {
          position: relative; z-index: 2;
          display: flex; flex-direction: column;
          height: 100vh; width: 100%;
        }

        /* HERO AREA */
        .wl-hero {
          flex: 1;
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          padding: 1rem;
          text-align: center;
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
        }

        /* LOGO & BRAND */
        .wl-brand-name-block {
          display: flex; flex-direction: column; align-items: center;
          margin-bottom: 0.5rem;
          opacity: 0; animation: wlFadeDown 0.6s ease forwards;
        }
        .wl-logo-img {
          width: 82px; height: auto; object-fit: contain;
          margin-bottom: 4px;
        }
        .wl-brand-name {
          font-family: 'Bebas Neue', sans-serif !important;
          font-size: 2rem !important;
          color: #fff !important;
          letter-spacing: 6px;
          line-height: 1;
          font-weight: 400 !important;
        }
        .wl-brand-sub {
          font-family: 'Barlow Condensed', sans-serif !important;
          font-size: 0.85rem !important;
          color: rgba(255,255,255,0.6) !important;
          letter-spacing: 4px;
          font-weight: 400;
          text-transform: uppercase;
          margin-top: 1px;
        }
        .wl-brand-divider {
          width: 120px; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          margin-top: 4px;
        }

        /* HEADINGS */
        .wl-welcome-tag {
          font-size: 0.75rem !important;
          color: #e11d48 !important;  
          font-weight: 600;
          text-transform: uppercase; 
          margin-bottom: 2px;
          letter-spacing: 3px;
          opacity: 0; animation: wlFadeDown 0.6s ease forwards 0.1s;
        }
        .wl-main-heading {
          font-family: 'Bebas Neue', sans-serif !important;
          font-size: clamp(1.8rem, 4vw, 2.6rem) !important;
          color: #fff !important; 
          line-height: 1 !important;
          letter-spacing: 1px; 
          font-weight: 400 !important;
          opacity: 0; animation: wlFadeDown 0.6s ease forwards 0.2s;
        }

        .wl-red-divider {
          width: 50px; height: 2px;
          background: linear-gradient(90deg, #e11d48, #f43f5e);
          margin: 0.6rem auto;
          border-radius: 2px; position: relative;
          opacity: 0; animation: wlFadeUp 0.6s ease forwards 0.3s;
        }

        /* CARDS GRID */
        .wl-cards-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
          max-width: 680px;
          width: 100%;
          margin-top: 0.5rem;
          opacity: 0; animation: wlFadeUp 0.6s ease forwards 0.4s;
        }

        /* CATEGORY CARD */
        .wl-category-card {
          position: relative;
          background: rgba(255, 255, 255, 0.02);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.06);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          border-radius: 12px;
          padding: 1.2rem 1rem;
          cursor: pointer;
          overflow: hidden;
          transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          justify-content: center;
          min-height: 180px;
        }
        .wl-category-card:hover {
          transform: translateY(-4px);
          border-color: rgba(225,29,72,0.4);
          box-shadow: 0 12px 40px rgba(0,0,0,0.5), 0 0 20px rgba(225,29,72,0.1);
        }

        /* CARD IMAGES */
        .wl-card-bg {
          position: absolute; inset: 0;
          background-size: cover; background-position: center;
          border-radius: inherit; opacity: 0.15;
          transition: opacity 0.3s ease; z-index: 0;
        }
        .wl-card-clothing .wl-card-bg { background-image: url('/assets/img/clothing-bg.png'); }
        .wl-card-moto .wl-card-bg { background-image: url('/assets/img/moto-bg.png'); }
        .wl-category-card:hover .wl-card-bg { opacity: 0.28; }

        .wl-card-bg-overlay {
          position: absolute; inset: 0; border-radius: inherit;
          background: linear-gradient(to bottom, rgba(5,5,5,0.3) 0%, rgba(5,5,5,0.6) 100%);
          z-index: 1;
        }

        .wl-card-number, .wl-icon-ring, .wl-card-title, .wl-card-desc, .wl-explore-btn {
          position: relative; z-index: 2;
        }

        .wl-card-number {
          position: absolute; top: 0.5rem; right: 0.7rem;
          font-family: 'Bebas Neue', sans-serif !important;
          font-size: 1.2rem !important; color: rgba(255,255,255,0.05) !important;
        }

        /* ICON RING */
        .wl-icon-ring {
          width: 56px; height: 56px;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 0.6rem;
        }
        .wl-icon-ring::before {
          content: ''; position: absolute; width: 56px; height: 56px;
          border-radius: 50%; border: 1.5px solid rgba(225,29,72,0.3);
          animation: wlSpin 12s linear infinite;
        }
        .wl-icon-ring::after {
          content: ''; position: absolute; width: 46px; height: 46px;
          border-radius: 50%; background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
        }
        .wl-icon-inner {
          position: relative; z-index: 2;
          width: 38px; height: 38px; border-radius: 50%;
          background: rgba(255,255,255,0.95);
          display: flex; align-items: center; justify-content: center;
        }
        .wl-icon-inner img { width: 22px; height: 22px; object-fit: contain; }

        /* CARD CONTENT */
        .wl-card-title {
          font-family: 'Bebas Neue', sans-serif !important;
          font-size: 1.4rem !important; color: #fff !important;
          letter-spacing: 1px; margin: 0 0 0.2rem 0 !important;
        }
        .wl-card-desc {
          font-family: 'Barlow', sans-serif !important;
          font-size: 0.8rem !important; color: rgba(255,255,255,0.7) !important;
          font-weight: 300 !important; margin: 0 0 0.8rem 0 !important;
          line-height: 1.3;
        }

        /* BUTTONS */
        .wl-explore-btn {
          display: inline-flex; align-items: center; gap: 4px;
          background: transparent; border: 1px solid rgba(255,255,255,0.2);
          border-radius: 30px; color: #fff !important;
          font-size: 0.7rem !important; font-weight: 600; letter-spacing: 1px;
          padding: 0.35rem 0.8rem; cursor: pointer; transition: all 0.3s;
        }
        .wl-category-card:hover .wl-explore-btn {
          background: #e11d48; border-color: #e11d48;
          box-shadow: 0 4px 12px rgba(225,29,72,0.3);
        }
        .wl-btn-arrow { display: flex; align-items: center; transition: transform 0.2s; }
        .wl-category-card:hover .wl-btn-arrow { transform: translateX(3px); }

        /* FEATURES BAR */
        .wl-features-bar {
          display: flex; align-items: center; justify-content: space-around;
          background: rgba(5,5,5,0.85); backdrop-filter: blur(12px);
          border-top: 1px solid rgba(255,255,255,0.05);
          padding: 0.8rem 1rem; flex-shrink: 0;
          opacity: 0; animation: wlFadeUp 0.6s ease forwards 0.5s;
        }
        .wl-feature-item {
          display: flex; align-items: center; gap: 0.5rem;
          flex: 1; min-width: 0; justify-content: center;
        }
        .wl-feature-text { text-align: left; }
        .wl-feature-title {
          font-size: 0.75rem !important; font-weight: 700; letter-spacing: 1px;
          color: #fff !important; text-transform: uppercase;
        }
        .wl-feature-sub {
          font-family: 'Barlow', sans-serif !important;
          font-size: 0.65rem !important; color: rgba(255,255,255,0.5) !important;
        }

        /* LOADING SCREEN */
        .wl-loading-screen {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          height: 100%; gap: 1rem; padding: 2rem;
        }
        .wl-loading-label {
          font-size: 0.85rem !important; color: rgba(255,255,255,0.6) !important;
          letter-spacing: 3px; text-transform: uppercase;
        }
        .wl-progress-pct {
          font-family: 'Bebas Neue', sans-serif !important;
          font-size: 3rem !important; color: #fff !important; line-height: 1;
        }
        .wl-progress-track {
          width: 240px; height: 3px; background: rgba(255,255,255,0.1);
          border-radius: 2px; overflow: hidden;
        }
        .wl-progress-fill {
          height: 100%; background: linear-gradient(90deg, #e11d48, #f43f5e);
          transition: width 0.2s ease;
        }
        .wl-loading-status {
          font-family: 'Barlow', sans-serif !important;
          font-size: 0.75rem !important; color: rgba(255,255,255,0.4) !important;
          letter-spacing: 0.5px; text-transform: uppercase;
        }
        .wl-dots { display: flex; gap: 0.35rem; }
        .wl-dot {
          width: 5px; height: 5px; border-radius: 50%; background: #e11d48;
          animation: wlDotPulse 1.2s infinite ease-in-out;
        }
        .wl-dot:nth-child(2) { animation-delay: 0.15s; }
        .wl-dot:nth-child(3) { animation-delay: 0.3s; }

        /* ANIMATIONS */
        @keyframes wlFadeDown { from { opacity:0; transform:translateY(-12px); } to { opacity:1; transform:none; } }
        @keyframes wlFadeUp   { from { opacity:0; transform:translateY(12px);  } to { opacity:1; transform:none; } }
        @keyframes wlSpin     { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
        @keyframes wlDotPulse { 0%,80%,100%{opacity:.3;transform:scale(1);} 40%{opacity:1;transform:scale(1.3);} }

        /* RESPONSIVE MEDIA QUERIES */
        @media (max-width: 640px) {
          .wl-cards-grid {
            grid-template-columns: 1fr;
            max-width: 290px;
            gap: 0.8rem;
          }
          .wl-category-card {
            min-height: 140px;
            padding: 1rem;
          }
          .wl-brand-name { font-size: 1.7rem !important; }
          .wl-main-heading { font-size: 1.8rem !important; }
          
          /* Features footer mobile shift */
          .wl-features-bar {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 0.6rem;
            padding: 0.8rem;
          }
          .wl-feature-item {
            justify-content: flex-start;
            padding-left: 10px;
          }
        }

        @media (max-height: 600px) and (orientation: landscape) {
          .wl-hero { padding: 0.5rem; justify-content: flex-start; overflow-y: auto; }
          .wl-cards-grid { grid-template-columns: repeat(2, 1fr); max-width: 550px; }
          .wl-features-bar { display: none; } /* Hide on very small landscape viewports to avoid crowding */
        }
      `}</style>

      {/* Background Layer */}
      <div className="wl-bg-image" />
      <div className="wl-bg-overlay" />

      {/* Content Wrapper */}
      <div className="wl-content-wrap">
        {!isLoading ? (
          <>
            <div className="wl-hero">
              {/* Brand Header */}
              <div className="wl-brand-name-block">
                <img
                  src="/assets/img/logo.png"
                  alt="Blitzly Sports"
                  className="wl-logo-img"
                  onError={(e) => { e.target.style.display = "none"; }}
                />
                <div className="wl-brand-name">BLITZLY</div>
                <div className="wl-brand-sub">SPORTS</div>
                <div className="wl-brand-divider" />
              </div>

              {/* Taglines */}
              <div className="wl-welcome-tag">Welcome to Blitzly Sports</div>
              <div className="wl-main-heading">SELECT YOUR CATEGORY</div>
              <div className="wl-red-divider" />

              {/* Cards Grid */}
              <div className="wl-cards-grid">
                {/* Category 01: Clothing */}
                <div className="wl-category-card wl-card-clothing" onClick={() => handleOptionClick("Clothing")}>
                  <div className="wl-card-bg" />
                  <div className="wl-card-bg-overlay" />
                  <div className="wl-card-number">01</div>
                  
                  <div className="wl-icon-ring">
                    <div className="wl-icon-inner">
                      <img src="/assets/img/tshirt.png" alt="Clothing" />
                    </div>
                  </div>
                  
                  <div className="wl-card-title">CLOTHING</div>
                  <div className="wl-card-desc">Custom Sportswear & Fashion</div>
                  
                  <button className="wl-explore-btn">
                    EXPLORE
                    <span className="wl-btn-arrow">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                      </svg>
                    </span>
                  </button>
                </div>

                {/* Category 02: Moto Riding */}
                <div className="wl-category-card wl-card-moto" onClick={() => handleOptionClick("MotoRiding")}>
                  <div className="wl-card-bg" />
                  <div className="wl-card-bg-overlay" />
                  <div className="wl-card-number">02</div>
                  
                  <div className="wl-icon-ring">
                    <div className="wl-icon-inner">
                      <img src="/assets/img/racing-helmet.png" alt="Moto Riding" />
                    </div>
                  </div>
                  
                  <div className="wl-card-title">MOTO RIDING</div>
                  <div className="wl-card-desc">Professional Riding Gears</div>
                  
                  <button className="wl-explore-btn">
                    EXPLORE
                    <span className="wl-btn-arrow">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                      </svg>
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Features Info Footer */}
            <div className="wl-features-bar">
              {features.map((f, i) => (
                <div className="wl-feature-item" key={i}>
                  <div className="wl-feature-text">
                    <div className="wl-feature-title">{f.title}</div>
                    <div className="wl-feature-sub">{f.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          /* Loading State Interface */
          <div className="wl-loading-screen">
            <img
              src="/assets/img/logo.png"
              alt="Blitzly Sports"
              style={{ width: '100px', height: 'auto' }}
              onError={(e) => { e.target.style.display = "none"; }}
            />
            <div className="wl-loading-label">
              Loading {selectedOption === "Clothing" ? "Clothing" : "Moto Riding"}
            </div>
            <div className="wl-progress-pct">{Math.round(loadingProgress)}%</div>
            <div className="wl-progress-track">
              <div className="wl-progress-fill" style={{ width: `${loadingProgress}%` }} />
            </div>
            <div className="wl-loading-status">
              {loadingProgress < 25 ? "Initializing..." :
               loadingProgress < 60 ? "Loading Premium Assets..." :
               loadingProgress < 90 ? "Preparing Collections..." : "Ready!"}
            </div>
            <div className="wl-dots">
              <div className="wl-dot" /><div className="wl-dot" /><div className="wl-dot" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebsiteLoaders;