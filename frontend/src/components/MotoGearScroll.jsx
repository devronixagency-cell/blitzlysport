import { useMotoSectionData } from "../context/MotoSectionsContext";
import { resolveMotoMediaUrl } from "../utils/resolveMotoMediaUrl";

const DEFAULT_ITEMS = [
  { image: "assets/img/products/1.png", heading: "RIDING SUITS", tag: "Blitzly Performance" },
  { image: "assets/img/products/2.png", heading: "MOTO GLOVES", tag: "Blitzly Performance" },
  { image: "assets/img/products/3.png", heading: "RACING JACKETS", tag: "Blitzly Performance" },
  { image: "assets/img/products/4.png", heading: "MOTOCROSS WEAR", tag: "Blitzly Performance" },
  { image: "assets/img/products/5.png", heading: "BIKER PANTS", tag: "Blitzly Performance" },
  { image: "assets/img/products/7.jpeg", heading: "PROTECTIVE GEAR", tag: "Blitzly Performance" },
];

export default function MotoGearScroll() {
  const section = useMotoSectionData("GEAR_SCROLL");

  const products = section?.gearItems?.length ? section.gearItems : DEFAULT_ITEMS;
  const badge = section?.gearScrollBadge || "Official Collection";
  const title = section?.gearScrollTitle || "BLITZLY SPORTS";
  const subtitle = section?.gearScrollSubtitle || "GEAR";

  const loopItems = [...products, ...products, ...products, ...products];
  if (products.length === 0) return null;

  return (
    <>
      <style>{`
        .blitz-showcase {
          background: #ffffff;
          overflow: hidden;
          padding: 100px 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          position: relative;
        }
        .blitz-showcase::before {
          content: "";
          position: absolute;
          inset: 0;
          background-image: 
            linear-gradient(to right, rgba(0, 0, 0, 0.015) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0, 0, 0, 0.015) 1px, transparent 1px);
          background-size: 40px 40px;
          mask-image: radial-gradient(circle at 50% 50%, black, transparent 90%);
          pointer-events: none;
        }
        .blitz-showcase-header { text-align: center; margin-bottom: 60px; position: relative; z-index: 2; }
        .blitz-showcase-badge {
          display: inline-flex; align-items: center; gap: 6px; background: #f1f3f5;
          padding: 6px 14px; border-radius: 4px; font-size: 11px; text-transform: uppercase;
          letter-spacing: 1.5px; color: #111111; font-weight: 700; margin-bottom: 16px;
        }
        .blitz-badge-dot { width: 6px; height: 6px; background-color: #ff2e2e; border-radius: 50%; }
        .blitz-showcase-title {
          font-size: clamp(2.2rem, 4.5vw, 3.5rem); font-weight: 900; text-transform: uppercase;
          color: #111111; letter-spacing: -0.5px; margin: 0; line-height: 1.1;
        }
        .blitz-showcase-title span { color: #777777; font-weight: 400; }
        .blitz-slider-container { display: flex; flex-direction: column; gap: 30px; position: relative; z-index: 2; width: 100%; }
        .blitz-slider-wrap { width: 100%; overflow: hidden; display: flex; }
        .blitz-slider-track-left { display: flex; gap: 24px; animation: blitzScrollLeft 35s linear infinite; will-change: transform; }
        .blitz-slider-track-right { display: flex; gap: 24px; animation: blitzScrollRight 35s linear infinite; will-change: transform; }
        .blitz-slider-wrap:hover .blitz-slider-track-left,
        .blitz-slider-wrap:hover .blitz-slider-track-right { animation-play-state: paused; }
        @keyframes blitzScrollLeft { 0% { transform: translateX(0); } 100% { transform: translateX(calc(-50% - 12px)); } }
        @keyframes blitzScrollRight { 0% { transform: translateX(calc(-50% - 12px)); } 100% { transform: translateX(0); } }
        .blitz-product-card {
          flex: 0 0 310px; height: 400px; border-radius: 14px; overflow: hidden; position: relative;
          cursor: pointer; background: #f8f9fa; border: 1px solid rgba(0, 0, 0, 0.06);
          box-shadow: 0 10px 30px -15px rgba(0, 0, 0, 0.08);
          transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.45s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .blitz-product-card:hover { transform: translateY(-10px) scale(1.02); box-shadow: 0 25px 50px -20px rgba(0, 0, 0, 0.18); }
        .blitz-image-wrapper { width: 100%; height: 100%; overflow: hidden; position: relative; }
        .blitz-product-card img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.7s cubic-bezier(0.16, 1, 0.3, 1); }
        .blitz-product-card:hover img { transform: scale(1.1); }
        .blitz-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 50%, transparent 100%);
          opacity: 0.9; transition: opacity 0.4s ease;
        }
        .blitz-card-content { position: absolute; bottom: 0; left: 0; width: 100%; padding: 30px; z-index: 2; }
        .blitz-card-tag { font-size: 11px; color: #ff2e2e; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: 8px; display: inline-block; }
        .blitz-card-title { font-size: 1.4rem; font-weight: 800; color: #ffffff; margin: 0; text-transform: uppercase; line-height: 1.2; letter-spacing: -0.5px; }
        @media (max-width: 992px) {
          .blitz-showcase { padding: 80px 0; }
          .blitz-product-card { flex: 0 0 260px; height: 340px; }
          .blitz-card-title { font-size: 1.15rem; }
          .blitz-card-content { padding: 20px; }
        }
        @media (max-width: 600px) {
          .blitz-showcase { padding: 60px 0; }
          .blitz-product-card { flex: 0 0 210px; height: 290px; }
          .blitz-slider-container { gap: 20px; }
          .blitz-card-title { font-size: 1rem; }
        }
      `}</style>

      <section className="blitz-showcase">
        <div className="blitz-showcase-header">
          <div className="blitz-showcase-badge">
            <span className="blitz-badge-dot"></span>
            {badge}
          </div>
          <h2 className="blitz-showcase-title">
            {title} <span>{subtitle}</span>
          </h2>
        </div>

        <div className="blitz-slider-container">
          <div className="blitz-slider-wrap">
            <div className="blitz-slider-track-left">
              {loopItems.map((item, index) => (
                <BlitzCard key={`top-${index}`} item={item} />
              ))}
            </div>
          </div>
          <div className="blitz-slider-wrap">
            <div className="blitz-slider-track-right">
              {[...loopItems].reverse().map((item, index) => (
                <BlitzCard key={`bottom-${index}`} item={item} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function BlitzCard({ item }) {
  const imageSrc = resolveMotoMediaUrl(item.image);

  return (
    <article className="blitz-product-card">
      <div className="blitz-image-wrapper">
        <img src={imageSrc} alt={item.heading} loading="lazy" />
        <div className="blitz-overlay" />
        <div className="blitz-card-content">
          <span className="blitz-card-tag">{item.tag || "Blitzly Performance"}</span>
          <h3 className="blitz-card-title">{item.heading}</h3>
        </div>
      </div>
    </article>
  );
}
