import React from "react";
import { Package, ShieldCheck, UserRound } from "lucide-react";
import "../../styles/user/Login.css";

const authFeatures = [
  {
    Icon: UserRound,
    title: "Your account, your way",
    description: "Keep your details and preferences in one place.",
  },
  {
    Icon: Package,
    title: "Stay up to date",
    description: "Get the latest updates about your orders.",
  },
  {
    Icon: ShieldCheck,
    title: "Secure by design",
    description: "Your information stays private and protected.",
  },
];

const CustomerAuthFrame = ({
  children,
  brandTag = "Official store",
  brandKicker = "A better way to shop",
  brandTitle = "Everything you need, in one place.",
  brandDescription = "Sign in or create an account to enjoy a more personal BLITZLY experience.",
  clothing = false,
  wide = false,
}) => (
  <main
    className={`customer-login-page customer-auth-page${clothing ? " customer-login-clothing" : ""}`}
  >
    <div
      className={`customer-login-card customer-auth-card${wide ? " customer-auth-card-wide" : ""}`}
    >
      <aside className="customer-login-brand">
        <div className="customer-login-brand-top">
          <p className="customer-login-wordmark">BLITZLY</p>
          <span className="customer-login-brand-tag">{brandTag}</span>
        </div>

        <div className="customer-login-brand-content">
          <p className="customer-login-kicker">{brandKicker}</p>
          <h1 className="customer-login-brand-title">{brandTitle}</h1>
          <p className="customer-login-brand-description">{brandDescription}</p>

          <div className="customer-login-features">
            {authFeatures.map(({ Icon, title, description }) => (
              <div className="customer-login-feature" key={title}>
                <span className="customer-login-feature-icon">
                  {React.createElement(Icon, {
                    size: 18,
                    "aria-hidden": true,
                  })}
                </span>
                <span className="customer-login-feature-copy">
                  <span className="customer-login-feature-title">{title}</span>
                  <span className="customer-login-feature-description">
                    {description}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="customer-login-brand-footer">
          <ShieldCheck size={15} aria-hidden="true" />
          <span>Made for movement. Designed for you.</span>
        </div>
      </aside>

      <section className="customer-login-form-section">
        <div
          className={`customer-login-form-container${wide ? " customer-auth-form-container-wide" : ""}`}
        >
          {children}
        </div>
      </section>
    </div>
  </main>
);

export default CustomerAuthFrame;
