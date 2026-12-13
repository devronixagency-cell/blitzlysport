const express = require("express");
const {
  createPaidOrder,
  loadCartPricing,
  verifyStripePayment,
} = require("./orderFulfillment");
const getStripeClient = require("./stripeClient");

const createStripePaymentRouter = ({
  Cart,
  Order,
  Product,
  sendAdminOrderNotification,
  sendCustomerOrderConfirmation,
}) => {
  const router = express.Router();

  router.post("/create-payment-intent", async (req, res) => {
    try {
      const { sessionId } = req.body;
      const { totals, cartFingerprint } = await loadCartPricing({
        CartModel: Cart,
        ProductModel: Product,
        sessionId,
      });
      const stripe = getStripeClient();
      const paymentIntent = await stripe.paymentIntents.create({
        amount: totals.totalCents,
        currency: "usd",
        metadata: { sessionId, cartFingerprint },
        automatic_payment_methods: { enabled: true },
      });

      res.json({
        success: true,
        clientSecret: paymentIntent.client_secret,
        totals: {
          subtotal: totals.subtotalCents / 100,
          shipping: totals.shippingCents / 100,
          tax: totals.taxCents / 100,
          total: totals.totalCents / 100,
        },
      });
    } catch (error) {
      const status = error.statusCode || 500;
      if (status === 500) {
        console.error("Payment intent creation failed:", error.name || "Error");
      }
      res.status(status).json({
        success: false,
        message:
          status === 500
            ? "Failed to create payment intent."
            : error.message,
      });
    }
  });

  router.post("/confirm-payment", async (req, res) => {
    try {
      const { paymentIntentId, sessionId, shippingAddress, notes } = req.body;
      if (
        typeof paymentIntentId !== "string" ||
        !paymentIntentId.startsWith("pi_") ||
        typeof sessionId !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Payment Intent ID and cart session are required.",
        });
      }
      const stripe = getStripeClient();
      const paymentIntent =
        await stripe.paymentIntents.retrieve(paymentIntentId);
      const { order, alreadyCreated } = await createPaidOrder({
        OrderModel: Order,
        CartModel: Cart,
        ProductModel: Product,
        paymentId: paymentIntent.id,
        paymentMethod: "stripe",
        sessionId,
        shippingAddress,
        notes,
        verifyPayment: (expectedTotalCents, expectedCartFingerprint) =>
          verifyStripePayment(
            paymentIntent,
            sessionId,
            expectedTotalCents,
            expectedCartFingerprint,
          ),
      });

      let emailResults;
      if (!alreadyCreated) {
        emailResults = {
          admin: { success: false },
          customer: { success: false },
        };
        try {
          emailResults.admin = await sendAdminOrderNotification(order);
          emailResults.customer = await sendCustomerOrderConfirmation(order);
          order.adminNotificationSent = Boolean(emailResults.admin?.success);
          order.emailNotificationSent = Boolean(emailResults.customer?.success);
          await order.save();
        } catch (emailError) {
          console.error("Order notification failed:", emailError.name || "Error");
        }
      }

      res.json({
        success: true,
        order: { orderNumber: order.orderNumber, _id: order._id },
        message: "Order created successfully.",
        ...(emailResults ? { emailResults } : {}),
      });
    } catch (error) {
      const status = error.statusCode || 500;
      if (status === 500) {
        console.error("Payment confirmation failed:", error.name || "Error");
      }
      res.status(status).json({
        success: false,
        message:
          status === 500 ? "Failed to confirm payment." : error.message,
      });
    }
  });

  router.get("/payment-status/:paymentIntentId", async (req, res) => {
    try {
      const stripe = getStripeClient();
      const paymentIntent = await stripe.paymentIntents.retrieve(
        req.params.paymentIntentId,
      );
      res.json({ success: true, status: paymentIntent.status });
    } catch (error) {
      const status = error.statusCode || 500;
      if (status === 500) {
        console.error("Payment status lookup failed:", error.name || "Error");
      }
      res.status(status).json({
        success: false,
        message: status === 500 ? "Failed to get payment status." : error.message,
      });
    }
  });

  return router;
};

module.exports = createStripePaymentRouter;
