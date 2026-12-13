import React from "react";
import "./BrandStory.css";

const BrandStory = () => {
  const stats = [
    { num: "MOTO", label: "RIDING GEAR" },
    { num: "TEAM", label: "CUSTOM SPORTSWEAR" },
    { num: "ARTWORK", label: "COLOR & BRANDING OPTIONS" },
    { num: "B2B", label: "TEAM & BRAND ORDERS" },
  ];

  return (
    <section className="ap-section">
      <div className="ap-container">
        <div className="ap-main-grid">
          {/* LEFT CONTENT */}
          <div className="ap-content">
            <span className="ap-eyebrow">OUR STORY</span>
            <h2 className="ap-title">
              ABOUT <span className="ap-brand">BLITZLY SPORTS</span>
            </h2>

            <p className="ap-description">
              Blitzly Sports works with riders, teams, clubs, and brands on
              motorcycle gear and custom sportswear. From category and material
              discussions to colors, artwork, and finishing, each project starts
              with the customer&apos;s brief.
            </p>

            <div className="ap-stats-grid">
              {stats.map((item, index) => (
                <div key={index} className="ap-stat-item">
                  <h3 className="ap-stat-num">{item.num}</h3>
                  <p className="ap-stat-label">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT IMAGE SIDE WITH ANIMATED SYMBOL */}
          <div className="ap-image-side">
            {/* Animated Background Symbol */}
            <div className="ap-bg-symbol">
              <svg
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M50 10L55 45L90 50L55 55L50 90L45 55L10 50L45 45L50 10Z"
                  stroke="rgba(215, 25, 37, 0.15)"
                  strokeWidth="1"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="30"
                  stroke="rgba(215, 25, 37, 0.1)"
                  strokeWidth="0.5"
                  strokeDasharray="5 5"
                />
              </svg>
            </div>

            <div className="ap-img-container">
              <img
                src="/assets/img/gallery/meeting2.png"
                alt="Blitzly Sports Factory"
                className="ap-hero-img"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BrandStory;