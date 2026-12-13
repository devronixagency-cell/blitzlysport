import { useEffect } from "react";

import AboutHeader from "../AboutComponents/AboutHeader";
import AboutCapabilities from "../AboutComponents/AboutCapabilities";
import BrandStory from "../AboutComponents/BrandStory";
import CorporatePillars from "../AboutComponents/CorporatePillars";
import QualityStandards from "../AboutComponents/QualityStandards";
import Footer from "../components/Footer";
import SocialBar from "../components/SocialBar";

import MotoGearMarquee from "../components/MotoGearMarquee";

export default function About() {
  useEffect(() => {
    if (window.jQuery) {
      console.log("✅ jQuery is loaded.");

      window.jQuery(document).ready(function () {
        console.log("✅ DOM ready, jQuery plugins can run now.");

        if (typeof window.initAnimations === "function") {
          window.initAnimations();
        }
      });
    } else {
      console.warn(
        "❌ jQuery not found. Make sure it’s loaded in index.html correctly.",
      );
    }
  }, []);

  return (
    <div className="v-dark dsn-ajax">
      <main id="main_root" className="main-root">
        <div id="dsn-scrollbar">
          <div id="page_wrapper" className="wrapper">
            {/* All your sections */}
            <SocialBar />
            <AboutHeader />
            <MotoGearMarquee />
            <BrandStory />
            <AboutCapabilities />
            <CorporatePillars />
            <QualityStandards />
           

            <Footer />
          </div>
        </div>
      </main>
    </div>
  );
}
