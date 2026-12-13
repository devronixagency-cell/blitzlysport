import React from 'react'

const ClothingAboutUs = () => {
  return (
    <div> <section className="about-section section-padding p-relative">
  <div className="container">
    <div className="d-grid grid-lg-2">
      <div className="box-text p-relative">
        <div className="bg-pattern p-absolute w-100 " />
        <h2 className="title mb-30 dsn-fill">
          <span data-dsn-animation="{&quot;from&quot;:{&quot;paddingLeft&quot;:&quot;10%&quot;},&quot;to&quot;:{&quot;paddingLeft&quot;:&quot;20%&quot;},&quot;responsive&quot;:[&quot;tablet&quot;,&quot;desktop&quot;]}">WE
            ARE</span>
          <br /> BLACK DSN <br /> AGENCY
        </h2>
        <p className="dsn-up">We build and activate brands through cultural insight, strategic
          vision, and the
          power of emotion across every element of its expression.</p>
        <div className="dsn-btn dsn-btn-shape mt-30 d-flex">
          <a className="button background-theme effect-ajax" href="about.html">
            <span className="title-btn p-relative  z-index-1 heading-color" data-animate-text="ABOUT US">
              <span>ABOUT US</span>
            </span>
          </a>
          <span className="icon background-theme">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
              <path d="M328 96h24v288h-48V177.9L81 401l-17 17-33.9-34 17-17 223-223H64V96h264z">
              </path>
            </svg>
          </span>
        </div>
      </div>
      <div className="corner-box over-hidden">
        <div className="corner__lb" />
        <div className="box-img h-100 img-box-parallax before-z-index dsn-animate dsn-effect-down" data-dsn-triggerhook="bottom" data-dsn-grid="move-up" data-overlay={0}>
         <img src="assets/img/about.jpg" className="cover-bg-img" alt />
        </div>
      </div>
    </div>
    <div className="experience d-flex justify-content-between background-section mt-30 d-flex dsn-layout-fade-up">
      <div className="facts-inner p-10 d-grid grid-lg-2 gap-10 d-grid-no-space">
        <div className="fact-item background-main has-border-radius p-30 dsn-up">
          <h3 className="title d-flex align-items-start justify-content-center">208 <span className="background-theme p-5 has-border-radius">+</span></h3>
          <p className="text-upper mt-20 v-light background-main p-5 text-center heading-color">
            Completed Projects
          </p>
        </div>
        <div className="fact-item background-main has-border-radius p-30 dsn-up">
          <h3 className="title d-flex align-items-start justify-content-center">92 <span className="background-theme p-5 has-border-radius">%</span></h3>
          <p className="text-upper mt-20 v-light background-main p-5 text-center heading-color">
            AveAverage Revenue Growth</p>
        </div>
      </div>
      <div className="box-video dsn-up v-dark-head">
        <div className="box-img h-100 w-100 h-100 p-absolute top-0 right-0 dsn-hero-parallax-img before-z-index h-100" data-overlay={5}>
          <img className="cover-bg-img" src="assets/img/bg-video.jpg" alt />
        </div>
        <div className="ex d-flex align-items-end h-100 p-relative z-index-1">
          <h2 className="title theme-color dsn-animate-number">
            <span className="animate-number">28</span>
          </h2>
          <span className="ml-5 text-upper heading-color">Years <br />
            experience</span>
        </div>
      </div>
    </div>
  </div>
</section>

                </div>
  )
}

export default ClothingAboutUs