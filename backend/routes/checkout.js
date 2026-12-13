const express = require("express");

const router = express.Router();

router.post("/process", (req, res) => {
  res.status(503).json({
    success: false,
    message:
      "Checkout.com payments are unavailable until server-side cart verification is configured.",
  });
});

module.exports = router;
