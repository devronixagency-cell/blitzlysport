import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ProductCard() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(50);
  const [active, setActive] = useState(0);
  const [isDown, setIsDown] = useState(false);
  const startXRef = useRef(0);
  const cursorRef = useRef(null);
  const cursor2Ref = useRef(null);

  const speedWheel = 0.02;
  const speedDrag = -0.1;

  const galleryData = [
    {
      image: "/assets/img/c1.jpg",
      heading: "T-SHIRTS",
      link: "/clothing-products/men/shirt",
    },
    {
      image: "/assets/img/tracks.jpg",
      heading: "TRACK SUITS",
      link: "/clothing-products/men/tracksuits",
    },
    {
      image: "/assets/img/wtracks.jpg",
      heading: "TRACK SUITS",
      link: "/clothing-products/women/track-suits",
    },
    {
      image: "/assets/img/leathers.jpg",
      heading: "JACKETS",
      link: "/clothing-products/men/leather-jackets",
    },
    {
      image: "/assets/img/shirts.jpg",
      heading: "SWEAT SHIRTS",
      link: "/clothing-products/men/shirt",
    },
    {
      image: "/assets/img/womenh.jpeg",
      heading: "HOODIES",
      link: "/clothing-products/women/hoodies",
    },
    {
      image: "/assets/img/legging.jpg",
      heading: "LEGGINGS",
      link: "/clothing-products/women/leggings",
    },
  ];

  const getZindex = (array, index) => {
    return array.map((_, i) =>
      index === i ? array.length : array.length - Math.abs(index - i),
    );
  };

  const animate = () => {
    const clampedProgress = Math.max(0, Math.min(progress, 100));
    const newActive = Math.floor(
      (clampedProgress / 100) * (galleryData.length - 1),
    );
    setActive(newActive);
  };

  useEffect(() => {
    animate();
  }, [progress]);

  const handleWheel = (e) => {
    const wheelProgress = e.deltaY * speedWheel;
    setProgress((prev) => prev + wheelProgress);
  };

  const handleMouseMove = (e) => {
    if (cursorRef.current && cursor2Ref.current) {
      const x = e.clientX;
      const y = e.clientY;
      cursorRef.current.style.transform = `translate(${x}px, ${y}px)`;
      cursor2Ref.current.style.transform = `translate(${x}px, ${y}px)`;
    }

    if (!isDown) return;
    const x = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const mouseProgress = (x - startXRef.current) * speedDrag;
    setProgress((prev) => prev + mouseProgress);
    startXRef.current = x;
  };

  const handleMouseDown = (e) => {
    setIsDown(true);
    startXRef.current = e.clientX || (e.touches && e.touches[0].clientX) || 0;
  };

  const handleMouseUp = () => {
    setIsDown(false);
  };

  const handleItemClick = (index, link) => {
    const newProgress = (index / galleryData.length) * 100 + 10;
    setProgress(newProgress);
    setTimeout(() => {
      navigate(link);
    }, 400);
  };

  useEffect(() => {
    document.addEventListener("wheel", handleWheel);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("touchstart", handleMouseDown);
    document.addEventListener("touchmove", handleMouseMove);
    document.addEventListener("touchend", handleMouseUp);

    return () => {
      document.removeEventListener("wheel", handleWheel);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("touchstart", handleMouseDown);
      document.removeEventListener("touchmove", handleMouseMove);
      document.removeEventListener("touchend", handleMouseUp);
    };
  }, [isDown, progress]);

  return (
    <>
      <section className="carousel-section">
        <div className="carousel">
          {galleryData.map((item, index) => {
            const zIndex = getZindex(galleryData, active)[index];
            const activeValue = (index - active) / galleryData.length;

            return (
              <div
                key={index}
                className="carousel-item"
                style={{
                  "--zIndex": zIndex,
                  "--active": activeValue,
                }}
                onClick={() => handleItemClick(index, item.link)}
              >
                <div className="carousel-box">
                  <div className="carousel-overlay"></div>
                  <div className="carousel-title">{item.heading}</div>
                  <div className="carousel-num">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <img src={item.image} alt={item.heading} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <style jsx>{`
        .carousel-section {
          overflow: hidden;
          position: relative;
          background: white;
          min-height: 100vh;
          font-family: "SF Pro Display", "Montserrat", sans-serif;
        }

        .carousel {
          position: relative;
          z-index: 1;
          height: 100vh;
          overflow: hidden;
          pointer-events: none;
        }

        .carousel-item {
          --items: 10;
          --width: clamp(150px, 30vw, 320px);
          --height: clamp(200px, 40vw, 420px);
          --x: calc(var(--active) * 800%);
          --y: calc(var(--active) * 200%);
          --rot: calc(var(--active) * 120deg);

          overflow: hidden;
          position: absolute;
          z-index: var(--zIndex);
          width: var(--width);
          height: var(--height);
          margin: calc(var(--height) * -0.5) 0 0 calc(var(--width) * -0.5);
          border-radius: 12px;
          top: 50%;
          left: 50%;
          user-select: none;
          transform-origin: 0% 100%;
          background: #000;
          pointer-events: all;
          transform: translate(var(--x), var(--y)) rotate(var(--rot));
          transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
          cursor: pointer;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        }

        .carousel-item:hover {
          transform: translate(var(--x), var(--y)) rotate(var(--rot))
            scale(1.05);
          box-shadow: 0 30px 80px rgba(0, 0, 0, 0.7);
        }

        .carousel-box {
          position: absolute;
          z-index: 1;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          transition: all 0.3s ease;
        }

        .carousel-overlay {
          position: absolute;
          z-index: 1;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            to bottom,
            rgba(0, 0, 0, 0.2) 0%,
            rgba(0, 0, 0, 0.6) 100%
          );
          transition: opacity 0.3s ease;
        }

        .carousel-item:hover .carousel-overlay {
          opacity: 0.7;
        }

        .carousel-title {
          position: absolute;
          z-index: 2;
          color: #ffffff;
          bottom: 20px;
          left: 20px;
          font-size: clamp(1.3rem, 2.5vw, 28px);
          font-weight: 700;
          letter-spacing: 1.5px;
          text-shadow: 2px 2px 8px rgba(0, 0, 0, 0.8);
        }

        .carousel-num {
          position: absolute;
          z-index: 2;
          color: #ffffff;
          top: 15px;
          right: 20px;
          font-size: clamp(18px, 8vw, 70px);
          font-weight: 300;
          opacity: 0.6;
          font-family: "SF Pro Display", sans-serif;
        }

        .carousel-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          pointer-events: none;
          transition: transform 0.3s ease;
        }

        .carousel-item:hover .carousel-box img {
          transform: scale(1.05);
        }

        .layout {
          position: absolute;
          z-index: 0;
          top: 0;
          left: 0;
          width: 100%;
          height: 100vh;
          pointer-events: none;
          color: black;
        }

        .layout::before {
          content: "";
          position: absolute;
          z-index: 1;
          top: 0;
          left: 90px;
          width: 1px;
          height: 100%;
          background: rgba(255, 255, 255, 0.1);
        }

        .layout-box {
          position: absolute;
          bottom: 40px;
          left: 30px;
          color: black;
          transform-origin: 0% 10%;
          transform: rotate(-90deg);
          font-size: 10px;
          line-height: 1.6;
          text-transform: uppercase;
          opacity: 0.5;
          letter-spacing: 2px;
          font-weight: 300;
        }

        .cursor {
          position: fixed;
          z-index: 10;
          top: 0;
          left: 0;
          --size: 40px;
          width: var(--size);
          height: var(--size);
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.3);
          margin: calc(var(--size) * -0.5) 0 0 calc(var(--size) * -0.5);
          transition: transform 0.85s cubic-bezier(0, 0.02, 0, 1);
          pointer-events: none;
          display: none;
        }

        .cursor2 {
          --size: 8px;
          transition-duration: 0.7s;
          background: rgba(255, 255, 255, 0.8);
          border: none;
          display: none;
        }

        @media (pointer: fine) {
          .cursor {
            display: block;
          }
        }

        @media (max-width: 1200px) {
          .bottom-cards {
            grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
            gap: 25px;
            padding: 60px 40px;
          }
        }

        @media (max-width: 768px) {
          .carousel-item {
            --width: clamp(120px, 40vw, 200px);
            --height: clamp(160px, 50vw, 280px);
          }

          .layout::before {
            left: 20px;
          }

          .layout-box {
            left: 10px;
            font-size: 8px;
          }

          .bottom-cards {
            grid-template-columns: 1fr;
            gap: 20px;
            padding: 40px 20px;
          }

          .bottom-card-image {
            height: 280px;
          }

          .bottom-card-content {
            padding: 20px;
          }

          .bottom-card-content h3 {
            font-size: 18px;
          }

          .bottom-card-number {
            font-size: 28px;
          }
        }
      `}</style>
    </>
  );
}
