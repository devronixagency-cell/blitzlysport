import React from "react";
import { FaCheck, FaClipboardList, FaClock } from "react-icons/fa";
import "./QualityStandards.css";

const QualityStandards = () => {
  const processSteps = [
    "Brief and specification review",
    "Material selection",
    "Cutting and decoration",
    "Assembly and finishing",
    "In-line and final inspection",
    "Packing and dispatch review",
  ];

  return (
    <section className="blitz-quality-section">
      <div className="blitz-quality-container">
        
        {/* UPPER ROW: Structural Title & Executive Overview */}
        <div className="blitz-quality-header-grid">
          <div className="blitz-quality-title-col">
            <span className="blitz-quality-eyebrow">QUALITY MANAGEMENT</span>
            <h2 className="blitz-quality-main-title">
              BUILT TO A <br />
              <span className="blitz-quality-light-text">HIGHER</span> STANDARD
            </h2>
          </div>

          <div className="blitz-quality-intro-col">
            <p className="blitz-quality-lead-desc">
              Quality expectations are discussed against the approved project
              brief, including materials, sizing, artwork, construction, and
              finishing requirements.
            </p>
            <p className="blitz-quality-sub-desc">
              The production journey can include checks at key stages, from
              material preparation and decoration through assembly, final
              inspection, and packing.
            </p>
          </div>
        </div>

        {/* LOWER ROW: Multi-Column Performance Architecture Grid */}
        <div className="blitz-quality-body-grid">
          
          {/* COLUMN 1: SPECIFICATION REVIEW */}
          <div className="blitz-quality-panel blitz-certification-panel">
            <div className="blitz-panel-tag">PROJECT BRIEF</div>
            <div className="blitz-badge-block">
              <div className="blitz-badge-icon-wrapper">
                <FaClipboardList className="blitz-icon-medal" />
              </div>
              <h3 className="blitz-badge-title">Specifications</h3>
              <p className="blitz-badge-subtitle">AGREED BEFORE PRODUCTION</p>
            </div>
            <p className="blitz-panel-narrative">
              Confirm the product type, quantity, size breakdown, artwork, and
              finish so the manufacturing team can review the scope clearly.
            </p>
          </div>

          {/* COLUMN 2: TECHNICAL PROTOCOLS (CHECKLIST) */}
          <div className="blitz-quality-panel blitz-protocols-panel">
            <div className="blitz-panel-tag">PROTOCOLS</div>
            <ul className="blitz-protocols-list">
              {processSteps.map((step, index) => (
                <li key={index} className="blitz-protocol-item">
                  <span className="blitz-check-box">
                    <FaCheck className="blitz-icon-check" />
                  </span>
                  <span className="blitz-protocol-name">{step}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* COLUMN 3: ORDER COMMUNICATION */}
          <div className="blitz-quality-panel blitz-metrics-panel">
            <div className="blitz-panel-tag">ORDER SUPPORT</div>
            
            <div className="blitz-metric-card">
              <div className="blitz-metric-header">
                <FaClipboardList className="blitz-metric-icon" />
                <h4 className="blitz-metric-title">SPECIFICATION REVIEW</h4>
              </div>
              <p className="blitz-metric-text">
                Review the design brief and finishing details with the team
                before production begins.
              </p>
            </div>

            <div className="blitz-metric-card">
              <div className="blitz-metric-header">
                <FaClock className="blitz-metric-icon" />
                <h4 className="blitz-metric-title">TIMELINE & DISPATCH</h4>
              </div>
              <p className="blitz-metric-text">
                Production timing and delivery arrangements are discussed and
                confirmed as part of the project quotation.
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

export default QualityStandards;