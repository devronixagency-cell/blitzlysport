import React from "react";
import "./ChallengeSection.css";

const ClothingChallengeSection = () => {
  return (
    <section className="challenge-pro">
      <div className="challenge-grid">
        <div className="challenge-content">
          <span className="challenge-tag">Overview</span>
          <h2 className="challenge-heading">The Challenge</h2>
          <p className="challenge-paragraph">
            Recognizing the brand's commitment to sustainability and natural ingredients,
            we crafted a bold visual identity and compelling narrative that connects deeply
            with eco-conscious consumers, blending purpose with aesthetics.
            After a long and comprehensive development period RST launched its first range of Airbag products in the Autumn of 2020. Working with our technology partners In&motion we decided to truly democratise airbags and launched of range of garments covering all riding styles with the airbag built-in. Making the enhanced safety of airbag garments available to everyone.
          </p>
        </div>
        <div className="challenge-img-wrap">
          <img src="assets/img/about.jpg" alt="Challenge Visual" className="challenge-img" />
          <div className="img-accent-border"></div>
        </div>
      </div>
    </section>
  );
};

export default ClothingChallengeSection;
