const mongoose = require("mongoose");

const fabricSampleSchema = new mongoose.Schema(
  { src: String, name: String, gsm: String },
  { _id: false },
);

const galleryItemSchema = new mongoose.Schema(
  { src: String, alt: String, category: String, title: String, desc: String },
  { _id: false },
);

const clothingPageSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    pageTitle: String,
    subtitle: String,
    headerImage: String,
    headerPreTitle: String,
    headerLeadText: String,
    sectionTitle: String,
    sectionSubtitle: String,
    galleryIntroTitle: String,
    blocks: [mongoose.Schema.Types.Mixed],
    fabricSamples: [fabricSampleSchema],
    galleryItems: [galleryItemSchema],
    categories: [String],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("ClothingPage", clothingPageSchema);
