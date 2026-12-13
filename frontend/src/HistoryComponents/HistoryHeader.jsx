import React from 'react';

const HistoryHeader = () => {
  const handleScrollDown = (e) => {
    e.preventDefault();
    const pageWrapper = document.getElementById('page_wrapper');
    if (pageWrapper) {
      pageWrapper.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* ========== Header ========== */}
      <header
        id="dsn_header"
        className="p-relative header-normal header-sm h-100-v dsn-header-animation v-dark"
        style={{ position: 'relative', height: '100vh', overflow: 'hidden' }}
      >
        {/* Video Background */}
        <video
          autoPlay
          muted
          loop
          playsInline
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: 'translate(-50%, -50%)',
            
          }}
        >
          <source src="/assets/img/about.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        {/* Dark Overlay */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background:
              'linear-gradient(135deg, rgba(0,0,0,0.7), rgba(0,0,0,0.8))',
           
          }}
        ></div>

        <div className="p-relative container">
          <div className="p-relative d-flex flex-column justify-content-center background-inner">
            <div className="box-content d-flex flex-column z-index-1">
              <h2 className="title-lg text-upper text-white" style={{color:"white"}}>ABOUT</h2>
              <div className="w-80 description-inner d-flex align-items-end justify-content-center">
                <div className="description-box d-flex align-items-center mr-auto text-white">
                  <div className="icons me-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 512 512"
                      fill="white"
                      width="24"
                      height="24"
                    >
                      <path d="M368.4 18.3L312.7 74.1 437.9 199.3l55.7-55.7c21.9-21.9 21.9-57.3 0-79.2L447.6 18.3c-21.9-21.9-57.3-21.9-79.2 0zM288 94.6l-9.2 2.8L134.7 140.6c-19.9 6-35.7 21.2-42.3 41L3.8 445.8c-3.8 11.3-1 23.9 7.3 32.4L164.7 324.7c-3-6.3-4.7-13.3-4.7-20.7c0-26.5 21.5-48 48-48s48 21.5 48 48s-21.5 48-48 48c-7.4 0-14.4-1.7-20.7-4.7L33.7 500.9c8.6 8.3 21.1 11.2 32.4 7.3l264.3-88.6c19.7-6.6 35-22.4 41-42.3l43.2-144.1 2.7-9.2L288 94.6z" />
                    </svg>
                  </div>
                  <p className="max-w350 mb-0" style={{color:"white"}}>
                    Based in Lahore <br /> Working worldwide
                  </p>
                </div>
                <h3 className="title-lg text-upper mt-20 text-white" style={{color:"white"}}>BLITZLY</h3>
              </div>
            </div>
          </div>
        </div>
      </header>
      {/* ========== End Header ========== */}
    </>
  );
};

export default HistoryHeader;
