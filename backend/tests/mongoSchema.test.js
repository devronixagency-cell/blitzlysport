const assert = require("node:assert/strict");
const test = require("node:test");
const Order = require("../models/Order");
const ClothingOrder = require("../models/ClothingOrder");
const Product = require("../models/Product");
const ClothingProduct = require("../models/ClothingProduct");

const indexKeys = (model) =>
  model.schema.indexes().map(([keys]) => Object.keys(keys).join(","));

test("order schemas declare indexes for customer, status, and session timelines", () => {
  for (const model of [Order, ClothingOrder]) {
    const keys = indexKeys(model);
    assert.ok(keys.includes("customerEmail,createdAt"));
    assert.ok(keys.includes("status,createdAt"));
    assert.ok(keys.includes("sessionId,createdAt"));
  }
});

test("product schemas do not redundantly redeclare unique slug or SKU indexes", () => {
  for (const model of [Product, ClothingProduct]) {
    const keys = indexKeys(model);
    assert.equal(keys.filter((key) => key === "slug").length, 1);
    assert.equal(keys.filter((key) => key === "sku").length, 1);
  }
});

test("order schemas declare partial unique indexes for provider payment IDs", () => {
  for (const model of [Order, ClothingOrder]) {
    const paymentIndex = model.schema.indexes().find(([keys]) =>
      Object.hasOwn(keys, "paymentIntentId"),
    );
    assert.ok(paymentIndex);
    assert.equal(paymentIndex[1].unique, true);
    assert.deepEqual(paymentIndex[1].partialFilterExpression, {
      paymentIntentId: { $type: "string", $gt: "" },
    });
  }
});
