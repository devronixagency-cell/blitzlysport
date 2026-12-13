const express = require("express");

const createHealthRouter = ({
  isDatabaseReady,
  isRedisRequired,
  isRedisReady,
}) => {
  const router = express.Router();

  router.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  router.get("/ready", (_req, res) => {
    const ready =
      isDatabaseReady() && (!isRedisRequired() || isRedisReady());
    res.status(ready ? 200 : 503).json({
      status: ready ? "ready" : "not-ready",
    });
  });

  return router;
};

module.exports = createHealthRouter;
