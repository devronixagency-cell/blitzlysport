import { useEffect } from 'react';

import ChallengeSection from '../HistoryComponents/ChallengeSection';

import HistoryHeader from '../HistoryComponents/HistoryHeader';
import StudioSection from '../HistoryComponents/StudioSection';
import ScrollImageGrid from '../HistoryComponents/ScrollImageGrid';
import Timeline from '../HistoryComponents/Timeline';
import Footer from '../components/Footer';
import HistorysHeader from '../HistoryComponents/HistorysHeader';
import SocialBar from '../components/SocialBar';
export default function History() {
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
            <SocialBar/>
           <HistorysHeader/>
        <StudioSection/>
        <ScrollImageGrid/>
        <Timeline/>
        <Footer/>
   
          </div>
        </div>
      </main>
    </div>
  );
}
