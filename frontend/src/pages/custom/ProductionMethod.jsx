import ClothingFooter from "../../ClothingComponents/ClothingFooter";
import { usePageContent, resolvePageMediaUrl } from "../../hooks/usePageContent";
import "../custom/cms.css";

const DEFAULT_SECTIONS = [
  {
    id: "s1",
    leftContent: JSON.stringify({
      heading: "Design & Product Development",
      badge: "01",
      body: "At Blitzly Sports, every custom uniform begins with a professional design and development process. Our creative team transforms ideas into high-quality digital mockups using advanced design tools and precision production technology. After finalizing the artwork, fabric panels are accurately cut using modern automated cutting systems before moving to the stitching and assembly stage. This process ensures consistency, precision, and premium-quality results for every order.",
    }),
    rightImage: "/assets/img/art.png",
  },
  {
    id: "s2",
    leftContent: JSON.stringify({
      heading: "Premium Sublimation Printing",
      badge: "02",
      body: "Blitzly Sports uses advanced sublimation printing technology to create vibrant, long-lasting sportswear designs. Sublimation printing permanently infuses colors and graphics directly into the fabric, ensuring designs never crack, peel, or fade over time. This process delivers lightweight, breathable, and flexible uniforms while allowing unlimited color combinations, patterns, logos, and custom artwork without affecting performance or comfort.",
    }),
    rightImage: "/assets/img/sub.png",
  },
  {
    id: "s3",
    leftContent: JSON.stringify({
      heading: "Professional Embroidery",
      badge: "03",
      body: "Our embroidery process is completed using high-precision computerized embroidery machines to achieve clean, durable, and professional stitching. Blitzly Sports offers fully customized embroidery solutions including team logos, brand names, player names, and sponsor designs using premium-quality threads and materials. Every embroidery design is carefully reviewed to ensure sharp detailing and a premium finish on every garment.",
    }),
    rightImage: "/assets/img/embd.png",
  },
  {
    id: "s4",
    leftContent: JSON.stringify({
      heading: "High-Quality Screen Printing",
      badge: "04",
      body: "Blitzly Sports provides premium screen printing solutions designed for durability and bold visual impact. Using high-quality inks and professional heat-curing techniques, our screen printing process delivers vibrant prints that remain sharp even after repeated use and washing. This method is ideal for team uniforms, promotional apparel, and bulk sportswear orders requiring strong color consistency and long-lasting quality.",
    }),
    rightImage: "/assets/img/screen.png",
  },
  {
    id: "s5",
    leftContent: JSON.stringify({
      heading: "Precision Sewing & Packaging",
      badge: "05",
      body: "Every garment at Blitzly Sports is stitched with precision by skilled professionals using advanced sewing equipment and premium finishing materials. Our production team carefully monitors each stage of assembly to maintain consistent quality, durability, and comfort. After production, every item is thoroughly inspected, neatly folded, and securely packaged to ensure it arrives in perfect condition with a professional presentation.",
    }),
    rightImage: "/assets/img/sewing.png",
  },
];

