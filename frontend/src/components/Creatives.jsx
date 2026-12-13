import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Creative.css";

const categories = [
  {
    label: "Suits",
    img: "/assets/img/suitsbg.jpg",
    path: "/products/men/suits",
    description: "Sharp silhouettes built for modern movement.",
    cta: "Shop suits",
  },
  {
    label: "Jeans",
    img: "/assets/img/newjean.jpg",
    path: "/products/men/jeans",
    description: "Durable everyday denim with a refined finish.",
    cta: "Shop jeans",
  },
  {
    label: "Jackets",
    img: "/assets/img/boyjj.jpg",
    path: "/products/men/jackets",
    description: "Purpose-built outerwear for every ride.",
    cta: "Shop jackets",
  },
];

const Creatives = () => {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);

  const goTo = (path) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => navigate(path), 300);
  };

  // First tap/click opens a panel (touch devices have no hover);
  // clicking the open panel takes you to the collection.
  const handlePanelClick = (index, path) => {
    if (index !== activeIndex) {
      setActiveIndex(index);
      return;
    }
    goTo(path);
  };

  return (
    <section className="creative-section">
      <div className="creative-inner">
        <header className="creative-head">
          <h2 className="creative-title">Start with the piece you wear most.</h2>
          <div className="creative-head-side">
            <p>Suits, jeans and jackets, cut for the way you actually move.</p>
            <button
              type="button"
              className="creative-all"
              onClick={() => goTo("/products/men/shop")}
            >
              View all men&apos;s products
            </button>
          </div>
        </header>

        <div className="creative-panels">
          {categories.map((category, index) => {
            const isActive = activeIndex === index;
            return (
              <button
                key={category.label}
                type="button"
                className={`creative-panel${isActive ? " is-active" : ""}`}
                aria-label={isActive ? category.cta : `Preview ${category.label}`}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => handlePanelClick(index, category.path)}
              >
                <span
                  className="creative-panel-media"
                  style={{ backgroundImage: `url(${category.img})` }}
                />
                <span className="creative-panel-shade" />
                <span className="creative-panel-rail">{category.label}</span>
                <span className="creative-panel-detail">
                  <span className="creative-panel-title">{category.label}</span>
                  <span className="creative-panel-copy">{category.description}</span>
                  <span className="creative-panel-cta">{category.cta}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Creatives;