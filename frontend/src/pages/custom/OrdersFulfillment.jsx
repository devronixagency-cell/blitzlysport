import ClothingFooter from "../../ClothingComponents/ClothingFooter";
import { usePageContent, renderBlock, resolvePageMediaUrl } from "../../hooks/usePageContent";

const DEFAULT = {
  pageTitle: "Orders & Fulfillment",
  headerImage: "/assets/img/orders.png",
  blocks: [
    {
      id: "1",
      type: "h2",
      content: "Custom Sportswear Manufacturing",
    },
    {
      id: "2",
      type: "p",
      content:
        "At Blitzly Sports, every custom uniform is created from the ground up with precision, innovation, and professional craftsmanship. From fabric selection to final stitching, every garment is produced by skilled experts in Pakistan who understand the importance of performance, durability, and style in modern athletic wear. We specialize in manufacturing premium-quality sports apparel using advanced production techniques and high-performance fabrics designed for maximum comfort and long-lasting wear. Our wide variety of colors, styles, and customization options allows teams, clubs, schools, and brands to create a unique identity that stands out both on and off the field. Every stage of production — including sublimation printing, embroidery, tackle twill, stitching, and finishing — is handled under strict quality control standards to ensure flawless results in every order.",
    },
    {
      id: "3",
      type: "h2",
      content: "Professional Production Process",
    },
    {
      id: "4",
      type: "p",
      content:
        "At Blitzly Sports, each order is carefully processed only after all customization and decoration work has been completed. By working on flat fabric panels before assembly, we achieve sharper prints, cleaner embroidery, and a significantly higher level of detail compared to traditional production methods. This process also allows us to efficiently replace or reprint individual panels if adjustments are needed without remaking the entire garment. Every uniform is professionally stitched using premium-quality threads, zippers, elastic materials, and finishing accessories to guarantee durability and comfort. Once the assembly process is complete, every product goes through a detailed inspection to ensure it meets our strict quality standards before moving to packaging.",
    },
    {
      id: "5",
      type: "h2",
      content: "Packaging & Worldwide Shipping",
    },
    {
      id: "6",
      type: "p",
      content:
        "Before shipment, every Blitzly Sports order is thoroughly inspected, counted, cleaned, and professionally prepared for delivery. Each garment is carefully checked for finishing quality, loose threads, print accuracy, and overall presentation. After final quality approval, products are steam pressed, neatly folded, and securely packaged to maintain their premium condition during transit. We work with trusted international shipping partners including DHL, FedEx, and UPS to ensure fast and reliable worldwide delivery. Every shipment includes a complete packing summary for accurate order tracking and verification. Our goal is to deliver your custom sportswear quickly while maintaining the highest production and packaging standards. Standard production and shipping timelines typically range from two to four weeks, while selected rush orders may be completed on an accelerated schedule depending on production availability.",
    },
    {
      id: "9",
      type: "button",
      content: "Request a Quote",
      link: "/contact",
    },
  ],
};

export default function OrdersFulfillment() {
  const { content } = usePageContent("orders-fulfillment");
  const page =
    content?.pageTitle || content?.blocks?.length > 0 ? content : DEFAULT;
  const blocks = page.blocks?.length > 0 ? page.blocks : DEFAULT.blocks;

  const styles = {
    heroSection: {
      position: "relative",
      width: "100%",
      height: "320px",
      display: "flex",
      alignItems: "center",
      overflow: "hidden",
      fontFamily: "sans-serif",
    },
    heroBg: {
      position: "absolute",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      objectFit: "cover",
      zIndex: 1,
    },
    heroOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      background:
        "linear-gradient(to right, rgba(0,0,0,0.7) 30%, rgba(0,0,0,0.2) 100%)",
      zIndex: 2,
    },
    container: {
      position: "relative",
      zIndex: 3,
      width: "100%",
      maxWidth: "1200px",
      margin: "0 auto",
      padding: "0 50px",
      color: "white",
    },
    title: {
      fontSize: "2.5rem",
      fontWeight: "700",
      margin: 0,
      letterSpacing: "0.5px",
      color: "#fff",
    },
    breadcrumb: {
      fontSize: "0.9rem",
      marginTop: "8px",
      color: "#d1d1d1",
      display: "flex",
      gap: "8px",
      alignItems: "center",
    },
    breadcrumbActive: {
      color: "#ffffff",
      fontWeight: "500",
    },
    bodyContent: {
      maxWidth: "1200px",
      margin: "40px auto",
      padding: "0 50px",
      lineHeight: "1.6",
    },
  };

  return (
    <div className="cms-page">
      <section style={styles.heroSection}>
        <img
          style={styles.heroBg}
          src={resolvePageMediaUrl(page.headerImage || DEFAULT.headerImage)}
          alt={page.pageTitle}
        />
        <div style={styles.heroOverlay} />

        <div style={styles.container}>
          <h1 style={styles.title}>{page.pageTitle || DEFAULT.pageTitle}</h1>
          <nav style={styles.breadcrumb}>
            <span>Home</span>
            <span style={{ opacity: 0.6 }}>&gt;</span>
            <span>Custom Your Own</span>
            <span style={{ opacity: 0.6 }}>&gt;</span>
            <span style={styles.breadcrumbActive}>
              {page.pageTitle || DEFAULT.pageTitle}
            </span>
          </nav>
        </div>
      </section>

      <div style={styles.bodyContent}>
        {blocks.map((block, i) => renderBlock(block, i))}
      </div>

      <ClothingFooter />
    </div>
  );
}
