const mongoose = require("mongoose");
const crypto = require("crypto");
const { invalidateCatalogCache } = require("./catalogCacheInstance");

const centsFromAmount = (amount) => {
  const cents = Math.round(Number(amount) * 100);
  if (!Number.isSafeInteger(cents) || cents < 0) {
    throw new Error("Invalid monetary amount.");
  }
  return cents;
};

const calculateTotals = (subtotalCents) => {
  if (!Number.isSafeInteger(subtotalCents) || subtotalCents < 0) {
    throw new Error("Invalid cart subtotal.");
  }
  const shippingCents = subtotalCents > 10_000 ? 0 : 1_500;
  const taxCents = Math.round(subtotalCents * 0.08);

  return {
    subtotalCents,
    shippingCents,
    taxCents,
    totalCents: subtotalCents + shippingCents + taxCents,
  };
};

const fingerprintCart = (items) => {
  const canonicalItems = items
    .map((item) => ({
      productId: item.product.toString(),
      quantity: item.quantity,
      size: item.size,
      color: item.color,
      priceCents: centsFromAmount(item.price),
    }))
    .sort((left, right) =>
      JSON.stringify(left).localeCompare(JSON.stringify(right)),
    );
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(canonicalItems))
    .digest("hex");
};

const validateShippingAddress = (address) => {
  const requiredFields = [
    "firstName",
    "lastName",
    "email",
    "phone",
    "address",
    "city",
    "state",
    "zipCode",
    "country",
  ];

  if (
    !address ||
    requiredFields.some(
      (field) =>
        typeof address[field] !== "string" ||
        !address[field].trim() ||
        address[field].length > 250,
    ) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email)
  ) {
    const error = new Error("A valid shipping address is required.");
    error.statusCode = 400;
    throw error;
  }

  const allowedFields = [
    "firstName",
    "lastName",
    "email",
    "phone",
    "address",
    "apartment",
    "city",
    "state",
    "zipCode",
    "country",
  ];
  return Object.fromEntries(
    allowedFields
      .filter((field) => typeof address[field] === "string")
      .map((field) => [field, address[field].trim()]),
  );
};

const loadCartPricing = async ({
  CartModel,
  ProductModel,
  sessionId,
  dbSession,
}) => {
  if (typeof sessionId !== "string" || sessionId.length < 16 || sessionId.length > 200) {
    const error = new Error("A valid cart session is required.");
    error.statusCode = 400;
    throw error;
  }

  let cartQuery = CartModel.findOne({ sessionId });
  if (dbSession) {
    cartQuery = cartQuery.session(dbSession);
  }
  const cart = await cartQuery;

  if (!cart || !cart.items?.length) {
    const error = new Error("Cart is empty.");
    error.statusCode = 400;
    throw error;
  }

  if (cart.items.some((item) => !item.product)) {
    const error = new Error("A cart item is no longer available.");
    error.statusCode = 409;
    throw error;
  }
  const productIds = [...new Set(cart.items.map((item) => item.product.toString()))];
  let productsQuery = ProductModel.find({ _id: { $in: productIds } });
  if (dbSession) {
    productsQuery = productsQuery.session(dbSession);
  }
  const products = await productsQuery;
  const productsById = new Map(
    products.map((product) => [product._id.toString(), product]),
  );
  const orderItems = [];
  let subtotalCents = 0;

  for (const cartItem of cart.items) {
    const product = productsById.get(cartItem.product.toString());
    const quantity = Number(cartItem.quantity);
    if (
      !product ||
      !product.isActive ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      const error = new Error("A cart item is no longer available.");
      error.statusCode = 409;
      throw error;
    }

    const size = product.sizes?.find((entry) => entry.size === cartItem.size);
    const colorOptions = product.colors || [];
    const colorIsAvailable =
      colorOptions.length === 0 ||
      colorOptions.some(
        (option) =>
          (typeof option === "string" ? option : option.name) === cartItem.color,
      );
    if (!size || size.stock < quantity || !colorIsAvailable) {
      const error = new Error(
        !colorIsAvailable
          ? `Selected color is unavailable for ${product.title}.`
          : `Insufficient stock for ${product.title} in size ${cartItem.size}.`,
      );
      error.statusCode = 409;
      throw error;
    }

    const priceCents = centsFromAmount(product.price);
    subtotalCents += priceCents * quantity;
    if (!Number.isSafeInteger(subtotalCents)) {
      throw new Error("Cart subtotal exceeds supported limits.");
    }
    orderItems.push({
      product: product._id,
      title: product.title,
      image:
        product.images?.main?.url ||
        product.images?.main ||
        product.images?.[0] ||
        "",
      quantity,
      size: cartItem.size,
      color: cartItem.color,
      price: priceCents / 100,
      total: (priceCents * quantity) / 100,
    });
  }

  return {
    cart,
    orderItems,
    totals: calculateTotals(subtotalCents),
    cartFingerprint: fingerprintCart(orderItems),
  };
};

