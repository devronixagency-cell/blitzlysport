import React, { useState } from "react";

const categories = [
  { label: "Men", img: "/assets/img/mensj.jpg", path: "/products/men/suits" },
  { label: "Women", img: "/assets/img/menj.jpg", path: "/products/women/suit" },
];

const GenderCategoryShowcase = () => {
  const [bgImage, setBgImage] = useState("/assets/img/men.jpg");
  const [hoveredIndex, setHoveredIndex] = useState(null);

  return (
    <section
      style={{
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "90vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
        overflow: "hidden",
        marginTop: "2rem",
      }}
    >
      {/* Overlay */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background: "rgba(0, 0, 0, 0.45)",
          transition: "background 0.6s ease",
          zIndex: 1,
        }}
      ></div>

      <div style={{ position: "relative", zIndex: 2, textAlign: "center" }}>
        <div
          style={{
            display: "flex",
            gap: "4rem",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          {categories.map((cat, index) => (
            <a
              href={cat.path} // 🔥 navigation path added
              key={index}
              style={{ textDecoration: "none" }}
            >
              <div
                onMouseEnter={() => {
                  setBgImage(cat.img);
                  setHoveredIndex(index);
                }}
                onMouseLeave={() => {
                  setBgImage("/assets/img/men.jpg");
                  setHoveredIndex(null);
                }}
                style={{
                  fontSize: "clamp(1.5rem, 4vw, 3rem)",
                  color: "#fff",
                  fontWeight: "700",
                  cursor: "pointer",
                  padding: "1rem 2rem",
                  fontFamily: '"Montserrat", sans-serif',
                  textTransform: "uppercase",
                  position: "relative",
                  background: hoveredIndex === index ? "#000" : "transparent",
                  border: "2px solid #fff",
                  borderRadius: "0",
                  boxShadow:
                    hoveredIndex === index
                      ? "0 8px 25px rgba(0,0,0,0.5)"
                      : "0 4px 12px rgba(0,0,0,0.3)",
                  transform:
                    hoveredIndex === index
                      ? "translateY(-8px) scale(1.05)"
                      : "translateY(0) scale(1)",
                  transition: "all 0.3s ease",
                }}
              >
                {cat.label}
                <span
                  style={{
                    content: '""',
                    position: "absolute",
                    bottom: "-8px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: hoveredIndex === index ? "80%" : "0%",
                    height: "3px",
                    background: "#fff",
                    transition: "width 0.4s ease",
                  }}
                ></span>
              </div>
            </a>
          ))}
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@500;700;900&display=swap');
        @media (max-width: 768px) {
          div[style*="gap: 4rem"] {
            gap: 1.5rem !important;
          }
        }
      `}</style>
    </section>
  );
};

export default GenderCategoryShowcase;
