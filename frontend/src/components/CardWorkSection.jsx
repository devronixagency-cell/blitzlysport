import React from "react";
import { Link } from "react-router-dom";
import jacket1 from "/assets/img/jacket1.avif";
import jacket2 from "/assets/img/jacket2.avif";
import jacket3 from "/assets/img/jacket3.avif";



const items = [
  {
    image: jacket2,
    overlay: 7,
  },
  {
    image: jacket1,
    overlay: 5,
  },
  {
    image: jacket3,
    overlay: 3,
  },
];

export default function CardWorkSection() {
  return (
    <div
      className="our-work work-hover-1 not-filter dsn-filter over-hidden v-dark-head"
      data-dsn-option='{"speed" : 15 , "start" : "-40px top"}'
    >
      <div className="">
         <div className="section-title mb-30 text-center">
          <h2 className="title-lg text-upper fw-bold" style={{fontSize:"90px"}}>Our <span style={{color:"#FB3333"}}>Categories</span></h2>
        </div>
        <div className="dsn-cards">
          <div className="dsn-posts flexibly-hover gap-0">
            {items.map((item, index) => (
              <div className="dsn-item-post grid-item p-relative" key={index}>
                <div
                  className="box-image-bg w-100 h-100"
                  data-overlay={item.overlay}
                >
                  <img
                    src={item.image}
                    className="cover-bg-img"
                    alt="jacket"
                    style={{ objectFit: "cover" }}
                  />
                </div>

                <div className="content d-flex flex-column p-absolute bottom-0 left-0 w-100 p-20 z-index-1">
                  <div className="cat p-0 d-flex">
                    <span className="background-section heading-color">
                      Monster Energy
                    </span>
                    <span className="background-section heading-color">
                      Team Windbreaker
                    </span>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mt-15">
                    <h2 className="post-title word-wrap d-inline-block title-block text-upper text-upper">
                      <Link to="/project-2" className="effect-ajax" data-dsn-ajax="work">
                        Monster Energy Yamaha MotoGP <br />
                        Team Windbreaker <span className="fw-200">© 2024</span>
                      </Link>
                    </h2>

                    <Link
                      to="/project-2"
                      className="dsn-btn dsn-btn-shape d-flex background-section border-circle effect-ajax"
                    >
                      <span className="icon v-dark background-section">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 384 512"
                        >
                          <path d="M328 96h24v288h-48V177.9L81 401l-17 17-33.9-34 17-17 223-223H64V96h264z" />
                        </svg>
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
