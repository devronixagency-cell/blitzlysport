import React, { useEffect, useRef, useState } from 'react';

const imageData = [
  {
    key: 'jackets',
    src: '/assets/img/jackets.jpg',
    title: 'The Urban Rider Jacket',
    category: 'Outerwear',
    availability: 'In Stock — Worldwide',
    year: '2024',
    design: 'Technical shell with thermal lining',
    description:
      'A refined city jacket engineered for movement. Weather-resistant shell, articulated sleeves, and a clean silhouette — perfect for daily commutes and weekend escapes.'
  },
  {
    key: 'jacketss',
    src: '/assets/img/jacketss.jpg',
    title: 'Transit Quilted Jacket',
    category: 'Light Insulation',
    availability: 'Limited Run — Ships in 3–5 days',
    year: '2023',
    design: 'Down-alternative quilting with packable construction',
    description:
      'Lightweight warmth without the bulk. Packable construction makes it ideal for travel and layering — understated style, excellent performance.'
  },
  {
    key: 'suits',
    src: '/assets/img/suits.jpg',
    title: 'The Commuter Suit',
    category: 'Tailoring',
    availability: 'Made to Order',
    year: '2024',
    design: 'Stretch-wool with wrinkle resistance',
    description:
      'A modern tailored suit designed for movement. Stretch fabric and smart ventilation keep the silhouette crisp from morning meetings to evening plans.'
  },
  {
    key: 'layering',
    src: '/assets/img/jackets.jpg',
    title: 'Layering Essential',
    category: 'Core Layer',
    availability: 'Available Now',
    year: '2022',
    design: 'Merino-blend midlayer with flat seams',
    description:
      'A breathable midlayer that complements outerwear. Soft touch, odour control, and minimal bulk — a wardrobe staple.'
  }
];

