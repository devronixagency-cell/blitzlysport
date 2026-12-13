const mongoose = require("mongoose");

const scrollItemSchema = new mongoose.Schema(
  { image: String, heading: String },
  { _id: false },
);

const galleryItemSchema = new mongoose.Schema(
  { img: String, title: String, category: String, number: String },
  { _id: false },
);

const customServiceSchema = new mongoose.Schema(
  {
    number: String,
    label: String,
    tagline: String,
    icon: String,
    image: String,
    shortDesc: String,
    specs: [String],
    leadTime: String,
  },
  { _id: false },
);

const clothingSectionSchema = new mongoose.Schema(
  {
    sectionType: {
      type: String,
      enum: [
        "CLOTHING_HERO",
        "CLOTHING_CUSTOM",
        "CLOTHING_PUFFIN",
        "CLOTHING_SCROLL",
        "CLOTHING_GALLERY",
      ],
      required: true,
      unique: true,
    },
    isActive: { type: Boolean, default: true },
    sectionOrder: { type: Number, default: 0 },

    // Hero
    heroBadge: String,
    heroTitleLine1: String,
    heroTitleLine2: String,
    heroDescription: String,
    heroButtonText: String,
    heroButtonLink: { type: String, default: "/clothing-shop" },
    heroVideoUrl: String,

    // Custom
    customBadge: String,
    customTitle: String,
    customSubtitle: String,
    customDescription: String,
    customServices: [customServiceSchema],

    // Puffin About
    puffinEyebrow: String,
    puffinHeading: String,
    puffinDescription: String,
    puffinMainImage: String,
    puffinTopRightImage: String,
    puffinBottomLeftImage: String,
    puffinBadgeText: String,
    puffinFeatures: [String],
    puffinYearsExperience: { type: Number, default: 15 },
    puffinProjectsDisplay: { type: String, default: "10M" },
    puffinHappyClients: { type: Number, default: 120 },
    puffinPrimaryBtnText: String,
    puffinPrimaryBtnLink: String,
    puffinSecondaryBtnText: String,
    puffinSecondaryBtnLink: String,

    // Product scroll
    scrollTitle: String,
    scrollTitleAccent: String,
    scrollItems: [scrollItemSchema],

    // Accordion gallery
    gallerySubtitle: String,
    galleryTitle: String,
    galleryItems: [galleryItemSchema],
  },
  { timestamps: true },
);

module.exports = mongoose.model("ClothingSection", clothingSectionSchema);
