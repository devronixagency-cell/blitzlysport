const assert = require("node:assert/strict");
const http = require("node:http");
const express = require("express");
const test = require("node:test");
const mongoKeyGuard = require("../middleware/mongoKeyGuard");
const { createLimiter } = require("../middleware/rateLimiters");
const { loginBodySchema, validateBody } = require("../middleware/requestValidation");
const sanitizeRichText = require("../utils/sanitizeRichText");
const { escapeRegex, parsePagination } = require("../utils/catalogQuery");

test("MongoDB key guard rejects operator and dotted keys", () => {
  const response = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  let nextCalled = false;

  mongoKeyGuard(
    { body: { filter: { $gt: 1 } }, query: {}, params: {} },
    response,
    () => {
      nextCalled = true;
    },
  );

  assert.equal(response.statusCode, 400);
  assert.equal(nextCalled, false);
});

test("login validation normalizes email and rejects extra fields", () => {
  const valid = loginBodySchema.safeParse({
    email: "  Customer@Example.com ",
    password: "example-password",
  });
  const invalid = loginBodySchema.safeParse({
    email: "customer@example.com",
    password: "example-password",
    role: "admin",
  });

  assert.equal(valid.success, true);
  assert.equal(valid.data.email, "customer@example.com");
  assert.equal(invalid.success, false);
});

test("rich text sanitizer preserves supported markup and removes executable markup", () => {
  const sanitized = sanitizeRichText(
    '<strong>Sports</strong><img src=x onerror="alert(1)"><script>alert(2)</script><br><em>Style</em>',
  );

  assert.equal(sanitized, "<strong>Sports</strong><br /><em>Style</em>");
});

test("catalog pagination caps requested page size and normalizes invalid values", () => {
  assert.deepEqual(parsePagination({ page: "3", limit: "5000" }, {
    defaultLimit: 12,
    maxLimit: 150,
  }), {
    page: 3,
    limit: 150,
    skip: 300,
  });
  assert.deepEqual(parsePagination({ page: "-2", limit: "0" }, {
    defaultLimit: 12,
    maxLimit: 150,
  }), {
    page: 1,
    limit: 12,
    skip: 0,
  });
});

test("catalog search treats regular-expression syntax as literal text", () => {
  const escaped = escapeRegex("shirt.*(red)");
  assert.equal(new RegExp(escaped).test("shirt.*(red)"), true);
  assert.equal(new RegExp(escaped).test("shirt is red"), false);
});

test("rate limiter returns 429 with Retry-After after the configured limit", async () => {
  const app = express();
  app.get(
    "/limited",
    createLimiter({
      name: "test",
      windowMs: 60_000,
      limit: 1,
      message: "Too many test requests.",
    }),
    (_req, res) => res.status(200).json({ success: true }),
  );

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

  try {
    const address = server.address();
    const endpoint = `http://127.0.0.1:${address.port}/limited`;
    const first = await fetch(endpoint);
    const second = await fetch(endpoint);

    assert.equal(first.status, 200);
    assert.equal(second.status, 429);
    assert.ok(Number(second.headers.get("retry-after")) > 0);
    assert.match(await second.text(), /Too many test requests/);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
