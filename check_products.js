const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://localhost:27017/blitzly",
    );
    console.log("MongoDB Connected...");

    // We need the model
    const ClothingProduct = require("./backend/models/ClothingProduct");

    const count = await ClothingProduct.countDocuments();
    const activeCount = await ClothingProduct.countDocuments({
      isActive: true,
    });
    const clothingCount = await ClothingProduct.countDocuments({
      storeType: "clothing",
    });
    const activeClothingCount = await ClothingProduct.countDocuments({
      storeType: "clothing",
      isActive: true,
    });

    console.log("Total ClothingProducts:", count);
    console.log("Active ClothingProducts:", activeCount);
    console.log('StoreType "clothing" Products:', clothingCount);
    console.log('Active StoreType "clothing" Products:', activeClothingCount);

    process.exit(0);
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

connectDB();
