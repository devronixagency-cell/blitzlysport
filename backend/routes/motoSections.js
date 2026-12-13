const express = require("express");
const path = require("path");
const fs = require("fs");
const createLocalMediaUpload = require("../middleware/localMediaUpload");
const MotoSection = require("../models/MotoSection");
const { protect } = require("../middleware/auth");

const router = express.Router();

const basePath = (process.env.BASE_UPLOAD_PATH || "").trim();
const uploadDir = basePath
  ? path.join(basePath, "uploads", "moto-sections")
  : path.join(__dirname, "../uploads/moto-sections");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = createLocalMediaUpload({
  uploadDir,
  maxFiles: 30,
  maxImageBytes: 10 * 1024 * 1024,
  maxVideoBytes: 50 * 1024 * 1024,
  kindForField: (fieldname) => {
    if (fieldname === "heroVideo") return "video";
    if (/^(storyImage|gearImage_\d+|serviceImage_\d+)$/.test(fieldname)) {
      return "image";
    }
    return null;
  },
});

const normalizeFiles = (files) => {
  if (!files) return [];
  if (Array.isArray(files)) return files;
  return Object.values(files).flat();
};

const filePublicUrl = (file) => `/uploads/moto-sections/${file.filename}`;

const DEFAULT_SECTIONS = [
  {
    sectionType: "HERO",
    isActive: true,
    sectionOrder: 1,
    heroTitle: "Revolution in",
    heroHighlight: "Rider Protection",
    heroBadge: "Revolution • Rider Protection • Blitzly • D3O",
    heroDescription:
      "Built for the road. Engineered for survival. Blitzly brings next-generation motorcycle gear powered by D3O® impact technology.",
    heroButtonText: "Explore Gear",
    heroButtonLink: "/shop",
    heroVideoUrl: "/assets/img/motorider.mp4",
    heroOverlayOpacity: 0.6,
  },
  {
    sectionType: "GEAR_SCROLL",
    isActive: true,
    sectionOrder: 2,
    gearScrollBadge: "Official Collection",
    gearScrollTitle: "BLITZLY SPORTS",
    gearScrollSubtitle: "GEAR",
    gearItems: [
      { image: "assets/img/products/1.png", heading: "RIDING SUITS", tag: "Blitzly Performance" },
      { image: "assets/img/products/2.png", heading: "MOTO GLOVES", tag: "Blitzly Performance" },
      { image: "assets/img/products/3.png", heading: "RACING JACKETS", tag: "Blitzly Performance" },
      { image: "assets/img/products/4.png", heading: "MOTOCROSS WEAR", tag: "Blitzly Performance" },
      { image: "assets/img/products/5.png", heading: "BIKER PANTS", tag: "Blitzly Performance" },
      { image: "assets/img/products/7.jpeg", heading: "PROTECTIVE GEAR", tag: "Blitzly Performance" },
    ],
  },
  {
    sectionType: "STORY",
    isActive: true,
    sectionOrder: 3,
    storyMeta: "THE DRIVING FORCE",
    storyTitle: "WHY",
    storyHighlight: "BLITZLY",
    storySubtitle: "MOTORIDING",
    storyImage: "/assets/img/main6.jpeg",
    storyDescription:
      "Founded on the scorching asphalt of competitive tracks, Blitzly Motorsport was built for riders who refuse to negotiate on safety or split-second aerodynamic advantages. Over nearly three decades, we have evolved our production lines into automated scientific test benches, transforming raw 1.3mm full-grain cowhide into an extension of the racer's own skin.",
    storySecondaryDescription:
      "When you select Blitzly, you aren't merely ordering gear—you are commissioning a high-velocity shield trusted across global professional brackets.",
    storyBadgeNumber: "27+",
    storyBadgeLabel: "YRS TRACK R&D",
    storyHighlights: [
      { icon: "Shield", title: "AERODYNAMIC ARMOR FIRST", description: "CE-certified Level 2 structures positioned via precision digital alignment grids." },
      { icon: "Zap", title: "RIDER-CENTRIC ANATOMY", description: "Pre-curved structures built specifically to minimize high-speed fatigue cycles." },
      { icon: "Target", title: "ZERO-TEAR STITCHING", description: "Bonded nylon configurations executing absolute seams integrity under stress vectors." },
      { icon: "Globe", title: "GLOBAL RACING COHESION", description: "Supplying elite tier national championship structures across 180+ countries." },
    ],
    storyButtonText: "EXPLORE OUR ENGINEERING",
    storyButtonLink: "/about",
  },
  {
    sectionType: "CUSTOM",
    isActive: true,
    sectionOrder: 4,
    customBadge: "Industrial Grade Workflow",
    customTitle: "BLITZLY SPORTS",
    customSubtitle: "PRODUCTION ECOSYSTEM",
    customDescription:
      "From competitive racetrack leather tailoring to street-reinforced armored denim jeans, explore how our structured, multi-phase production lines engineer professional-tier equipment for global brands.",
    customServices: [
      { number: "01", label: "Design Process", tagline: "Collaborative Blueprinting", icon: "✏️", image: "/assets/img/Design.png", shortDesc: "We collaborate closely with your team to bring your motorsport apparel concepts to life through detailed technical planning, safety mapping, and innovative custom design solutions.", specs: ["3D Pattern Engineering", "Aerodynamic Testing Maps", "Custom Ergonomic Frameworks", "Protective Shield Layouts"], leadTime: "1 Week" },
      { number: "02", label: "Initial Sample", tagline: "Material Prototype", icon: "🧵", image: "/assets/img/Initial.png", shortDesc: "We engineer and dispatch a comprehensive material prototype for your physical evaluation and approval.", specs: ["Premium Hide Swatches", "Hardware & Zipper Stress Tests", "Pre-Production Fit Matching", "CE-Level Shield Alignment"], leadTime: "1-2 Weeks" },
      { number: "03", label: "Fabric Cutting & Printing", tagline: "Precision Manufacturing", icon: "✂️", image: "/assets/img/gallery/cutting.png", shortDesc: "Once raw leather or textile matrices are signed off, our automated units cut them into precision patterns.", specs: ["Laser-Guided Hide Slicing", "Anti-Abrasion Sublimation", "High-Definition Brand Prints", "Reinforced Kevlar Panel Outlines"], leadTime: "1 Week" },
      { number: "04", label: "Sewing Process", tagline: "Technical Assembly", icon: "🪡", image: "/assets/img/gallery/sewing.png", shortDesc: "Every customized panel is stitched together with absolute technical precision using heavy-duty industrial machinery.", specs: ["Triple-Stitched Safety Seams", "High-Tensile Bonded Thread", "Accordion Stretch Fabrication", "Impact-Zone Double Layering"], leadTime: "2 Weeks" },
      { number: "05", label: "Quality Check", tagline: "Safety Verification", icon: "🛡️", image: "/assets/img/q1.png", shortDesc: "Our structural safety controllers verify each garment against rigid benchmarks.", specs: ["CE Armor Certification Check", "Seam Pull Stress Analysis", "Thread-Level Visual Inspection", "Waterproofing Matrix Testing"], leadTime: "Ongoing" },
      { number: "06", label: "Packing & Delivery", tagline: "Global Logistics", icon: "📦", image: "/assets/img/gallery/packing.png", shortDesc: "Apparel lines are steam-pressed, individually customized with brand labels, and shipped securely.", specs: ["Industrial Deep Steaming", "Barcoded Retail Tagging", "Anti-Moisture Protection Seal", "Insured Express Air Logistics"], leadTime: "Global Express" },
    ],
  },
];

