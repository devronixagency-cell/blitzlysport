import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCreative } from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-creative";

// ✅ Team images (public path)
const teamData = [
  "/assets/img/jacket1.avif",
  "/assets/img/jacket2.avif",
  "/assets/img/jacket3.avif",
  "/assets/img/g1.jpg",
  "/assets/img/g2.jpg",
  "/assets/img/g3.jpg",
  "/assets/img/img1.jpg",
  "/assets/img/img2.png",
  "/assets/img/img3.jpg",
  "/assets/img/img15.png",
  "/assets/img/jacket1.avif",
  "/assets/img/jacket2.avif",
];

export default function TeamSection() {
  return (
    <section className="dsn-team team-two section-padding background-section dsn-swiper over-hidden">
      <div>
        <Swiper
          modules={[EffectCreative]}
          grabCursor={true}
          loop={true}
          slidesPerView={4}
          speed={1000}
          effect={"creative"}
          creativeEffect={{
            limitProgress: 3,
            perspective: false,
            prev: {
              rotate: [-7, -7, -7],
              translate: [-500, 50, -200],
            },
            next: {
              rotate: [7, 7, 7],
              translate: [500, 50, 200],
            },
          }}
          className="swiper v-dark-head"
        >
          {teamData.map((img, idx) => (
            <SwiperSlide className="team-item p-relative" key={idx}>
              <div className="box-img has-border-radius over-hidden" data-overlay="3">
                <img src={img} alt={`Team member ${idx + 1}`} className="cover-bg-img" />
              </div>
              <div className="content w-100 p-absolute bottom-0 text-center">
                <div className="text">
                  <h4 className="title-block text-upper mb-5">Claudia De Robert</h4>
                  <span className="text-upper">Web Designer</span>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <div className="container">
        <div className="section-title mt-70 d-flex flex-column align-items-center text-center">
          <span className="sub-heading mb-10 dsn-up">
            <span>Our Team</span>
          </span>
          <h2 className="title dsn-text">
            MEET THE VISIONARIES <br />
            BEHIND US
          </h2>
        </div>
      </div>
    </section>
  );
}
