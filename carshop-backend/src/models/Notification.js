import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: [
        "order_update",
        "appointment",
        "payment",
        "new_car",
        "promotion",
        "feedback",
        "system",
        "other",
      ],
      required: true,
    },
    relatedEntityId: mongoose.Schema.Types.ObjectId,
    relatedEntityType: {
      type: String,
      enum: ["Order", "Appointment", "Car", "Article", "Payment"],
    },
    status: {
      type: String,
      enum: ["unread", "read", "archived"],
      default: "unread",
    },
    channels: {
      inApp: { type: Boolean, default: true },
      email: { type: Boolean, default: false },
      sms: { type: Boolean, default: false },
      push: { type: Boolean, default: false },
    },
    sentChannels: [String],
    readAt: Date,
    actionUrl: String,
    data: mongoose.Schema.Types.Mixed,
  },
  {
    timestamps: true,
  }
);

// Indexes
notificationSchema.index({ userId: 1 });
notificationSchema.index({ status: 1 });
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ userId: 1, status: 1 });

export default mongoose.model("Notification", notificationSchema);
