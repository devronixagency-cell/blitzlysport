import { useRef, useEffect } from "react";
import "./Testimonials.css";

const testimonials = [
  {
    id: 1,
    quote:
      "The quality of the uniforms exceeded every expectation. Every stitch, every detail was perfect. Our team looked and felt like champions from day one.",
    name: "Marcus Williams",
    role: "Head Coach",
    club: "Phoenix Strikers FC",
    initials: "MW",
    sport: "SOCCER",
    rating: 5,
  },
  {
    id: 2,
    quote:
      "We've worked with many suppliers over the years, but none match the craftsmanship and attention to detail. Our basketball jerseys are absolutely elite.",
    name: "Sarah Thompson",
    role: "Team Manager",
    club: "Brooklyn Ballers",
    initials: "ST",
    sport: "BASKETBALL",
    rating: 5,
  },
  {
    id: 3,
    quote:
      "Customization was seamless. They nailed our exact color palette and logo placement on the first try. The rugby kits held up through an entire brutal season.",
    name: "James O'Brien",
    role: "Team Captain",
    club: "Dublin Wolves RFC",
    initials: "JO",
    sport: "RUGBY",
    rating: 5,
  },
  {
    id: 4,
    quote:
      "Fast turnaround, premium fabric, and a design process that actually listened to us. Our baseball team has never looked this professional.",
    name: "Carlos Rivera",
    role: "Athletic Director",
    club: "Westside Academy",
    initials: "CR",
    sport: "BASEBALL",
    rating: 5,
  },
  {
    id: 5,
    quote:
      "Ordered full kits for our entire league. The fit, the finish, the durability — all world class. We'll be ordering again next season without question.",
    name: "Derek Johnson",
    role: "League Commissioner",
    club: "Midwest Gridiron",
    initials: "DJ",
    sport: "FOOTBALL",
    rating: 5,
  },
  {
    id: 6,
    quote:
      "Absolutely outstanding service from start to finish. The lacrosse uniforms were delivered ahead of schedule and the team loved every detail.",
    name: "Emily Carter",
    role: "Program Director",
    club: "Eastwood Lacrosse Club",
    initials: "EC",
    sport: "LACROSSE",
    rating: 5,
  },
];

// Triplicate for seamless infinite loop
const ITEMS = [...testimonials, ...testimonials, ...testimonials];

const CARD_WIDTH = 420;
const GAP = 24;
const STEP = CARD_WIDTH + GAP;
const SPEED = 2; // px per frame — increase for faster

export default function Testimonials() {
  const trackRef = useRef(null);
  const headerRef = useRef(null);
  const animRef = useRef(null);
  const pausedRef = useRef(false);
  const posRef = useRef(0);

  const TOTAL_ORIGINAL = testimonials.length * STEP;

  /* ── Infinite auto-scroll ── */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    // Start at second copy so we can loop in both directions
    posRef.current = TOTAL_ORIGINAL;
    track.scrollLeft = posRef.current;

    const tick = () => {
      if (!pausedRef.current) {
        posRef.current += SPEED;
        // When end of second copy reached → silently jump back
        if (posRef.current >= TOTAL_ORIGINAL * 2) {
          posRef.current -= TOTAL_ORIGINAL;
        }
        track.scrollLeft = posRef.current;
      }
      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, [TOTAL_ORIGINAL]);

  /* ── Pause on hover ── */
  const pause = () => {
    pausedRef.current = true;
  };
  const resume = () => {
    pausedRef.current = false;
  };

  /* ── Header reveal ── */
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("ts-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.1 },
    );
    if (headerRef.current) io.observe(headerRef.current);
    return () => io.disconnect();
  }, []);

  /* ── Card reveal ── */
  useEffect(() => {
    const cards = document.querySelectorAll(".ts-card");
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("ts-card-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.05 },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <section className="ts-section">
      <div className="ts-deco-number" aria-hidden>
        05
      </div>

      {/* Header */}
      <div className="ts-header" ref={headerRef}>
        <span className="ts-eyebrow">
          <span className="ts-eyebrow-line" />
          CLIENT REVIEWS
          <span className="ts-eyebrow-line" />
        </span>
        <h2 className="ts-heading">
          What Our <em>Clients</em> Say
        </h2>
        <p className="ts-subtext">
          Trusted by coaches, managers, and athletes worldwide.
        </p>
      </div>

      {/* Infinite Slider */}
      <div
        className="ts-slider-outer"
        onMouseEnter={pause}
        onMouseLeave={resume}
        onTouchStart={pause}
        onTouchEnd={resume}
      >
        <div className="ts-fade-left" />
        <div className="ts-fade-right" />

        <div className="ts-track ts-track--infinite" ref={trackRef}>
          {ITEMS.map((t, i) => (
            <div
              className="ts-card ts-card-in"
              key={`${t.id}-${i}`}
              style={{ "--delay": "0s" }}
            >
              <div className="ts-card-top">
                <div className="ts-stars">
                  {[...Array(t.rating)].map((_, si) => (
                    <svg key={si} className="ts-star" viewBox="0 0 12 12">
                      <path
                        d="M6 0.5L7.35 4.3H11.4L8.2 6.7L9.4 10.5L6 8.1L2.6 10.5L3.8 6.7L0.6 4.3H4.65Z"
                        fill="currentColor"
                      />
                    </svg>
                  ))}
                </div>
                <span className="ts-sport-badge">{t.sport}</span>
              </div>

              <div className="ts-quote-icon" aria-hidden>
                "
              </div>
              <blockquote className="ts-quote">{t.quote}</blockquote>
              <div className="ts-card-divider" />

              <div className="ts-author">
                <div className="ts-avatar">
                  <span>{t.initials}</span>
                </div>
                <div className="ts-author-text">
                  <p className="ts-author-name">{t.name}</p>
                  <p className="ts-author-meta">
                    {t.role} &mdash; <span>{t.club}</span>
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
