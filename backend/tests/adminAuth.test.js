const assert = require("node:assert/strict");
const test = require("node:test");
const { adminAuth } = require("../middleware/auth");

const createResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

test("admin authorization rejects a customer even with an admin-like email", async () => {
  const response = createResponse();
  let nextCalled = false;

  await adminAuth(
    {
      authType: "customer",
      user: { email: "attacker@admin.example" },
    },
    response,
    () => {
      nextCalled = true;
    },
  );

  assert.equal(response.statusCode, 403);
  assert.equal(nextCalled, false);
});

test("admin authorization allows a verified admin identity", async () => {
  const response = createResponse();
  let nextCalled = false;

  await adminAuth(
    { authType: "admin", user: { email: "admin@example.com" } },
    response,
    () => {
      nextCalled = true;
    },
  );

  assert.equal(response.statusCode, 200);
  assert.equal(nextCalled, true);
});
