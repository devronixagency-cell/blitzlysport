const paypal = require("../services/paypalService");
const Order = require("../models/Order");
const ClothingOrder = require("../models/ClothingOrder");
const Cart = require("../models/Cart");
const ClothingCart = require("../models/ClothingCart");
const Product = require("../models/Product");
const ClothingProduct = require("../models/ClothingProduct");
const {
  centsFromAmount,
  createPaidOrder,
  loadCartPricing,
} = require("../services/orderFulfillment");

const getStoreModels = (orderType) => {
  if (orderType === "regular") {
    return { OrderModel: Order, CartModel: Cart, ProductModel: Product };
  }
  if (orderType === "clothing") {
    return {
      OrderModel: ClothingOrder,
      CartModel: ClothingCart,
      ProductModel: ClothingProduct,
    };
  }
  const error = new Error("A valid order type is required.");
  error.statusCode = 400;
  throw error;
};

const getPayPalOrder = async (orderID) => {
  const request = new paypal.checkoutNodeJssdk.orders.OrdersGetRequest(orderID);
  return paypal.client().execute(request);
};

const createPayPalOrder = async (req, res) => {
  try {
    const { sessionId, orderType } = req.body;
    if (typeof sessionId !== "string" || sessionId.length > 50) {
      return res.status(400).json({
        success: false,
        message: "A valid cart session is required.",
      });
    }
    const { CartModel, ProductModel } = getStoreModels(orderType);
    const { totals, cartFingerprint } = await loadCartPricing({
      CartModel,
      ProductModel,
      sessionId,
    });
    const request = new paypal.checkoutNodeJssdk.orders.OrdersCreateRequest();
    request.prefer("return=representation");
    request.requestBody({
      intent: "CAPTURE",
      purchase_units: [
        {
          custom_id: `${orderType}:${sessionId}:${cartFingerprint}`,
          amount: {
            currency_code: "USD",
            value: (totals.totalCents / 100).toFixed(2),
          },
        },
      ],
    });

    const order = await paypal.client().execute(request);
    res.status(200).json({
      id: order.result.id,
      amount: (totals.totalCents / 100).toFixed(2),
      currency: "USD",
    });
  } catch (error) {
    const status = error.statusCode || 500;
    if (status === 500) {
      console.error("PayPal order creation failed:", error.name || "Error");
    }
    res.status(status).json({
      success: false,
      message: status === 500 ? "Failed to create PayPal order." : error.message,
    });
  }
};

const capturePayPalOrder = async (req, res) => {
  try {
    const { orderID, orderType, sessionId, shippingAddress, notes } = req.body;
    if (
      typeof orderID !== "string" ||
      !/^[A-Z0-9-]{10,40}$/i.test(orderID) ||
      typeof sessionId !== "string" ||
      sessionId.length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid PayPal order and cart session are required.",
      });
    }

    const { OrderModel, CartModel, ProductModel } = getStoreModels(orderType);
    const existingPayPalOrder = await getPayPalOrder(orderID);
    const paypalOrder = existingPayPalOrder.result;
    const purchaseUnit = paypalOrder.purchase_units?.[0];
    if (
      typeof purchaseUnit?.custom_id !== "string" ||
      !purchaseUnit.custom_id.startsWith(`${orderType}:${sessionId}:`) ||
      purchaseUnit?.amount?.currency_code !== "USD"
    ) {
      return res.status(400).json({
        success: false,
        message: "PayPal order does not match this cart.",
      });
    }

    if (paypalOrder.status === "COMPLETED") {
      const completedCapture =
        purchaseUnit.payments?.captures?.find(
          (capture) => capture.status === "COMPLETED",
        );
      if (completedCapture) {
        const existingOrder = await OrderModel.findOne({
          paymentIntentId: completedCapture.id,
        });
        if (existingOrder) {
          return res.status(200).json({
            success: true,
            alreadyCreated: true,
            order: {
              orderNumber: existingOrder.orderNumber,
              _id: existingOrder._id,
            },
          });
        }
      }
    }

    const { totals, cartFingerprint: currentFingerprint } = await loadCartPricing({
      CartModel,
      ProductModel,
      sessionId,
    });
    if (
      purchaseUnit.custom_id !==
      `${orderType}:${sessionId}:${currentFingerprint}`
    ) {
      return res.status(400).json({
        success: false,
        message: "Cart contents changed. Recreate the PayPal order to continue.",
      });
    }
    if (centsFromAmount(purchaseUnit.amount.value) !== totals.totalCents) {
      return res.status(400).json({
        success: false,
        message: "Cart total changed. Recreate the PayPal order to continue.",
      });
    }

    let completedOrder = paypalOrder;
    if (paypalOrder.status !== "COMPLETED") {
      if (paypalOrder.status !== "APPROVED") {
        return res.status(400).json({
          success: false,
          message: "PayPal payment has not been approved.",
        });
      }
      const captureRequest =
        new paypal.checkoutNodeJssdk.orders.OrdersCaptureRequest(orderID);
      captureRequest.requestBody({});
      completedOrder = (await paypal.client().execute(captureRequest)).result;
    }

    const capturedPayment =
      completedOrder.purchase_units?.[0]?.payments?.captures?.[0];
    if (
      completedOrder.status !== "COMPLETED" ||
      capturedPayment?.status !== "COMPLETED" ||
      capturedPayment.amount?.currency_code !== "USD"
    ) {
      return res.status(400).json({
        success: false,
        message: "PayPal payment was not completed.",
      });
    }

    const paymentId = capturedPayment.id;
    const { order, alreadyCreated } = await createPaidOrder({
      OrderModel,
      CartModel,
      ProductModel,
      paymentId,
      paymentMethod: "paypal",
      sessionId,
      shippingAddress,
      notes,
      verifyPayment: (expectedTotalCents, expectedCartFingerprint) => {
        if (
          centsFromAmount(capturedPayment.amount.value) !== expectedTotalCents ||
          purchaseUnit.custom_id !==
            `${orderType}:${sessionId}:${expectedCartFingerprint}`
        ) {
          const error = new Error("Captured PayPal amount does not match the cart.");
          error.statusCode = 400;
          throw error;
        }
      },
    });

    res.status(200).json({
      success: true,
      alreadyCreated,
      order: { orderNumber: order.orderNumber, _id: order._id },
    });
  } catch (error) {
    const status = error.statusCode || 500;
    if (status === 500) {
      console.error("PayPal capture failed:", error.name || "Error");
    }
    res.status(status).json({
      success: false,
      message: status === 500 ? "Failed to capture PayPal order." : error.message,
    });
  }
};

module.exports = {
  createPayPalOrder,
  capturePayPalOrder,
};
