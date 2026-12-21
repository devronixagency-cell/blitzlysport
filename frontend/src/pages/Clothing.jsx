import { useEffect } from "react";

import ProductSection from "../ClothingComponents/ProductSection";

// import CategoryClothing from "../ClothingComponents/CategoryClothing";
// import GenderCategoryClothing from "../ClothingComponents/GenderCategoryClothing";
import ClothingHeroSection from "../ClothingComponents/ClothingHeroSection";
// import ProductCard from "../ClothingComponents/ProductCard";
import ClothingFooter from "../ClothingComponents/ClothingFooter";
import ScrollingText from "../ClothingComponents/ScrollingText";
import ClothingSocialBar from "../ClothingComponents/ClothingSocialBar";
import PuffinAbout from "../ClothingComponents/PuffinAbout";
import Custom from "../ClothingComponents/Custom";
import ProductScroll from "../ClothingComponents/ProductScroll";
import ProcessSection from "../ClothingComponents/ProcessSection";
import Testimonials from "../ClothingComponents/Testimonials";
import QualitySection from "../ClothingComponents/QualitySection";
import Cta from "../ClothingComponents/Cta";
import AccordionGallery from "../ClothingComponents/AccordionGallery";
import BusinessInfo from "../ClothingComponents/BusinessInfo";
import CatalogSection from "../ClothingComponents/CatalogSection";
import { ClothingSectionsProvider } from "../context/ClothingSectionsContext";
// import NextLevelFashion from "../ClothingComponents/Nextlevelfashion";
export default function Clothing() {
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
    <ClothingSectionsProvider>
    <div className="v-dark dsn-ajax">
      <main id="main_root" className="main-root">
        <div id="dsn-scrollbar">
          <div id="page_wrapper" className="wrapper">
            <ClothingSocialBar />
            <ClothingHeroSection />
            <ScrollingText />
            <PuffinAbout />
            <ProductScroll />
            <AccordionGallery />
            <ProductSection />
            <CatalogSection />
            {/* <NextLevelFashion /> */}
            <Custom />
            {/* <ProductCard /> */}
            <ProcessSection />
            <Testimonials />
            <QualitySection />
            <Cta />
            <BusinessInfo />
            <ClothingFooter />
          </div>
        </div>
      </main>
    </div>
    </ClothingSectionsProvider>
  );
}
