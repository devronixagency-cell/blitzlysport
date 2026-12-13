import React, { useState } from "react";
import { FaCogs, FaShieldAlt, FaHandshake } from "react-icons/fa";
import "./CorporatePillars.css";

const CorporatePillars = () => {
  const [activePillar, setActivePillar] = useState(0);

  const pillars = [
    {
      id: "prod",
      icon: <FaCogs />,
      title: "Brief-led Manufacturing",
      tagline: "START WITH THE REQUIREMENT",
      text: "We begin by understanding the product, intended use, quantity, sizing, artwork, and finish a project calls for. These details help shape a clear manufacturing brief.",
    },
    {
      id: "qual",
      icon: <FaShieldAlt />,
      title: "Quality Checkpoints",
      tagline: "REVIEW AT KEY STAGES",
      text: "Materials, artwork, construction, and finishing requirements can be reviewed against the agreed brief during the production process.",
    },
    {
      id: "ethic",
      icon: <FaHandshake />,
      title: "Custom Finishing",
      tagline: "BRANDING THAT FITS YOUR BRIEF",
      text: "Depending on the product and project, discuss options such as sublimation printing, embroidery, screen printing, colors, and branded details with our team.",
    },
  ];

  return (
    <section className="blitz-pillars-section">
      <div className="blitz-pillars-container">
        <div className="blitz-pillars-layout">
          
          {/* LEFT SIDE: Static Brand Intro & Sticky Navigation */}
          <div className="blitz-left-panel">
            <div className="blitz-sticky-content">
              <span className="blitz-eyebrow">HOW WE WORK</span>
              <h2 className="blitz-section-title">
                FROM BRIEF <br />TO PRODUCT
              </h2>
              <p className="blitz-section-desc">
                A practical process for aligning product requirements,
                customization, and manufacturing details before an order moves
                forward.
              </p>
              
              {/* Interactive Indicator Tabs */}
              <div className="blitz-pillar-tabs">
                {pillars.map((item, index) => (
                  <button
                    key={`tab-${item.id}`}
                    className={`blitz-tab-btn ${activePillar === index ? "is-active" : ""}`}
                    onClick={() => setActivePillar(index)}
                  >
                    <span className="blitz-tab-num">0{index + 1}</span>
                    <span className="blitz-tab-title">{item.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Clean Structural Content Cards */}
          <div className="blitz-right-panel">
            <div className="blitz-cards-stack">
              {pillars.map((item, index) => (
                <div 
                  key={item.id} 
                  className={`blitz-pillar-card ${activePillar === index ? "is-highlighted" : ""}`}
                  onMouseEnter={() => setActivePillar(index)}
                >
                  <div className="blitz-card-header">
                    <span className="blitz-card-index">/ 0{index + 1}</span>
                    <div className="blitz-card-icon">{item.icon}</div>
                  </div>
                  
                  <div className="blitz-card-body">
                    <span className="blitz-card-tagline">{item.tagline}</span>
                    <h3 className="blitz-card-title">{item.title}</h3>
                    <p className="blitz-card-text">{item.text}</p>
                  </div>
                  
                  <div className="blitz-card-border-draw"></div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default CorporatePillars;