const ensureSections = async () => {
  const count = await MotoSection.countDocuments();
  if (count === 0) {
    await MotoSection.insertMany(DEFAULT_SECTIONS);
  }
};

const parseJson = (value, fallback) => {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const applyUploadedFiles = (body, rawFiles) => {
  const data = { ...body };
  const files = normalizeFiles(rawFiles);

  if (typeof data.gearItems === "string") data.gearItems = parseJson(data.gearItems, []);
  if (typeof data.storyHighlights === "string") data.storyHighlights = parseJson(data.storyHighlights, []);
  if (typeof data.customServices === "string") data.customServices = parseJson(data.customServices, []);

  files.forEach((file) => {
    const url = filePublicUrl(file);
    if (file.fieldname === "heroVideo") {
      data.heroVideoUrl = url;
    } else if (file.fieldname === "storyImage") {
      data.storyImage = url;
    } else if (file.fieldname.startsWith("gearImage_")) {
      const index = Number(file.fieldname.replace("gearImage_", ""));
      const items = Array.isArray(data.gearItems) ? [...data.gearItems] : [];
      if (!items[index]) items[index] = { heading: "", image: "", tag: "Blitzly Performance" };
      items[index] = { ...items[index], image: url };
      data.gearItems = items;
    } else if (file.fieldname.startsWith("serviceImage_")) {
      const index = Number(file.fieldname.replace("serviceImage_", ""));
      const services = Array.isArray(data.customServices) ? [...data.customServices] : [];
      if (!services[index]) services[index] = { label: "", image: "" };
      services[index] = { ...services[index], image: url };
      data.customServices = services;
    }
  });

  if (data.isActive !== undefined) data.isActive = data.isActive === "true" || data.isActive === true;

  if (data.heroOverlayOpacity !== undefined && data.heroOverlayOpacity !== "") {
    const val = Number(data.heroOverlayOpacity);
    data.heroOverlayOpacity = Number.isNaN(val) ? 0.6 : val;
  }

  return data;
};

const updateSection = async (req, res, allowedFields) => {
  try {
    const section = await MotoSection.findById(req.params.id);
    if (!section) {
      return res.status(404).json({ success: false, message: "Section not found" });
    }

    const payload = applyUploadedFiles(req.body, req.files);
    allowedFields.forEach((field) => {
      if (payload[field] !== undefined) {
        section[field] = payload[field];
      }
    });

    await section.save();

    const uploadedVideo = normalizeFiles(req.files).find((f) => f.fieldname === "heroVideo");
    if (uploadedVideo) {
      console.log("✅ Hero video saved:", section.heroVideoUrl, "→", uploadedVideo.path);
    }

    res.json({ success: true, section });
  } catch (error) {
    console.error("Moto section update error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

router.get("/sections", async (req, res) => {
  try {
    await ensureSections();
    const sections = await MotoSection.find({ isActive: true }).sort({ sectionOrder: 1 });
    res.json(sections);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/admin/sections", protect, async (req, res) => {
  try {
    await ensureSections();
    const sections = await MotoSection.find().sort({ sectionOrder: 1 });
    res.json({ success: true, sections });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/sections/all", protect, async (req, res) => {
  try {
    await ensureSections();
    const sections = await MotoSection.find().sort({ sectionOrder: 1 });
    res.json(sections);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put(
  "/section-hero/:id",
  protect,
  upload,
  (req, res) =>
    updateSection(req, res, [
      "heroTitle",
      "heroHighlight",
      "heroBadge",
      "heroDescription",
      "heroButtonText",
      "heroButtonLink",
      "heroVideoUrl",
      "heroOverlayOpacity",
      "isActive",
    ]),
);

router.put(
  "/section-gear/:id",
  protect,
  upload,
  (req, res) =>
    updateSection(req, res, [
      "gearScrollBadge",
      "gearScrollTitle",
      "gearScrollSubtitle",
      "gearItems",
      "isActive",
    ]),
);

router.put(
  "/section-story/:id",
  protect,
  upload,
  (req, res) =>
    updateSection(req, res, [
      "storyMeta",
      "storyTitle",
      "storyHighlight",
      "storySubtitle",
      "storyImage",
      "storyDescription",
      "storySecondaryDescription",
      "storyBadgeNumber",
      "storyBadgeLabel",
      "storyHighlights",
      "storyButtonText",
      "storyButtonLink",
      "isActive",
    ]),
);

router.put(
  "/section-custom/:id",
  protect,
  upload,
  (req, res) =>
    updateSection(req, res, [
      "customBadge",
      "customTitle",
      "customSubtitle",
      "customDescription",
      "customServices",
      "isActive",
    ]),
);

module.exports = router;
