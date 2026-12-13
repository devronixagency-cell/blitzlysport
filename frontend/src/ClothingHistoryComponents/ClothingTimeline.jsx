import React from 'react';
import './Timeline.css'; // Import the CSS styles for the timeline

const ClothingTimeline = () => {
  const historyData = [
    {
      year: '2010',
      title: 'Born from Passion',
      description: 'Founded by motorcycle enthusiasts who understood the critical importance of premium protective gear. Started as a small venture dedicated to bringing world-class riding safety equipment to fellow riders.',
      milestone: 'BLITZLY Founded'
    },
    {
      year: '2012',
      title: 'Premium Gear Revolution',
      description: 'Launched our first collection of professional-grade riding suits and protective gear. Partnered with leading manufacturers to ensure top-quality materials and superior crash protection for riders.',
      milestone: 'First Product Line'
    },
    {
      year: '2015',
      title: 'Expanding Horizons',
      description: 'Diversified our product range to include gloves, boots, helmets, and complete riding gear sets. Established partnerships with renowned brands and expanded our reach to serve riders nationwide.',
      milestone: 'Product Diversification'
    },
    {
      year: '2018',
      title: 'Digital Excellence',
      description: 'Transformed into a leading online destination for motorcycle gear. Implemented advanced e-commerce features, customer reviews, and detailed product guides to help riders make informed choices about their safety gear.',
      milestone: 'E-commerce Leadership'
    }
  ];

  return (
    <div className="timeline-container">
      <div className="timeline-header">
        <h1 className="timeline-main-title">Our Journey</h1>
        <p className="timeline-subtitle">
          From passionate riders to your trusted gear partner - discover how BLITZLY became the go-to destination for premium motorcycle equipment
        </p>
      </div>
      
      <div className="timeline-section">
        <div className="timeline-vertical-line"></div>
        
        {historyData.map((item, index) => (
          <div key={index} className={`timeline-event ${index % 2 === 0 ? 'timeline-left' : 'timeline-right'}`}>
            <div className="timeline-card">
              <div className="timeline-year">{item.year}</div>
              <div className="timeline-badge">{item.milestone}</div>
              <h3 className="timeline-event-title">{item.title}</h3>
              <p className="timeline-event-description">{item.description}</p>
            </div>
          
          </div>
        ))}
      </div>
    </div>
  );
};

export default ClothingTimeline;