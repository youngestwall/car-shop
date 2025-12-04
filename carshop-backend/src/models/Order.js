const mongoose = require("mongoose");
const {
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHOD,
} = require("../constants");

const orderSchema = new mongoose.Schema(
  {
    // Order Information
    orderNumber: {
      type: String,
      unique: true,
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: true,
    },
    quantity: {
      type: Number,
      default: 1,
    },

    // Pricing
    carPrice: Number,
    discount: {
      type: Number,
      default: 0,
    },
    discountCode: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Coupon",
    },
    tax: {
      type: Number,
      default: 0,
    },
    shippingCost: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
    },

    // Status & Timeline
    status: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PENDING,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
    },

    // Payment Information
    paymentMethod: {
      type: String,
      enum: Object.values(PAYMENT_METHOD),
    },
    transactionId: String,
    deposutAmount: Number,
    depositPaymentDate: Date,
    fullPaymentDate: Date,

    // Shipping/Delivery
    shippingAddress: {
      street: String,
      city: String,
      state: String,
      postalCode: String,
      country: String,
    },
    deliveryDate: Date,
    deliveryNote: String,

    // Customer Information
    customerName: String,
    customerEmail: String,
    customerPhone: String,

    // Additional Information
    notes: String,
    internalNotes: String,
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // Timeline
    confirmedAt: Date,
    processedAt: Date,
    completedAt: Date,
    cancelledAt: Date,

    // Cancellation
    cancellationReason: String,
    refundedAmount: Number,
    refundedDate: Date,

    deletedAt: Date,
  },
  {
    timestamps: true,
  }
);

// Indexes
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ user: 1 });
orderSchema.index({ car: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);
