const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const connectDB = require("./config/db");
const helmet = require("helmet");
const mongoKeyGuard = require("./middleware/mongoKeyGuard");
const {
  adminApiLimiter,
  apiLimiter,
  cartLimiter,
  connectRateLimitStore,
  contactLimiter,
  orderLimiter,
  paymentLimiter,
  closeRateLimitStore,
  redisClient,
  searchLimiter,
} = require("./middleware/rateLimiters");
const createHealthRouter = require("./routes/health");

// Regular Routes
const cartRoutes = require("./routes/cart");
const orderRoutes = require("./routes/order");
const stripeRoutes = require("./routes/stripe");
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const paypalRoutes = require("./routes/paypal");
// Clothing Routes (with different variable names)
const clothingCartRoutes = require("./routes/Clothingcart");
const clothingOrderRoutes = require("./routes/Clothingorder");
const clothingStripeRoutes = require("./routes/Clothingstripe");
const clothingAuthRoutes = require("./routes/Clothingauth");
const clothingUserRoutes = require("./routes/Clothinguser");
const clothingAdminRoutes = require("./routes/clothingAdminRoutes");
const app = express();
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0) {
  throw new Error("TRUST_PROXY_HOPS must be a non-negative integer.");
}
app.set("trust proxy", trustProxyHops);
if (process.env.NODE_ENV === "production" && !process.env.TRUST_PROXY_HOPS) {
  console.warn(
    "TRUST_PROXY_HOPS is unset; configure it to match the trusted reverse-proxy chain.",
  );
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

const allowedOrigins = new Set(
  [process.env.CLIENT_URL, process.env.CORS_ALLOWED_ORIGINS]
    .filter(Boolean)
    .flatMap((value) => value.split(","))
    .map((origin) => origin.trim())
    .filter(Boolean),
);
if (
  process.env.NODE_ENV !== "production" ||
  process.env.ALLOW_LOCAL_ORIGINS === "true"
) {
  allowedOrigins.add("http://localhost:5173");
  allowedOrigins.add("http://127.0.0.1:5173");
}

app.use(
  cors({
    origin: (origin, callback) =>
      !origin || allowedOrigins.has(origin)
        ? callback(null, true)
        : callback(null, false),
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Clothing-Authorization",
    ],
    exposedHeaders: ["Retry-After", "RateLimit-Limit", "RateLimit-Remaining"],
  }),
);

const writeMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const limitWrites = (limiter) => (req, res, next) =>
  writeMethods.has(req.method) ? limiter(req, res, next) : next();

app.use("/api", apiLimiter);
app.use(["/api/admin", "/api/clothing-admin"], adminApiLimiter);
app.use(
  ["/api/products", "/api/Clothingproducts", "/api/categories", "/api/Clothingcategory"],
  searchLimiter,
);
app.use(["/api/cart", "/api/clothing-cart"], cartLimiter);
app.use(
  ["/api/orders", "/api/Clothingorders"],
  limitWrites(orderLimiter),
);
app.use(
  ["/api/stripe", "/api/Clothingstripe", "/api/paypal"],
  limitWrites(paymentLimiter),
);
app.post("/api/contact-inquiries", contactLimiter);
app.use(express.json({ limit: "1mb" }));
app.use(
  express.urlencoded({
    extended: true,
    limit: "100kb",
    parameterLimit: 500,
  }),
);
app.use(mongoKeyGuard);

if (process.env.NODE_ENV === "development") {
  app.use("/test", require("./routes/test"));
}

app.use("/api/paypal", paypalRoutes);

// Static Uploads — moto-sections MUST be registered before general /uploads.
// A Windows path such as D:/xampp/htdocs crashes or misses the folder on Hostinger.
const configuredUploadRoot = (process.env.BASE_UPLOAD_PATH || "").trim();
const uploadRootIsWindows = /^[a-zA-Z]:[\\/]/.test(configuredUploadRoot);
const BasePATH =
  configuredUploadRoot && !uploadRootIsWindows
    ? configuredUploadRoot
    : __dirname;
if (uploadRootIsWindows) {
  console.warn(
    "BASE_UPLOAD_PATH is a Windows path and was ignored. Uploads will use the app directory. Remove BASE_UPLOAD_PATH on Hostinger, or set a Linux path inside this app.",
  );
}
const ensureUploadDir = (segment) => {
  const dir = path.join(BasePATH, "uploads", segment);
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch (error) {
    console.error(
      `Could not create upload directory ${dir}:`,
      error?.message || error,
    );
  }
  return dir;
};
const motoSectionsUploadDir = ensureUploadDir("moto-sections");
app.use("/uploads/moto-sections", express.static(motoSectionsUploadDir));
const clothingSectionsUploadDir = ensureUploadDir("clothing-sections");
app.use("/uploads/clothing-sections", express.static(clothingSectionsUploadDir));
const clothingPagesUploadDir = ensureUploadDir("clothing-pages");
app.use("/uploads/clothing-pages", express.static(clothingPagesUploadDir));
ensureUploadDir("users");
app.use("/uploads", express.static(path.join(BasePATH, "uploads")));
app.use("/uploads/users", express.static(path.join(BasePATH, "uploads/users")));

