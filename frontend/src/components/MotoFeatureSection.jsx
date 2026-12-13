import React from "react";
import { Shield, Zap, Hand, Move3d, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./MotoFeatureSection.css";

const MotoFeatureSection = () => {
  const navigate = useNavigate();

  return (
    <section className="moto-feature-section-light">
      {/* Background Premium Abstract Shapes */}
      <div className="moto-bg-shape shape-one"></div>
      <div className="moto-bg-shape shape-two"></div>

      <div className="moto-feature-container-light">
        {/* Left Side: Brand Text */}
        <div className="moto-text-column-light">
          <span className="moto-brand-tag-light">WHY BLITZLY MOTORSPORT</span>
          <h2 className="moto-main-heading-light">
            PERFORMANCE IN <br />
            <span className="moto-highlight-text-light">EVERY RIDE</span>
          </h2>

          <p className="moto-description-para-light">
            Whether it's a carbon-fiber racing helmet, a track-certified leather
            jacket, reinforced gloves, or armored racing boots — every Blitzly
            product starts with deep track insights.
          </p>

          <p className="moto-description-para-light sub-para-light">
            We engineer premium armor designed to endure extreme conditions
            while keeping your safety and aerodynamics completely
            uncompromising.
          </p>

          <button
            className="moto-primary-cta-light"
            onClick={() => navigate("/shop")}
          >
            <span>SEE OUR PRODUCTS</span>
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Right Side: 2x2 Feature Matrix Grid with Hover Effects */}
        <div className="moto-grid-column-light">
          {/* Card 1: Helmets */}
          <div className="moto-feature-card-light">
            <div className="moto-icon-wrapper-light">
              <Shield className="moto-vector-icon-light" size={28} />
            </div>
            <h3 className="moto-card-title-light">HELMET ENGINEERING</h3>
            <p className="moto-card-text-light">
              Aerodynamic multi-density EPS shells with advanced ventilation
              channels, built to distribute force and eliminate drag at high
              speeds.
            </p>
          </div>

          {/* Card 2: Jackets */}
          <div className="moto-feature-card-light">
            <div className="moto-icon-wrapper-light">
              <Zap className="moto-vector-icon-light" size={28} />
            </div>
            <h3 className="moto-card-title-light">ARMORED JACKETS</h3>
            <p className="moto-card-text-light">
              Premium 1.3mm drum-dyed leather integration equipped with CE Level
              2 armor inserts at key pressure areas like shoulders and elbows.
            </p>
          </div>

          {/* Card 3: Gloves */}
          <div className="moto-feature-card-light">
            <div className="moto-icon-wrapper-light">
              <Hand className="moto-vector-icon-light" size={28} />
            </div>
            <h3 className="moto-card-title-light">NANO-GRIP GLOVES</h3>
            <p className="moto-card-text-light">
              Kangaroo palm structures with carbon-knuckle protectors, passing
              200+ hours of seam-abrasion tear tests before shipping to riders.
            </p>
          </div>

          {/* Card 4: Boots */}
          <div className="moto-feature-card-light">
            <div className="moto-icon-wrapper-light">
              <Move3d className="moto-vector-icon-light" size={28} />
            </div>
            <h3 className="moto-card-title-light">PRO RACING BOOTS</h3>
            <p className="moto-card-text-light">
              Dual-ankle flex control systems layered with customizable titanium
              sliders for seamless lean clearances and impact defense.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MotoFeatureSection;
