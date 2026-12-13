import React from 'react';

const AboutMeSection = () => {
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
        .aboutme-carousel-wrapper {
          overflow: hidden;
          position: relative;
          background: white;
          padding: 40px 0;
        }
        
        .aboutme-carousel-track {
          display: flex;
          animation: aboutmeAutoScroll 40s linear infinite;
          width: calc(400px * ${duplicatedProjects.length});
        }
        
        .aboutme-carousel-track:hover {
          animation-play-state: paused;
        }
        
        @keyframes aboutmeAutoScroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        
        .aboutme-carousel-card {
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
        
        .aboutme-carousel-card:hover {
          transform: scale(1.05);
        }
        
        .aboutme-img-container {
          width: 100%;
          height: 100%;
          position: relative;
          overflow: hidden;
        }
        
        .aboutme-card-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }
        
        .aboutme-carousel-card:hover .aboutme-card-image {
          transform: scale(1.1);
        }
        
        .aboutme-card-overlay {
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
        
        .aboutme-title-container {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100%;
        }
        
        .aboutme-card-title {
          font-size: 24px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin: 0;
          line-height: 1.2;
        }
        
        @media (max-width: 768px) {
          .aboutme-carousel-track {
            animation: aboutmeAutoScroll 60s linear infinite;
          }
          
          .aboutme-carousel-card {
            width: 300px;
            height: 400px;
          }
          
          .aboutme-card-title {
            font-size: 20px;
          }
        }
      `}</style>
      
      <section className="our-work work-full dsn-swiper p-relative">
        <div className="aboutme-carousel-wrapper">
          <div className="aboutme-carousel-track">
            {duplicatedProjects.map((proj, index) => (
              <div key={index} className="aboutme-carousel-card">
                <div className="aboutme-img-container">
                  <img className="aboutme-card-image" src={proj.image} alt={proj.title} />
                </div>
                <div className="aboutme-card-overlay">
                  <div className="aboutme-title-container">
                    <h2 className="aboutme-card-title">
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

export default AboutMeSection;