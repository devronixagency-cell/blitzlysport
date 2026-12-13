const crypto = require("crypto");

const createCatalogCache = (
  getClient,
  { maxCacheBytes = 1024 * 1024 } = {},
) => {
  const cachePublicJson = (namespace, ttlSeconds) => async (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    const client = getClient();

    if (
      req.method !== "GET" ||
      req.headers.authorization ||
      req.headers.cookie ||
      req.query.isActive === "false" ||
      !client?.isReady
    ) {
      res.setHeader("X-Catalog-Cache", "BYPASS");
      return next();
    }

    let cacheKey;
    try {
      const versionKey = `blitzly:catalog-cache:${namespace}:version`;
      const version = (await client.get(versionKey)) || "0";
      const requestHash = crypto
        .createHash("sha256")
        .update(req.originalUrl)
        .digest("hex");
      cacheKey = `blitzly:catalog-cache:${namespace}:${version}:${requestHash}`;
      const cachedResponse = await client.get(cacheKey);

      if (cachedResponse) {
        res.setHeader("X-Catalog-Cache", "HIT");
        return res.status(200).type("application/json").send(cachedResponse);
      }
    } catch (error) {
      console.error("Catalog cache read failed:", error.name || "Error");
      res.setHeader("X-Catalog-Cache", "BYPASS");
      return next();
    }

    const sendJson = res.json.bind(res);
    res.json = (body) => {
      const status = res.statusCode;
      if (status >= 200 && status < 300) {
        try {
          const serialized = JSON.stringify(body);
          if (Buffer.byteLength(serialized, "utf8") <= maxCacheBytes) {
            client
              .set(cacheKey, serialized, { EX: ttlSeconds })
              .catch((error) =>
                console.error("Catalog cache write failed:", error.name || "Error"),
              );
            res.setHeader("X-Catalog-Cache", "MISS");
          } else {
            res.setHeader("X-Catalog-Cache", "SKIP-LARGE");
          }
        } catch (error) {
          console.error("Catalog response serialization failed:", error.name || "Error");
          res.setHeader("X-Catalog-Cache", "BYPASS");
        }
      }
      return sendJson(body);
    };

    next();
  };

  const invalidateCatalogCache = async (namespaces) => {
    const client = getClient();
    if (!client?.isReady) {
      if (process.env.REDIS_URL) {
        console.error("Catalog cache invalidation skipped: Redis is unavailable.");
      }
      return false;
    }

    const uniqueNamespaces = [...new Set(namespaces)];
    const results = await Promise.allSettled(
      uniqueNamespaces.map((namespace) =>
        client.incr(`blitzly:catalog-cache:${namespace}:version`),
      ),
    );
    const failures = results.filter((result) => result.status === "rejected");
    failures.forEach((result) =>
      console.error("Catalog cache invalidation failed:", result.reason?.name || "Error"),
    );
    return failures.length === 0;
  };

  return { cachePublicJson, invalidateCatalogCache };
};

module.exports = createCatalogCache;
