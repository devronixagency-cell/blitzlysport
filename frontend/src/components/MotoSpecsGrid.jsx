import React from "react";
import { Award, Gauge, ShieldAlert, Globe } from "lucide-react";
import "./MotoSpecsGrid.css";

const MotoSpecsGrid = () => {
  return (
    <section className="specs-section-wrap">
      <div className="specs-container">
        {/* Main Heading Text Details */}
        <div className="specs-header-block">
          <span className="specs-mini-tag">WHAT SETS US APART</span>
          <h2 className="specs-main-title">
            BUILT ON QUALITY.{" "}
            <span className="specs-orange-text">DRIVEN BY PERFORMANCE.</span>
          </h2>
          <p className="specs-sub-title">
            At Blitzly Motorsport, every single element reflects our absolute
            commitment to track safety and elite engineering. From
            impact-certified materials and aerodynamic structural tests to
            custom team orders and rapid worldwide delivery, we ensure every
            piece of gear builds unwavering confidence on the asphalt.
          </p>
        </div>

        {/* 4-Column Linear Feature Grid */}
        <div className="specs-cards-matrix">
          {/* Card 1: Track Quality */}
          <div className="specs-individual-card">
            <div className="specs-icon-box">
              <Award className="specs-lucide-icon" size={24} />
            </div>
            <h3 className="specs-card-heading">TRACK CERTIFIED</h3>
            <p className="specs-card-desc">
              Meets and exceeds international safety standards ensuring high
              abrasion resistance, impact defense, and long-lasting durability
              on high-speed tracks.
            </p>
          </div>

          {/* Card 2: Custom Speed Production */}
          <div className="specs-individual-card">
            <div className="specs-icon-box">
              <Gauge className="specs-lucide-icon" size={24} />
            </div>
            <h3 className="specs-card-heading">FAST TAILORING</h3>
            <p className="specs-card-desc">
              Highly optimized custom manufacturing pipelines ensuring rapid
              production turnarounds for racing suits, helmets, and individual
              rider gear kits.
            </p>
          </div>

          {/* Card 3: No Minimum Orders */}
          <div className="specs-individual-card">
            <div className="specs-icon-box">
              <ShieldAlert className="specs-lucide-icon" size={24} />
            </div>
            <h3 className="specs-card-heading">FLEXIBLE MOQ</h3>
            <p className="specs-card-desc">
              No restrictive minimum order thresholds. We support independent
              individual track riders as well as professional motorsport clubs
              of all sizes.
            </p>
          </div>

          {/* Card 4: Global Track Shipping */}
          <div className="specs-individual-card">
            <div className="specs-icon-box">
              <Globe className="specs-lucide-icon" size={24} />
            </div>
            <h3 className="specs-card-heading">GLOBAL DELIVERY</h3>
            <p className="specs-card-desc">
              Secure express priority shipping routes worldwide with protective
              heavy-duty packaging layers and transparent live telemetry
              tracking links.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MotoSpecsGrid;
