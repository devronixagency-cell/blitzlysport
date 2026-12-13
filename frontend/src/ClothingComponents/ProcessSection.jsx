import React from "react";
import {
  Palette,
  Layers,
  Sticker,
  Printer,
  Scissors,
  Truck,
} from "lucide-react";
import "./ProcessSection.css";

const steps = [
  {
    title: "Art & Development",
    desc: "Creative design and digital mockups to bring your ideas to life.",
    icon: <Palette size={40} />,
  },
  {
    title: "Sublimation Process",
    desc: "Vibrant colors and long-lasting performance fabrics via heat transfer.",
    icon: <Layers size={40} />,
  },
  {
    title: "Embroidery Process",
    desc: "Advanced machines for premium detailing and professional finishing.",
    icon: <Sticker size={40} />,
  },
  {
    title: "Screen Printing",
    desc: "Durable techniques for bold and impactful designs on all apparel.",
    icon: <Printer size={40} />,
  },
  {
    title: "Sewing & Assembly",
    desc: "Expert stitching ensures perfect fitting and long-term durability.",
    icon: <Scissors size={40} />,
  },
  {
    title: "Packing & Shipping",
    desc: "Carefully packed and shipped worldwide with safety assurance.",
    icon: <Truck size={40} />,
  },
];

const ProcessSection = () => {
  return (
    <section className="process-section">
      <div className="container">
        <div className="header-area">
          <span className="sub-title">OUR PROCESS</span>
          <h2 className="main-title">
            SEAMLESS PRODUCTION, <br /> <span>PERFECT DELIVERY</span>
          </h2>
        </div>

        <div className="process-grid">
          {steps.map((step, index) => (
            <div key={index} className="process-card">
              <div className="card-inner">
                <div className="step-number">0{index + 1}</div>
                <div className="icon-box">{step.icon}</div>
                <div className="content-box">
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
