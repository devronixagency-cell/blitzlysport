import React from "react";

const FaqHeader = () => {
  const handleScrollDown = (e) => {
    e.preventDefault();
    const pageWrapper = document.getElementById("page_wrapper");
    if (pageWrapper) {
      pageWrapper.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      {/* Google Fonts Import */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Inter:wght@400;500;600&family=Neue+Montreal:wght@400;600;700&display=swap');
      `}</style>

      {/* ========== About Hero Section ========== */}
      <header
        id="about_hero"
        style={{
          position: "relative",
          height: "100vh",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          backgroundImage: 'url("/assets/img/mensj.jpg")',
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Enhanced Gradient Overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(135deg, rgba(0,0,0,0.85), rgba(0,0,0,0.6), rgba(0,0,0,0.75))",
            zIndex: 1,
          }}
        />

        {/* Content - Increased Font Sizes */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            padding: "0 2rem",
          }}
        >
          <h1
            className="stroke-texts"
            style={{
              fontFamily:
                '"Neue Montreal", "SF Pro Display", "Helvetica Neue", sans-serif',
              fontSize: "clamp(5rem, 15vw, 12rem)",
              fontWeight: "700",
              textTransform: "uppercase",
              lineHeight: "0.85",
              marginBottom: "1rem",
              opacity: 0,
              transform: "translateY(60px)",
              animation:
                "fadeInUp 1.6s cubic-bezier(0.16,1,0.3,1) 0.4s forwards",
              color: "white",
              textShadow: "0 8px 32px rgba(0,0,0,0.6)",
            }}
          >
            FAQ'S
          </h1>

          <h2
            className="stroke-text brand-text"
            style={{
              fontFamily:
                '"Neue Montreal", "SF Pro Display", "Helvetica Neue", sans-serif',
              fontSize: "clamp(6rem, 20vw, 14rem)",
              fontWeight: "900",
              textTransform: "uppercase",
              lineHeight: "0.8",
              letterSpacing: "0.01em",
              marginTop: "3rem",
              opacity: 0,
              transform: "translateY(60px)",
              animation:
                "fadeInUp 1.6s cubic-bezier(0.16,1,0.3,1) 0.8s forwards",
            }}
          >
            BLITZLY
          </h2>
        </div>

        {/* Enhanced Scroll Indicator */}
        <div
          
          onClick={handleScrollDown}
        >
          <div
            style={{
              width: "2px",
              height: "60px",
              margin: "0 auto 15px",
              background:
                "linear-gradient(to bottom, transparent, rgba(255,255,255,0.7), white, rgba(255,255,255,0.7), transparent)",
              position: "relative",
              borderRadius: "2px",
            }}
          >
           
          </div>
          
        </div>

        {/* Enhanced Styles */}
        <style jsx>{`
          .stroke-text {
            color: transparent;
            -webkit-text-stroke: 3px white;
            text-stroke: 3px white;
            filter: drop-shadow(0 6px 25px rgba(0,0,0,0.4));
          }

          .stroke-texts {
            -webkit-text-stroke: 2px white;
            text-stroke: 2px white;
            filter: drop-shadow(0 4px 20px rgba(0,0,0,0.3));
          }

          .brand-text {
            position: relative;
          }

          .brand-text::before {
            content: 'BLITZLY';
            position: absolute;
            top: 0;
            left: 0;
            z-index: -1;
            color: transparent;
            -webkit-text-stroke: 6px rgba(255, 255, 255, 0.1);
            text-stroke: 6px rgba(255, 255, 255, 0.1);
            transform: translate(4px, 4px);
          }


         
          /* Scroll Indicator Hover Effects */
          div:hover span {
            opacity: 1;
            letter-spacing: 0.3em;
          }

          @keyframes fadeInUp {
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes fadeIn {
            to {
              opacity: 1;
            }
          }

          @keyframes scrollDot {
            0% {
              transform: translateX(-50%) translateY(0);
              opacity: 1;
            }
            50% {
              transform: translateX(-50%) translateY(35px);
              opacity: 0.6;
            }
            100% {
              transform: translateX(-50%) translateY(55px);
              opacity: 0;
            }
          }

          /* Responsive Design */
          @media (max-width: 1200px) {
            .stroke-texts {
              font-size: clamp(4rem, 13vw, 13rem) !important;
            }
            .stroke-text {
              font-size: clamp(5rem, 18vw, 18rem) !important;
            }
          }

          @media (max-width: 768px) {
            .stroke-texts {
              font-size: clamp(3rem, 11vw, 11rem) !important;
              -webkit-text-stroke: 2px white !important;
              margin-bottom: 0.5rem !important;
            }
            .stroke-text {
              font-size: clamp(3.5rem, 15vw, 15rem) !important;
              -webkit-text-stroke: 2.5px white !important;
              margin-top: -1rem !important;
            }
            .brand-text::before {
              -webkit-text-stroke: 4px rgba(255, 255, 255, 0.1) !important;
              transform: translate(2px, 2px);
            }
          }

          @media (max-width: 480px) {
            .stroke-texts {
              font-size: clamp(2.5rem, 9vw, 9rem) !important;
              -webkit-text-stroke: 1.5px white !important;
              margin-bottom: 0.2rem !important;
            }
            .stroke-text {
              font-size: clamp(3rem, 12vw, 12rem) !important;
              -webkit-text-stroke: 2px white !important;
              margin-top: -0.5rem !important;
            }
            .brand-text::before {
              -webkit-text-stroke: 3px rgba(255, 255, 255, 0.1) !important;
              transform: translate(1px, 1px);
            }
          }

          /* Performance Optimization */
          .stroke-text,
          .stroke-texts {
            will-change: transform, opacity;
            backface-visibility: hidden;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }
        `}</style>
      </header>
      {/* ========== End About Hero Section ========== */}
    </>
  );
};

export default FaqHeader;