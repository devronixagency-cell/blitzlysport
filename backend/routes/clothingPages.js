const express = require("express");
const path = require("path");
const fs = require("fs");
const createLocalMediaUpload = require("../middleware/localMediaUpload");
const ClothingPage = require("../models/ClothingPage");
const { protect } = require("../middleware/Clothingauth");

const router = express.Router();

const basePath = (process.env.BASE_UPLOAD_PATH || "").trim();
const uploadDir = basePath
  ? path.join(basePath, "uploads", "clothing-pages")
  : path.join(__dirname, "../uploads/clothing-pages");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = createLocalMediaUpload({
  uploadDir,
  maxFiles: 25,
  maxImageBytes: 10 * 1024 * 1024,
  kindForField: (fieldname) =>
    /^(headerImage|fabricImage_\d+|galleryItemImage_\d+|blockGalleryImage_\d+_\d+|sectionImage_\d+)$/.test(
      fieldname,
    )
      ? "image"
      : null,
});

const normalizeFiles = (files) => {
  if (!files) return [];
  if (Array.isArray(files)) return files;
  return Object.values(files).flat();
};

const filePublicUrl = (file) => `/uploads/clothing-pages/${file.filename}`;

const DEFAULT_PAGES = [
  {
    slug: "collars",
    pageTitle: "Collars",
    subtitle: "Choose the collar that defines your team style.",
    headerImage: "/assets/img/collars.jpg",
    galleryIntroTitle: "Our Collar Range",
    blocks: [
      {
        type: "gallery",
        images: [
          { src: "/assets/img/k1.jpg" },
          { src: "/assets/img/k2.jpg" },
          { src: "/assets/img/k3.jpg" },
          { src: "/assets/img/k4.jpg" },
          { src: "/assets/img/k5.jpg" },
          { src: "/assets/img/k6.jpg" },
          { src: "/assets/img/k7.jpg" },
          { src: "/assets/img/k8.jpg" },
          { src: "/assets/img/k9.jpg" },
        ],
      },
    ],
    isActive: true,
  },
  {
    slug: "fabrics",
    pageTitle: "Fabrics",
    subtitle: "Performance materials engineered for elite-level sport.",
    headerImage: "/assets/img/exhibitions.jpg",
    fabricSamples: [
      { src: "/assets/img/f1.webp", name: "MICRO TEXTURE", gsm: "280 GSM" },
      { src: "/assets/img/f2.webp", name: "POLY MESH", gsm: "160 GSM" },
      { src: "/assets/img/f3.webp", name: "BIRD EYELET", gsm: "175 GSM" },
      { src: "/assets/img/f4.webp", name: "MICRO TEXTURE", gsm: "280 GSM" },
      { src: "/assets/img/f5.webp", name: "PINTER MESH", gsm: "145 GSM" },
      { src: "/assets/img/f6.webp", name: "MOCK EYELET", gsm: "160 GSM" },
      { src: "/assets/img/f7.webp", name: "ATHLETIC DRY FIT", gsm: "150 GSM" },
      { src: "/assets/img/f8.webp", name: "PREMIUM INTERLOCK", gsm: "200 GSM" },
    ],
    isActive: true,
  },
  {
    slug: "gallery",
    pageTitle: "The Art Of Manufacturing",
    headerPreTitle: "Industrial Lookbook // Vol. 01",
    headerLeadText: "A visual documentation of technical precision, manufacturing mastery, and apparel engineering.",
    sectionTitle: "Production Journal",
    sectionSubtitle: "Explore our operational spaces and product engineering",
    categories: ["all", "production", "product", "team", "showcase"],
    galleryItems: [
      { src: "/assets/img/gallery/cutting.png", alt: "Precision Cutting Process", category: "production", title: "Precision Cutting" },
      { src: "/assets/img/gallery/display.png", alt: "Product Showcase Display", category: "showcase", title: "Showcase Display" },
      { src: "/assets/img/gallery/hoodies.png", alt: "Premium Hoodies Collection", category: "product", title: "Hoodies Range" },
      { src: "/assets/img/gallery/meeting.png", alt: "Team Collaboration", category: "team", title: "Team Collaboration" },
      { src: "/assets/img/gallery/meeting2.png", alt: "Creative Planning Session", category: "team", title: "Creative Planning" },
      { src: "/assets/img/gallery/packing.png", alt: "Quality Packing Process", category: "production", title: "Quality Packing" },
      { src: "/assets/img/gallery/riding.png", alt: "Technical Riding Gear", category: "product", title: "Riding Gear" },
      { src: "/assets/img/gallery/sewing.png", alt: "Expert Stitching Line", category: "production", title: "Expert Stitching" },
      { src: "/assets/img/gallery/quality%20.png", alt: "Rigorous Quality Assurance", category: "production", title: "Quality Assurance" },
      { src: "/assets/img/gallery/reception.png", alt: "Corporate Welcome Space", category: "showcase", title: "Welcome Space" },
      { src: "/assets/img/gallery/staff.jpeg", alt: "Our Dedicated Team", category: "team", title: "Dedicated Team" },
      { src: "/assets/img/gallery/tracksuit.png", alt: "Engineered Tracksuit Collection", category: "product", title: "Tracksuit Collection" },
      { src: "/assets/img/gallery/uniform.png", alt: "Custom Uniform Design", category: "product", title: "Uniform Range" },
    ],
    isActive: true,
  },
  {
    slug: "orders-fulfillment",
    pageTitle: "Orders & Fulfillment",
    headerImage: "/assets/img/orders.png",
    blocks: [
      { id: "1", type: "h2", content: "Custom Sportswear Manufacturing" },
      { id: "2", type: "p", content: "At Blitzly Sports, every custom uniform is created from the ground up with precision, innovation, and professional craftsmanship. From fabric selection to final stitching, every garment is produced by skilled experts in Pakistan who understand the importance of performance, durability, and style in modern athletic wear." },
      { id: "3", type: "h2", content: "Professional Production Process" },
      { id: "4", type: "p", content: "At Blitzly Sports, each order is carefully processed only after all customization and decoration work has been completed. By working on flat fabric panels before assembly, we achieve sharper prints, cleaner embroidery, and a significantly higher level of detail compared to traditional production methods." },
      { id: "5", type: "h2", content: "Packaging & Worldwide Shipping" },
      { id: "6", type: "p", content: "Before shipment, every Blitzly Sports order is thoroughly inspected, counted, cleaned, and professionally prepared for delivery. We work with trusted international shipping partners including DHL, FedEx, and UPS to ensure fast and reliable worldwide delivery." },
      { id: "9", type: "button", content: "Request a Quote", link: "/clothing-contact" },
    ],
    isActive: true,
  },
  {
    slug: "pantone-colours",
    pageTitle: "Pantones Colors",
    subtitle: "Explore our complete colour palette for custom team apparel.",
    headerImage: "/assets/img/pantone-colours.jpg",
    blocks: [
      {
        type: "slider",
        images: [
          { src: "/assets/img/c1.png" },
          { src: "/assets/img/c2.png" },
          { src: "/assets/img/c3.png" },
          { src: "/assets/img/c4.png" },
          { src: "/assets/img/c5.png" },
          { src: "/assets/img/c6.png" },
        ],
      },
    ],
    isActive: true,
  },
  {
    slug: "production-method",
    pageTitle: "Production Method",
    headerImage: "/assets/img/s5.jpg",
    blocks: [
      { id: "s1", type: "section", leftContent: JSON.stringify({ heading: "Design & Product Development", badge: "01", body: "At Blitzly Sports, every custom uniform begins with a professional design and development process. Our creative team transforms ideas into high-quality digital mockups using advanced design tools and precision production technology." }), rightImage: "/assets/img/art.png" },
      { id: "s2", type: "section", leftContent: JSON.stringify({ heading: "Premium Sublimation Printing", badge: "02", body: "Blitzly Sports uses advanced sublimation printing technology to create vibrant, long-lasting sportswear designs." }), rightImage: "/assets/img/sub.png" },
      { id: "s3", type: "section", leftContent: JSON.stringify({ heading: "Professional Embroidery", badge: "03", body: "Our embroidery process is completed using high-precision computerized embroidery machines to achieve clean, durable, and professional stitching." }), rightImage: "/assets/img/embd.png" },
      { id: "s4", type: "section", leftContent: JSON.stringify({ heading: "High-Quality Screen Printing", badge: "04", body: "Blitzly Sports provides premium screen printing solutions designed for durability and bold visual impact." }), rightImage: "/assets/img/screen.png" },
      { id: "s5", type: "section", leftContent: JSON.stringify({ heading: "Precision Sewing & Packaging", badge: "05", body: "Every garment at Blitzly Sports is stitched with precision by skilled professionals using advanced sewing equipment and premium finishing materials." }), rightImage: "/assets/img/sewing.png" },
    ],
    isActive: true,
  },
];