export default function ProductionMethod() {
  const { content } = usePageContent("production-method");
  const page = content?.pageTitle ? content : {};

  const sections =
    content?.blocks?.filter((b) => b.type === "section").length > 0
      ? content.blocks.filter((b) => b.type === "section")
      : DEFAULT_SECTIONS;

  return (
    <>
      <style>{`
        /* ── Reset & Base ── */
        .pm-wrap {
          font-family: 'Georgia', 'Times New Roman', serif;
          background: #f9f8f6;
          color: #1a1a1a;
        }

        /* ── Intro Hero ── */
        .pm-hero {
          position: relative;
          background: url('${resolvePageMediaUrl(page.headerImage || "/assets/img/s5.jpg")}') center/cover no-repeat;
          padding: 120px 60px;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          height: 50vh;
        }
        
        /* Dark overlay for background image readability */
        .pm-hero::after {
          content: '';
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          z-index: 1;
        }

        .pm-hero__inner {
          position: relative;
          z-index: 2;
          max-width: 860px;
          margin: 0 auto;
        }

        .pm-hero__title {
          font-size: clamp(40px, 6vw, 52px);
          font-weight: 400;
          line-height: 1.05;
          letter-spacing: -0.02em;
          margin: 0;
          color: white !important;
          text-transform: capitalize;
        }

        /* ── Sections Container ── */
        .pm-sections {
          max-width: 1200px;
          margin: 0 auto;
          padding: 80px 40px;
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        /* ── Individual Section ── */
        .pm-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          min-height: 520px;
          border-bottom: 1px solid #e0ddd8;
          overflow: hidden;
        }
        .pm-row:last-child {
          border-bottom: none;
        }

        .pm-row__text {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 72px 64px 72px 0;
        }
        .pm-row--reverse .pm-row__text {
          padding: 72px 0 72px 64px;
          order: 2;
        }

        .pm-row__image {
          position: relative;
          overflow: hidden;
          background: #e8e4de;
        }
        .pm-row--reverse .pm-row__image {
          order: 1;
        }
        .pm-row__image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          transition: transform 0.7s ease;
        }
        .pm-row:hover .pm-row__image img {
          transform: scale(1.04);
        }

        .pm-row__number {
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 80px;
          font-weight: 800;
          line-height: 1;
          color: #f0ede8;
          letter-spacing: -0.04em;
          margin-bottom: -8px;
          user-select: none;
        }
        .pm-row__tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #c8a96e;
          margin-bottom: 16px;
        }
        .pm-row__tag::before {
          content: '';
          display: block;
          width: 24px;
          height: 1px;
          background: #c8a96e;
        }
        .pm-row__title {
          font-size: clamp(24px, 2.8vw, 36px);
          font-weight: 400;
          line-height: 1.2;
          letter-spacing: -0.02em;
          margin: 0 0 20px;
          color: #0f0f0f;
        }
        .pm-row__body {
          font-family: 'Helvetica Neue', Arial, sans-serif;
          font-size: 15px;
          line-height: 1.75;
          color: #555;
          margin: 0 0 32px;
          max-width: 400px;
        }

        @media (max-width: 900px) {
          .pm-hero {
            padding: 80px 28px;
          }
          .pm-sections {
            padding: 40px 20px;
          }
          .pm-row {
            grid-template-columns: 1fr;
            min-height: auto;
          }
          .pm-row__image {
            height: 300px;
          }
          .pm-row__text,
          .pm-row--reverse .pm-row__text {
            padding: 48px 24px;
            order: 2;
          }
          .pm-row--reverse .pm-row__image {
            order: 1;
          }
        }
      `}</style>

      <div className="pm-wrap">
        {/* Hero Intro */}
        <div className="pm-hero">
          <div className="pm-hero__inner">
            <h1 className="pm-hero__title">
              {page.pageTitle || "Production Method"}
            </h1>
          </div>
        </div>

        {/* Alternating Sections */}
        <div className="pm-sections">
          {sections.map((section, i) => {
            let info = {
              heading: "",
              body: "",
              badge: String(i + 1).padStart(2, "0"),
            };
            try {
              info = { ...info, ...JSON.parse(section.leftContent || "{}") };
            } catch (_) {}

            const isReverse = i % 2 !== 0;

            return (
              <div
                key={section.id || i}
                className={`pm-row${isReverse ? " pm-row--reverse" : ""}`}
              >
                <div className="pm-row__text">
                  <div className="pm-row__number">{info.badge}</div>
                  <div className="pm-row__tag">{info.badge} — Method</div>
                  <h2 className="pm-row__title">
                    {info.heading || `Method ${info.badge}`}
                  </h2>
                  <p className="pm-row__body">{info.body}</p>
                </div>

                <div className="pm-row__image">
                  {section.rightImage ? (
                    <img src={resolvePageMediaUrl(section.rightImage)} alt={info.heading} />
                  ) : (
                    <div className="pm-row__image-placeholder">
                      {info.heading || `Image ${info.badge}`}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <ClothingFooter />
      </div>
    </>
  );
}
