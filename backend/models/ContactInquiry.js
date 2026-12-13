const mongoose = require("mongoose");

const inquiryProductSchema = new mongoose.Schema(
  {
    productId: { type: String, trim: true, maxlength: 100 },
    title: { type: String, trim: true, maxlength: 200 },
    category: { type: String, trim: true, maxlength: 120 },
    imageUrl: { type: String, trim: true, maxlength: 2048 },
    sku: { type: String, trim: true, maxlength: 100 },
    quantity: { type: Number, min: 1, default: 1 },
    size: { type: String, trim: true, maxlength: 40 },
    color: { type: String, trim: true, maxlength: 80 },
  },
  { _id: false },
);

const attachmentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true, trim: true, maxlength: 255 },
    filename: { type: String, required: true, trim: true, maxlength: 255 },
    mimeType: { type: String, required: true, trim: true, maxlength: 100 },
    size: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const contactInquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    category: { type: String, required: true, trim: true, maxlength: 120 },
    quantity: { type: String, trim: true, maxlength: 100, default: "" },
    details: { type: String, trim: true, maxlength: 5000, default: "" },
    products: { type: [inquiryProductSchema], default: [] },
    attachments: { type: [attachmentSchema], default: [] },
    status: {
      type: String,
      enum: ["new", "in-progress", "resolved"],
      default: "new",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("ContactInquiry", contactInquirySchema);
