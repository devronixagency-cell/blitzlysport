const assert = require("node:assert/strict");
const test = require("node:test");
const {
  calculateTotals,
  centsFromAmount,
  fingerprintCart,
  loadCartPricing,
  validateShippingAddress,
  verifyStripePayment,
} = require("../services/orderFulfillment");
const publicOrderSummary = require("../utils/publicOrderSummary");

test("order totals use fixed-cent math and preserve the free-shipping threshold", () => {
  assert.deepEqual(calculateTotals(10_000), {
    subtotalCents: 10_000,
    shippingCents: 1_500,
    taxCents: 800,
    totalCents: 12_300,
  });
  assert.deepEqual(calculateTotals(10_001), {
    subtotalCents: 10_001,
    shippingCents: 0,
    taxCents: 800,
    totalCents: 10_801,
  });
  assert.throws(() => centsFromAmount("not-a-price"), /Invalid monetary amount/);
});

test("cart pricing uses current product prices and fingerprints exact contents", async () => {
  const query = (value) => ({
    session() {
      return this;
    },
    then(resolve, reject) {
      return Promise.resolve(value).then(resolve, reject);
    },
  });
  const cart = {
    items: [
      {
        product: "product-1",
        quantity: 2,
        size: "M",
        color: "Black",
        price: 0,
      },
    ],
  };
  const result = await loadCartPricing({
    CartModel: { findOne: () => query(cart) },
    ProductModel: {
      find: () =>
        query([
          {
            _id: "product-1",
            title: "Jersey",
            price: 25,
            isActive: true,
            sizes: [{ size: "M", stock: 5 }],
            images: { main: "https://example.test/jersey.jpg" },
          },
        ]),
    },
    sessionId: "session_123456789012345",
  });

  assert.equal(result.orderItems[0].price, 25);
  assert.equal(result.totals.subtotalCents, 5_000);
  assert.equal(result.totals.totalCents, 6_900);
  assert.equal(result.cartFingerprint.length, 64);
  assert.equal(
    fingerprintCart(result.orderItems),
    result.cartFingerprint,
  );
  assert.notEqual(
    fingerprintCart([{ ...result.orderItems[0], quantity: 1 }]),
    result.cartFingerprint,
  );
});

test("Stripe verification requires the exact successful payment and cart fingerprint", () => {
  const payment = {
    status: "succeeded",
    currency: "usd",
    amount: 12_300,
    amount_received: 12_300,
    metadata: {
      sessionId: "session_123456789012345",
      cartFingerprint: "cart-hash",
    },
  };

  assert.doesNotThrow(() =>
    verifyStripePayment(
      payment,
      "session_123456789012345",
      12_300,
      "cart-hash",
    ),
  );
  assert.throws(
    () =>
      verifyStripePayment(
        payment,
        "session_123456789012345",
        12_301,
        "cart-hash",
      ),
    /does not match this cart/,
  );
  assert.throws(
    () =>
      verifyStripePayment(
        { ...payment, metadata: { ...payment.metadata, cartFingerprint: "other" } },
        "session_123456789012345",
        12_300,
        "cart-hash",
      ),
    /does not match this cart/,
  );
});

test("shipping address validation strips client-controlled fields", () => {
  const address = validateShippingAddress({
    firstName: "Jane",
    lastName: "Doe",
    email: "jane@example.com",
    phone: "555-0100",
    address: "1 Main St",
    city: "Town",
    state: "CA",
    zipCode: "90000",
    country: "United States",
    customerId: "attacker-controlled",
  });

  assert.equal(address.email, "jane@example.com");
  assert.equal("customerId" in address, false);
  assert.throws(
    () => validateShippingAddress({ ...address, email: "invalid" }),
    /valid shipping address/,
  );
});

test("public order summaries omit customer PII and provider identifiers", () => {
  const summary = publicOrderSummary({
    orderNumber: "ORD-EXAMPLE",
    items: [{ title: "Jersey", image: "/jersey.jpg", quantity: 1 }],
    subtotal: 25,
    shipping: 15,
    tax: 2,
    total: 42,
    status: "confirmed",
    paymentStatus: "paid",
    paymentMethod: "stripe",
    createdAt: new Date("2025-01-01T00:00:00.000Z"),
    customerEmail: "private@example.com",
    shippingAddress: { address: "Private address" },
    paymentIntentId: "pi_secret",
    sessionId: "private-session",
  });

  assert.equal("customerEmail" in summary, false);
  assert.equal("shippingAddress" in summary, false);
  assert.equal("paymentIntentId" in summary, false);
  assert.equal("sessionId" in summary, false);
});
