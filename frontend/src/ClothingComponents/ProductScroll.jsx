import { useEffect, useRef } from "react";
import { useClothingSectionData } from "../context/ClothingSectionsContext";
import { resolveMotoMediaUrl } from "../utils/resolveMotoMediaUrl";

const DEFAULT_CARDS = [
  { image: "assets/img/products/1.png", heading: "AMERICAN FOOTBALL" },
  { image: "assets/img/products/2.png", heading: "GOALKEEPER JERSEY" },
  { image: "assets/img/products/3.png", heading: "LACROSSE JERSEY" },
  { image: "assets/img/products/4.png", heading: "ICE HOCKEY JERSEY" },
  { image: "assets/img/products/5.png", heading: "BASKETBALL JERSEY" },
  { image: "assets/img/products/7.jpeg", heading: "RUGBY JERSEY" },
];

const resolveItemImage = (image) => {
  if (!image) return "";
  if (image.startsWith("http://") || image.startsWith("https://")) return image;
  if (image.startsWith("/uploads/")) return resolveMotoMediaUrl(image);
  if (image.startsWith("/")) return image;
  return `/${image.replace(/^\//, "")}`;
};

export default function ProductScroll() {
  const section = useClothingSectionData("CLOTHING_SCROLL");
  const cards = (section?.scrollItems?.length ? section.scrollItems : DEFAULT_CARDS).map((item) => ({
    ...item,
    image: resolveItemImage(item.image),
  }));

  const scrollTitle = section?.scrollTitle || "New";
  const scrollTitleAccent = section?.scrollTitleAccent || "Arrivals";

  const trackRef1 = useRef(null);
  const animRef1 = useRef(null);
  const posRef1 = useRef(0);
  const pausedRef1 = useRef(false);

  const trackRef2 = useRef(null);
  const animRef2 = useRef(null);
  const posRef2 = useRef(0);
  const pausedRef2 = useRef(false);

  const CARD_WIDTH = 280;
  const SPEED = 1.2;
  const totalWidth = cards.length * CARD_WIDTH;

  useEffect(() => {
    if (cards.length === 0) return;
    posRef1.current = totalWidth;
    const animate = () => {
      if (!pausedRef1.current && trackRef1.current) {
        posRef1.current += SPEED;
        if (posRef1.current >= totalWidth * 2) posRef1.current = totalWidth;
        trackRef1.current.style.transform = `translateX(-${posRef1.current}px)`;
      }
      animRef1.current = requestAnimationFrame(animate);
    };
    animRef1.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef1.current);
  }, [cards, totalWidth]);

  useEffect(() => {
    if (cards.length === 0) return;
    posRef2.current = totalWidth;
    const animate = () => {
      if (!pausedRef2.current && trackRef2.current) {
        posRef2.current -= SPEED;
        if (posRef2.current <= 0) posRef2.current = totalWidth;
        trackRef2.current.style.transform = `translateX(-${posRef2.current}px)`;
      }
      animRef2.current = requestAnimationFrame(animate);
    };
    animRef2.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef2.current);
  }, [cards, totalWidth]);

  if (section && section.isActive === false) return null;

  const items = [...cards, ...cards, ...cards];
  if (cards.length === 0) return null;

  return (
    <>
      <style>{`
        .pscroll-root {
          background: white;
          overflow: hidden;
          padding: 40px 0;
          font-family: "Google Sans", sans-serif !important;
        }
        .pscroll-header { text-align: center; margin-bottom: 25px; }
        .pscroll-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(2rem, 4vw, 3.5rem);
          color: black;
          margin: 0;
        }
        .pscroll-viewport { overflow: hidden; width: 100%; position: relative; }
        .pscroll-track { display: flex; gap: 20px; will-change: transform; }
        .pscroll-card {
          flex: 0 0 260px;
          height: 340px;
          border-radius: 12px;
          overflow: hidden;
          position: relative;
          cursor: pointer;
          border: 1px solid rgba(255,255,255,0.1);
          transition: all 0.3s ease;
        }
        .pscroll-card img { width: 100%; height: 100%; object-fit: cover; }
        .pscroll-card-body { position: absolute; bottom: 0; padding: 15px; z-index: 2; width: 100%; }
        .pscroll-card-heading { font-family: 'Bebas Neue', sans-serif; font-size: 1rem; color: #fff; margin: 5px 0; }
        .pscroll-row-gap { height: 15px; }
      `}</style>

      <section className="pscroll-root">
        <div className="pscroll-header">
          <h2 className="pscroll-title">
            {scrollTitle} <span>{scrollTitleAccent}</span>
          </h2>
        </div>

        <div
          className="pscroll-viewport"
          onMouseEnter={() => (pausedRef1.current = true)}
          onMouseLeave={() => (pausedRef1.current = false)}
        >
          <div className="pscroll-track" ref={trackRef1}>
            {items.map((item, idx) => (
              <Card key={`r1-${idx}`} item={item} />
            ))}
          </div>
        </div>

        <div className="pscroll-row-gap" />

        <div
          className="pscroll-viewport"
          onMouseEnter={() => (pausedRef2.current = true)}
          onMouseLeave={() => (pausedRef2.current = false)}
        >
          <div className="pscroll-track" ref={trackRef2}>
            {[...items].reverse().map((item, idx) => (
              <Card key={`r2-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function Card({ item }) {
  return (
    <article className="pscroll-card">
      <img src={item.image} alt={item.heading} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to top, rgba(0,0,0,0.8), transparent)",
        }}
      />
      <div className="pscroll-card-body">
        <h3 className="pscroll-card-heading">{item.heading}</h3>
      </div>
    </article>
  );
}
