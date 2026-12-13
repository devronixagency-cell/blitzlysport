import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useClothingSectionData } from "../context/ClothingSectionsContext";
import { resolveMotoMediaUrl } from "../utils/resolveMotoMediaUrl";
import "./Custom.css";

const DEFAULT_SERVICES = [
  { _id: "ms-1", number: "01", label: "Design Process", tagline: "Collaborative Blueprinting", icon: "✏️", image: "/assets/img/Design.png", shortDesc: "We collaborate closely with your team to bring your motorsport apparel concepts to life through detailed technical planning, safety mapping, and innovative custom design solutions.", specs: ["3D Pattern Engineering", "Aerodynamic Testing Maps", "Custom Ergonomic Frameworks", "Protective Shield Layouts"], leadTime: "1 Week" },
  { _id: "ms-2", number: "02", label: "Initial Sample", tagline: "Material Prototype", icon: "🧵", image: "/assets/img/Initial.png", shortDesc: "We engineer and dispatch a comprehensive material prototype for your physical evaluation and approval.", specs: ["Premium Hide Swatches", "Hardware & Zipper Stress Tests", "Pre-Production Fit Matching", "CE-Level Shield Alignment"], leadTime: "1-2 Weeks" },
  { _id: "ms-3", number: "03", label: "Fabric Cutting & Printing", tagline: "Precision Manufacturing", icon: "✂️", image: "/assets/img/gallery/cutting.png", shortDesc: "Once raw leather or textile matrices are signed off, our automated units cut them into precision patterns.", specs: ["Laser-Guided Hide Slicing", "Anti-Abrasion Sublimation", "High-Definition Brand Prints", "Reinforced Kevlar Panel Outlines"], leadTime: "1 Week" },
  { _id: "ms-4", number: "04", label: "Sewing Process", tagline: "Technical Assembly", icon: "🪡", image: "/assets/img/gallery/sewing.png", shortDesc: "Every customized panel is stitched together with absolute technical precision using heavy-duty industrial machinery.", specs: ["Triple-Stitched Safety Seams", "High-Tensile Bonded Thread", "Accordion Stretch Fabrication", "Impact-Zone Double Layering"], leadTime: "2 Weeks" },
  { _id: "ms-5", number: "05", label: "Quality Check", tagline: "Safety Verification", icon: "🛡️", image: "/assets/img/q1.png", shortDesc: "Our structural safety controllers verify each garment against rigid benchmarks.", specs: ["CE Armor Certification Check", "Seam Pull Stress Analysis", "Thread-Level Visual Inspection", "Waterproofing Matrix Testing"], leadTime: "Ongoing" },
  { _id: "ms-6", number: "06", label: "Packing & Delivery", tagline: "Global Logistics", icon: "📦", image: "/assets/img/gallery/packing.png", shortDesc: "Apparel lines are steam-pressed, individually customized with brand labels, and shipped securely.", specs: ["Industrial Deep Steaming", "Barcoded Retail Tagging", "Anti-Moisture Protection Seal", "Insured Express Air Logistics"], leadTime: "Global Express" },
];

export default function Custom() {
  const navigate = useNavigate();
  const section = useClothingSectionData("CLOTHING_CUSTOM");

  const services = (section?.customServices?.length ? section.customServices : DEFAULT_SERVICES).map((s, i) => ({
    ...s,
    _id: s._id || `ms-${i + 1}`,
    image: resolveMotoMediaUrl(s.image),
  }));

  const badge = section?.customBadge || "Industrial Grade Workflow";
  const title = section?.customTitle || "BLITZLY SPORTS";
  const subtitle = section?.customSubtitle || "PRODUCTION ECOSYSTEM";
  const description = section?.customDescription ||
    "From competitive racetrack leather tailoring to street-reinforced armored denim jeans, explore how our structured, multi-phase production lines engineer professional-tier equipment for global brands.";

  const [activeTab, setActiveTab] = useState(services[0]);
  const [animate, setAnimate] = useState(false);
  const headerRef = useRef(null);

  useEffect(() => {
    if (services.length && !services.find((s) => s._id === activeTab._id)) {
      setActiveTab(services[0]);
    }
  }, [services]);

  useEffect(() => {
    setAnimate(true);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    if (headerRef.current) observer.observe(headerRef.current);
    return () => observer.disconnect();
  }, []);

  const handleTabChange = (service) => {
    if (service._id === activeTab._id) return;
    setAnimate(false);
    setTimeout(() => {
      setActiveTab(service);
      setAnimate(true);
    }, 180);
  };

  if (section && section.isActive === false) return null;

  return (
    <section className="ms-section" id="manufacturing">
      <div className="ms-grid-backdrop" aria-hidden="true" />
      
      <div className="ms-header container-width" ref={headerRef}>
        <div className="ms-badge">
          <span className="ms-badge-dot"></span>
          {badge}
        </div>
        <h2 className="ms-main-title">
          {title} <br />
          <span>{subtitle}</span>
        </h2>
        <p className="ms-lead-paragraph">{description}</p>
      </div>

      <div className="ms-workspace container-width">
        <div className="ms-control-panel">
          {services.map((service) => {
            const isSelected = activeTab._id === service._id;
            return (
              <button
                key={service._id}
                className={`ms-selector-card ${isSelected ? 'is-active' : ''}`}
                onClick={() => handleTabChange(service)}
                aria-selected={isSelected}
              >
                <div className="ms-card-indicator" />
                <span className="ms-card-idx">{service.number}</span>
                <div className="ms-card-meta">
                  <h3 className="ms-card-title">{service.label}</h3>
                  <p className="ms-card-tagline">{service.tagline}</p>
                </div>
                <span className="ms-card-arrow">→</span>
              </button>
            );
          })}
        </div>

        {/* RIGHT PANEL: DYNAMIC PRESENTATION DISPLAY */}
        <div className={`ms-display-panel ${animate ? 'panel-enter' : 'panel-leave'}`}>
          <div className="ms-showcase-visual" key={activeTab._id}>
            <img 
              key={activeTab._id}
              src={activeTab.image} 
              alt={activeTab.label} 
              className="ms-showcase-img"
              onError={(e) => {
                e.target.src = `https://via.placeholder.com/800x600/f1f3f5/111111?text=${encodeURIComponent(activeTab.label)}`;
              }}
            />
            <div className="ms-visual-overlay" />
            <span className="ms-giant-watermark">{activeTab.number}</span>
          </div>

          <div className="ms-showcase-details">
            <div className="ms-details-header">
              <span className="ms-details-icon">{activeTab.icon}</span>
              <h4>Production Blueprint</h4>
            </div>
            
            <p className="ms-details-desc">{activeTab.shortDesc}</p>

            <div className="ms-specs-grid">
              <h5>Phase Benchmarks & Quality Controls:</h5>
              <ul>
                {activeTab.specs.map((spec, index) => (
                  <li key={index}>
                    <span className="ms-bullet">■</span> {spec}
                  </li>
                ))}
              </ul>
            </div>

            <hr className="ms-divider" />

            <div className="ms-details-footer">
              <div className="ms-meta-stat">
                <span className="ms-stat-label">Estimated Phase Timeline</span>
                <span className="ms-stat-val">{activeTab.leadTime}</span>
              </div>
              <div className="ms-action-row">
                <button 
                  className="ms-btn ms-btn-primary"
                  onClick={() => navigate("/clothing-contact")}
                >
                  Initiate Brand Order
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}