const verifyStripePayment = (
  paymentIntent,
  sessionId,
  expectedTotalCents,
  expectedCartFingerprint,
) => {
  if (
    paymentIntent.status !== "succeeded" ||
    paymentIntent.currency !== "usd" ||
    paymentIntent.amount !== expectedTotalCents ||
    paymentIntent.amount_received !== expectedTotalCents ||
    paymentIntent.metadata?.sessionId !== sessionId ||
    paymentIntent.metadata?.cartFingerprint !== expectedCartFingerprint
  ) {
    const error = new Error("Payment does not match this cart.");
    error.statusCode = 400;
    throw error;
  }
};

const createPaidOrder = async ({
  OrderModel,
  CartModel,
  ProductModel,
  paymentId,
  paymentMethod,
  sessionId,
  shippingAddress,
  notes,
  verifyPayment,
}) => {
  if (typeof paymentId !== "string" || !paymentId || typeof verifyPayment !== "function") {
    const error = new Error("Verified payment details are required.");
    error.statusCode = 400;
    throw error;
  }
  const safeShippingAddress = validateShippingAddress(shippingAddress);

  const alreadyCreated = await OrderModel.findOne({
    paymentIntentId: paymentId,
  });
  if (alreadyCreated) {
    return { order: alreadyCreated, alreadyCreated: true };
  }

  const dbSession = await mongoose.startSession();
  let order;
  let alreadyCreatedInTransaction = false;

  try {
    await dbSession.withTransaction(async () => {
      const existingOrder = await OrderModel.findOne({
        paymentIntentId: paymentId,
      }).session(dbSession);
      if (existingOrder) {
        order = existingOrder;
        alreadyCreatedInTransaction = true;
        return;
      }

      const { cart, orderItems, totals } = await loadCartPricing({
        CartModel,
        ProductModel,
        sessionId,
        dbSession,
      });
      verifyPayment(totals.totalCents, fingerprintCart(orderItems));

      for (const item of cart.items) {
        const stockAdjustment = {
          "sizes.$.stock": -item.quantity,
        };
        if (ProductModel.modelName === "ClothingProduct") {
          stockAdjustment.totalStock = -item.quantity;
          stockAdjustment.soldCount = item.quantity;
        }
        const stockUpdate = await ProductModel.updateOne(
          {
            _id: item.product,
            isActive: true,
            sizes: {
              $elemMatch: {
                size: item.size,
                stock: { $gte: item.quantity },
              },
            },
          },
          { $inc: stockAdjustment },
          { session: dbSession },
        );

        if (stockUpdate.modifiedCount !== 1) {
          const error = new Error("Inventory changed during checkout.");
          error.statusCode = 409;
          throw error;
        }
      }

      order = new OrderModel({
        sessionId,
        customerEmail: safeShippingAddress.email.toLowerCase(),
        items: orderItems,
        shippingAddress: safeShippingAddress,
        paymentMethod,
        subtotal: totals.subtotalCents / 100,
        shipping: totals.shippingCents / 100,
        tax: totals.taxCents / 100,
        total: totals.totalCents / 100,
        notes:
          OrderModel.modelName === "ClothingOrder"
            ? typeof notes === "string" && notes.trim()
              ? [{ content: notes.trim().slice(0, 1000), addedBy: "Customer" }]
              : []
            : typeof notes === "string"
              ? notes.slice(0, 1000)
              : "",
        paymentIntentId: paymentId,
        status: "confirmed",
        paymentStatus: "paid",
      });
      await order.save({ session: dbSession });
      await CartModel.deleteOne({ _id: cart._id }, { session: dbSession });
    });
  } catch (error) {
    if (error.code === 11000) {
      const duplicateOrder = await OrderModel.findOne({
        paymentIntentId: paymentId,
      });
      if (duplicateOrder) {
        return { order: duplicateOrder, alreadyCreated: true };
      }
    }
    throw error;
  } finally {
    await dbSession.endSession();
  }

  if (!alreadyCreatedInTransaction) {
    const namespace =
      ProductModel.modelName === "ClothingProduct"
        ? "products:clothing"
        : "products:regular";
    await invalidateCatalogCache([namespace]);
  }

  return { order, alreadyCreated: alreadyCreatedInTransaction };
};

module.exports = {
  calculateTotals,
  centsFromAmount,
  createPaidOrder,
  fingerprintCart,
  loadCartPricing,
  validateShippingAddress,
  verifyStripePayment,
};