// Regular API Routes
app.use("/api/admin", require("./routes/admin"));
app.use("/api/contact-inquiries", require("./routes/contactInquiries"));
app.use("/api/categories", require("./routes/category"));
app.use("/api/products", require("./routes/product"));
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/stripe", stripeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/moto-sections", require("./routes/motoSections"));
app.use("/api/clothing-sections", require("./routes/clothingSections"));
app.use("/api/clothing-pages", require("./routes/clothingPages"));
app.use("/api/whatsapp", require("./routes/whatsapp"));

// Clothing API Routes
app.use("/api/clothing-admin", clothingAdminRoutes);
app.use("/api/Clothingcategory", require("./routes/Clothingcategory"));
app.use("/api/Clothingproducts", require("./routes/Clothingproduct"));
app.use("/api/clothing-cart", clothingCartRoutes);
app.use("/api/Clothingorders", clothingOrderRoutes);
app.use("/api/Clothingstripe", clothingStripeRoutes);
app.use("/api/Clothingauth", clothingAuthRoutes);
app.use("/api/Clothinguser", clothingUserRoutes);

app.use(
  "/api",
  createHealthRouter({
    isDatabaseReady: () => mongoose.connection.readyState === 1,
    isRedisRequired: () => Boolean(process.env.REDIS_URL),
    isRedisReady: () => Boolean(redisClient?.isReady),
  }),
);

app.get("/", (req, res) => {
  res.json({
    message: "Blitzly Sports API is running",
    health: "/api/health",
    timestamp: new Date().toISOString(),
  });
});

// Backward-compatible health endpoint
app.get("/api/", (req, res) => {
  res.json({
    message: "E-Commerce API is running",
    timestamp: new Date().toISOString(),
  });
});

// Error Handler
app.use((err, req, res, next) => {
  const status =
    Number.isInteger(err.status) && err.status >= 400 && err.status < 500
      ? err.status
      : Number.isInteger(err.statusCode) &&
          err.statusCode >= 400 &&
          err.statusCode < 500
        ? err.statusCode
        : 500;

  if (status === 500) {
    console.error("Unhandled request error:", err.name || "Error");
  } else {
    console.warn("Rejected request:", status, err.name || "Error");
  }

  res.status(status).json({
    success: false,
    message:
      status === 413
        ? "Request body too large."
        : status === 500
          ? "Internal server error."
          : "Invalid request.",
  });
});

// Server Start
// Hostinger injects PORT. Do not set PORT=5001 in the hosting panel — that
// overrides the assigned port and LiteSpeed returns 503.
const PORT = process.env.PORT || 5001;
let dbRetryTimer = null;

const connectDependencies = async () => {
  try {
    await connectRateLimitStore();
  } catch (error) {
    console.error(
      "Rate-limit store unavailable:",
      error?.message || error?.name || "Error",
    );
  }

  try {
    await connectDB();
    if (dbRetryTimer) {
      clearInterval(dbRetryTimer);
      dbRetryTimer = null;
    }
    console.log("MongoDB is ready.");
  } catch (error) {
    console.error(
      "MongoDB connection failed. The API will stay online and retry. Allow this server IP in Atlas Network Access, and confirm MONGODB_URI.",
      error?.message || error?.name || "Error",
    );
    if (!dbRetryTimer) {
      dbRetryTimer = setInterval(() => {
        connectDependencies().catch((retryError) => {
          console.error(
            "Dependency retry failed:",
            retryError?.message || retryError?.name || "Error",
          );
        });
      }, 15_000);
      dbRetryTimer.unref?.();
    }
  }
};

const startServer = async () => {
  if (String(PORT) === "5001" && process.env.NODE_ENV === "production") {
    console.warn(
      "PORT is 5001 in production. On Hostinger, delete the PORT variable so the platform can assign the port. A fixed port causes 503 Service Unavailable.",
    );
  }

  const server = app.listen(PORT, "0.0.0.0");
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  console.log(`Server running on port ${PORT}`);
  console.log(`PayPal Mode: ${process.env.PAYPAL_MODE || "sandbox"}`);

  connectDependencies().catch((error) => {
    console.error(
      "Dependency startup failed:",
      error?.message || error?.name || "Error",
    );
  });

  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Received ${signal}; beginning graceful shutdown.`);

    const forceExitTimer = setTimeout(() => {
      console.error("Graceful shutdown timed out.");
      process.exit(1);
    }, 10_000);
    forceExitTimer.unref();

    server.close(async (serverError) => {
      if (dbRetryTimer) {
        clearInterval(dbRetryTimer);
        dbRetryTimer = null;
      }
      const closeResults = await Promise.allSettled([
        closeRateLimitStore(),
        mongoose.disconnect(),
      ]);
      clearTimeout(forceExitTimer);

      const closeFailed = closeResults.some(
        (result) => result.status === "rejected",
      );
      if (serverError || closeFailed) {
        console.error(
          "Graceful shutdown failed:",
          serverError?.name ||
            closeResults.find((result) => result.status === "rejected")?.reason
              ?.name ||
            "Error",
        );
        process.exitCode = 1;
        return;
      }

      console.log("Graceful shutdown complete.");
      process.exitCode = 0;
    });
  };

  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));
  return server;
};

if (require.main === module) {
  startServer().catch((error) => {
    if (error?.code === "EADDRINUSE") {
      console.error(
        `Server startup failed: port ${error.port || PORT} is already in use.`,
      );
      console.error(
        "Another backend process is likely running. Stop it before starting a second instance.",
      );
    } else {
      console.error(
        "Server startup failed:",
        error?.message || error?.name || "Unknown error",
      );
    }
    process.exit(1);
  });
}

module.exports = { app, startServer };
