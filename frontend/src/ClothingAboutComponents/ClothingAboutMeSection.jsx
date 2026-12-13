import React from 'react';

const ClothingAboutMeSection = () => {
  const projects = [
    {
      image: '/assets/img/green.jpg',
      title: 'Moto Racing Suits',
      link: 'project-1.html',
    },
    {
      image: '/assets/img/orange.jpg',
      title: 'Mens Gloves',
      link: 'project-2.html',
    },
    {
      image: '/assets/img/front.jpg',
      title: 'Mens Jackets',
      link: 'project-3.html',
    },
    {
      image: '/assets/img/2.jpg',
      title: 'Mens Jackets',
      link: 'project-3.html',
    },
    {
      image: '/assets/img/red12.jpg',
      title: 'Mens Jackets',
      link: 'project-3.html',
    },
    
    {
      image: '/assets/img/3.png',
      title: 'Womens Racing Suits',
      link: 'project-7.html',
    },
  ];

  // Duplicate projects for seamless loop
  const duplicatedProjects = [...projects, ...projects];

  return (
    <>
      <style jsx>{`
        .auto-slider-container {
          overflow: hidden;
          position: relative;
          background: white;
          padding: 40px 0;
        }
        
        .auto-slider-content {
          display: flex;
          animation: autoSlide 40s linear infinite;
          width: calc(400px * ${duplicatedProjects.length});
        }
        
        .auto-slider-content:hover {
          animation-play-state: paused;
        }
        
        @keyframes autoSlide {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        
        .slider-item {
          width: 400px;
          height: 500px;
          position: relative;
          margin-right: 20px;
          flex-shrink: 0;
          border-radius: 12px;
          overflow: hidden;
          cursor: pointer;
          transition: transform 0.3s ease;
        }
        
        .slider-item:hover {
          transform: scale(1.05);
        }
        
        .slider-img-wrapper {
          width: 100%;
          height: 100%;
          position: relative;
          overflow: hidden;
        }
        
        .slider-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }
        
        .slider-item:hover .slider-img {
          transform: scale(1.1);
        }
        
        .slider-content {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(transparent, rgba(0,0,0,0.8));
          padding: 30px;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100px;
        }
        
        .slider-title-wrapper {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100%;
        }
        
        .slider-title {
          font-size: 24px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin: 0;
          line-height: 1.2;
        }
        
        @media (max-width: 768px) {
          .auto-slider-content {
            animation: autoSlide 60s linear infinite;
          }
          
          .slider-item {
            width: 300px;
            height: 400px;
          }
          
          .slider-title {
            font-size: 20px;
          }
        }
      `}</style>
      
      <section className="our-work work-full dsn-swiper p-relative">
        <div className="auto-slider-container">
          <div className="auto-slider-content">
            {duplicatedProjects.map((proj, index) => (
              <div key={index} className="slider-item">
                <div className="slider-img-wrapper">
                  <img className="slider-img" src={proj.image} alt={proj.title} />
                </div>
                <div className="slider-content">
                  <div className="slider-title-wrapper">
                    <h2 className="slider-title">
                      <a href={proj.link} style={{color: 'white', textDecoration: 'none'}}>
                        {proj.title}
                      </a>
                    </h2>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default ClothingAboutMeSection;