import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const AboutSection = () => {
  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const paragraphRef = useRef(null);
  const buttonRef = useRef(null);
  const img1Ref = useRef(null);
  const img2Ref = useRef(null);
  const img3Ref = useRef(null);
  const cardRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 },
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const styles = {
    section: {
      backgroundColor: "#F5F5F5",
      minHeight: "100vh",
      position: "relative",
      padding: "clamp(40px, 8vw, 80px) clamp(16px, 4vw, 24px)",
      overflow: "hidden",
    },
    backgroundElements: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      opacity: 0.1,
      pointerEvents: "none",
    },
    bgCircle1: {
      position: "absolute",
      top: "clamp(40px, 8vw, 80px)",
      left: "clamp(40px, 8vw, 80px)",
      width: "clamp(64px, 12vw, 128px)",
      height: "clamp(64px, 12vw, 128px)",
      backgroundColor: "white",
      borderRadius: "50%",
      filter: "blur(48px)",
      animation: "pulse 2s infinite",
    },
    bgCircle2: {
      position: "absolute",
      bottom: "clamp(40px, 8vw, 80px)",
      right: "clamp(40px, 8vw, 80px)",
      width: "clamp(96px, 18vw, 192px)",
      height: "clamp(96px, 18vw, 192px)",
      backgroundColor: "white",
      borderRadius: "50%",
      filter: "blur(48px)",
      animation: "pulse 2s infinite",
      animationDelay: "1s",
    },
    bgCircle3: {
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: "clamp(128px, 24vw, 256px)",
      height: "clamp(128px, 24vw, 256px)",
      backgroundColor: "white",
      borderRadius: "50%",
      filter: "blur(48px)",
      animation: "pulse 2s infinite",
      animationDelay: "0.5s",
    },
    container: {
      maxWidth: "1400px",
      width: "100%",
      margin: "0 auto",
      position: "relative",
      zIndex: 10,
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "clamp(32px, 6vw, 64px)",
      alignItems: "center",
    },
    imagesSection: {
      position: "relative",
      width: "100%",
    },
    imageGrid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "clamp(12px, 2vw, 24px)",
      marginBottom: "clamp(16px, 3vw, 32px)",
    },
    imageBox: {
      position: "relative",
      overflow: "hidden",
      borderRadius: "clamp(12px, 2vw, 16px)",
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
      transition: "all 0.4s ease",
      cursor: "pointer",
    },
    imageSquare: {
      aspectRatio: "1/1",
      position: "relative",
      overflow: "hidden",
    },
    imageVideo: {
      aspectRatio: "16/9",
      position: "relative",
      overflow: "hidden",
    },
    actualImage: {
      width: "100%",
      height: "100%",
      objectFit: "contain",
      transition: "transform 0.4s ease",
    },
    imageOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background:
        "linear-gradient(to top, rgba(0,0,0,0.3) 0%, transparent 60%)",
      zIndex: 1,
    },
    card: {
      backgroundColor: "black",
      borderRadius: "clamp(16px, 3vw, 24px)",
      padding: "clamp(24px, 5vw, 48px)",
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
      transition: "all 0.6s ease",
      transform: isVisible ? "translateX(0)" : "translateX(80px)",
      opacity: isVisible ? 1 : 0,
      position: "relative",
      height: "100%",
    },
    accentLine: {
      position: "absolute",
      top: 0,
      left: 0,
      width: "clamp(3px, 0.5vw, 4px)",
      height: "100%",

      borderRadius: "0 0 0 clamp(16px, 3vw, 24px)",
    },
    subtitle: {
      display: "inline-block",
      padding: "clamp(6px, 1vw, 8px) clamp(12px, 2vw, 16px)",
      backgroundColor: "#374151",
      color: "white",
      fontSize: "clamp(11px, 1.5vw, 14px)",
      fontWeight: "500",
      borderRadius: "20px",
      marginBottom: "clamp(12px, 2vw, 16px)",
      transform: isVisible ? "translateY(0)" : "translateY(40px)",
      opacity: isVisible ? 1 : 0,
      transition: "all 1s ease 0.5s",
      textTransform: "uppercase",
      letterSpacing: "1px",
    },
    title: {
      fontSize: "clamp(28px, 5vw, 48px)",
      fontWeight: "bold",
      color: "white",
      lineHeight: "1.2",
      marginBottom: "clamp(16px, 3vw, 24px)",
      transform: isVisible ? "translateY(0)" : "translateY(40px)",
      opacity: isVisible ? 1 : 0,
      transition: "all 1s ease 0.7s",
    },
    gradientText: {
      background: "linear-gradient(45deg, #d1d5db 0%, white 100%)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      backgroundClip: "text",
    },
    paragraph: {
      color: "#d1d5db",
      fontSize: "clamp(14px, 2vw, 18px)",
      lineHeight: "1.7",
      maxWidth: "100%",
      marginBottom: "clamp(20px, 4vw, 32px)",
      transform: isVisible ? "translateY(0)" : "translateY(40px)",
      opacity: isVisible ? 1 : 0,
      transition: "all 1s ease 0.9s",
    },
    buttonContainer: {
      transform: isVisible ? "translateY(0)" : "translateY(40px)",
      opacity: isVisible ? 1 : 0,
      transition: "all 1s ease 1.1s",
    },
    button: {
      display: "inline-flex",
      alignItems: "center",
      gap: "clamp(8px, 2vw, 16px)",
      backgroundColor: "white",
      color: "black",
      padding: "clamp(12px, 2vw, 16px) clamp(20px, 4vw, 32px)",
      borderRadius: "50px",
      fontWeight: "600",
      border: "none",
      cursor: "pointer",
      transition: "all 0.3s ease",
      fontSize: "clamp(13px, 1.8vw, 16px)",
      textTransform: "uppercase",
      letterSpacing: "1px",
      whiteSpace: "nowrap",
    },
    buttonIcon: {
      width: "clamp(24px, 4vw, 32px)",
      height: "clamp(24px, 4vw, 32px)",
      backgroundColor: "black",
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transition: "transform 0.3s ease",
    },
    buttonIconSvg: {
      width: "clamp(12px, 2vw, 16px)",
      height: "clamp(12px, 2vw, 16px)",
      color: "white",
    },
    statsSection: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: "clamp(24px, 5vw, 40px)",
      padding: "clamp(16px, 3vw, 24px)",
      backgroundColor: "rgba(255, 255, 255, 0.05)",
      borderRadius: "clamp(12px, 2vw, 16px)",
      backdropFilter: "blur(10px)",
      opacity: isVisible ? 1 : 0,
      transform: isVisible ? "translateY(0)" : "translateY(40px)",
      transition: "all 1s ease 1.3s",
      gap: "clamp(12px, 3vw, 20px)",
      flexWrap: "wrap",
    },
    statItem: {
      textAlign: "center",
      flex: "1 1 auto",
      minWidth: "clamp(80px, 15vw, 120px)",
    },
    statNumber: {
      color: "black",
      fontSize: "clamp(18px, 3vw, 24px)",
      fontWeight: "bold",
      display: "block",
    },
    statLabel: {
      color: "black",
      fontSize: "clamp(10px, 1.5vw, 12px)",
      textTransform: "uppercase",
      letterSpacing: "1px",
      marginTop: "4px",
    },
    floatingElements: {
      position: "absolute",
      top: "20%",
      right: "10%",
      opacity: 0.6,
      display: "flex",
      flexDirection: "column",
      gap: "clamp(8px, 2vw, 16px)",
    },
    floatingIcon: {
      width: "clamp(32px, 5vw, 48px)",
      height: "clamp(32px, 5vw, 48px)",
      backgroundColor: "rgba(255, 255, 255, 0.1)",
      borderRadius: "clamp(8px, 1.5vw, 12px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      animation: "float 3s ease-in-out infinite",
      backdropFilter: "blur(10px)",
    },
    img1: {
      transform: isVisible
        ? "translateY(0) scale(1)"
        : "translateY(80px) scale(0.8)",
      opacity: isVisible ? 1 : 0,
      transition: "all 1s ease 0.2s",
    },
    img2: {
      transform: isVisible
        ? "translateY(0) scale(1)"
        : "translateY(80px) scale(0.8)",
      opacity: isVisible ? 1 : 0,
      transition: "all 1s ease 0.4s",
    },
    img3: {
      transform: isVisible
        ? "translateY(0) scale(1)"
        : "translateY(80px) scale(0.8)",
      opacity: isVisible ? 1 : 0,
      transition: "all 1s ease 0.6s",
    },
  };

  const handleImageHover = (ref, scale) => {
    if (ref.current && window.innerWidth > 768) {
      ref.current.style.transform = `scale(${scale})`;
      const img = ref.current.querySelector("img");
      if (img) {
        img.style.transform = scale > 1 ? "scale(1.1)" : "scale(1)";
      }
    }
  };

  const handleButtonHover = (scale) => {
    if (buttonRef.current && window.innerWidth > 768) {
      buttonRef.current.style.transform = `scale(${scale})`;
      const icon = buttonRef.current.querySelector(".button-icon");
      if (icon) {
        icon.style.transform = scale > 1 ? "rotate(45deg)" : "rotate(0deg)";
      }
    }
  };

  return (
    <div>
      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
          
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
          }
          
          @keyframes bounce {
            0%, 100% {
              transform: translateY(-25%);
              animation-timing-function: cubic-bezier(0.8, 0, 1, 1);
            }
            50% {
              transform: translateY(0);
              animation-timing-function: cubic-bezier(0, 0, 0.2, 1);
            }
          }

          /* Performance Optimization */
          * {
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }

          /* ===== RESPONSIVE BREAKPOINTS ===== */

          /* Extra Large Desktop (1920px+) */
          @media (min-width: 1920px) {
            .container {
              max-width: 1600px !important;
            }
          }

          /* Large Desktop (1440px - 1919px) */
          @media (min-width: 1440px) and (max-width: 1919px) {
            .container {
              max-width: 1300px !important;
            }
          }

          /* Desktop (1200px - 1439px) */
          @media (min-width: 1200px) and (max-width: 1439px) {
            .container {
              max-width: 1100px !important;
            }
          }

          /* Laptop (992px - 1199px) */
          @media (min-width: 992px) and (max-width: 1199px) {
            .container {
              max-width: 960px !important;
              padding: 0 20px !important;
            }
            .grid {
              gap: 40px !important;
            }
          }

          /* Tablet Landscape & Small Laptop (768px - 991px) */
          @media (min-width: 768px) and (max-width: 991px) {
            .grid {
              grid-template-columns: 1fr !important;
              gap: 40px !important;
            }
            .container {
              max-width: 720px !important;
              padding: 0 20px !important;
            }
            .card {
              transform: ${isVisible ? "translateX(0)" : "translateY(40px)"} !important;
            }
            .floating-elements {
              display: none !important;
            }
            .stats-section {
              justify-content: space-around !important;
            }
          }

          /* Tablet Portrait (576px - 767px) */
          @media (min-width: 576px) and (max-width: 767px) {
            .grid {
              grid-template-columns: 1fr !important;
              gap: 32px !important;
            }
            .container {
              max-width: 540px !important;
              padding: 0 16px !important;
            }
            .card {
              padding: 28px !important;
              transform: ${isVisible ? "translateX(0)" : "translateY(40px)"} !important;
            }
            .title {
              font-size: 32px !important;
              line-height: 1.3 !important;
            }
            .paragraph {
              font-size: 15px !important;
            }
            .button {
              width: 100%;
              justify-content: center;
            }
            .stats-section {
              flex-direction: row !important;
              justify-content: space-around !important;
            }
            .stat-item {
              min-width: 90px !important;
            }
            .floating-elements {
              display: none !important;
            }
            .image-grid {
              gap: 16px !important;
            }
          }

          /* Mobile Landscape (481px - 575px) */
          @media (min-width: 481px) and (max-width: 575px) {
            .grid {
              grid-template-columns: 1fr !important;
              gap: 28px !important;
            }
            .container {
              padding: 0 16px !important;
            }
            .card {
              padding: 24px !important;
              transform: ${isVisible ? "translateX(0)" : "translateY(30px)"} !important;
            }
            .title {
              font-size: 28px !important;
              line-height: 1.3 !important;
              margin-bottom: 16px !important;
            }
            .paragraph {
              font-size: 14px !important;
              line-height: 1.6 !important;
              margin-bottom: 20px !important;
            }
            .button {
              width: 100%;
              justify-content: center;
              padding: 14px 24px !important;
              font-size: 14px !important;
            }
            .stats-section {
              flex-wrap: wrap !important;
              gap: 16px !important;
              padding: 20px 16px !important;
            }
            .stat-item {
              flex: 1 1 45% !important;
              min-width: unset !important;
            }
            .stat-number {
              font-size: 20px !important;
            }
            .stat-label {
              font-size: 10px !important;
            }
            .floating-elements {
              display: none !important;
            }
            .image-grid {
              gap: 12px !important;
            }
            .image-box {
              border-radius: 12px !important;
            }
          }

          /* Mobile Portrait (361px - 480px) */
          @media (min-width: 361px) and (max-width: 480px) {
            .grid {
              grid-template-columns: 1fr !important;
              gap: 24px !important;
            }
            .container {
              padding: 0 16px !important;
            }
            .card {
              padding: 24px 20px !important;
              border-radius: 16px !important;
              transform: ${isVisible ? "translateX(0)" : "translateY(30px)"} !important;
            }
            .accent-line {
              width: 3px !important;
            }
            .subtitle {
              font-size: 11px !important;
              padding: 6px 12px !important;
              margin-bottom: 12px !important;
            }
            .title {
              font-size: 26px !important;
              line-height: 1.3 !important;
              margin-bottom: 14px !important;
            }
            .paragraph {
              font-size: 14px !important;
              line-height: 1.6 !important;
              margin-bottom: 20px !important;
            }
            .button {
              width: 100%;
              justify-content: center;
              padding: 12px 20px !important;
              font-size: 13px !important;
              gap: 10px !important;
            }
            .button-icon {
              width: 28px !important;
              height: 28px !important;
            }
            .button-icon svg {
              width: 14px !important;
              height: 14px !important;
            }
            .stats-section {
              flex-wrap: wrap !important;
              gap: 12px !important;
              padding: 18px 14px !important;
              margin-top: 24px !important;
            }
            .stat-item {
              flex: 1 1 45% !important;
              min-width: unset !important;
            }
            .stat-number {
              font-size: 18px !important;
            }
            .stat-label {
              font-size: 9px !important;
            }
            .floating-elements {
              display: none !important;
            }
            .image-grid {
              gap: 10px !important;
              margin-bottom: 10px !important;
            }
            .image-box {
              border-radius: 10px !important;
            }
          }

          /* Small Mobile (320px - 360px) */
          @media (min-width: 320px) and (max-width: 360px) {
            .section {
              padding: 40px 12px !important;
            }
            .grid {
              grid-template-columns: 1fr !important;
              gap: 20px !important;
            }
            .container {
              padding: 0 12px !important;
            }
            .card {
              padding: 20px 16px !important;
              border-radius: 14px !important;
              transform: ${isVisible ? "translateX(0)" : "translateY(20px)"} !important;
            }
            .accent-line {
              width: 3px !important;
              border-radius: 0 0 0 14px !important;
            }
            .subtitle {
              font-size: 10px !important;
              padding: 5px 10px !important;
              margin-bottom: 10px !important;
              letter-spacing: 0.5px !important;
            }
            .title {
              font-size: 24px !important;
              line-height: 1.3 !important;
              margin-bottom: 12px !important;
            }
            .paragraph {
              font-size: 13px !important;
              line-height: 1.6 !important;
              margin-bottom: 18px !important;
            }
            .button {
              width: 100%;
              justify-content: center;
              padding: 11px 18px !important;
              font-size: 12px !important;
              gap: 8px !important;
              letter-spacing: 0.5px !important;
            }
            .button-icon {
              width: 26px !important;
              height: 26px !important;
            }
            .button-icon svg {
              width: 13px !important;
              height: 13px !important;
            }
            .stats-section {
              flex-wrap: wrap !important;
              gap: 10px !important;
              padding: 16px 12px !important;
              margin-top: 20px !important;
              border-radius: 12px !important;
            }
            .stat-item {
              flex: 1 1 45% !important;
              min-width: unset !important;
            }
            .stat-number {
              font-size: 16px !important;
            }
            .stat-label {
              font-size: 8px !important;
              letter-spacing: 0.5px !important;
            }
            .floating-elements {
              display: none !important;
            }
            .image-grid {
              gap: 8px !important;
              margin-bottom: 8px !important;
            }
            .image-box {
              border-radius: 8px !important;
            }
            .bg-circle {
              display: none !important;
            }
          }

          /* Ultra Small Mobile (280px - 319px) */
          @media (max-width: 319px) {
            .section {
              padding: 32px 10px !important;
              min-height: auto !important;
            }
            .grid {
              grid-template-columns: 1fr !important;
              gap: 18px !important;
            }
            .card {
              padding: 18px 14px !important;
              border-radius: 12px !important;
            }
            .accent-line {
              width: 2px !important;
            }
            .subtitle {
              font-size: 9px !important;
              padding: 4px 8px !important;
              margin-bottom: 8px !important;
            }
            .title {
              font-size: 22px !important;
              line-height: 1.3 !important;
              margin-bottom: 10px !important;
            }
            .paragraph {
              font-size: 12px !important;
              line-height: 1.5 !important;
              margin-bottom: 16px !important;
            }
            .button {
              width: 100%;
              padding: 10px 16px !important;
              font-size: 11px !important;
              gap: 6px !important;
            }
            .button-icon {
              width: 24px !important;
              height: 24px !important;
            }
            .button-icon svg {
              width: 12px !important;
              height: 12px !important;
            }
            .stats-section {
              flex-direction: column !important;
              gap: 14px !important;
              padding: 14px 10px !important;
              margin-top: 18px !important;
            }
            .stat-item {
              width: 100% !important;
              flex: unset !important;
            }
            .stat-number {
              font-size: 16px !important;
            }
            .stat-label {
              font-size: 8px !important;
            }
            .image-grid {
              gap: 6px !important;
            }
            .image-box {
              border-radius: 8px !important;
            }
            .bg-circle {
              display: none !important;
            }
          }

          /* Landscape Orientation - Mobile */
          @media (max-height: 500px) and (orientation: landscape) {
            .section {
              min-height: auto !important;
              padding: 30px 16px !important;
            }
            .grid {
              grid-template-columns: 1fr 1fr !important;
              gap: 24px !important;
            }
            .card {
              padding: 20px !important;
            }
            .title {
              font-size: 24px !important;
              margin-bottom: 12px !important;
            }
            .paragraph {
              font-size: 13px !important;
              margin-bottom: 16px !important;
            }
            .stats-section {
              margin-top: 16px !important;
              padding: 12px !important;
            }
            .floating-elements {
              display: none !important;
            }
          }

          /* iPad Pro Portrait */
          @media (min-width: 1024px) and (max-width: 1024px) and (orientation: portrait) {
            .grid {
              grid-template-columns: 1fr !important;
              gap: 48px !important;
            }
            .container {
              max-width: 900px !important;
            }
          }

          /* iPad Pro Landscape */
          @media (min-width: 1366px) and (max-width: 1366px) and (orientation: landscape) {
            .container {
              max-width: 1200px !important;
            }
          }

          /* Reduced Motion Support */
          @media (prefers-reduced-motion: reduce) {
            *,
            *::before,
            *::after {
              animation-duration: 0.01ms !important;
              animation-iteration-count: 1 !important;
              transition-duration: 0.01ms !important;
            }
          }

          /* High DPI Screens */
          @media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
            .actual-image {
              image-rendering: -webkit-optimize-contrast;
            }
          }

          /* Dark Mode Support */
          @media (prefers-color-scheme: dark) {
            .section {
              background-color: #1a1a1a !important;
            }
          }

          /* Touch Device Optimizations */
          @media (hover: none) and (pointer: coarse) {
            .button {
              min-height: 44px !important;
              min-width: 44px !important;
            }
            .image-box {
              cursor: default !important;
            }
            .image-box:active {
              transform: scale(0.98) !important;
            }
          }
        `}
      </style>

      <section ref={sectionRef} style={styles.section} className="section">
        {/* Animated Background Elements */}
        <div style={styles.backgroundElements}>
          <div style={styles.bgCircle1} className="bg-circle"></div>
          <div style={styles.bgCircle2} className="bg-circle"></div>
          <div style={styles.bgCircle3} className="bg-circle"></div>
        </div>

        <div style={styles.container} className="container">
          <div className="grid" style={styles.grid}>
            {/* Images Section */}
            <div style={styles.imagesSection}>
              <div style={styles.imageGrid} className="image-grid">
                <div
                  ref={img1Ref}
                  style={{ ...styles.imageBox, ...styles.img1 }}
                  className="image-box"
                  onMouseEnter={() => handleImageHover(img1Ref, 1.05)}
                  onMouseLeave={() => handleImageHover(img1Ref, 1)}
                >
                  <div style={styles.imageSquare}>
                    <img
                      src="/assets/img/blue.jpg"
                      alt="Premium Motorcycle Jacket"
                      style={styles.actualImage}
                      className="actual-image"
                      loading="lazy"
                    />
                    <div style={styles.imageOverlay}></div>
                  </div>
                </div>

                <div
                  ref={img2Ref}
                  style={{ ...styles.imageBox, ...styles.img2 }}
                  className="image-box"
                  onMouseEnter={() => handleImageHover(img2Ref, 1.05)}
                  onMouseLeave={() => handleImageHover(img2Ref, 1)}
                >
                  <div style={styles.imageSquare}>
                    <img
                      src="/assets/img/bluee.jpg"
                      alt="Professional Riding Gloves"
                      style={styles.actualImage}
                      className="actual-image"
                      loading="lazy"
                    />
                    <div style={styles.imageOverlay}></div>
                  </div>
                </div>
              </div>

              <div
                ref={img3Ref}
                style={{ ...styles.imageBox, ...styles.img3 }}
                className="image-box"
                onMouseEnter={() => handleImageHover(img3Ref, 1.05)}
                onMouseLeave={() => handleImageHover(img3Ref, 1)}
              >
                <div style={styles.imageVideo}>
                  <img
                    src="/assets/img/32.png"
                    alt="Complete Motorcycle Gear Collection"
                    style={styles.actualImage}
                    className="actual-image"
                    loading="lazy"
                  />
                  <div style={styles.imageOverlay}></div>
                </div>
              </div>

              {/* Floating Elements */}
              <div
                style={styles.floatingElements}
                className="floating-elements"
              >
                <div style={{ ...styles.floatingIcon, animationDelay: "0s" }}>
                  <svg width="24" height="24" fill="white" viewBox="0 0 24 24">
                    <path d="M12 2L3.09 8.26L12 14L20.91 8.26L12 2Z" />
                  </svg>
                </div>
                <div style={{ ...styles.floatingIcon, animationDelay: "1s" }}>
                  <svg width="24" height="24" fill="white" viewBox="0 0 24 24">
                    <path d="M9 12L11 14L15 10M21 12C21 16.97 16.97 21 12 21S3 16.97 3 12S7.03 3 12 3S21 7.03 21 12Z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Content Section */}
            <div>
              <div ref={cardRef} style={styles.card} className="card">
                <div style={styles.accentLine} className="accent-line"></div>

                <span
                  ref={subtitleRef}
                  style={styles.subtitle}
                  className="subtitle"
                >
                  Premium Motorcycle Gear
                </span>

                <h2 ref={titleRef} style={styles.title} className="title">
                  Why Riders Choose
                  <br />
                  <span style={styles.gradientText}>BLITZLY</span>
                </h2>

                <p
                  ref={paragraphRef}
                  style={styles.paragraph}
                  className="paragraph"
                >
                  Since 2020, BLITZLY has been the trusted choice for motorcycle
                  enthusiasts worldwide. We specialize in premium riding suits,
                  protective gloves, and cutting-edge motorcycle gear designed
                  for safety, comfort, and style. Every product is crafted with
                  precision and tested by professional riders to ensure maximum
                  protection on every ride.
                </p>
                <div style={styles.buttonContainer}>
                  <Link to="/shop" style={{ textDecoration: "none" }}>
                    <button
                      ref={buttonRef}
                      style={styles.button}
                      className="button"
                      onMouseEnter={() => handleButtonHover(1.05)}
                      onMouseLeave={() => handleButtonHover(1)}
                      aria-label="Explore our motorcycle gear collection"
                    >
                      <span>Explore Collection</span>
                      <div className="button-icon" style={styles.buttonIcon}>
                        <svg
                          style={styles.buttonIconSvg}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M7 17L17 7M17 7H7M17 7V17"
                          />
                        </svg>
                      </div>
                    </button>
                  </Link>
                </div>

                {/* Enhanced Stats Section */}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutSection;
