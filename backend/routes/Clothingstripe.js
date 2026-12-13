const createStripePaymentRouter = require("../services/stripePaymentRouter");
const Cart = require("../models/ClothingCart");
const Order = require("../models/ClothingOrder");
const Product = require("../models/ClothingProduct");
const {
  sendAdminOrderNotification,
  sendCustomerOrderConfirmation,
} = require("../services/emailClothService");

module.exports = createStripePaymentRouter({
  Cart,
  Order,
  Product,
  sendAdminOrderNotification,
  sendCustomerOrderConfirmation,
});
