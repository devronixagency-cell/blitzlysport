import React, { useEffect, useRef } from "react";
import {
  PenTool,
  Layers,
  Cpu,
  Scissors,
  ShieldCheck,
  Truck,
} from "lucide-react";
import "./MotoProcessSection.css";

const MotoProcessSection = () => {
  const sectionRef = useRef(null);

  const steps = [
    {
      icon: <PenTool size={22} />,
      title: "GEAR R&D & DESIGN",
      desc: "Developing aerodynamic blueprints and 3D digital stress testing templates tailored for high-velocity track riders.",
    },
    {
      icon: <Layers size={22} />,
      title: "MATERIAL SELECTION",
      desc: "Sourcing certified premium 1.3mm full-grain cowhide leather and advanced impact-absorbing carbon weaves.",
    },
    {
      icon: <Cpu size={22} />,
      title: "CNC ARMOR PLACEMENT",
      desc: "Integrating precision CE-certified Level 2 protective armor modules and TPU protectors at critical impact joints.",
    },
    {
      icon: <Scissors size={22} />,
      title: "HEAVY-DUTY STITCHING",
      desc: "Executing specialized triple-stitch configurations using bonded nylon threads to eliminate any seam tear risks.",
    },
    {
      icon: <ShieldCheck size={22} />,
      title: "TRACK VALIDATION",
      desc: "Subjecting random batch samples to rigorous real-world abrasion testing arrays and impact stress assessments.",
    },
    {
      icon: <Truck size={22} />,
      title: "SECURE SHIPMENT",
      desc: "Enclosing gear in heavy-duty impact-proof packaging with premium express priority global fulfillment paths.",
    },
  ];

  useEffect(() => {
    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      window.gsap.fromTo(
        sectionRef.current.querySelectorAll(".moto-proc-card"),
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.15,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        },
      );
    }
  }, []);

  return (
    <section ref={sectionRef} className="moto-proc-section">
      <div className="moto-proc-container">
        {/* Main Section Header Area */}
        <div className="moto-proc-header">
          <span className="moto-proc-mini-tag">OUR ENGINEERING LIFECYCLE</span>
          <h2 className="moto-proc-title">
            SEAMLESS ENGINEERING,{" "}
            <span className="moto-proc-orange-text">GUARANTEED.</span>
          </h2>
          <p className="moto-proc-sub">
            At Blitzly Motorsport, we believe exceptional protection requires
            uncompromised precision. Every production phase is engineered to
            yield absolute racing confidence.
          </p>
        </div>

        {/* 3x2 Matrix Grid Layout */}
        <div className="moto-proc-grid">
          {steps.map((step, idx) => (
            <div key={`step-${idx}`} className="moto-proc-card">
              {/* Header block within card to align Icon and Step number side-by-side */}
              <div className="moto-card-top-bar">
                <div className="moto-icon-wrapper">{step.icon}</div>
                <span className="moto-step-number">/{idx + 1}</span>
              </div>

              {/* Step Descriptions Text Block */}
              <div className="moto-proc-details">
                <h3 className="moto-proc-card-heading">{step.title}</h3>
                <p className="moto-proc-card-desc">{step.desc}</p>
              </div>

              {/* Decorative Tech Sub-line element inside the cut-card */}
              <div className="moto-card-corner-line"></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MotoProcessSection;
