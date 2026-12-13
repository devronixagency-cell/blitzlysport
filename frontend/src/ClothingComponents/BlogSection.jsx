import React, { useState } from "react";
import { Eye } from "lucide-react";

// Replace with your actual imports
const shirt1 = "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=500&fit=crop";
const shirt2 = "https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400&h=500&fit=crop";

const blogPosts = [
  {
    img: shirt1,
    category: "Branding",
    date: "13 June 2023",
    title: "Curating a workplace that inspires all of us",
  },
  {
    img: shirt2,
    category: "Branding",
    date: "13 June 2023",
    title: "Curating a workplace that inspires all of us",
  },
  {
    img: shirt1,
    category: "Branding",
    date: "13 June 2023",
    title: "Curating a workplace that inspires all of us",
  },
];

export default function BlogSection() {
  const [hoveredCard, setHoveredCard] = useState(null);

  const handleViewDetails = (post, index) => {
    alert(`View details for: ${post.title}`);
    // Replace with your navigation logic
  };

  return (
    <section className="dsn-cards-post section-padding">
      <div className="container">
        <div className="section-title dsn-fill mb-70 d-flex flex-column">
          <span className="sub-heading mb-5">SERVICES</span>
          <h2 className="title">
            Find a <br />
            service That works for you
          </h2>
        </div>
      </div>

      <div className="container">
        <div className="dsn-posts">
          <div className="d-grid grid-lg-3 grid-md-2">
            {blogPosts.map((item, idx) => (
              <div
                className="post-item p-relative d-flex flex-column justify-content-end over-hidden"
                key={idx}
                onMouseEnter={() => setHoveredCard(idx)}
                onMouseLeave={() => setHoveredCard(null)}
                style={{
                  cursor: 'pointer',
                  transition: 'transform 0.3s ease',
                  transform: hoveredCard === idx ? 'translateY(-5px)' : 'translateY(0)'
                }}
              >
                <div className="cat background-main d-flex p-absolute top-0 right-0 z-index-1">
                  <svg
                    className="top-svg"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 100 100"
                  >
                    <path d="M98.1 0h1.9v51.9h-1.9c0-27.6-22.4-50-50-50V0h50z"></path>
                  </svg>
                  <svg
                    className="bottom-svg"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 100 100"
                  >
                    <path d="M98.1 0h1.9v51.9h-1.9c0-27.6-22.4-50-50-50V0h50z"></path>
                  </svg>
                  <span className="background-section heading-color">{item.category}</span>
                </div>

                <div className="box-img w-100 h-500" style={{ position: 'relative', overflow: 'hidden' }}>
                  <img
                    className="cover-bg-img has-border-radius"
                    src={item.img}
                    alt=""
                    style={{
                      transition: 'transform 0.5s ease',
                      transform: hoveredCard === idx ? 'scale(1.1)' : 'scale(1)'
                    }}
                  />
                  
                  {/* Hover Overlay */}
                  <div 
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: 'rgba(0, 0, 0, 0.5)',
                      opacity: hoveredCard === idx ? 1 : 0,
                      transition: 'opacity 0.3s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 'inherit'
                    }}
                  >
                    {/* View Details Button */}
                    <button
                      onClick={() => handleViewDetails(item, idx)}
                      style={{
                        backgroundColor: 'white',
                        color: '#333',
                        border: 'none',
                        padding: '12px 24px',
                        borderRadius: '30px',
                        fontWeight: '600',
                        fontSize: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        transform: hoveredCard === idx ? 'translateY(0)' : 'translateY(10px)',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.backgroundColor = '#007bff';
                        e.target.style.color = 'white';
                        e.target.style.transform = 'scale(1.05)';
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.backgroundColor = 'white';
                        e.target.style.color = '#333';
                        e.target.style.transform = 'scale(1)';
                      }}
                    >
                      <Eye size={16} />
                      View Details
                    </button>
                  </div>
                </div>

                <div className="content p-relative z-index-1 mt-20">
                  <span className="date mb-10 background-section p-5">
                    {item.date}
                  </span>
                  <h4 className="title-block text-upper fw-bold">{item.title}</h4>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}