const StudioSection = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const imagesRef = useRef(null);
  const tickingRef = useRef(false);

  useEffect(() => {
    // Use a scroll-based center-distance method to determine the active image.
    // This is more robust than IntersectionObserver for 'centered' detection and avoids jitter.
    const container = imagesRef.current;
    if (!container) return;

    const getImageElements = () => Array.from(container.querySelectorAll('.image-item'));

    const updateActiveByCenter = () => {
      const imgs = getImageElements();
      if (!imgs.length) return;

      const viewportCenter = window.innerHeight / 2 + window.scrollY;

      // Find image whose center is closest to viewport center
      let bestIdx = 0;
      let bestDistance = Infinity;
      imgs.forEach((img, idx) => {
        const rect = img.getBoundingClientRect();
        const imgCenter = rect.top + window.scrollY + rect.height / 2;
        const distance = Math.abs(imgCenter - viewportCenter);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestIdx = idx;
        }
      });

      setActiveIndex((prev) => (prev !== bestIdx ? bestIdx : prev));
      tickingRef.current = false;
    };

    const onScroll = () => {
      if (tickingRef.current) return;
      tickingRef.current = true;
      window.requestAnimationFrame(updateActiveByCenter);
    };

    // initialize and attach
    updateActiveByCenter();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const scrollToIndex = (idx) => {
    const container = imagesRef.current;
    if (!container) return;
    const imgs = Array.from(container.querySelectorAll('.image-item'));
    const el = imgs[idx];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const active = imageData[activeIndex] || imageData[0];

  return (
    <section style={{ padding: '80px 0', background: 'linear-gradient(180deg,#fafafa 0%, #f5f7fa 100%)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
            gap: '56px',
            alignItems: 'start'
          }}
        >
          {/* Left: Sticky content */}
          <aside
            style={{
              background: 'linear-gradient(180deg, #ffffff 0%, #fcfcfd 100%)',
              padding: '28px',
              borderRadius: '14px',
              position: 'sticky',
              top: '100px',
              alignSelf: 'start',
              height: 'fit-content',
              zIndex: 30,
              boxShadow: '0 12px 40px rgba(18,18,18,0.06)'
            }}
          >
            <span style={{ color: '#666', fontSize: '13px', fontWeight: 700, letterSpacing: '2px', display: 'block', marginBottom: '10px' }}>
              BLITZLY — PRODUCT SPOTLIGHT
            </span>

            <h2 style={{ fontSize: '1.9rem', fontWeight: 800, color: '#111', marginBottom: '10px', lineHeight: 1.06 }}>{active.title}</h2>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', alignItems: 'center' }}>
              <div style={{ background: '#111', color: '#fff', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 800 }}>
                {active.category}
              </div>

              <div style={{ color: '#888', fontSize: '13px' }}>{active.availability}</div>
            </div>

            <div style={{ marginBottom: '14px', borderLeft: '3px solid rgba(0,0,0,0.04)', paddingLeft: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                <span style={{ color: '#777', fontSize: '13px' }}>Year</span>
                <strong style={{ color: '#111', fontSize: '14px' }}>{active.year}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                <span style={{ color: '#777', fontSize: '13px' }}>Design</span>
                <strong style={{ color: '#111', fontSize: '14px', maxWidth: '65%' }}>{active.design}</strong>
              </div>
            </div>

            <p style={{ color: '#444', fontSize: '15px', lineHeight: 1.6, margin: 0 }}>{active.description}</p>

            <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
              <a href="#" style={{ padding: '10px 16px', borderRadius: '12px', background: '#111', color: '#fff', fontWeight: 800, textDecoration: 'none' }}>
                Shop {active.category}
              </a>
              <a href="#" style={{ padding: '10px 16px', borderRadius: '12px', border: '1px solid #e6e6e6', background: 'transparent', color: '#111', fontWeight: 700, textDecoration: 'none' }}>
                View Details
              </a>
            </div>

            {/* Small mini gallery preview */}
            <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
              {imageData.slice(0, 3).map((m, i) => (
                <button
                  key={m.key}
                  onClick={() => scrollToIndex(i)}
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 8,
                    border: activeIndex === i ? '2px solid #111' : '1px solid #eee',
                    padding: 0,
                    overflow: 'hidden',
                    cursor: 'pointer',
                    background: 'transparent'
                  }}
                >
                  <img src={m.src} alt={m.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          </aside>

          {/* Right: Images column */}
          <div style={{ position: 'relative' }}>
            {/* Vertical dots / progress to the right */}
            <div style={{ position: 'sticky', top: '150px', alignSelf: 'start', float: 'right', marginLeft: 12, zIndex: 40 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {imageData.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => scrollToIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: 12,
                      border: 'none',
                      background: idx === activeIndex ? '#111' : 'rgba(0,0,0,0.12)',
                      cursor: 'pointer'
                    }}
                  />
                ))}
              </div>
            </div>

            <div ref={imagesRef} style={{ paddingTop: '8px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '56px' }}>
                {imageData.map((img, idx) => (
                  <figure
                    key={img.key}
                    className={`image-item ${idx === activeIndex ? 'active' : ''}`}
                    style={{
                      height: 520,
                      borderRadius: 14,
                      overflow: 'hidden',
                      boxShadow: idx === activeIndex ? '0 40px 80px rgba(16,24,40,0.12)' : '0 20px 40px rgba(17,17,17,0.06)',
                      position: 'relative',
                      transition: 'box-shadow 0.35s ease, transform 0.45s ease'
                    }}
                  >
                    {/* subtle overlay + label */}
                    <img
                      src={img.src}
                      alt={img.title}
                      style={{
                        width: '100%',
                        height: '120%',
                        objectFit: 'cover',
                        transform: idx === activeIndex ? 'scale(1.03)' : 'scale(1)',
                        transition: 'transform 0.6s ease'
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                      onMouseLeave={(e) => (e.currentTarget.style.transform = idx === activeIndex ? 'scale(1.03)' : 'scale(1)')}
                    />

                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.22) 100%)', pointerEvents: 'none' }} />

                    <figcaption style={{ position: 'absolute', left: 20, bottom: 20, color: '#fff', zIndex: 10, textShadow: '0 6px 18px rgba(0,0,0,0.4)' }}>
                      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', opacity: 0.95 }}>{img.category}</div>
                      <div style={{ fontSize: 18, fontWeight: 800, marginTop: 6 }}>{img.title}</div>
                    </figcaption>

                    {/* floating CTA */}
                    {idx === activeIndex && (
                      <a
                        href="#"
                        style={{
                          position: 'absolute',
                          right: 20,
                          bottom: 20,
                          background: 'rgba(255,255,255,0.92)',
                          padding: '8px 12px',
                          borderRadius: 10,
                          color: '#111',
                          fontWeight: 800,
                          textDecoration: 'none',
                          boxShadow: '0 8px 24px rgba(16,24,40,0.12)'
                        }}
                      >
                        Shop Now
                      </a>
                    )}
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          .blitzly-grid { grid-template-columns: 1fr !important; gap: 28px !important; }
          aside { position: static !important; top: auto !important; }
          .image-item { height: 320px !important; }
        }

        @media (max-width: 480px) {
          aside { padding: 18px !important; }
        }

        /* small visual polish for accessibility */
        .image-item:focus { outline: 3px solid rgba(17,17,17,0.08); }
      `}</style>
    </section>
  );
};

export default StudioSection;
