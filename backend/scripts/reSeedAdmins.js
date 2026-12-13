const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const ClothingAdmin = require("../models/ClothingAdmin");

const credentials = {
  moto: {
    email: process.env.MOTO_ADMIN_EMAIL?.trim().toLowerCase(),
    password: process.env.MOTO_ADMIN_PASSWORD,
  },
  clothing: {
    email: process.env.CLOTHING_ADMIN_EMAIL?.trim().toLowerCase(),
    password: process.env.CLOTHING_ADMIN_PASSWORD,
  },
};

const validateCredentials = () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("Missing MONGODB_URI in backend/.env.");
  }

  for (const [label, { email, password }] of Object.entries(credentials)) {
    if (!email || !password) {
      throw new Error(`Missing ${label} admin credentials in environment.`);
    }

    if (password.length < 8) {
      throw new Error(`${label} admin password must be at least 8 characters.`);
    }
  }
};

const seedAdmins = async () => {
  try {
    validateCredentials();
    await mongoose.connect(process.env.MONGODB_URI);

    const motoAdmin =
      (await Admin.findOne({ email: credentials.moto.email })) ||
      new Admin({
        name: "Moto Admin",
        email: credentials.moto.email,
      });
    motoAdmin.password = credentials.moto.password;
    motoAdmin.isVerified = true;
    await motoAdmin.save();

    const clothingAdmin =
      (await ClothingAdmin.findOne({ email: credentials.clothing.email })) ||
      new ClothingAdmin({
        name: "Clothing Admin",
        email: credentials.clothing.email,
        role: "clothing-admin",
      });
    clothingAdmin.password = credentials.clothing.password;
    clothingAdmin.isVerified = true;
    clothingAdmin.isActive = true;
    clothingAdmin.loginAttempts = 0;
    clothingAdmin.lockUntil = undefined;
    await clothingAdmin.save();

    const [verifiedMotoAdmin, verifiedClothingAdmin] = await Promise.all([
      Admin.findOne({ email: credentials.moto.email }).select("+password"),
      ClothingAdmin.findOne({ email: credentials.clothing.email }).select(
        "+password",
      ),
    ]);

    const [motoPasswordMatches, clothingPasswordMatches] = await Promise.all([
      bcrypt.compare(credentials.moto.password, verifiedMotoAdmin.password),
      bcrypt.compare(
        credentials.clothing.password,
        verifiedClothingAdmin.password,
      ),
    ]);

    if (!motoPasswordMatches || !clothingPasswordMatches) {
      throw new Error("Admin credential verification failed.");
    }

    console.log("Admin credentials updated and verified.");
  } catch (error) {
    console.error("Could not update admin credentials:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmins();
