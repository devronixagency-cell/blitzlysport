import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { MoveRight, Shield, Zap, Target, Globe } from "lucide-react";
import { useMotoSectionData } from "../context/MotoSectionsContext";
import { resolveMotoMediaUrl } from "../utils/resolveMotoMediaUrl";
import "./BlitzlyStorySection.css";

const ICON_MAP = { Shield, Zap, Target, Globe };

const DEFAULT = {
  storyMeta: "THE DRIVING FORCE",
  storyTitle: "WHY",
  storyHighlight: "BLITZLY",
  storySubtitle: "MOTORIDING",
  storyImage: "/assets/img/main6.jpeg",
  storyDescription:
    "Founded on the scorching asphalt of competitive tracks, Blitzly Motorsport was built for riders who refuse to negotiate on safety or split-second aerodynamic advantages.",
  storySecondaryDescription:
    "When you select Blitzly, you aren't merely ordering gear—you are commissioning a high-velocity shield trusted across global professional brackets.",
  storyBadgeNumber: "27+",
  storyBadgeLabel: "YRS TRACK R&D",
  storyButtonText: "EXPLORE OUR ENGINEERING",
  storyButtonLink: "/about",
  storyHighlights: [
    { icon: "Shield", title: "AERODYNAMIC ARMOR FIRST", description: "CE-certified Level 2 structures positioned via precision digital alignment grids." },
    { icon: "Zap", title: "RIDER-CENTRIC ANATOMY", description: "Pre-curved structures built specifically to minimize high-speed fatigue cycles." },
    { icon: "Target", title: "ZERO-TEAR STITCHING", description: "Bonded nylon configurations executing absolute seams integrity under stress vectors." },
    { icon: "Globe", title: "GLOBAL RACING COHESION", description: "Supplying elite tier national championship structures across 180+ countries." },
  ],
};

const BlitzlyStorySection = () => {
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const section = useMotoSectionData("STORY");
  const data = section || DEFAULT;
  const highlights = data.storyHighlights?.length ? data.storyHighlights : DEFAULT.storyHighlights;

  useEffect(() => {
    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);

      window.gsap.fromTo(
        containerRef.current.querySelector(".blitz-story-visual-wrap"),
        { opacity: 0, x: -50 },
        {
          opacity: 1, x: 0, duration: 0.8, ease: "power2.out",
          scrollTrigger: { trigger: containerRef.current, start: "top 75%", toggleActions: "play none none reverse" },
        },
      );

      window.gsap.fromTo(
        containerRef.current.querySelector(".blitz-story-content-wrap"),
        { opacity: 0, x: 50 },
        {
          opacity: 1, x: 0, duration: 0.8, ease: "power2.out",
          scrollTrigger: { trigger: containerRef.current, start: "top 75%", toggleActions: "play none none reverse" },
        },
      );
    }
  }, []);

  return (
    <section ref={containerRef} className="blitz-story-section">
      <div className="blitz-story-container">
        <div className="blitz-story-visual-wrap">
          <div className="blitz-matte-black-backing"></div>
          <div className="blitz-image-cut-frame">
            <img
              src={resolveMotoMediaUrl(data.storyImage || DEFAULT.storyImage)}
              alt="Blitzly Motorsport Premium Production Line"
              className="blitz-raw-image"
            />
          </div>
          <div className="blitz-telemetry-badge">
            <span className="blitz-telemetry-num">{data.storyBadgeNumber}</span>
            <span className="blitz-telemetry-lbl">{data.storyBadgeLabel}</span>
          </div>
        </div>

        <div className="blitz-story-content-wrap">
          <div className="blitz-story-meta">
            <span className="blitz-meta-dash"></span>
            <span className="blitz-meta-text">{data.storyMeta}</span>
          </div>

          <h2 className="blitz-story-heading">
            {data.storyTitle}{" "}
            <span className="blitz-heading-invert">{data.storyHighlight}</span>{" "}
            {data.storySubtitle}
          </h2>

          <p className="blitz-story-paragraph">{data.storyDescription}</p>
          <p className="blitz-story-paragraph secondary-para">{data.storySecondaryDescription}</p>

          <div className="blitz-values-grid">
            {highlights.map((item, index) => {
              const Icon = ICON_MAP[item.icon] || Shield;
              return (
                <div key={index} className="blitz-value-item">
                  <div className="blitz-val-icon-box">
                    <Icon size={18} />
                  </div>
                  <div className="blitz-val-texts">
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            className="blitz-action-btn"
            onClick={() => navigate(data.storyButtonLink || "/about")}
          >
            <span>{data.storyButtonText}</span>
            <MoveRight size={16} className="blitz-btn-arrow" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default BlitzlyStorySection;
