import { useParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import "./Custom.css"; // Reuse some styles

const CARDS_DATA = [
  {
    _id: "1",
    number: "01",
    label: "Custom Design",
    icon: "🎨",
    image: "https://via.placeholder.com/400x300",
    backDesc:
      "We bring your vision to life with professional design consultations and digital mockups.",
    detailedDesc:
      "At BLITZLY SPORTS, our custom design service empowers athletes and teams to create apparel that reflects their unique identity and performance needs. From initial concept to final digital mockups, our expert designers work closely with you to ensure every detail aligns with your brand and athletic goals.",
    benefits: [
      "Professional design consultations",
      "High-resolution digital mockups",
      "Brand alignment and customization",
      "Athlete-specific design considerations",
    ],
  },
  {
    _id: "2",
    number: "02",
    label: "Fabric Selection",
    icon: "🧵",
    image: "https://via.placeholder.com/400x300",
    backDesc:
      "Choose from over 50+ premium fabrics ranging from organic cotton to performance synthetics.",
    detailedDesc:
      "BLITZLY SPORTS offers an extensive selection of premium fabrics designed for athletic performance. Whether you need moisture-wicking synthetics for intense training or comfortable organic cotton for everyday wear, our fabric experts guide you through options that prioritize comfort, durability, and functionality.",
    benefits: [
      "Over 50 premium fabric options",
      "Performance-enhancing materials",
      "Sustainable and eco-friendly choices",
      "Durability and comfort testing",
    ],
  },
  {
    _id: "3",
    number: "03",
    label: "Bulk Production",
    icon: "🏭",
    image: "https://via.placeholder.com/400x300",
    backDesc:
      "Scalable manufacturing solutions for businesses of all sizes with strict quality control.",
    detailedDesc:
      "BLITZLY SPORTS provides scalable bulk production capabilities to meet the demands of teams, clubs, and organizations. Our state-of-the-art manufacturing facilities ensure consistent quality across all orders, from small team uniforms to large-scale corporate apparel needs.",
    benefits: [
      "Scalable production for any size order",
      "Strict quality control processes",
      "Fast turnaround times",
      "Competitive bulk pricing",
    ],
  },
  {
    _id: "4",
    number: "04",
    label: "Embroidery & Print",
    icon: "👕",
    image: "https://via.placeholder.com/400x300",
    backDesc:
      "High-definition screen printing and precision embroidery for logos and custom branding.",
    detailedDesc:
      "Make your mark with BLITZLY SPORTS' high-quality embroidery and printing services. Our precision embroidery and HD screen printing bring logos, names, and branding to life on any fabric, ensuring your team or brand stands out with professional, long-lasting results.",
    benefits: [
      "High-definition screen printing",
      "Precision embroidery services",
      "Long-lasting color vibrancy",
      "Custom logo and branding options",
    ],
  },
];

export default function CustomDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const card = CARDS_DATA.find((c) => c._id === id);

  useEffect(() => {
    if (!card) {
      navigate("/clothing"); // Redirect if invalid id
    }
  }, [card, navigate]);

  if (!card) {
    return <div>Loading...</div>;
  }

  return (
    <section className="custom-detail-section">
      <div className="cms-texture" aria-hidden="true" />
      <div className="cms-top-stripe" aria-hidden="true" />

      <div className="custom-detail-container">
        <button
          className="back-button"
          onClick={() => navigate("/clothing#about")}
        >
          ← Back to Services
        </button>

        <div className="detail-header">
          <span className="cms-eyebrow">{card.number}</span>
          <h1 className="detail-title">
            {card.icon} {card.label}
          </h1>
          <div className="cms-rule">
            <span />
            <span className="cms-rule-dot" />
            <span />
          </div>
        </div>

        <div className="detail-content">
          <div className="detail-image">
            <img src={card.image} alt={card.label} />
          </div>

          <div className="detail-info">
            <p className="detail-desc">{card.detailedDesc}</p>

            <h3>Key Benefits</h3>
            <ul className="benefits-list">
              {card.benefits.map((benefit, index) => (
                <li key={index}>{benefit}</li>
              ))}
            </ul>

            <div className="detail-actions">
              <button
                className="cms-action-btn cms-btn-quote"
                onClick={() => navigate("/clothing-contact")}
              >
                Get Quote
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}