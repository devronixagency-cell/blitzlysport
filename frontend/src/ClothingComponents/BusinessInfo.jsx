import React, { useState } from "react";
import {
  CreditCard,
  Wallet,
  ShieldCheck,
  Zap,
  Globe,
  PackageCheck,
  Box,
  MapPin,
  ArrowRight,
  Lock,
  BadgeCheck,
  Headphones,
} from "lucide-react";
import "./BusinessInfo.css";

const paymentMethods = [
  {
    id: "card",
    name: "Credit / Debit Cards",
    icon: CreditCard,
    detail: "Visa, Mastercard, AMEX — all major cards accepted worldwide",
  },
  {
    id: "wallet",
    name: "Digital Wallets",
    icon: Wallet,
    detail: "Apple Pay, Google Pay, PayPal — one-tap checkout",
  },
  {
    id: "escrow",
    name: "Secure Escrow",
    icon: ShieldCheck,
    detail: "Protected holds for large bulk orders and procurement",
  },
  {
    id: "bank",
    name: "Bank Transfer",
    icon: Zap,
    detail: "Direct B2B wire, ACH & SEPA for industrial orders",
  },
  {
    id: "payoneer",
    name: "Payoneer",
    icon: Globe,
    detail: "Cross-border B2B payments — fast, low-fee global transfers",
  },
  {
    id: "stripe",
    name: "Stripe",
    icon: ArrowRight,
    detail: "Cards, wallets & local methods — all in one checkout",
  },
];

const shippingSteps = [
  {
    num: "01",
    title: "Quality Check",
    icon: PackageCheck,
    desc: "Final inspection before sealing. Every unit verified against spec.",
  },
  {
    num: "02",
    title: "Secure Packing",
    icon: Box,
    desc: "Industrial-grade moisture-proof wrap and crating for safe transit.",
  },
  {
    num: "03",
    title: "Global Transit",
    icon: Globe,
    desc: "Air, sea & road freight — tracked across every border.",
  },
  {
    num: "04",
    title: "Door Delivery",
    icon: MapPin,
    desc: "Tracked delivery to your warehouse with proof of delivery.",
  },
];

const acceptedBadges = [
  "PayPal",
  "Payoneer",
  "Visa",
  "Mastercard",
  "Stripe",
  "AMEX",
  "Wire",
  "SEPA",
];

const trustItems = [
  { icon: Lock, label: "SSL Encrypted" },
  { icon: CreditCard, label: "PCI DSS Compliant" },
  { icon: BadgeCheck, label: "ISO 9001 Certified" },
  { icon: Headphones, label: "24/7 Order Support" },
];

const BusinessInfo = () => {
  const [hoveredPay, setHoveredPay] = useState(null);
  const [hoveredStep, setHoveredStep] = useState(null);

  return (
    <div className="bi-wrapper">
      {/* ── PAYMENT SECTION ── */}
      <section className="bi-section">
        <div className="bi-container">
          <div className="bi-header">
            <span className="bi-eyebrow">Finance</span>
            <h2 className="bi-title">
              Secure <em>Payment</em> Gateways
            </h2>
            <p className="bi-subtitle">
              Flexible options for B2B procurement, retail, and cross-border
              industrial orders.
            </p>
          </div>

          <div className="pay-grid">
            {paymentMethods.map((pm) => {
              const Icon = pm.icon;
              return (
                <div
                  key={pm.id}
                  className={`pay-card ${hoveredPay === pm.id ? "pay-card--active" : ""}`}
                  onMouseEnter={() => setHoveredPay(pm.id)}
                  onMouseLeave={() => setHoveredPay(null)}
                >
                  <div className="pay-card__accent" />
                  <div className="pay-card__icon-box">
                    <Icon size={20} strokeWidth={1.5} />
                  </div>
                  <div className="pay-card__body">
                    <h4 className="pay-card__name">{pm.name}</h4>
                    <p className="pay-card__detail">{pm.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Accepted strip */}
          <div className="accept-strip">
            <span className="accept-strip__label">We Accept</span>
            <div className="accept-strip__pills">
              {acceptedBadges.map((b) => (
                <span key={b} className="accept-pill">
                  {b}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── DIVIDER ── */}
      <div className="bi-divider" />

      {/* ── SHIPPING SECTION ── */}
      <section className="bi-section">
        <div className="bi-container">
          <div className="bi-header">
            <span className="bi-eyebrow">Logistics</span>
            <h2 className="bi-title">
              Global <em>Shipping</em> Network
            </h2>
            <p className="bi-subtitle">
              From factory floor to your facility — every step tracked,
              certified, and insured.
            </p>
          </div>

          <div className="ship-flow">
            {shippingSteps.map((step, i) => {
              const Icon = step.icon;
              const isActive = hoveredStep === i;
              return (
                <React.Fragment key={step.num}>
                  <div
                    className={`ship-step ${isActive ? "ship-step--active" : ""}`}
                    onMouseEnter={() => setHoveredStep(i)}
                    onMouseLeave={() => setHoveredStep(null)}
                  >
                    <span className="ship-step__num">{step.num}</span>
                    <div className="ship-step__icon-box">
                      <Icon size={20} strokeWidth={1.5} />
                    </div>
                    <h4 className="ship-step__title">{step.title}</h4>
                    <p className="ship-step__desc">{step.desc}</p>
                  </div>
                  {i < shippingSteps.length - 1 && (
                    <div className="ship-connector">
                      <ArrowRight size={16} strokeWidth={1.5} />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Trust badges */}
          <div className="trust-row">
            {trustItems.map((t) => {
              const Icon = t.icon;
              return (
                <div key={t.label} className="trust-item">
                  <Icon
                    size={13}
                    strokeWidth={1.5}
                    className="trust-item__icon"
                  />
                  <span>{t.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default BusinessInfo;
