const express = require("express");
const { sendOrderNotification, isConfigured } = require("../services/whatsappService");

const router = express.Router();

router.get("/status", (_req, res) => {
  res.json({
    success: true,
    configured: isConfigured(),
    adminNumber: process.env.WHATSAPP_ADMIN_NUMBER || "923020722000",
  });
});

router.post("/order-notify", async (req, res) => {
  try {
    const { messageText, items = [] } = req.body;

    if (!messageText) {
      return res.status(400).json({ success: false, message: "messageText is required" });
    }

    const sanitizedItems = (Array.isArray(items) ? items : []).map((item) => ({
      title: item.title || "Product",
      sku: item.sku || "",
      size: item.size || "",
      quantity: item.quantity || 1,
      price: item.price || 0,
      imageUrl: item.imageUrl || "",
    }));

    const result = await sendOrderNotification({ messageText, items: sanitizedItems });

    res.json({
      success: result.success,
      skipped: result.skipped || false,
      reason: result.reason,
      configured: isConfigured(),
      results: result.results,
    });
  } catch (error) {
    console.error("WhatsApp order notify error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
