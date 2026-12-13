import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const categories = [
  {
    label: "Men",
    video: "/assets/img/changemens.mp4",
    value: "men",
    path: "/clothing-products/men",
  },
  {
    label: "Women",
    video: "/assets/img/womencloth.mp4",
    value: "women",
    path: "/clothing-products/women",
  },
  {
    label: "Uniform",
    video: "/assets/img/soccer.mp4",
    value: "soccer",
    path: "/clothing-products/soccer",
  },
];

const GenderCategoryClothing = () => {
  const navigate = useNavigate();
  const [bgVideo, setBgVideo] = useState("/assets/img/soccer.mp4");
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [hoveredKidsIndex, setHoveredKidsIndex] = useState(null);

  return (
    <section
      style={{
        position: "relative",
        minHeight: "90vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
        marginTop: "2rem",
      }}
    >
      {/* Background Video */}
      <video
        key={bgVideo}
        autoPlay
        loop
        muted
        playsInline
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: "translate(-50%, -50%)",
          zIndex: -2,
          opacity: 1,
          transition: "opacity 0.6s ease",
          background: "#000",
        }}
      >
        <source src={bgVideo} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Overlay for readability */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background: "rgba(0, 0, 0, 0.45)",
          zIndex: 1,
        }}
      ></div>

      <div
        style={{
          position: "relative",
          zIndex: 2,
          textAlign: "center",
          padding: "0 1rem",
        }}
      >
        {/* Main Title */}
        <h1
          style={{
            fontSize: "clamp(2.5rem, 6vw, 5rem)",
            color: "#fff",
            fontWeight: "800",
            marginBottom: "3rem",
            fontFamily:
              '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
            textTransform: "uppercase",
            letterSpacing: "-0.02em",
            textShadow: "0 4px 20px rgba(0, 0, 0, 0.7)",
            lineHeight: "1.1",
          }}
        >
          Choose Your Category
        </h1>

        {/* Main Category buttons */}
        <div
          style={{
            display: "flex",
            gap: "2.5rem",
            justifyContent: "center",
            flexWrap: "wrap",
            marginBottom: "3rem",
          }}
        >
          {categories.map((cat, index) => (
            <div
              key={index}
              onClick={() => navigate(cat.path)}
              onMouseEnter={() => {
                setBgVideo(cat.video);
                setHoveredIndex(index);
              }}
              onMouseLeave={() => {
                setBgVideo("/assets/img/choose.mp4");
                setHoveredIndex(null);
              }}
              style={{
                fontSize: "clamp(1.5rem, 4vw, 3rem)",
                color: "#fff",
                fontWeight: "700",
                cursor: "pointer",
                padding: "1rem 2rem",
                fontFamily:
                  '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, system-ui, sans-serif',
                textTransform: "uppercase",
                position: "relative",
                letterSpacing: "-0.01em",
                background:
                  hoveredIndex === index
                    ? "rgba(0, 0, 0, 0.8)"
                    : "rgba(0, 0, 0, 0.4)",
                border: "2px solid #fff",
                borderRadius: "8px",
                backdropFilter: "blur(10px)",
                boxShadow:
                  hoveredIndex === index
                    ? "0 8px 25px rgba(0, 0, 0, 0.5)"
                    : "0 4px 12px rgba(0, 0, 0, 0.3)",
                transform:
                  hoveredIndex === index
                    ? "translateY(-8px) scale(1.05)"
                    : "translateY(0) scale(1)",
                transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                textShadow: "0 2px 10px rgba(0, 0, 0, 0.8)",
              }}
            >
              {cat.label}
            </div>
          ))}
        </div>

        {/* Divider */}
        <div
          style={{
            width: "60px",
            height: "2px",
            background: "rgba(255,255,255,0.5)",
            margin: "0 auto 2rem auto",
            borderRadius: "2px",
          }}
        />

        {/* Kids Section Title */}

        {/* Kids Category buttons */}
        <div
          style={{
            display: "flex",
            gap: "1.2rem",
            justifyContent: "center",
            flexWrap: "wrap",
            marginBottom: "2.5rem",
          }}
        ></div>

        {/* Subtitle */}
      </div>
    </section>
  );
};

export default GenderCategoryClothing;
