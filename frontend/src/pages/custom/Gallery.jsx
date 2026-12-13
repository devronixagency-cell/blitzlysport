import React, { useState } from "react";
import "./Gallery.css";
import ClothingFooter from "../../ClothingComponents/ClothingFooter";
import { usePageContent, resolvePageMediaUrl } from "../../hooks/usePageContent";

const DEFAULT_ITEMS = [
  { src: "/assets/img/gallery/cutting.png", alt: "Precision Cutting Process", category: "production", title: "Precision Cutting" },
  { src: "/assets/img/gallery/display.png", alt: "Product Showcase Display", category: "showcase", title: "Showcase Display" },
  { src: "/assets/img/gallery/hoodies.png", alt: "Premium Hoodies Collection", category: "product", title: "Hoodies Range" },
];

const DEFAULT_CATEGORIES = ["all", "production", "product", "team", "showcase"];

const Gallery = () => {
  const { content, loading } = usePageContent("gallery");
  const [activeFilter, setActiveFilter] = useState("all");

  if (loading) return null;

  const categories = content?.categories?.length ? content.categories : DEFAULT_CATEGORIES;
  const galleryItems = content?.galleryItems?.length ? content.galleryItems : DEFAULT_ITEMS;

  const filteredItems =
    activeFilter === "all"
      ? galleryItems
      : galleryItems.filter((item) => item.category === activeFilter);

  return (
    <div className="studio-page-container">
      <header className="dark-studio-header">
        <div className="dark-header-content">
          <span className="dark-pre-title">
            {content?.headerPreTitle || "Industrial Lookbook // Vol. 01"}
          </span>
          <h1 className="dark-main-title">
            {content?.pageTitle || "The Art Of Manufacturing"}
          </h1>
          <p className="dark-lead-text">
            {content?.headerLeadText ||
              "A visual documentation of technical precision, manufacturing mastery, and apparel engineering."}
          </p>
        </div>
      </header>

      <section className="white-gallery-section">
        <div className="gallery-section-header">
          <h2 className="section-title">{content?.sectionTitle || "Production Journal"}</h2>
          <p className="section-subtitle">
            {content?.sectionSubtitle || "Explore our operational spaces and product engineering"}
          </p>

          <div className="creative-tab-navigation">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`creative-tab-btn ${activeFilter === cat ? "is-active" : ""}`}
                onClick={() => setActiveFilter(cat)}
              >
                <span className="tab-text">{cat}</span>
                <span className="tab-underline"></span>
              </button>
            ))}
          </div>
        </div>

        <div className="professional-square-grid">
          {filteredItems.map((item, index) => (
            <div key={`${item.title}-${index}`} className="square-item">
              <div className="square-image-wrapper">
                <img src={resolvePageMediaUrl(item.src)} alt={item.alt || item.title} loading="lazy" />
                <div className="square-hover-details">
                  <div className="square-meta-info">
                    <span className="square-num">{(index + 1).toString().padStart(2, "0")}</span>
                    <span className="square-tag">{item.category}</span>
                  </div>
                  <h3 className="square-item-title">{item.title}</h3>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ClothingFooter />
    </div>
  );
};

export default Gallery;
