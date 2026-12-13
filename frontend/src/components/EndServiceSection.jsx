import React from "react";


const EndServiceSection = () => {
  return (
    <div className="seat background-section section-padding" style={{backgroundColor:"#F5F5F5"}}>
      <div className="dsn-container">
        <div className="d-grid grid-lg-2">

          <div className="dsn-item heading v-light has-border-radius" style={{backgroundColor:"black"}}>
            <h3 className="text-center text-upper" style={{color:"white"}}>
              Come and experience the world of <span>creative</span> agency!
            </h3>
            <p className="mt-30 text-center" style={{color:"white"}}>
              Fusce at enim vel ante tempor rutrum. Cras euismod
              condimentum ex pharetra congue. Etiam in risus feugiat,
              finibus nulla nec
            </p>

            <div className="counter-wrapper mt-30" >
              <div className="counter-item">
                <h3 className="counter" style={{color:"white"}}>93 k</h3>
                <p style={{color:"white"}}>project 👌completed</p>
              </div>
              <div className="pertition"></div>
              <div className="counter-item">
                <h3 className="counter" style={{color:"white"}}> 85 k+</h3>
                <p style={{color:"white"}}>Customers ❤️love Us</p>
              </div>
            </div>
          </div>

          <div className="dsn-item-has-bg has-border-radius v-dark-head">
            <div className="box-image has-border-radius w-100 h-100 p-absolute top-0 bottom-0 before-z-index">
              <img src="assets/img/card1.jpg" className="cover-bg-img" alt="Project" />
            </div>

            <div className="tab">
              <div className="cat d-flex p-0">
                <span className="background-section heading-color text-upper" style={{color:"white"}}>MotoGp</span>
              </div>
              <div className="cat d-flex p-0">
                <span className="heading-color text-upper" style={{color:"white"}}>MotoGp</span>
              </div>
            </div>

            <div className="text d-flex flex-column align-items-center justify-content-center">
              <div className="heading text-upper">
                <h3 style={{color:"white"}}> 
                  Do you have a <span>project</span> to develop?
                </h3> 
              </div>

              <div className="dsn-btn dsn-btn-shape d-flex mt-30">
                <a className="button v-dark background-section effect-ajax" href="about.html">
                  <span className="title-btn text-upper p-relative z-index-1 heading-color" data-animate-text="request a free">
                    <span style={{color:"white"}}>request a free</span>
                  </span>
                </a>
                <span className="icon v-dark background-section" style={{color:"white"}}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512" >
                    <path d="M328 96h24v288h-48V177.9L81 401l-17 17-33.9-34 17-17 223-223H64V96h264z" />
                  </svg>
                </span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default EndServiceSection;
