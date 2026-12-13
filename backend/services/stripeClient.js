let stripeClient;

const getStripeClient = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    const error = new Error("Payment provider is not configured.");
    error.statusCode = 503;
    throw error;
  }

  if (!stripeClient) {
    stripeClient = require("stripe")(process.env.STRIPE_SECRET_KEY);
  }

  return stripeClient;
};

module.exports = getStripeClient;
