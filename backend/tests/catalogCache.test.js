const assert = require("node:assert/strict");
const http = require("node:http");
const express = require("express");
const test = require("node:test");
const createCatalogCache = require("../services/catalogCache");

const createFakeRedis = () => {
  const values = new Map();
  return {
    isReady: true,
    async get(key) {
      return values.get(key) || null;
    },
    async set(key, value) {
      values.set(key, value);
    },
    async incr(key) {
      const version = Number(values.get(key) || 0) + 1;
      values.set(key, String(version));
      return version;
    },
  };
};

test("public catalog cache serves Redis hits and version invalidation refreshes data", async () => {
  const redis = createFakeRedis();
  const cache = createCatalogCache(() => redis);
  const app = express();
  let handlerCalls = 0;
  app.get(
    "/products",
    cache.cachePublicJson("products:test", 60),
    (_req, res) => {
      handlerCalls += 1;
      res.json({ success: true, productCount: handlerCalls });
    },
  );
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

  try {
    const endpoint = `http://127.0.0.1:${server.address().port}/products?sort=newest`;
    const first = await fetch(endpoint);
    const second = await fetch(endpoint);
    assert.equal(first.status, 200);
    assert.equal(first.headers.get("x-catalog-cache"), "MISS");
    assert.equal(second.headers.get("x-catalog-cache"), "HIT");
    assert.deepEqual(await second.json(), { success: true, productCount: 1 });
    assert.equal(handlerCalls, 1);

    assert.equal(
      await cache.invalidateCatalogCache(["products:test"]),
      true,
    );
    const refreshed = await fetch(endpoint);
    assert.equal(refreshed.headers.get("x-catalog-cache"), "MISS");
    assert.deepEqual(await refreshed.json(), { success: true, productCount: 2 });
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

test("catalog cache bypasses authenticated and inactive-product requests", async () => {
  const redis = createFakeRedis();
  const cache = createCatalogCache(() => redis);
  const app = express();
  let handlerCalls = 0;
  app.get(
    "/products",
    cache.cachePublicJson("products:test", 60),
    (_req, res) => {
      handlerCalls += 1;
      res.json({ success: true });
    },
  );
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

  try {
    const endpoint = `http://127.0.0.1:${server.address().port}/products`;
    const authenticated = await fetch(endpoint, {
      headers: { Authorization: "Bearer token" },
    });
    const inactive = await fetch(`${endpoint}?isActive=false`);
    assert.equal(authenticated.headers.get("x-catalog-cache"), "BYPASS");
    assert.equal(inactive.headers.get("x-catalog-cache"), "BYPASS");
    assert.equal(handlerCalls, 2);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
