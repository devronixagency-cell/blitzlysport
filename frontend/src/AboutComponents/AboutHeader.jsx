import React from "react";
import { useNavigate } from "react-router-dom";
import "./AboutHeader.css";

const AboutHeader = () => {
  const navigate = useNavigate();
  const stats = [
    { number: "MOTO", label: "RIDING GEAR" },
    { number: "TEAM", label: "SPORTSWEAR" },
    { number: "CUSTOM", label: "PRINT & EMBROIDERY" },
    { number: "B2B", label: "TEAM / BRAND ORDERS" },
  ];

  return (
    <section className="ps-modern-section">
      {/* Background Decorative Element */}
      <div className="ps-bg-accent">BLITZLY</div>

      <div className="ps-container">
        <div className="ps-layout-wrapper">
          {/* LEFT: Stats Floating Grid */}
          <div className="ps-stats-side">
            <div className="ps-stats-card-grid">
              {stats.map((stat, index) => (
                <div key={index} className="ps-stat-card">
                  <span className="ps-stat-num">{stat.number}</span>
                  <span className="ps-stat-txt">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Sophisticated Text Content */}
          <div className="ps-info-side">
            <div className="ps-header-box">
              <div className="ps-line-decorator"></div>
              <span className="ps-sub">OUR EVOLUTION</span>
            </div>

            <h2 className="ps-main-title">
              GEAR FOR THE <br />
              <span className="ps-outline-text">RIDE. BUILT FOR</span> <br />
              THE TEAM.
            </h2>

            <p className="ps-lead-para">
              Blitzly Sports develops motorcycle gear and performance
              sportswear for riders, teams, clubs, and brands. We help turn a
              product brief into a considered manufacturing conversation.
            </p>

            <div className="ps-detail-grid">
              <div className="ps-detail-item">
                <strong>PRODUCT RANGE</strong>
                <p>Riding gear, teamwear, and training apparel.</p>
              </div>
              <div className="ps-detail-item">
                <strong>PROJECT SUPPORT</strong>
                <p>Discuss colors, branding, quantities, and specifications.</p>
              </div>
            </div>

            <button className="ps-explore-btn" onClick={() => navigate("/contact")}>
              <span>DISCUSS A PROJECT</span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutHeader;