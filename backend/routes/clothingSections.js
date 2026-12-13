const express = require("express");
const path = require("path");
const fs = require("fs");
const createLocalMediaUpload = require("../middleware/localMediaUpload");
const ClothingSection = require("../models/ClothingSection");
const sanitizeRichText = require("../utils/sanitizeRichText");
const { protect } = require("../middleware/Clothingauth");

const router = express.Router();

const basePath = (process.env.BASE_UPLOAD_PATH || "").trim();
const uploadDir = basePath
  ? path.join(basePath, "uploads", "clothing-sections")
  : path.join(__dirname, "../uploads/clothing-sections");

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
    if (
      /^(puffinMainImage|puffinTopRightImage|puffinBottomLeftImage|scrollImage_\d+|galleryImage_\d+|serviceImage_\d+)$/.test(
        fieldname,
      )
    ) {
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

const filePublicUrl = (file) => `/uploads/clothing-sections/${file.filename}`;

const DEFAULT_SECTIONS = [
  {
    sectionType: "CLOTHING_HERO",
    isActive: true,
    sectionOrder: 1,
    heroBadge: "Elite Sportswear",
    heroTitleLine1: "Power Your Passion.",
    heroTitleLine2: "Perform Without Limits.",
    heroDescription:
      "At BLITZLY SPORTS, we craft premium athletic apparel designed for champions. From professional team uniforms to modern training wear, every product combines comfort, durability, and bold performance styling to help athletes dominate every moment.",
    heroButtonText: "Explore Collection",
    heroButtonLink: "/clothing-shop",
    heroVideoUrl: "/assets/img/video.mp4",
  },
  {
    sectionType: "CLOTHING_PUFFIN",
    isActive: true,
    sectionOrder: 2,
    puffinEyebrow: "About Blitzly Sports",
    puffinHeading: "Trusted Sportswear<br /><em>Excellence</em> by Blitzly Sports <br/> Since 2010",
    puffinDescription:
      "Since 2010, <strong>Blitzly Sports</strong> has been delivering premium-quality <strong>sportswear and athletic apparel</strong> for professional teams, athletes, and active lifestyles worldwide.",
    puffinMainImage: "/assets/img/main6.jpeg",
    puffinTopRightImage: "/assets/img/gallery/staff.jpeg",
    puffinBottomLeftImage: "/assets/img/gallery/exe.png",
    puffinBadgeText: "Premium Quality",
    puffinFeatures: [
      "Established Excellence Since 2010",
      "Trusted by Elite Athletes Worldwide",
      "High-Performance Apparel Engineering",
      "OEM Services for Global Brands",
      "Advanced Fabrics, Modern Designs",
      "Precision Manufacturing, Proven Quality",
    ],
    puffinYearsExperience: 15,
    puffinProjectsDisplay: "10M",
    puffinHappyClients: 120,
    puffinPrimaryBtnText: "Get Free Quote",
    puffinPrimaryBtnLink: "/clothing-contact",
    puffinSecondaryBtnText: "View Products",
    puffinSecondaryBtnLink: "/clothing-shop",
  },
  {
    sectionType: "CLOTHING_SCROLL",
    isActive: true,
    sectionOrder: 3,
    scrollTitle: "New",
    scrollTitleAccent: "Arrivals",
    scrollItems: [
      { image: "assets/img/products/1.png", heading: "AMERICAN FOOTBALL" },
      { image: "assets/img/products/2.png", heading: "GOALKEEPER JERSEY" },
      { image: "assets/img/products/3.png", heading: "LACROSSE JERSEY" },
      { image: "assets/img/products/4.png", heading: "ICE HOCKEY JERSEY" },
      { image: "assets/img/products/5.png", heading: "BASKETBALL JERSEY" },
      { image: "assets/img/products/7.jpeg", heading: "RUGBY JERSEY" },
    ],
  },
  {
    sectionType: "CLOTHING_GALLERY",
    isActive: true,
    sectionOrder: 4,
    gallerySubtitle: "CURATED COLLECTIONS",
    galleryTitle: "The 2026 Lookbook",
    galleryItems: [
      { img: "/assets/img/su.png", title: "Midnight Nomad", category: "SERIES 01", number: "01" },
      { img: "/assets/img/woment.png", title: "Ethereal Motion", category: "WOMEN", number: "02" },
      { img: "/assets/img/tb.png", title: "Concrete Jungle", category: "STREET", number: "03" },
      { img: "/assets/img/bgh.png", title: "Arctic Vanguard", category: "WINTER", number: "04" },
      { img: "/assets/img/s3.png", title: "Kinetic Soul", category: "LIFESTYLE", number: "05" },
    ],
  },
  {
    sectionType: "CLOTHING_CUSTOM",
    isActive: true,
    sectionOrder: 5,
    customBadge: "Industrial Grade Workflow",
    customTitle: "BLITZLY SPORTS",
    customSubtitle: "PRODUCTION ECOSYSTEM",
    customDescription:
      "From competitive racetrack leather tailoring to street-reinforced armored denim jeans, explore how our structured, multi-phase production lines engineer professional-tier equipment for global brands.",
    customServices: [
      { number: "01", label: "Design Process", tagline: "Collaborative Blueprinting", icon: "✏️", image: "/assets/img/Design.png", shortDesc: "We collaborate closely with your team to bring your motorsport apparel concepts to life.", specs: ["3D Pattern Engineering", "Aerodynamic Testing Maps", "Custom Ergonomic Frameworks"], leadTime: "1 Week" },
      { number: "02", label: "Initial Sample", tagline: "Material Prototype", icon: "🧵", image: "/assets/img/Initial.png", shortDesc: "We engineer and dispatch a comprehensive material prototype for your physical evaluation.", specs: ["Premium Hide Swatches", "Hardware & Zipper Stress Tests", "Pre-Production Fit Matching"], leadTime: "1-2 Weeks" },
      { number: "03", label: "Fabric Cutting & Printing", tagline: "Precision Manufacturing", icon: "✂️", image: "/assets/img/gallery/cutting.png", shortDesc: "Our automated units cut patterns with laser precision.", specs: ["Laser-Guided Hide Slicing", "Anti-Abrasion Sublimation", "High-Definition Brand Prints"], leadTime: "1 Week" },
      { number: "04", label: "Sewing Process", tagline: "Technical Assembly", icon: "🪡", image: "/assets/img/gallery/sewing.png", shortDesc: "Every customized panel is stitched with absolute technical precision.", specs: ["Triple-Stitched Safety Seams", "High-Tensile Bonded Thread", "Accordion Stretch Fabrication"], leadTime: "2 Weeks" },
      { number: "05", label: "Quality Check", tagline: "Safety Verification", icon: "🛡️", image: "/assets/img/q1.png", shortDesc: "Our structural safety controllers verify each garment against rigid benchmarks.", specs: ["CE Armor Certification Check", "Seam Pull Stress Analysis", "Thread-Level Visual Inspection"], leadTime: "Ongoing" },
      { number: "06", label: "Packing & Delivery", tagline: "Global Logistics", icon: "📦", image: "/assets/img/gallery/packing.png", shortDesc: "Steam-pressed, labeled, and shipped securely.", specs: ["Industrial Deep Steaming", "Barcoded Retail Tagging", "Anti-Moisture Protection Seal"], leadTime: "Global Express" },
    ],
  },
];

const ensureSections = async () => {
  if ((await ClothingSection.countDocuments()) === 0) {
    await ClothingSection.insertMany(DEFAULT_SECTIONS);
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

  if (typeof data.puffinFeatures === "string") data.puffinFeatures = parseJson(data.puffinFeatures, []);
  if (typeof data.scrollItems === "string") data.scrollItems = parseJson(data.scrollItems, []);
  if (typeof data.galleryItems === "string") data.galleryItems = parseJson(data.galleryItems, []);
  if (typeof data.customServices === "string") data.customServices = parseJson(data.customServices, []);

  files.forEach((file) => {
    const url = filePublicUrl(file);
    if (file.fieldname === "heroVideo") data.heroVideoUrl = url;
    else if (file.fieldname === "puffinMainImage") data.puffinMainImage = url;
    else if (file.fieldname === "puffinTopRightImage") data.puffinTopRightImage = url;
    else if (file.fieldname === "puffinBottomLeftImage") data.puffinBottomLeftImage = url;
    else if (file.fieldname.startsWith("scrollImage_")) {
      const index = Number(file.fieldname.replace("scrollImage_", ""));
      const items = Array.isArray(data.scrollItems) ? [...data.scrollItems] : [];
      if (!items[index]) items[index] = { heading: "", image: "" };
      items[index] = { ...items[index], image: url };
      data.scrollItems = items;
    } else if (file.fieldname.startsWith("galleryImage_")) {
      const index = Number(file.fieldname.replace("galleryImage_", ""));
      const items = Array.isArray(data.galleryItems) ? [...data.galleryItems] : [];
      if (!items[index]) items[index] = { title: "", category: "", number: "", img: "" };
      items[index] = { ...items[index], img: url };
      data.galleryItems = items;
    } else if (file.fieldname.startsWith("serviceImage_")) {
      const index = Number(file.fieldname.replace("serviceImage_", ""));
      const services = Array.isArray(data.customServices) ? [...data.customServices] : [];
      if (!services[index]) services[index] = { label: "", image: "" };
      services[index] = { ...services[index], image: url };
      data.customServices = services;
    }
  });

  if (data.isActive !== undefined) data.isActive = data.isActive === "true" || data.isActive === true;
  if (data.puffinYearsExperience !== undefined && data.puffinYearsExperience !== "") {
    data.puffinYearsExperience = Number(data.puffinYearsExperience) || 15;
  }
  if (data.puffinHappyClients !== undefined && data.puffinHappyClients !== "") {
    data.puffinHappyClients = Number(data.puffinHappyClients) || 120;
  }

  return data;
};

const updateSection = async (req, res, allowedFields) => {
  try {
    const section = await ClothingSection.findById(req.params.id);
    if (!section) return res.status(404).json({ success: false, message: "Section not found" });

    const payload = applyUploadedFiles(req.body, req.files);
    allowedFields.forEach((field) => {
      if (payload[field] !== undefined) section[field] = payload[field];
    });
    section.puffinHeading = sanitizeRichText(section.puffinHeading);
    section.puffinDescription = sanitizeRichText(section.puffinDescription);

    await section.save();
    res.json({ success: true, section });
  } catch (error) {
    console.error("Clothing section update error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

router.get("/sections", async (req, res) => {
  try {
    await ensureSections();
    const sections = await ClothingSection.find({ isActive: true }).sort({ sectionOrder: 1 });
    sections.forEach((section) => {
      section.puffinHeading = sanitizeRichText(section.puffinHeading);
      section.puffinDescription = sanitizeRichText(section.puffinDescription);
    });
    res.json(sections);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/sections/all", protect, async (req, res) => {
  try {
    await ensureSections();
    const sections = await ClothingSection.find().sort({ sectionOrder: 1 });
    sections.forEach((section) => {
      section.puffinHeading = sanitizeRichText(section.puffinHeading);
      section.puffinDescription = sanitizeRichText(section.puffinDescription);
    });
    res.json(sections);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put("/section-hero/:id", protect, upload, (req, res) =>
  updateSection(req, res, [
    "heroBadge", "heroTitleLine1", "heroTitleLine2", "heroDescription",
    "heroButtonText", "heroButtonLink", "heroVideoUrl", "isActive",
  ]),
);

router.put("/section-puffin/:id", protect, upload, (req, res) =>
  updateSection(req, res, [
    "puffinEyebrow", "puffinHeading", "puffinDescription",
    "puffinMainImage", "puffinTopRightImage", "puffinBottomLeftImage",
    "puffinBadgeText", "puffinFeatures",
    "puffinYearsExperience", "puffinProjectsDisplay", "puffinHappyClients",
    "puffinPrimaryBtnText", "puffinPrimaryBtnLink",
    "puffinSecondaryBtnText", "puffinSecondaryBtnLink", "isActive",
  ]),
);

router.put("/section-scroll/:id", protect, upload, (req, res) =>
  updateSection(req, res, ["scrollTitle", "scrollTitleAccent", "scrollItems", "isActive"]),
);

router.put("/section-gallery/:id", protect, upload, (req, res) =>
  updateSection(req, res, ["gallerySubtitle", "galleryTitle", "galleryItems", "isActive"]),
);

router.put("/section-custom/:id", protect, upload, (req, res) =>
  updateSection(req, res, [
    "customBadge", "customTitle", "customSubtitle", "customDescription", "customServices", "isActive",
  ]),
);

module.exports = router;
