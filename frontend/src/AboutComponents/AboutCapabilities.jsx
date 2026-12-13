import React from "react";
import { ArrowRight, Bike, ClipboardCheck, Palette, Package, Shirt } from "lucide-react";
import { Link } from "react-router-dom";
import "./AboutCapabilities.css";

const capabilities = [
  {
    icon: <Bike size={21} strokeWidth={1.7} aria-hidden="true" />,
    number: "01",
    title: "Motorcycle gear",
    text: "Explore riding jackets, suits, gloves, footwear, and related gear. Share a catalog item as a reference or discuss a custom brief.",
  },
  {
    icon: <Shirt size={21} strokeWidth={1.7} aria-hidden="true" />,
    number: "02",
    title: "Team & training wear",
    text: "Discuss sportswear for teams, clubs, and activewear projects, including garment types, size runs, colors, and intended use.",
  },
  {
    icon: <Palette size={21} strokeWidth={1.7} aria-hidden="true" />,
    number: "03",
    title: "Decoration & branding",
    text: "Ask about sublimation, embroidery, and screen printing for team logos, names, and brand details on suitable products.",
  },
  {
    icon: <Package size={21} strokeWidth={1.7} aria-hidden="true" />,
    number: "04",
    title: "Custom order planning",
    text: "Bring product specifications, quantities, size breakdowns, artwork, and delivery requirements together in one manufacturing brief.",
  },
];

const orderSteps = [
  {
    number: "01",
    title: "Share the brief",
    text: "Tell us what you need, who it is for, and the intended use.",
  },
  {
    number: "02",
    title: "Confirm specifications",
    text: "Discuss category, materials, sizes, colors, artwork, and quantity.",
  },
  {
    number: "03",
    title: "Review the design",
    text: "Agree on artwork and whether a sample or prototype is required.",
  },
  {
    number: "04",
    title: "Plan production",
    text: "Confirm the quotation, production schedule, and delivery details with the team.",
  },
];

const AboutCapabilities = () => (
  <>
    <section className="about-capabilities-section" aria-labelledby="about-capabilities-title">
      <div className="about-capabilities-shell">
        <div className="about-capabilities-heading">
          <div>
            <span className="about-capabilities-eyebrow">WHAT WE DO</span>
            <h2 id="about-capabilities-title">From rider gear to teamwear.</h2>
          </div>
          <p>
            Based in Sialkot, Pakistan, Blitzly Sports works across motorcycle
            gear and sportswear. Start with a product category or bring us a
            custom project brief.
          </p>
        </div>

        <div className="about-capabilities-grid">
          {capabilities.map(({ icon, number, title, text }) => (
            <article className="about-capability-card" key={number}>
              <div className="about-capability-card-top">
                <span>{number}</span>
                {icon}
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className="about-order-section" aria-labelledby="about-order-title">
      <div className="about-order-shell">
        <div className="about-order-intro">
          <span className="about-capabilities-eyebrow">A CLEARER WAY TO START</span>
          <h2 id="about-order-title">How a custom order takes shape.</h2>
          <p>
            A complete brief helps the team understand your requirements and
            prepare a relevant manufacturing quotation.
          </p>
          <Link className="about-order-cta" to="/contact">
            Discuss your project <ArrowRight size={16} />
          </Link>
        </div>

        <div className="about-order-steps">
          {orderSteps.map((step) => (
            <article className="about-order-step" key={step.number}>
              <span className="about-order-step-number">{step.number}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </article>
          ))}
        </div>

        <aside className="about-order-checklist">
          <div className="about-order-checklist-icon"><ClipboardCheck size={21} /></div>
          <span className="about-capabilities-eyebrow">HELP US QUOTE ACCURATELY</span>
          <h3>What to include in your inquiry</h3>
          <ul>
            <li>Product type and intended use</li>
            <li>Estimated quantity and size breakdown</li>
            <li>Color, logo, and decoration requirements</li>
            <li>Reference photos, artwork, or a tech pack</li>
          </ul>
          <Link to="/contact">Prepare a project inquiry <ArrowRight size={14} /></Link>
        </aside>
      </div>
    </section>
  </>
);

export default AboutCapabilities;
