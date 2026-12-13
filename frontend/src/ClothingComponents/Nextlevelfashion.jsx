import { useState } from "react";

const CARDS = [
  {
    id: 1,
    img: "/assets/img/woment.png",
    label: "Women Tracksuit ",
    bg: "#1a1a1a",
  },
  {
    id: 2,
    img: "/assets/img/s3.png",
    label: "American Football ",
    bg: "#2a3a2a",
  },
  {
    id: 3,
    img: "/assets/img/bsk.png",
    label: "Soccer Uniform",
    bg: "#1a1a2a",
  },
  {
    id: 4,
    img: "/assets/img/bgh.png",
    label: "Women Hoodies",
    bg: "#2a1a1a",
  },
];

export default function NextLevelFashion() {
  const [hovered, setHovered] = useState(null);

  return (
    <div style={s.root}>
      <style>{css}</style>

      {/* ── HEADLINE ── */}
      <div style={s.headline}>
        <span style={s.headWord}>NEXT</span>
        <span style={s.headAccent}>LEVEL</span>
        <span style={s.headWord}>FASHION</span>
      </div>

      {/* ── CARD GRID ── */}
      <div style={s.grid}>
        {CARDS.map((card, i) => (
          <div
            key={card.id}
            style={{ ...s.card, background: card.bg }}
            className="ncard"
            onMouseEnter={() => setHovered(card.id)}
            onMouseLeave={() => setHovered(null)}
          >
            {/* image */}
            <img
              src={card.img}
              alt={card.label}
              style={{
                ...s.cardImg,
                transform: hovered === card.id ? "scale(1.07)" : "scale(1)",
              }}
            />

            {/* dark overlay */}
            <div style={s.cardOverlay} />

            {/* arrow icon top-right */}
            <div
              style={{
                ...s.arrow,
                background:
                  hovered === card.id ? "#fff" : "rgba(255,255,255,0.15)",
                color: hovered === card.id ? "#0f0f0f" : "#fff",
              }}
            >
              ↗
            </div>

            {/* label bottom-left */}
            <div style={s.labelWrap}>
              {card.label.split("\n").map((line, li) => (
                <span key={li} style={s.label}>
                  {line}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── design tokens ── */
const GOLD = "red"; /* vivid lime-green like the original's green accent */
const BG = "#f0f0e8"; /* same warm off-white as reference */

const s = {
  root: {
    background: BG,
    fontFamily: "'Barlow Condensed','Arial Narrow',Arial,sans-serif",
    overflowX: "hidden",
    paddingBottom: "0",
  },

  /* HEADLINE */
  headline: {
    display: "flex",
    alignItems: "center",
    gap: "clamp(8px, 1.5vw, 24px)",
    padding:
      "clamp(14px, 3vw, 32px) clamp(16px, 3vw, 40px) clamp(10px, 2vw, 20px)",
    flexWrap: "wrap",
    lineHeight: 1,
  },
  headWord: {
    fontFamily: "'Barlow Condensed','Arial Narrow',Arial,sans-serif",
    fontSize: "clamp(48px, 9vw, 120px)",
    fontWeight: 900,
    color: "#0f0f0f",
    letterSpacing: "-1px",
    textTransform: "uppercase",
    lineHeight: 1,
  },
  headAccent: {
    fontFamily: "'Barlow Condensed','Arial Narrow',Arial,sans-serif",
    fontSize: "clamp(48px, 9vw, 120px)",
    fontWeight: 900,
    color: GOLD,
    letterSpacing: "-1px",
    textTransform: "uppercase",
    lineHeight: 1,
  },

  /* GRID — 4 equal columns, no gap exactly like reference */
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "3px",
  },

  card: {
    position: "relative",
    aspectRatio: "0.72 / 1",
    overflow: "hidden",
    cursor: "pointer",
  },

  cardImg: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: "center top",
    display: "block",
    transition: "transform 0.55s cubic-bezier(.22,1,.36,1)",
  },

  /* gradient overlay darkening bottom half */
  cardOverlay: {
    position: "absolute",
    inset: 0,
    background:
      "linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.3) 45%, rgba(0,0,0,0.08) 100%)",
    transition: "opacity 0.3s",
  },

  /* ↗ arrow pill — top right */
  arrow: {
    position: "absolute",
    top: "14px",
    right: "14px",
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    fontWeight: 700,
    transition: "all 0.25s",
    zIndex: 3,
    border: "1.5px solid rgba(255,255,255,0.35)",
  },

  /* text label — bottom left */
  labelWrap: {
    position: "absolute",
    bottom: "16px",
    left: "14px",
    right: "14px",
    zIndex: 3,
    display: "flex",
    flexDirection: "column",
    gap: "0",
  },
  label: {
    display: "block",
    fontFamily: "'Barlow Condensed','Arial Narrow',Arial,sans-serif",
    fontSize: "clamp(16px, 2.2vw, 28px)",
    fontWeight: 800,
    color: "#ffffff",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    lineHeight: 1.1,
    textShadow: "0 2px 8px rgba(0,0,0,0.4)",
  },
};

const css = `
@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800;900&display=swap');

.ncard { transition: box-shadow 0.25s; }
.ncard:hover { z-index: 2; box-shadow: 0 0 0 3px red; }

@media (max-width: 700px) {
  div[style*="repeat(4, 1fr)"] {
    grid-template-columns: repeat(2, 1fr) !important;
  }
}
@media (max-width: 420px) {
  div[style*="repeat(4, 1fr)"] {
    grid-template-columns: 1fr !important;
  }
}
`;
