const mongoose = require("mongoose");
const { NOTIFICATION_TYPE } = require("../constants");

const notificationSchema = new mongoose.Schema(
  {
    // Notification Details
    type: {
      type: String,
      enum: Object.values(NOTIFICATION_TYPE),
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
    icon: String,
    image: String,

    // Recipient
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Related Data
    relatedModel: String, // e.g., 'Order', 'Appointment'
    relatedId: mongoose.Schema.Types.ObjectId,

    // Read Status
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: Date,

    // Channel
    channels: {
      email: {
        sent: Boolean,
        sentAt: Date,
      },
      sms: {
        sent: Boolean,
        sentAt: Date,
      },
      push: {
        sent: Boolean,
        sentAt: Date,
      },
      inApp: {
        sent: Boolean,
        sentAt: Date,
      },
    },

    // Action
    actionUrl: String,
    actionLabel: String,

    // Expiry
    expiresAt: Date,

    deletedAt: Date,
  },
  {
    timestamps: true,
  }
);

// Indexes
notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ isRead: 1 });

module.exports = mongoose.model("Notification", notificationSchema);
