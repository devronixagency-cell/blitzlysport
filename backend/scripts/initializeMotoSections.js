const mongoose = require("mongoose");
const MotoSection = require("../models/MotoSection");
require("dotenv").config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ MongoDB سے جڑ گیا");
  } catch (error) {
    console.error("❌ MongoDB سے جڑنے میں خرابی:", error);
    process.exit(1);
  }
};

const initializeMotoSections = async () => {
  try {
    await connectDB();

    // پہلے تمام موجودہ سیکشنز کو چیک کریں
    const existingCount = await MotoSection.countDocuments();
    if (existingCount > 0) {
      console.log("✅ سیکشنز پہلے سے موجود ہیں");
      process.exit(0);
    }

    // ڈیفالٹ ڈیٹا
    const defaultSections = [
      {
        sectionType: "HERO",
        isActive: true,
        heroTitle: "Revolution in",
        heroHighlight: "Rider Protection",
        heroBadge: "Revolution • Rider Protection • Blitzly • D3O",
        heroDescription:
          "Built for the road. Engineered for survival. Blitzly brings next-generation motorcycle gear powered by D3O® impact technology.",
        heroButtonText: "Explore Gear",
        heroVideoUrl: "/assets/img/motorider.mp4",
        heroOverlayOpacity: 0.6,
        sectionOrder: 1,
      },
      {
        sectionType: "GEAR_SCROLL",
        isActive: true,
        gearScrollTitle: "Official Collection",
        gearScrollDescription: "BLITZLY SPORTS",
        gearItems: [
          {
            image: "assets/img/products/1.png",
            heading: "RIDING SUITS",
            description: "Professional riding suits",
          },
          {
            image: "assets/img/products/2.png",
            heading: "MOTO GLOVES",
            description: "Premium protective gloves",
          },
          {
            image: "assets/img/products/3.png",
            heading: "RACING JACKETS",
            description: "High-performance jackets",
          },
          {
            image: "assets/img/products/4.png",
            heading: "MOTOCROSS WEAR",
            description: "Motocross specialized gear",
          },
          {
            image: "assets/img/products/5.png",
            heading: "BIKER PANTS",
            description: "Reinforced protection pants",
          },
          {
            image: "assets/img/products/7.jpeg",
            heading: "PROTECTIVE GEAR",
            description: "Complete protection system",
          },
        ],
        sectionOrder: 2,
      },
      {
        sectionType: "STORY",
        isActive: true,
        storyTitle: "WHY",
        storySubtitle: "BLITZLY MOTORIDING",
        storyImage: "/assets/img/main6.jpeg",
        storyDescription:
          "Founded on the scorching asphalt of competitive tracks, Blitzly Motorsport was built for riders who refuse to negotiate on safety or split-second aerodynamic advantages.",
        storyHighlights: [
          {
            icon: "Shield",
            title: "AERODYNAMIC ARMOR FIRST",
            description:
              "CE-certified Level 2 structures positioned via precision digital alignment grids.",
          },
          {
            icon: "Zap",
            title: "RIDER-CENTRIC ANATOMY",
            description:
              "Pre-curved structures built specifically to minimize high-speed fatigue cycles.",
          },
          {
            icon: "Target",
            title: "ZERO-TEAR STITCHING",
            description:
              "Bonded nylon configurations executing absolute seams integrity under stress vectors.",
          },
          {
            icon: "Globe",
            title: "GLOBAL RACING COHESION",
            description:
              "Supplying elite tier national championship structures across 180+ countries.",
          },
        ],
        storyButtonText: "EXPLORE OUR ENGINEERING",
        sectionOrder: 3,
      },
      {
        sectionType: "CUSTOM",
        isActive: true,
        customTitle: "BLITZLY SPORTS",
        customDescription: "Industrial Grade Workflow",
        customServices: [
          {
            number: "01",
            label: "Design Process",
            tagline: "Collaborative Blueprinting",
            icon: "✏️",
            image: "/assets/img/Design.png",
            shortDesc:
              "We collaborate closely with your team to bring your motorsport apparel concepts to life.",
            specs: [
              "3D Pattern Engineering",
              "Aerodynamic Testing Maps",
              "Custom Ergonomic Frameworks",
            ],
            leadTime: "1 Week",
          },
          {
            number: "02",
            label: "Initial Sample",
            tagline: "Material Prototype",
            icon: "🧵",
            image: "/assets/img/Initial.png",
            shortDesc:
              "We engineer and dispatch a comprehensive material prototype for your physical evaluation.",
            specs: [
              "Premium Hide Swatches",
              "Hardware & Zipper Stress Tests",
              "Pre-Production Fit Matching",
            ],
            leadTime: "1-2 Weeks",
          },
          {
            number: "03",
            label: "Fabric Cutting & Printing",
            tagline: "Precision Manufacturing",
            icon: "✂️",
            image: "/assets/img/gallery/cutting.png",
            shortDesc:
              "Our automated units cut patterns with laser precision and integrate custom branding.",
            specs: [
              "Laser-Guided Hide Slicing",
              "Anti-Abrasion Sublimation",
              "High-Definition Brand Prints",
            ],
            leadTime: "1 Week",
          },
          {
            number: "04",
            label: "Sewing Process",
            tagline: "Technical Assembly",
            icon: "🪡",
            image: "/assets/img/gallery/sewing.png",
            shortDesc:
              "Every customized panel is stitched with absolute technical precision.",
            specs: [
              "Triple-Stitched Safety Seams",
              "High-Tensile Bonded Thread",
              "Accordion Stretch Fabrication",
            ],
            leadTime: "2 Weeks",
          },
          {
            number: "05",
            label: "Quality Check",
            tagline: "Safety Verification",
            icon: "🛡️",
            image: "/assets/img/q1.png",
            shortDesc:
              "Our structural safety controllers verify each garment against rigid benchmarks.",
            specs: [
              "CE Armor Certification Check",
              "Seam Pull Stress Analysis",
              "Thread-Level Visual Inspection",
            ],
            leadTime: "Ongoing",
          },
          {
            number: "06",
            label: "Packing & Delivery",
            tagline: "Global Logistics",
            icon: "📦",
            image: "/assets/img/gallery/packing.png",
            shortDesc:
              "Steam-pressed, labeled, and shipped securely using our certified global network.",
            specs: [
              "Industrial Deep Steaming",
              "Barcoded Retail Tagging",
              "Anti-Moisture Protection Seal",
            ],
            leadTime: "Global Express",
          },
        ],
        sectionOrder: 4,
      },
    ];

    // ڈیٹا بیس میں شامل کریں
    await MotoSection.insertMany(defaultSections);
    console.log("✅ 4 ڈیفالٹ سیکشنز شامل ہو گئے");

    process.exit(0);
  } catch (error) {
    console.error("❌ خرابی:", error);
    process.exit(1);
  }
};

initializeMotoSections();
