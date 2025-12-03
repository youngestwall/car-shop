import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    reviewCode: {
      type: String,
      unique: true,
      required: true,
    },
    carId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    images: [String],
    aspects: {
      quality: Number,
      price: Number,
      service: Number,
      reliability: Number,
    },
    helpful: {
      type: Number,
      default: 0,
    },
    unhelpful: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    rejectionReason: String,
    verifiedPurchase: {
      type: Boolean,
      default: false,
    },
    response: {
      content: String,
      respondedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      respondedAt: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
reviewSchema.index({ reviewCode: 1 });
reviewSchema.index({ carId: 1 });
reviewSchema.index({ customerId: 1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ status: 1 });

export default mongoose.model("Review", reviewSchema);
