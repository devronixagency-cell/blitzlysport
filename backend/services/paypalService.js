// backend/services/paypalService.js
const checkoutNodeJssdk = require("@paypal/checkout-server-sdk");

function environment() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  const mode = process.env.PAYPAL_MODE || "sandbox";

  if (!clientId || !clientSecret) {
    const error = new Error("PayPal is not configured.");
    error.statusCode = 503;
    throw error;
  }

  if (mode === "sandbox") {
    return new checkoutNodeJssdk.core.SandboxEnvironment(
      clientId,
      clientSecret,
    );
  }
  if (mode === "live") {
    return new checkoutNodeJssdk.core.LiveEnvironment(clientId, clientSecret);
  }

  const error = new Error("PAYPAL_MODE must be 'sandbox' or 'live'.");
  error.statusCode = 503;
  throw error;
}

function client() {
  return new checkoutNodeJssdk.core.PayPalHttpClient(environment());
}

module.exports = { client, checkoutNodeJssdk };
