import { useEffect } from "react";

// Remove this import - Navbar is handled by AppContent
// import Navbar from '../components/Navbar';
import ProductSection from "../components/ProductSection";

import Footer from "../components/Footer";

// import GenderCategoryShowcase from "../components/GenderCategoryShowcase";
import TrendingSection from "../components/TrendingSection";
import Creative from "../components/Creatives";
import WhatsAppButton from "../components/WhatsAppButton";
import SocialBar from "../components/SocialBar";
import MotoHeroSection from "../components/MotoHeroSection";
// import RiderOurWorkSection from "../components/RiderOurWorkSection";
// import MotoFeatureSection from "../components/MotoFeatureSection";
import MotoSpecsGrid from "../components/MotoSpecsGrid";
// import MotoProcessSection from "../components/MotoProcessSection";
import BlitzlyStorySection from "../components/BlitzlyStorySection";
import MotoCustom from "../components/MotoCustom";
import MotoGearMarquee from "../components/MotoGearMarquee";
import MotoGearScroll from "../components/MotoGearScroll";
import RideLab from "../components/RideLab";
import ProcessSection from "../ClothingComponents/ProcessSection";
import Testimonials from "../ClothingComponents/Testimonials";
import MotoCta from "../components/MotoCta";
import { MotoSectionsProvider } from "../context/MotoSectionsContext";

export default function Home() {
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
        "❌ jQuery not found. Make sure it's loaded in index.html correctly.",
      );
    }
  }, []);

  return (
    <MotoSectionsProvider>
    <div className="v-dark dsn-ajax">
      <main id="main_root" className="main-root">
        <div id="dsn-scrollbar">
          <div id="page_wrapper" className="wrapper">
            {/* Remove <Navbar/> from here - it's handled by AppContent */}
            <MotoHeroSection />
            <MotoGearMarquee/>
            <MotoGearScroll/>
            <RideLab />
            {/* <RiderOurWorkSection /> */}
            <BlitzlyStorySection />
            <Creative />
            <TrendingSection />
            <MotoCustom/>
            <ProductSection />
            {/* <MotoFeatureSection /> */}
            <ProcessSection/>
            <Testimonials/>
           
            <MotoCta/>
            {/* <MotoProcessSection /> */}
            {/* <GenderCategoryShowcase /> */}
            
            <MotoSpecsGrid />
            <WhatsAppButton />
            <SocialBar />

            <Footer />
          </div>
        </div>
      </main>
    </div>
    </MotoSectionsProvider>
  );
}
