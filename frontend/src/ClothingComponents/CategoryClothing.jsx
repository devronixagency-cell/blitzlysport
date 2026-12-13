import React, { useState } from "react";
import { Link } from "react-router-dom"; // ✅ import Link
import "./CategoryClothing.css";

const categories = [
  { label: "T-Shirts", img: "/assets/img/c1.jpg", path: "/clothing-products/men/shirt" },
  { label: "Jeans", img: "/assets/img/jeanss.jpeg", path: "/clothing-products/men/jeans" },
  { label: "Jackets", img: "/assets/img/jackets1.jpeg", path: "/clothing-products/men/jackets" },
  { label: "Hoodies", img: "/assets/img/hoodies.jpg", path: "/clothing-products/men/hoodies" },
];

const CategoryClothing = () => {
  const [bgImage, setBgImage] = useState("/assets/img/clothbanner.png");
  const [hoveredIndex, setHoveredIndex] = useState(null);

  return (
    <div className="category-section">
      <div className="category-header">
        <h1>EXPLORE OUR RANGE</h1>
        <p>Discover Excellence in Every Category</p>
      </div>

      <section
        className="category-banner"
        style={{
          backgroundImage: `url(${bgImage})`,
        }}
      >
        <div className="overlay"></div>

        <div className="category-content">
          <div className="category-list">
            {categories.map((cat, index) => (
              <Link
                key={index}
                to={cat.path} // ✅ clickable navigation
                className={`category-item ${hoveredIndex === index ? "active" : ""}`}
                onMouseEnter={() => {
                  setBgImage(cat.img);
                  setHoveredIndex(index);
                }}
                onMouseLeave={() => {
                  setBgImage("/assets/img/clothbanner.png");
                  setHoveredIndex(null);
                }}
              >
                <span>{cat.label}</span>
                <div className="underline"></div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default CategoryClothing;
