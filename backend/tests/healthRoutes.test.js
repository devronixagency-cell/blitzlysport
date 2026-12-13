const assert = require("node:assert/strict");
const http = require("node:http");
const express = require("express");
const test = require("node:test");
const createHealthRouter = require("../routes/health");

test("health endpoint stays live while readiness requires configured services", async () => {
  let databaseReady = false;
  let redisReady = false;
  const app = express();
  app.use(
    "/api",
    createHealthRouter({
      isDatabaseReady: () => databaseReady,
      isRedisRequired: () => true,
      isRedisReady: () => redisReady,
    }),
  );
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

  try {
    const endpoint = `http://127.0.0.1:${server.address().port}/api`;
    const liveResponse = await fetch(`${endpoint}/health`);
    const databaseDown = await fetch(`${endpoint}/ready`);
    assert.equal(liveResponse.status, 200);
    assert.equal(databaseDown.status, 503);

    databaseReady = true;
    const redisDown = await fetch(`${endpoint}/ready`);
    assert.equal(redisDown.status, 503);

    redisReady = true;
    const readyResponse = await fetch(`${endpoint}/ready`);
    assert.equal(readyResponse.status, 200);
    assert.deepEqual(await readyResponse.json(), { status: "ready" });
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
