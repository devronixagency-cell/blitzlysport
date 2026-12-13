import React from "react";
import { useNavigate } from "react-router-dom";
import { useMotoSectionData } from "../context/MotoSectionsContext";
import { resolveMotoMediaUrl } from "../utils/resolveMotoMediaUrl";
import "./MotoHeroSection.css";

const DEFAULT = {
  heroBadge: "Revolution • Rider Protection • Blitzly • D3O",
  heroTitle: "Revolution in",
  heroHighlight: "Rider Protection",
  heroDescription:
    "Built for the road. Engineered for survival. Blitzly brings next-generation motorcycle gear powered by D3O® impact technology.",
  heroButtonText: "Explore Gear",
  heroButtonLink: "/shop",
  heroVideoUrl: "/assets/img/motorider.mp4",
};

const MotoHeroSection = () => {
  const navigate = useNavigate();
  const data = useMotoSectionData("HERO") || DEFAULT;
  const videoSrc = resolveMotoMediaUrl(data.heroVideoUrl || DEFAULT.heroVideoUrl);

  return (
    <section className="clothing-hero">
      <video key={videoSrc} autoPlay muted loop playsInline className="clothing-hero-video">
        <source src={videoSrc} />
      </video>

      <div className="clothing-hero-mesh"></div>
      <div className="clothing-hero-overlay"></div>

      <div className="clothing-hero-content">
        <div className="clothing-hero-badge">
          <span className="badge-dot"></span>
          {data.heroBadge}
        </div>

        <h1>
          {data.heroTitle} <br />
          <span className="gradient-text">{data.heroHighlight}</span>
        </h1>

        <p>{data.heroDescription}</p>

        <button
          className="clothing-hero-btn"
          onClick={() => navigate(data.heroButtonLink || "/shop")}
        >
          <span>{data.heroButtonText}</span>
        </button>
      </div>
    </section>
  );
};

export default MotoHeroSection;
