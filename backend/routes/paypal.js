// backend/routes/paypal.js
const express = require("express");
const router = express.Router();
const paypalController = require("../controllers/paypalController");

router.post("/create-order", paypalController.createPayPalOrder);
router.post("/capture-order", paypalController.capturePayPalOrder);

module.exports = router;
