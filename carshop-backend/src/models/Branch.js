const mongoose = require("mongoose");

const branchSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      unique: true,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },

    // Address
    address: {
      street: String,
      city: String,
      state: String,
      postalCode: String,
      country: String,
      latitude: Number,
      longitude: Number,
    },

    // Business Hours
    businessHours: {
      monday: { open: String, close: String },
      tuesday: { open: String, close: String },
      wednesday: { open: String, close: String },
      thursday: { open: String, close: String },
      friday: { open: String, close: String },
      saturday: { open: String, close: String },
      sunday: { open: String, close: String },
    },

    // Manager
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // Inventory
    totalCars: {
      type: Number,
      default: 0,
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
    },

    // Description & Media
    description: String,
    image: String,

    deletedAt: Date,
  },
  {
    timestamps: true,
  }
);

// Indexes
branchSchema.index({ code: 1 });
branchSchema.index({ city: 1 });
branchSchema.index({ isActive: 1 });

module.exports = mongoose.model("Branch", branchSchema);
