import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useClothingSectionData } from "../context/ClothingSectionsContext";
import { resolveMotoMediaUrl } from "../utils/resolveMotoMediaUrl";
import "./PuffinAbout.css";

const DEFAULT_FEATURES = [
  "Established Excellence Since 2010",
  "Trusted by Elite Athletes Worldwide",
  "High-Performance Apparel Engineering",
  "OEM Services for Global Brands",
  "Advanced Fabrics, Modern Designs",
  "Precision Manufacturing, Proven Quality",
];

function useCountUp(target, duration = 2000, startCounting = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!startCounting) return;
    let start = 0;
    const step = Math.ceil(target / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [startCounting, target, duration]);
  return count;
}

export default function PuffinAbout() {
  const section = useClothingSectionData("CLOTHING_PUFFIN");
  const leftRef = useRef(null);
  const rightRef = useRef(null);
  const statsRef = useRef(null);
  const [counting, setCounting] = useState(false);

  const yearsExp = section?.puffinYearsExperience ?? 15;
  const happyClients = section?.puffinHappyClients ?? 120;
  const projectsDisplay = section?.puffinProjectsDisplay || "10M";
  const features = section?.puffinFeatures?.length ? section.puffinFeatures : DEFAULT_FEATURES;

  const yearsCount = useCountUp(yearsExp, 1800, counting);
  const clientsCount = useCountUp(happyClients, 1800, counting);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("ab-in");
            if (entry.target === statsRef.current) setCounting(true);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );

    [leftRef, rightRef, statsRef].forEach((r) => r.current && io.observe(r.current));
    return () => io.disconnect();
  }, []);

  if (section && section.isActive === false) return null;

  return (
    <section className="ab-section">
      <div className="ab-texture" aria-hidden />

      <div className="ab-container">
        <div className="ab-left" ref={leftRef}>
          <div className="ab-img-main">
            <img
              src={resolveMotoMediaUrl(section?.puffinMainImage || "/assets/img/main6.jpeg")}
              alt="Blitzly Sports manufacturing"
            />
            <div className="ab-img-main-shine" />
          </div>

          <div className="ab-img-float ab-img-float--tr">
            <img
              src={resolveMotoMediaUrl(section?.puffinTopRightImage || "/assets/img/gallery/staff.jpeg")}
              alt="Stitching workshop"
            />
          </div>

          <div className="ab-img-float ab-img-float--bl">
            <img
              src={resolveMotoMediaUrl(section?.puffinBottomLeftImage || "/assets/img/gallery/exe.png")}
              alt="Sports apparel"
            />
          </div>

          <div className="ab-badge">
            <span className="ab-badge-icon">✦</span>
            <span className="ab-badge-text">{section?.puffinBadgeText || "Premium Quality"}</span>
          </div>
        </div>

        <div className="ab-right" ref={rightRef}>
          <span className="ab-eyebrow">{section?.puffinEyebrow || "About Blitzly Sports"}</span>

          <h2
            className="ab-heading"
            dangerouslySetInnerHTML={{
              __html:
                section?.puffinHeading ||
                "Trusted Sportswear<br /><em>Excellence</em> by Blitzly Sports <br/> Since 2010",
            }}
          />

          <p
            className="ab-desc"
            dangerouslySetInnerHTML={{
              __html:
                section?.puffinDescription ||
                "Since 2010, <strong>Blitzly Sports</strong> has been delivering premium-quality <strong>sportswear and athletic apparel</strong> for professional teams, athletes, and active lifestyles worldwide.",
            }}
          />

          <div className="ab-stats" ref={statsRef}>
            <div className="ab-stat">
              <span className="ab-stat-val">
                {yearsCount}
                <sup>+</sup>
              </span>
              <span className="ab-stat-label">Years of Experience</span>
            </div>
            <div className="ab-stat-div" />
            <div className="ab-stat">
              <span className="ab-stat-val">
                {projectsDisplay}
                <sup>+</sup>
              </span>
              <span className="ab-stat-label">Projects Delivered</span>
            </div>
            <div className="ab-stat-div" />
            <div className="ab-stat">
              <span className="ab-stat-val">
                {clientsCount}
                <sup>+</sup>
              </span>
              <span className="ab-stat-label">Happy Clients</span>
            </div>
          </div>

          <ul className="ab-features">
            {features.map((f, i) => (
              <li key={i} className="ab-feature-item" style={{ "--fi": i }}>
                <span className="ab-feature-check">
                  <svg width="12" height="9" viewBox="0 0 12 9" fill="none">
                    <path
                      d="M1 4.5L4.5 8L11 1"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                {f}
              </li>
            ))}
          </ul>

          <div className="ab-actions">
            <Link to={section?.puffinPrimaryBtnLink || "/clothing-contact"} className="ab-btn ab-btn--primary">
              {section?.puffinPrimaryBtnText || "Get Free Quote"}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M2 7h10M7 2l5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
            <Link to={section?.puffinSecondaryBtnLink || "/clothing-shop"} className="ab-btn ab-btn--ghost">
              {section?.puffinSecondaryBtnText || "View Products"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
