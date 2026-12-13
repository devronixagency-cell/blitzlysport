import React from "react";
import "./QualitySection.css";
import { FaAward, FaCogs, FaCut, FaShippingFast } from "react-icons/fa";

const data = [
  {
    icon: <FaAward />,
    title: "PREMIUM QUALITY",
    desc: "Blitzly Sports delivers premium-grade materials and expert craftsmanship designed for maximum performance, comfort, and long-lasting durability.",
  },
  {
    icon: <FaCogs />,
    title: "EFFICIENT PRODUCTION",
    desc: "Our streamlined production system ensures fast turnaround times while maintaining strict quality control at every stage.",
  },
  {
    icon: <FaCut />,
    title: "FLEXIBLE MOQ",
    desc: "We offer low minimum order quantities to support startups, sports teams, and growing athletic brands with ease.",
  },
  {
    icon: <FaShippingFast />,
    title: "GLOBAL DELIVERY",
    desc: "Blitzly Sports provides secure worldwide shipping with reliable tracking and safe packaging for every order.",
  },
];

const QualitySection = () => {
  return (
    <section className="ps-quality-section">
      <div className="ps-quality-container">
        <p className="ps-quality-sub-heading">WHY CHOOSE BLITZLY SPORTS</p>

        <h1 className="ps-quality-main-heading">
          PERFORMANCE. <br /> PRECISION. PASSION.
        </h1>

        <p className="ps-quality-description">
          At Blitzly Sports, we are committed to delivering excellence in every
          product. From premium manufacturing standards and full customization
          options to flexible order sizes and fast production cycles.
        </p>

        <div className="ps-quality-grid">
          {data.map((item, index) => (
            <div className="ps-quality-card" key={index}>
              <div className="ps-quality-icon-box">{item.icon}</div>
              <h3 className="ps-quality-card-title">{item.title}</h3>
              <p className="ps-quality-card-desc">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default QualitySection;
