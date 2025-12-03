import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    paymentCode: {
      type: String,
      unique: true,
      required: true,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: [
        "cash",
        "bank_transfer",
        "credit_card",
        "debit_card",
        "vnpay",
        "momo",
        "paypal",
        "stripe",
      ],
      required: true,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "processing",
        "success",
        "failed",
        "cancelled",
        "refunded",
      ],
      default: "pending",
    },
    transactionId: String,
    bankName: String,
    bankAccount: String,
    referenceNumber: String,
    paymentDate: Date,
    description: String,
    metadata: mongoose.Schema.Types.Mixed,
    failureReason: String,
    refundAmount: Number,
    refundDate: Date,
    refundReason: String,
    receiptUrl: String,
  },
  {
    timestamps: true,
  }
);

// Indexes
paymentSchema.index({ paymentCode: 1 });
paymentSchema.index({ orderId: 1 });
paymentSchema.index({ customerId: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ paymentDate: 1 });

export default mongoose.model("Payment", paymentSchema);
