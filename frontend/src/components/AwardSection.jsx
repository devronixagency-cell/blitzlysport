import React, { useEffect, useRef } from 'react';

const AwardSection = () => {
  const sectionRef = useRef(null);
  const imgSmRef = useRef(null);
  const imgLgRef = useRef(null);
  const imgMdRef = useRef(null);
  const imgLastRef = useRef(null);
  const infoItemsRef = useRef([]);

  useEffect(() => {
    // Check if gsap and ScrollTrigger are available
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      console.error('GSAP or ScrollTrigger not loaded. Please include the CDN links.');
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Small image animation - moves up on scroll
      gsap.to(imgSmRef.current, {
        y: '-20vh',
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        }
      });

      // Large image parallax effect
      gsap.fromTo(imgLgRef.current, 
        { y: '50px' },
        {
          y: '-50px',
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          }
        }
      );

      // Medium image horizontal movement
      gsap.fromTo(imgMdRef.current,
        { marginLeft: '-10px' },
        {
          marginLeft: '-60px',
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          }
        }
      );

      // Last image vertical movement
      gsap.fromTo(imgLastRef.current,
        { y: '-100px' },
        {
          y: '0px',
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            end: 'top 50%',
            scrub: 1,
          }
        }
      );

      // Info items stagger animation
      gsap.fromTo(infoItemsRef.current,
        { 
          y: 50,
          opacity: 0 
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.2,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.box-text',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
          }
        }
      );

      // Title animation
      gsap.fromTo('.section-title',
        {
          y: 30,
          opacity: 0
        },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.section-title',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
          }
        }
      );

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const addToRefs = (el) => {
    if (el && !infoItemsRef.current.includes(el)) {
      infoItemsRef.current.push(el);
    }
  };

  return (
    <div>  
      <section ref={sectionRef} className="box-seat background-section section-padding">
        <div className="container">
          <div className="box-img d-flex p-relative">
            <div ref={imgSmRef} className="img-sm">
              <img className="has-border-radius" src="assets/img/rst3.webp" alt="" />
            </div>
            <div 
              ref={imgLgRef} 
              className="box-img img-lg img-box-parallax before-z-index has-border-radius"
              style={{ overflow: 'hidden' }}
            >
              <img className="has-border-radius" src="assets/img/img15.png" alt="" />
            </div>
            <div ref={imgMdRef} className="img-md z-index-1">
              <img className="has-border-radius" src="assets/img/img-arc3.jpg" alt="" />
            </div>
            <div ref={imgLastRef} className="img-last z-index-2">
              <img className="cover-bg-img has-border-radius" src="assets/img/img-arc4.jpg" alt="" />
            </div>
          </div>
          <div className="box-text mt-50">
            <div className="d-grid grid-half-1">
              <div className="section-title dsn-fill d-flex flex-column">
                <span className="sub-heading mb-5">What we're good at</span>
                <h2 className="title">These awards <br /> reflect work</h2>
              </div>
              <div className="info">
                <div 
                  ref={addToRefs}
                  className="info-item d-flex align-items-center border-bottom dsn-up"
                >
                  <span className="date">2005</span>
                  <h6 className="sm-title-block text-upper">Architecture project of the year</h6>
                  <span className="text-upper">MArchitecture</span>
                  <a href="#" className="icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
                      <path d="M328 96h24v288h-48V177.9L81 401l-17 17-33.9-34 17-17 223-223H64V96h264z">
                      </path>
                    </svg>
                  </a>
                </div>
                <div 
                  ref={addToRefs}
                  className="info-item d-flex align-items-center border-bottom dsn-up"
                >
                  <span className="date">2010</span>
                  <h6 className="sm-title-block text-upper">Best Interior of the day</h6>
                  <span className="text-upper">Interior</span>
                  <a href="#" className="icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
                      <path d="M328 96h24v288h-48V177.9L81 401l-17 17-33.9-34 17-17 223-223H64V96h264z">
                      </path>
                    </svg>
                  </a>
                </div>
                <div 
                  ref={addToRefs}
                  className="info-item d-flex align-items-center border-bottom dsn-up"
                >
                  <span className="date">2018</span>
                  <h6 className="sm-title-block text-upper">Best project of the year</h6>
                  <span className="text-upper">Landscape</span>
                  <a href="#" className="icon">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
                      <path d="M328 96h24v288h-48V177.9L81 401l-17 17-33.9-34 17-17 223-223H64V96h264z">
                      </path>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AwardSection;