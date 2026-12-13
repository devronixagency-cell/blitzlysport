const publicOrderSummary = (order) => ({
  orderNumber: order.orderNumber,
  items: order.items.map((item) => ({
    title: item.title,
    image: item.image,
    quantity: item.quantity,
    size: item.size,
    color: item.color,
    price: item.price,
    total: item.total,
  })),
  subtotal: order.subtotal,
  shipping: order.shipping,
  tax: order.tax,
  total: order.total,
  status: order.status,
  paymentStatus: order.paymentStatus,
  paymentMethod: order.paymentMethod,
  createdAt: order.createdAt,
});

module.exports = publicOrderSummary;
