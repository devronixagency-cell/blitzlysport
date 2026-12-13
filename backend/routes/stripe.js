const createStripePaymentRouter = require("../services/stripePaymentRouter");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");
const {
  sendAdminOrderNotification,
  sendCustomerOrderConfirmation,
} = require("../services/emailService");

module.exports = createStripePaymentRouter({
  Cart,
  Order,
  Product,
  sendAdminOrderNotification,
  sendCustomerOrderConfirmation,
});
