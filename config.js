/**
 * SOL-2027 Storefront & Deployment Configuration
 * --------------------------------------------------------------------------
 * Replace any '#checkout-pending' value below with your live storefront URL.
 * While set to '#checkout-pending', clicking a checkout CTA opens a friendly
 * Launch Preview modal instead of a dead link.
 */
window.SOL2027_CONFIG = {
  // Site metadata (update SITE_URL after deploying to Vercel / Cloudflare Pages)
  SITE_NAME: "SOL-2027",
  SITE_URL: "https://sol-2027.vercel.app",
  SHARE_HASHTAG: "#SOL2027",

  // Digital Storefronts (Gumroad)
  GUMROAD_FREE_URL: "https://7622406416853.gumroad.com/l/vaoynm",
  GUMROAD_MASTER_BUNDLE_URL: "https://7622406416853.gumroad.com/l/puqgl",
  GUMROAD_AFFILIATE_URL: "https://7622406416853.gumroad.com/affiliates",

  // Physical Print-on-Demand Storefronts
  LULU_WIREO_URL: "https://www.lulu.com/shop/project-sol-2027/2027-2028-international-fixed-calendar-18-month-swiss-wire-o-wall-calendar/paperback/product-2m7nrej.html",
  ZAZZLE_STORE_URL: "https://www.zazzle.com/2027_giant_36x24_linear_13_month_wall_planner_poster-256810521547140101",
  ZAZZLE_CELESTIAL_URL: "https://www.zazzle.com/2027_thirteen_moons_13_month_lunar_calendar_poster-256286262632836659",
  ZAZZLE_SWISS_URL: "https://www.zazzle.com/2027_swiss_kodak_13_month_fixed_calendar_poster-256786322311531059",
  ZAZZLE_GALLERY_URL: "https://www.zazzle.com/store/projectsol2027",

  // Product catalog metadata used for friendly modal fallback when pending
  CATALOG: {
    GUMROAD_FREE_URL: {
      title: "Free 2027 Starter Kit ($0+)",
      price: "$0+",
      provider: "Gumroad",
      configKey: "GUMROAD_FREE_URL",
      summary:
        "Pay-what-you-want Cloud 2027 starter calendar PDF in US Letter and A4 + Print & Use Guide — ready for instant home or office printing."
    },
    GUMROAD_MASTER_BUNDLE_URL: {
      title: "Complete Digital Master Bundle",
      price: "$15",
      provider: "Gumroad",
      configKey: "GUMROAD_MASTER_BUNDLE_URL",
      summary:
        "All 3 museum collections (Swiss Kodak Archival & Noir, 36×24 Dual-Date Linear Wall Planner, and Midnight & Parchment Celestial) in both 2027 Real-World (FRI–THU) and Perpetual (SUN–SAT) layouts — 30+ print-ready 300 DPI PNGs and vector PDFs."
    },
    LULU_WIREO_URL: {
      title: "18-Month Wire-O Wall Calendar (2027 + Early 2028)",
      price: "$35+",
      provider: "Lulu Print-on-Demand",
      configKey: "LULU_WIREO_URL",
      summary:
        "Heavyweight archival matte 38-page spiral-bound hanging calendar featuring all 13 months of 2027 (including Month 07 · SOL and Year Day) plus 5 bonus months of early 2028, dual Gregorian dates, UTC lunar badges, and focus notes."
    },
    ZAZZLE_STORE_URL: {
      title: "Giant 36×24 Dual-Date Wall Planner",
      price: "$39+",
      provider: "Zazzle Archival Print",
      configKey: "ZAZZLE_STORE_URL",
      summary:
        "Large-format 36×24 inch wall planner visualizing all 365 days in one unbroken 13×28 matrix with the diagonal Gregorian 1st staircase and shaded 2027 weekends."
    },
    ZAZZLE_GALLERY_URL: {
      title: "Framed Gallery Editions (Swiss & Celestial)",
      price: "$31+",
      provider: "Zazzle Gallery Print",
      configKey: "ZAZZLE_GALLERY_URL",
      summary:
        "Museum-grade matte art prints of The Thirteen Moons (Midnight Navy & Gold) and Kodak 1928 Swiss Archival posters, available unframed or in solid walnut frames."
    }
  }
};

// Live Dec 12 physical print cutoff countdown across all hubs
(function () {
  function syncHolidayRibbonCountdown() {
    if (typeof document === 'undefined') return;
    var now = new Date();
    var todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var cutoffUTC = Date.UTC(2026, 11, 12);
    var daysLeft = Math.round((cutoffUTC - todayUTC) / 86400000);
    document.querySelectorAll('.holiday-countdown').forEach(function (el) {
      if (daysLeft > 1) {
        el.textContent = '(' + daysLeft + ' days left)';
        el.classList.add('is-live');
      } else if (daysLeft === 1) {
        el.textContent = '(1 day left)';
        el.classList.add('is-live');
      } else if (daysLeft === 0) {
        el.textContent = '(Final day today!)';
        el.classList.add('is-live');
      } else {
        var copy = el.closest('.holiday-copy');
        if (copy) {
          copy.innerHTML =
            'Shipped cutoff passed · Instant 30+ file 300 DPI digital bundle <strong>$15</strong> prints same-day locally!';
        } else {
          el.textContent = '(Instant digital open 24/7)';
        }
      }
    });
  }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', syncHolidayRibbonCountdown);
    } else {
      syncHolidayRibbonCountdown();
    }
  }
})();
