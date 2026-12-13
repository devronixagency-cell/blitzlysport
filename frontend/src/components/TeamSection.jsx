import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCreative } from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-creative";

// ✅ Team images (public path)
const teamData = [
  "/assets/img/blitzly.png",
  "/assets/img/nike2.jpg",
  "/assets/img/nike3.jpg",
  "/assets/img/nike4.jpg",
  "/assets/img/nc3.jpg",
  "/assets/img/nc4.jpg",
  "/assets/img/nc5.jpg",
  "/assets/img/nike5.jpg",
];

export default function TeamSection() {
  return (
    <section
      className="dsn-team team-two dsn-swiper over-hidden"
      style={{
        backgroundColor: "white",
        paddingTop: "0",    // ✅ removes top gap
        marginTop: "0"      // ✅ ensures no margin from previous section
      }}
    >
      <div
        className="container"
        style={{
          paddingTop: "0",    // ✅ remove container top padding
          marginTop: "0"
        }}
      >
        <div
          className="section-title d-flex flex-column align-items-center text-center"
          style={{
            paddingTop: "0",
            marginTop: "0",
            marginBottom: "3rem"
          }}
        >
          <span className="sub-heading mb-10 dsn-up">
            <span>Our Team</span>
          </span>
          <h2 className="title dsn-text" style={{ fontSize: "3.5rem", fontWeight: "900" }}>
            MEET THE VISIONARIES <br />
            BEHIND US
          </h2>
        </div>
      </div>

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
                <img
                  src={img}
                  alt={`Team member ${idx + 1}`}
                  className="cover-bg-img"
                  style={{
                    objectFit: "cover",
                    height: "100%",
                    width: "100%",
                    borderRadius: "15px"
                  }}
                />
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
    </section>
  );
}
