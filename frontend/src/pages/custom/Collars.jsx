import ClothingFooter from "../../ClothingComponents/ClothingFooter";
import { usePageContent, renderBlock, resolvePageMediaUrl } from "../../hooks/usePageContent";
import "../custom/cms.css";

// --- Internal CSS Styles ---
const styles = {
  hero: {
    position: "relative",
    width: "100%",
    height: "40vh", // Height increase ki gayi hai
    minHeight: "500px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: "#f0f0f0",
  },
  heroImg: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    zIndex: 1,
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
    color: "#ffffff",
    textTransform: "uppercase",
    margin: "0 0 10px 0",
    textShadow: "2px 2px 15px rgba(0,0,0,0.6)", // Text readability ke liye
  },
  heroSubtitle: {
    fontSize: "1.25rem",
    color: "#ffffff",
    fontWeight: "400",
    maxWidth: "700px",
    margin: "0 auto",
    textShadow: "1px 1px 10px rgba(0,0,0,0.5)",
    opacity: 0.95,
  },
};

const DEFAULT_GALLERY = [
  { src: "/assets/img/k1.jpg" },
  { src: "/assets/img/k2.jpg" },
  {
    src: "/assets/img/k3.jpg",
  },
  {
    src: "/assets/img/k4.jpg",
  },
  {
    src: "/assets/img/k5.jpg",
  },
  {
    src: "/assets/img/k6.jpg",
  },
  {
    src: "/assets/img/k7.jpg",
  },
  {
    src: "/assets/img/k8.jpg",
  },
  {
    src: "/assets/img/k9.jpg",
  },
];

const DEFAULT = {
  pageTitle: "Collars",
  subtitle: "Choose the collar that defines your team style.",
  headerImage: "/assets/img/collars.jpg",
};

export default function Collars() {
  const { content } = usePageContent("collars");
  const page = content?.pageTitle ? content : DEFAULT;

  const galleryBlock = content?.blocks?.find((b) => b.type === "gallery");
  const galleryImages =
    galleryBlock?.images?.length > 0 ? galleryBlock.images : DEFAULT_GALLERY;

  const textBlocks = (content?.blocks || []).filter(
    (b) => b.type !== "gallery",
  );

  return (
    <div className="cms-page">
      {/* Hero Section with Increased Height & Internal CSS */}
      <section style={styles.hero}>
        <img
          style={styles.heroImg}
          src={resolvePageMediaUrl(page.headerImage || DEFAULT.headerImage)}
          alt={page.pageTitle}
        />

        {/* Overlay removed as requested before, only image and text */}

        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>
            {page.pageTitle || DEFAULT.pageTitle}
          </h1>
          <p style={styles.heroSubtitle}>{page.subtitle || DEFAULT.subtitle}</p>
        </div>
      </section>

      {/* Main Content Area */}
      {textBlocks.length > 0 && (
        <div className="cms-body" style={{ padding: "60px 20px" }}>
          {textBlocks.map((b, i) => renderBlock(b, i))}
        </div>
      )}

      {/* Gallery Introduction */}
      <div className="cms-gallery-intro" style={{ marginTop: "40px" }}>
        <h2 className="cms-gallery-intro__title">
          {content?.galleryIntroTitle || "Our Collar Range"}
        </h2>
        <span className="cms-gallery-intro__count">
          {galleryImages.length} styles available
        </span>
      </div>

      {/* Gallery Grid */}
      <div className="cms-gallery">
        {galleryImages.map((img, i) => (
          <div key={i} className="cms-gallery-card">
            {img.src ? (
              <img
                src={resolvePageMediaUrl(img.src)}
                alt={img.title || ""}
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  minHeight: "260px",
                  background: "#eee",
                }}
              />
            )}
            {img.title && (
              <div className="cms-gallery-card__label">{img.title}</div>
            )}
            <div className="cms-gallery-card__info">
              {img.title && (
                <div className="cms-gallery-card__title">{img.title}</div>
              )}
              {img.desc && <p className="cms-gallery-card__desc">{img.desc}</p>}
            </div>
          </div>
        ))}
      </div>
      <ClothingFooter />
    </div>
  );
}
