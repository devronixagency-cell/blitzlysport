import { ArrowDownToLine, ArrowUpRight, FileText } from "lucide-react";
import "./CatalogSection.css";

const catalogs = [
  {
    id: "sportswear",
    title: "Sportswear Collection",
    description:
      "Performance apparel for training, teams, and everyday wear.",
    image: "/assets/img/catalog/1.jpeg",
    imageAlt: "Folded sports shirts from the Blitzly sportswear collection",
    pdf: "/assets/img/catalog/1.pdf",
  },
  {
    id: "teamwear",
    title: "Custom Teamwear",
    description:
      "Custom kits and team essentials, made to match your club.",
    image: "/assets/img/catalog/2.jpeg",
    imageAlt: "Tracksuits from the Blitzly custom teamwear collection",
    pdf: "/assets/img/catalog/2.pdf",
  },
];

export default function CatalogSection() {
  return (
    <section className="catalog" aria-labelledby="catalog-heading">
      <div className="catalog__inner">
        <header className="catalog__header">
          <h2 id="catalog-heading" className="catalog__title">
            Browse the full range, page by page.
          </h2>
          <p className="catalog__intro">
            Two catalogs covering our sportswear and custom teamwear. Open one
            in your browser, or download it to share with your team.
          </p>
        </header>

        <div className="catalog__grid">
          {catalogs.map((item) => (
            <article className="catalog-card" key={item.id}>
              <div className="catalog-card__spine" aria-hidden="true">
                <span>Blitzly catalog</span>
              </div>

              <div className="catalog-card__body">
                <div className="catalog-card__media">
                  <img
                    className="catalog-card__image"
                    src={item.image}
                    alt={item.imageAlt}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="catalog-card__badge">
                    <FileText size={14} aria-hidden="true" />
                    PDF
                  </span>
                </div>

                <div className="catalog-card__info">
                  <h3 className="catalog-card__name">{item.title}</h3>
                  <p className="catalog-card__text">{item.description}</p>

                  <div className="catalog-card__actions">
                    <a
                      className="catalog-btn catalog-btn--primary"
                      href={item.pdf}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`View ${item.title} catalog (opens in a new tab)`}
                    >
                      View catalog
                      <ArrowUpRight size={18} aria-hidden="true" />
                    </a>
                    <a
                      className="catalog-btn catalog-btn--ghost"
                      href={item.pdf}
                      download
                      aria-label={`Download ${item.title} catalog`}
                    >
                      <ArrowDownToLine size={18} aria-hidden="true" />
                      Download
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}