import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      required: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    carId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: true,
    },
    salesStaffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    carDetails: {
      brand: String,
      model: String,
      year: Number,
      color: String,
      price: Number,
    },
    depositAmount: {
      type: Number,
      default: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
    },
    remainingAmount: Number,
    status: {
      type: String,
      enum: [
        "pending",
        "approved",
        "processing",
        "delivering",
        "completed",
        "cancelled",
      ],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: [
        "cash",
        "bank_transfer",
        "credit_card",
        "vnpay",
        "momo",
        "installment",
      ],
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "partial", "completed", "failed"],
      default: "pending",
    },
    payments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Payment",
      },
    ],
    installmentDetails: {
      totalMonths: Number,
      monthlyPayment: Number,
      bank: String,
      loanAmount: Number,
      interestRate: Number,
    },
    deliveryAddress: {
      street: String,
      ward: String,
      district: String,
      province: String,
      zipCode: String,
    },
    deliveryMethod: {
      type: String,
      enum: ["pickup", "delivery"],
      default: "pickup",
    },
    estimatedDeliveryDate: Date,
    actualDeliveryDate: Date,
    documents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Document",
      },
    ],
    notes: String,
    cancellationReason: String,
    cancelledAt: Date,
    trackingHistory: [
      {
        status: String,
        timestamp: Date,
        note: String,
        updatedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ customerId: 1 });
orderSchema.index({ carId: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });

export default mongoose.model("Order", orderSchema);
