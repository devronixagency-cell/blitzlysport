
import { useEffect } from 'react';

import ClothingChallengeSection from '../ClothingHistoryComponents/ClothingChallengeSection';
import ClothingStudioSection from '../ClothingHistoryComponents/ClothingStudioSection';
import ClothingScrollImageGrid from '../ClothingHistoryComponents/ClothingScrollImageGrid';
import ClothingTimeline from '../ClothingHistoryComponents/ClothingTimeline';
import ClothingHeaderHistory from '../ClothingHistoryComponents/ClothingHeaderHistory';
import ClothingSocialBar from '../ClothingComponents/ClothingSocialBar'
import ClothingFooter from '../ClothingComponents/ClothingFooter';

export default function ClothingHistory() {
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
      console.warn("❌ jQuery not found. Make sure it’s loaded in index.html correctly.");
    }
  }, []);

  return (
    <div className="v-dark dsn-ajax">
      <main id="main_root" className="main-root">
        <div id="dsn-scrollbar">
          <div id="page_wrapper" className="wrapper">
            {/* All your sections */}
            <ClothingSocialBar/>
            <ClothingHeaderHistory/>
        <ClothingStudioSection/>
        <ClothingScrollImageGrid/>
        <ClothingTimeline/>
        <ClothingFooter/>
   
          </div>
        </div>
      </main>
    </div>
  );
}
