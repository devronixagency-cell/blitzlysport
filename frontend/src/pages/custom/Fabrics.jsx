import React, { useEffect } from "react";
import { usePageContent, resolvePageMediaUrl } from "../../hooks/usePageContent";
import ClothingFooter from "../../ClothingComponents/ClothingFooter";
import "../custom/cms.css";

// --- Internal CSS for Fabrics & Header ---
const styles = {
  hero: {
    position: "relative",
    width: "100%",
    height: "50vh", // Increased height
    minHeight: "450px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: "black",
  },
  heroImg: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    zIndex: 1,
    filter: "none", // No grayscale or dark filters
  },
  heroContent: {
    position: "relative",
    zIndex: 2,
    textAlign: "center",
    color: "#ffffff",
    padding: "0 20px",
  },
  heroTitle: {
    fontSize: "clamp(2.5rem, 6vw, 4rem)",
    fontWeight: "800",
    textTransform: "uppercase",
    margin: "0 0 10px 0",
    color: "#ffffff",
  },
  heroSubtitle: {
    fontSize: "1.2rem",
    fontWeight: "400",
    maxWidth: "700px",
    margin: "0 auto",
    color: "#ffffff",

    opacity: 0.95,
  },
};

const componentStyles = `
  .fabrics-grid-wrapper {
    width: 100%;
    max-width: 1400px;
    margin: 60px auto;
    padding: 0 15px;
    box-sizing: border-box;
  }

  .fabric-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px; 
    width: 100%;
  }

  .fabric-card {
    background-color: #f9f9f9;
    overflow: hidden;
    position: relative;
    aspect-ratio: 1 / 1;
  }

  .fabric-card__img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.4s ease;
  }

  .fabric-card:hover .fabric-card__img {
    transform: scale(1.05);
  }

  .fabric-info {
    position: absolute;
    bottom: 15px;
    right: 15px;
    background: rgba(255, 255, 255, 0.98);
    padding: 10px 15px;
    border-radius: 2px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    text-align: center;
  }

  .fabric-name {
    font-weight: 800;
    color: #1a1a1a;
    font-size: 0.85rem;
    text-transform: uppercase;
    display: block;
    margin-bottom: 2px;
  }

  .fabric-gsm {
    font-size: 0.75rem;
    font-weight: 700;
    color: #666;
  }

  @media (max-width: 1024px) {
    .fabric-grid { grid-template-columns: repeat(2, 1fr); }
  }

  @media (max-width: 600px) {
    .fabric-grid { grid-template-columns: 2fr; }
  }
`;

const StylesInjector = () => (
  <style dangerouslySetInnerHTML={{ __html: componentStyles }} />
);

// Fallback data
const DEFAULT_FABRIC_DATA = [
  {
    src: "/assets/img/f1.webp",
    name: "MICRO TEXTURE",
    gsm: "280 GSM",
  },
  {
    src: "/assets/img/f2.webp",
    name: "POLY MESH",
    gsm: "160 GSM",
  },
  {
    src: "/assets/img/f3.webp",
    name: "BIRD EYELET",
    gsm: "175 GSM",
  },
  {
    src: "/assets/img/f4.webp",
    name: "MICRO TEXTURE",
    gsm: "280 GSM",
  },
  {
    src: "/assets/img/f5.webp",
    name: "PINTER MESH",
    gsm: "145 GSM",
  },
  {
    src: "/assets/img/f6.webp",
    name: "MOCK EYELET",
    gsm: "160 GSM",
  },
  {
    src: "/assets/img/f7.webp",
    name: "ATHLETIC DRY FIT",
    gsm: "150 GSM",
  },
  {
    src: "/assets/img/f8.webp",
    name: "PREMIUM INTERLOCK",
    gsm: "200 GSM",
  },
];

const DEFAULT_PAGE_CONTENT = {
  pageTitle: "Fabrics",
  subtitle: "Performance materials engineered for elite-level sport.",
  headerImage: "/assets/img/exhibitions.jpg",
};

const getImageUrl = (src, defaultSrc) => {
  if (!src) return defaultSrc;
  return resolvePageMediaUrl(src);
};

export default function Fabrics() {
  const { content, loading } = usePageContent("fabrics");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (loading) return null;

  const page = content || DEFAULT_PAGE_CONTENT;
  const activeFabrics =
    content?.fabricSamples?.length > 0
      ? content.fabricSamples
      : DEFAULT_FABRIC_DATA;

  return (
    <div className="cms-page">
      <StylesInjector />

      {/* Updated Hero Section: No Overlay, Increased Height */}
      <section style={styles.hero}>
        <img
          style={styles.heroImg}
          src={getImageUrl(page.headerImage, DEFAULT_PAGE_CONTENT.headerImage)}
          alt={page.pageTitle}
        />
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>
            {page.pageTitle || DEFAULT_PAGE_CONTENT.pageTitle}
          </h1>
          <p style={styles.heroSubtitle}>
            {page.subtitle || DEFAULT_PAGE_CONTENT.subtitle}
          </p>
        </div>
      </section>

      {/* 3-Column Fabric Grid */}
      <section className="fabrics-grid-wrapper">
        <div className="fabric-grid">
          {activeFabrics.map((fabric, index) => (
            <div key={index} className="fabric-card">
              <img
                className="fabric-card__img"
                src={getImageUrl(fabric.src, "")}
                alt={fabric.name || "Fabric Sample"}
                loading="lazy"
              />
              <div className="fabric-info">
                <span className="fabric-name">{fabric.name}</span>
                {fabric.gsm && <span className="fabric-gsm">{fabric.gsm}</span>}
              </div>
            </div>
          ))}
        </div>
      </section>

      <ClothingFooter />
    </div>
  );
}
