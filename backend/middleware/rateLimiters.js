const crypto = require("node:crypto");
const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const { createClient } = require("redis");

const redisClient = process.env.REDIS_URL
  ? createClient({ url: process.env.REDIS_URL })
  : null;

redisClient?.on("error", (error) => {
  console.error("Rate-limit Redis client error:", error.name);
});

const createStore = (prefix) =>
  redisClient
    ? new RedisStore({
        prefix: `blitzly:${prefix}:`,
        sendCommand: (...args) => redisClient.sendCommand(args),
      })
    : undefined;

const rateLimitHandler = (req, res, _next, options) => {
  const resetTime = req.rateLimit?.resetTime;
  const retryAfter = resetTime
    ? Math.max(1, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
    : Math.ceil(options.windowMs / 1000);

  res.setHeader("Retry-After", String(retryAfter));
  res.status(options.statusCode).json({
    success: false,
    message: options.message,
  });
};

const createLimiter = ({
  name,
  windowMs,
  limit,
  message = "Too many requests. Please try again later.",
  ...options
}) =>
  rateLimit({
    windowMs,
    limit,
    message,
    standardHeaders: true,
    legacyHeaders: false,
    store: createStore(name),
    handler: rateLimitHandler,
    ...options,
  });

const loginAccountKey = (req) => {
  const email = req.body?.email;
  if (typeof email === "string" && email.trim()) {
    const normalizedEmail = email.trim().toLowerCase();
    const digest = crypto
      .createHash("sha256")
      .update(normalizedEmail)
      .digest("hex");
    return `account:${digest}`;
  }

  return `ip:${ipKeyGenerator(req.ip || "unknown")}`;
};

const apiLimiter = createLimiter({
  name: "api",
  windowMs: 15 * 60 * 1000,
  limit: 1800,
});

const adminApiLimiter = createLimiter({
  name: "admin-api",
  windowMs: 15 * 60 * 1000,
  limit: 900,
});

const authLimiter = createLimiter({
  name: "auth",
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: "Too many authentication attempts. Please try again later.",
});

const otpLimiter = createLimiter({
  name: "otp",
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: "Too many verification requests. Please try again later.",
});

const loginIpLimiter = createLimiter({
  name: "login-ip",
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: "Too many login attempts from this network. Please try again later.",
});

const loginAccountLimiter = createLimiter({
  name: "login-account",
  windowMs: 15 * 60 * 1000,
  limit: 8,
  keyGenerator: loginAccountKey,
  skipSuccessfulRequests: true,
  message: "Too many failed attempts for this account. Please try again later.",
});

const searchLimiter = createLimiter({
  name: "catalog",
  windowMs: 60 * 1000,
  limit: 180,
  message: "Too many catalog requests. Please slow down.",
});

const cartLimiter = createLimiter({
  name: "cart",
  windowMs: 15 * 60 * 1000,
  limit: 300,
});

const orderLimiter = createLimiter({
  name: "orders",
  windowMs: 15 * 60 * 1000,
  limit: 30,
});

const paymentLimiter = createLimiter({
  name: "payments",
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: "Too many payment requests. Please try again later.",
});

const contactLimiter = createLimiter({
  name: "contact",
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: "Too many contact requests. Please try again later.",
});

const connectRateLimitStore = async () => {
  const configuredInstances = Number(process.env.BACKEND_INSTANCE_COUNT || 1);
  if (!Number.isInteger(configuredInstances) || configuredInstances < 1) {
    throw new Error("BACKEND_INSTANCE_COUNT must be a positive integer.");
  }

  if (!redisClient) {
    if (configuredInstances > 1) {
      throw new Error(
        "REDIS_URL is required when BACKEND_INSTANCE_COUNT is greater than one.",
      );
    }

    console.warn(
      "REDIS_URL is not configured; rate limits are process-local. Configure Redis before scaling to multiple backend instances.",
    );
    return;
  }

  if (!redisClient.isOpen) {
    await redisClient.connect();
  }
};

const closeRateLimitStore = async () => {
  if (redisClient?.isOpen) {
    await redisClient.quit();
  }
};

module.exports = {
  adminApiLimiter,
  apiLimiter,
  authLimiter,
  cartLimiter,
  closeRateLimitStore,
  connectRateLimitStore,
  contactLimiter,
  createLimiter,
  loginAccountLimiter,
  loginIpLimiter,
  orderLimiter,
  otpLimiter,
  paymentLimiter,
  redisClient,
  searchLimiter,
};
