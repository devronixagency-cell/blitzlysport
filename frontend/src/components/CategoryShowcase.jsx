import React, { useState } from "react";
import { Link } from "react-router-dom";

const categories = [
  { label: "Suits", img: "/assets/img/suitsbg.jpg", path: "/products/men/suits" },
  { label: "Jeans", img: "/assets/img/newjean.jpg", path: "/products/men/jeans" },
  { label: "Jackets", img: "/assets/img/mensj.jpg", path: "/products/men/jackets" },
  { label: "Gloves", img: "/assets/img/menglove.png", path: "/products/men/gloves" },
];

const CategoryShowcase = () => {
  const [bgImage, setBgImage] = useState("/assets/img/suits1.png");
  const [hoveredIndex, setHoveredIndex] = useState(null);

  return (
    <div style={{ marginTop: "4rem" }}>
      {/* Main Heading */}
      <div style={{ textAlign: "center", marginBottom: "3rem", padding: "0 2rem" }}>
        <h1
          style={{
            fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
            color: "#111",
            fontWeight: "700",
            textTransform: "uppercase",
            letterSpacing: "5px",
            fontFamily: '"Montserrat", sans-serif',
            lineHeight: 1.2,
          }}
        >
          EXPLORE OUR RANGE
        </h1>
        <p
          style={{
            fontSize: "clamp(1rem, 2.2vw, 1.3rem)",
            color: "#444",
            fontWeight: "500",
            letterSpacing: "2px",
            textTransform: "uppercase",
            fontFamily: '"Inter", sans-serif',
            marginTop: "1rem",
          }}
        >
          Discover Excellence in Every Category
        </p>
      </div>

      {/* Showcase Section */}
      <section
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          minHeight: "85vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
          overflow: "hidden",
          transition: "background-image 0.5s ease",
        }}
      >
        {/* Dark Overlay */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.4)",
            zIndex: 1,
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 5,
            textAlign: "center",
            padding: "0 2rem",
            width: "100%",
            maxWidth: "1400px",
          }}
        >
          {/* Categories Row */}
          <div
            style={{
              display: "flex",
              gap: "1.5rem",
              justifyContent: "center",
              alignItems: "center",
              flexWrap: "wrap",
              margin: "4rem 0",
              width: "100%",
            }}
          >
            {categories.map((cat, index) => (
              <Link to={cat.path} key={index} style={{ textDecoration: "none", flex: "1", minWidth: "120px", maxWidth: "200px" }}>
                <div
                  onMouseEnter={() => {
                    setBgImage(cat.img);
                    setHoveredIndex(index);
                  }}
                  onMouseLeave={() => {
                    setBgImage("/assets/img/suits1.png");
                    setHoveredIndex(null);
                  }}
                  style={{
                    fontSize: "clamp(1rem, 1.8vw, 2rem)",
                    color: "#ffffff",
                    fontWeight: "700",
                    cursor: "pointer",
                    padding: "1.5rem 2rem",
                    fontFamily: '"Montserrat", sans-serif',
                    textTransform: "uppercase",
                    letterSpacing: "2px",
                    position: "relative",
                   
                    transform: hoveredIndex === index ? "translateY(-5px) scale(1.05)" : "translateY(0) scale(1)",
                    transition: "all 0.3s ease",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    whiteSpace: "nowrap",
                    borderRadius: "5px",
                  }}
                >
                  <span>{cat.label}</span>
                  <div
                    style={{
                      position: "absolute",
                      bottom: "8px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: hoveredIndex === index ? "60%" : "0%",
                      height: "3px",
                      backgroundColor: "#ffffff",
                      borderRadius: "2px",
                      transition: "width 0.3s ease",
                    }}
                  ></div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      
    </div>
  );
};

export default CategoryShowcase;
