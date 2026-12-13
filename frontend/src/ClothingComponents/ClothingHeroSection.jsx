import React from "react";
import { Link } from "react-router-dom";
import { useClothingSectionData } from "../context/ClothingSectionsContext";
import { resolveMotoMediaUrl } from "../utils/resolveMotoMediaUrl";
import "./ClothingHeroSection.css";

const ClothingHeroSection = () => {
  const section = useClothingSectionData("CLOTHING_HERO");

  const badge = section?.heroBadge || "Elite Sportswear";
  const line1 = section?.heroTitleLine1 || "Power Your Passion.";
  const line2 = section?.heroTitleLine2 || "Perform Without Limits.";
  const description =
    section?.heroDescription ||
    "At BLITZLY SPORTS, we craft premium athletic apparel designed for champions. From professional team uniforms to modern training wear, every product combines comfort, durability, and bold performance styling to help athletes dominate every moment.";
  const buttonText = section?.heroButtonText || "Explore Collection";
  const buttonLink = section?.heroButtonLink || "/clothing-shop";
  const videoSrc = resolveMotoMediaUrl(section?.heroVideoUrl || "/assets/img/video.mp4");

  if (section && section.isActive === false) return null;

  return (
    <section className="hero-video-section">
      <video autoPlay muted loop playsInline className="hero-bg-video" key={videoSrc}>
        <source src={videoSrc} type="video/mp4" />
      </video>

      <div className="hero-overlay"></div>

      <div className="hero-content">
        <span className="hero-badge">{badge}</span>

        <h1>
          {line1}
          <br />
          {line2}
        </h1>

        <p>{description}</p>

        <Link to={buttonLink} className="hero-btn">
          {buttonText}
        </Link>
      </div>
    </section>
  );
};

export default ClothingHeroSection;
