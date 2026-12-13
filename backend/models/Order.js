const mongoose = require('mongoose');
const crypto = require('crypto');

// Function to generate order number
const generateOrderNumber = () => {
  return `ORD-${crypto.randomBytes(16).toString('hex').toUpperCase()}`;
};

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true,
    default: generateOrderNumber
  },
  customerEmail: {
    type: String,
    required: true
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  sessionId: {
    type: String,
    required: false
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    title: {
      type: String,
      required: true
    },
    image: {
      type: String,
      required: false
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    size: {
      type: String,
      required: false
    },
    color: {
      type: String,
      required: false
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    total: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  shippingAddress: {
    firstName: {
      type: String,
      required: true
    },
    lastName: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    address: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    zipCode: {
      type: String,
      required: true
    },
    country: {
      type: String,
      required: true,
      default: 'United States'
    }
  },
  // Flattened totals structure
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  shipping: {
    type: Number,
    required: true,
    min: 0
  },
  tax: {
    type: Number,
    required: true,
    min: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'confirmed'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'debit_card', 'paypal', 'stripe'],
    default: 'stripe'
  },
  paymentIntentId: {
    type: String,
    required: false
  },
  notes: {
    type: String,
    default: ''
  },
  trackingNumber: String,
  estimatedDelivery: Date,
  // Email tracking fields
  emailNotificationSent: {
    type: Boolean,
    default: false
  },
  adminNotificationSent: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes
orderSchema.index({ customerEmail: 1, createdAt: -1 });
orderSchema.index({ customerId: 1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ sessionId: 1, createdAt: -1 });
orderSchema.index(
  { paymentIntentId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      paymentIntentId: { $type: 'string', $gt: '' },
    },
  },
);

module.exports = mongoose.model('Order', orderSchema);