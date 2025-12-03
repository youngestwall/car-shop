import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    complaintCode: {
      type: String,
      unique: true,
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
    carId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
    },
    category: {
      type: String,
      enum: [
        "quality",
        "service",
        "delivery",
        "payment",
        "documentation",
        "other",
      ],
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    attachments: [String],
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["open", "in_progress", "resolved", "closed", "reopened"],
      default: "open",
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    resolution: String,
    resolutionDate: Date,
    compensationType: {
      type: String,
      enum: ["refund", "replacement", "repair", "discount", "none"],
    },
    compensationAmount: Number,
    feedback: {
      rating: Number,
      comment: String,
      submittedAt: Date,
    },
    timeline: [
      {
        status: String,
        note: String,
        updatedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        timestamp: Date,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes
complaintSchema.index({ complaintCode: 1 });
complaintSchema.index({ customerId: 1 });
complaintSchema.index({ status: 1 });
complaintSchema.index({ priority: 1 });
complaintSchema.index({ assignedTo: 1 });

export default mongoose.model("Complaint", complaintSchema);