const ensurePages = async () => {
  for (const page of DEFAULT_PAGES) {
    const exists = await ClothingPage.findOne({ slug: page.slug });
    if (!exists) {
      await ClothingPage.create(page);
    }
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

  if (typeof data.blocks === "string") data.blocks = parseJson(data.blocks, []);
  if (typeof data.fabricSamples === "string") data.fabricSamples = parseJson(data.fabricSamples, []);
  if (typeof data.galleryItems === "string") data.galleryItems = parseJson(data.galleryItems, []);
  if (typeof data.categories === "string") data.categories = parseJson(data.categories, []);

  files.forEach((file) => {
    const url = filePublicUrl(file);
    if (file.fieldname === "headerImage") {
      data.headerImage = url;
      return;
    }
    if (file.fieldname.startsWith("fabricImage_")) {
      const index = Number(file.fieldname.replace("fabricImage_", ""));
      const items = Array.isArray(data.fabricSamples) ? [...data.fabricSamples] : [];
      if (!items[index]) items[index] = { name: "", gsm: "", src: "" };
      items[index] = { ...items[index], src: url };
      data.fabricSamples = items;
      return;
    }
    if (file.fieldname.startsWith("galleryItemImage_")) {
      const index = Number(file.fieldname.replace("galleryItemImage_", ""));
      const items = Array.isArray(data.galleryItems) ? [...data.galleryItems] : [];
      if (!items[index]) items[index] = { title: "", category: "", alt: "", src: "" };
      items[index] = { ...items[index], src: url };
      data.galleryItems = items;
      return;
    }
    if (file.fieldname.startsWith("blockGalleryImage_")) {
      const [, blockIndex, imgIndex] = file.fieldname.match(/blockGalleryImage_(\d+)_(\d+)/) || [];
      const blocks = Array.isArray(data.blocks) ? [...data.blocks] : [];
      const bIdx = Number(blockIndex);
      const iIdx = Number(imgIndex);
      if (blocks[bIdx]?.type === "gallery") {
        const images = [...(blocks[bIdx].images || [])];
        if (!images[iIdx]) images[iIdx] = {};
        images[iIdx] = { ...images[iIdx], src: url };
        blocks[bIdx] = { ...blocks[bIdx], images };
        data.blocks = blocks;
      }
      return;
    }
    if (file.fieldname.startsWith("blockSliderImage_")) {
      const [, blockIndex, imgIndex] = file.fieldname.match(/blockSliderImage_(\d+)_(\d+)/) || [];
      const blocks = Array.isArray(data.blocks) ? [...data.blocks] : [];
      const bIdx = Number(blockIndex);
      const iIdx = Number(imgIndex);
      if (blocks[bIdx]?.type === "slider") {
        const images = [...(blocks[bIdx].images || [])];
        if (!images[iIdx]) images[iIdx] = {};
        images[iIdx] = { ...images[iIdx], src: url };
        blocks[bIdx] = { ...blocks[bIdx], images };
        data.blocks = blocks;
      }
      return;
    }
    if (file.fieldname.startsWith("sectionImage_")) {
      const index = Number(file.fieldname.replace("sectionImage_", ""));
      const blocks = Array.isArray(data.blocks) ? [...data.blocks] : [];
      if (blocks[index]?.type === "section") {
        blocks[index] = { ...blocks[index], rightImage: url };
        data.blocks = blocks;
      }
    }
  });

  if (data.isActive !== undefined) {
    data.isActive = data.isActive === "true" || data.isActive === true;
  }

  return data;
};

const allowedFields = [
  "pageTitle", "subtitle", "headerImage", "headerPreTitle", "headerLeadText",
  "sectionTitle", "sectionSubtitle", "galleryIntroTitle",
  "blocks", "fabricSamples", "galleryItems", "categories", "isActive",
];

router.get("/", protect, async (_req, res) => {
  try {
    await ensurePages();
    const pages = await ClothingPage.find().sort({ slug: 1 });
    res.json({ success: true, pages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/admin/:slug", protect, async (req, res) => {
  try {
    await ensurePages();
    const page = await ClothingPage.findOne({ slug: req.params.slug });
    if (!page) {
      return res.status(404).json({ success: false, message: "Page not found" });
    }
    res.json({ success: true, page });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/:slug", async (req, res) => {
  try {
    await ensurePages();
    const page = await ClothingPage.findOne({ slug: req.params.slug, isActive: true });
    if (!page) {
      return res.status(404).json({ success: false, message: "Page not found" });
    }
    res.json({ success: true, page });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put("/:slug", protect, upload, async (req, res) => {
  try {
    await ensurePages();
    const page = await ClothingPage.findOne({ slug: req.params.slug });
    if (!page) {
      return res.status(404).json({ success: false, message: "Page not found" });
    }

    const payload = applyUploadedFiles(req.body, req.files);
    allowedFields.forEach((field) => {
      if (payload[field] !== undefined) page[field] = payload[field];
    });

    await page.save();
    res.json({ success: true, page });
  } catch (error) {
    console.error("Clothing page update error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
