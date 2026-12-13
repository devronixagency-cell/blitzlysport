const mongoose = require("mongoose");

const gearItemSchema = new mongoose.Schema(
  {
    image: String,
    heading: String,
    description: String,
    tag: { type: String, default: "Blitzly Performance" },
  },
  { _id: false },
);

const highlightSchema = new mongoose.Schema(
  {
    icon: { type: String, default: "Shield" },
    title: String,
    description: String,
  },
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

const motoSectionSchema = new mongoose.Schema(
  {
    sectionType: {
      type: String,
      enum: ["HERO", "GEAR_SCROLL", "STORY", "CUSTOM"],
      required: true,
      unique: true,
    },
    isActive: { type: Boolean, default: true },
    sectionOrder: { type: Number, default: 0 },

    // Hero
    heroTitle: String,
    heroHighlight: String,
    heroBadge: String,
    heroDescription: String,
    heroButtonText: String,
    heroButtonLink: { type: String, default: "/shop" },
    heroVideoUrl: String,
    heroOverlayOpacity: { type: Number, default: 0.6 },

    // Gear scroll
    gearScrollBadge: { type: String, default: "Official Collection" },
    gearScrollTitle: String,
    gearScrollSubtitle: { type: String, default: "GEAR" },
    gearItems: [gearItemSchema],

    // Story
    storyMeta: { type: String, default: "THE DRIVING FORCE" },
    storyTitle: String,
    storyHighlight: { type: String, default: "BLITZLY" },
    storySubtitle: String,
    storyImage: String,
    storyDescription: String,
    storySecondaryDescription: String,
    storyBadgeNumber: { type: String, default: "27+" },
    storyBadgeLabel: { type: String, default: "YRS TRACK R&D" },
    storyHighlights: [highlightSchema],
    storyButtonText: String,
    storyButtonLink: { type: String, default: "/about" },

    // Custom / production
    customBadge: String,
    customTitle: String,
    customSubtitle: String,
    customDescription: String,
    customServices: [customServiceSchema],
  },
  { timestamps: true },
);

module.exports = mongoose.model("MotoSection", motoSectionSchema);
