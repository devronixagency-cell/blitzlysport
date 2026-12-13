import { usePageContent, renderBlock, resolvePageMediaUrl } from "../../hooks/usePageContent";
import ClothingFooter from "../../ClothingComponents/ClothingFooter";

const styles = {
  pageContainer: {
    fontFamily: "'Inter', sans-serif",
    backgroundColor: "#fff",
  },
  heroSection: (bgImage) => ({
    position: "relative",
    height: "350px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${resolvePageMediaUrl(bgImage)})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    color: "#ffffff",
    textAlign: "center",
    padding: "0 20px",
  }),
  heroTitle: {
    fontSize: "3rem",
    fontWeight: "800",
    color: "#ffffff",
    margin: 0,
    textTransform: "uppercase",
  },
  heroSubtitle: {
    fontSize: "1.1rem",
    color: "#ffffff",
    opacity: "0.9",
    marginTop: "10px",
  },
  gridContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "30px",
    marginBottom: "100px",
    padding: "0 20px",
    maxWidth: "1400px",
    margin: "0 auto 100px auto",
    
  },
  gridItem: {
    overflow: "hidden",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
    transition: "transform 0.3s ease",
    
  },
  gridImage: {
    width: "100%",
    height: "300px",
    objectFit: "cover",
    display: "block",
    
  },
};



export default function PantoneColours() {
  const { content } = usePageContent("pantone-colours");

  const DEFAULT_DATA = {
    pageTitle: "",
    subtitle: "",
    headerImage: "/assets/img/pantone-colours.jpg",
  };

  const page = content?.pageTitle ? content : DEFAULT_DATA;
  const sliderBlock = content?.blocks?.find((b) => b.type === "slider");

  const sliderImages =
    sliderBlock?.images?.length > 0
      ? sliderBlock.images
      : [
          {
            src: "/assets/img/c1.png",
            title: "",
            desc: "",
          },
          {
            src: "/assets/img/c2.png",
            title: "",
            desc: "",
          },
          {
            src: "/assets/img/c3.png",
            title: "",
            desc: "",
          },
          {
            src: "/assets/img/c4.png",
            title: "",
            desc: "",
          },
          {
            src: "/assets/img/c5.png",
            title: "",
            desc: "",
          },
          {
            src: "/assets/img/c6.png",
            title: "",
            desc: "",
          },
        ];

  const textBlocks = (content?.blocks || []).filter((b) => b.type !== "slider");

  return (
    <div style={styles.pageContainer}>
      <header
        style={styles.heroSection(page.headerImage || DEFAULT_DATA.headerImage)}
      >
        <div>
          <h1 style={styles.heroTitle}>{page.pageTitle || "Pantones Colors"}</h1>
          <p style={styles.heroSubtitle}>{page.subtitle}</p>
        </div>
      </header>

      <main
        style={{ maxWidth: "1000px", margin: "100px auto", padding: "0 20px" }}
      >
        {textBlocks.map((block, i) => (
          <div key={i} style={{ marginBottom: "50px" }}>
            {renderBlock(block, i)}
          </div>
        ))}
      </main>

      <section style={{ width: "100%" }}>
        <div style={styles.gridContainer}>
          {sliderImages.map((img, i) => (
            <div key={i} style={styles.gridItem}>
              <img src={resolvePageMediaUrl(img.src)} alt={img.title} style={styles.gridImage} />
            </div>
          ))}
        </div>
      </section>

      <ClothingFooter />
    </div>
  );
}
