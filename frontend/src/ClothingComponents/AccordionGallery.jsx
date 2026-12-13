import React, { useState } from "react";
import { useClothingSectionData } from "../context/ClothingSectionsContext";
import { resolveMotoMediaUrl } from "../utils/resolveMotoMediaUrl";
import "./AccordionGallery.css";

const DEFAULT_ITEMS = [
  { img: "/assets/img/su.png", title: "Midnight Nomad", category: "SERIES 01", number: "01" },
  { img: "/assets/img/woment.png", title: "Ethereal Motion", category: "WOMEN", number: "02" },
  { img: "/assets/img/tb.png", title: "Concrete Jungle", category: "STREET", number: "03" },
  { img: "/assets/img/bgh.png", title: "Arctic Vanguard", category: "WINTER", number: "04" },
  { img: "/assets/img/s3.png", title: "Kinetic Soul", category: "LIFESTYLE", number: "05" },
];

const AccordionGallery = () => {
  const section = useClothingSectionData("CLOTHING_GALLERY");
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const items = (section?.galleryItems?.length ? section.galleryItems : DEFAULT_ITEMS).map((item) => ({
    ...item,
    img: resolveMotoMediaUrl(item.img),
  }));

  const subtitle = section?.gallerySubtitle || "CURATED COLLECTIONS";
  const title = section?.galleryTitle || "The 2026 Lookbook";

  if (section && section.isActive === false) return null;

  return (
    <section className="ag-section">
      <div className="ag-header">
        <span className="ag-subtitle">{subtitle}</span>
        <h2 className="ag-main-title">{title}</h2>
      </div>

      <div className="ag-container">
        {items.map((item, index) => (
          <div
            key={index}
            className={`ag-card ${hoveredIndex === index ? "ag-active" : ""}`}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <div className="ag-card-inner">
              <img src={item.img} alt={item.title} />

              <div className="ag-content-wrapper">
                <div className="ag-info-top">
                  <span className="ag-number">{item.number}</span>
                  <span className="ag-category">{item.category}</span>
                </div>
                <div className="ag-text-block">
                  <h3 className="ag-title">{item.title}</h3>
                  <div className="ag-line"></div>
                  <button className="ag-explore-btn">DISCOVER</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default AccordionGallery;
