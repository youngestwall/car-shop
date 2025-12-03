import mongoose from "mongoose";

const carSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: String,
    brand: {
      type: String,
      required: true,
      trim: true,
    },
    model: {
      type: String,
      required: true,
      trim: true,
    },
    year: {
      type: Number,
      required: true,
    },
    color: {
      type: String,
      required: true,
    },
    fuelType: {
      type: String,
      enum: ["petrol", "diesel", "electric", "hybrid", "lpg"],
      required: true,
    },
    transmission: {
      type: String,
      enum: ["manual", "automatic"],
      required: true,
    },
    mileage: {
      type: Number,
      default: 0,
    },
    price: {
      type: Number,
      required: true,
    },
    originalPrice: Number,
    discount: Number,
    status: {
      type: String,
      enum: ["in_stock", "sold", "on_hold", "trading"],
      default: "in_stock",
    },
    seats: Number,
    engineCapacity: String,
    power: Number,
    maxSpeed: Number,
    acceleration: Number,
    fuelConsumption: String,
    features: [String],
    images: [
      {
        url: String,
        caption: String,
        isPrimary: { type: Boolean, default: false },
      },
    ],
    videos: [
      {
        url: String,
        title: String,
      },
    ],
    inspectionDate: Date,
    inspectionReport: String,
    registrationNumber: String,
    vin: String,
    ownerHistory: [
      {
        ownerName: String,
        ownerPhone: String,
        ownerEmail: String,
        purchaseDate: Date,
      },
    ],
    serviceHistory: [
      {
        date: Date,
        description: String,
        cost: Number,
      },
    ],
    location: {
      address: String,
      latitude: Number,
      longitude: Number,
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    liked: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    inspectionStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
carSchema.index({ brand: 1, model: 1 });
carSchema.index({ year: 1 });
carSchema.index({ price: 1 });
carSchema.index({ status: 1 });
carSchema.index({
  title: "text",
  description: "text",
  brand: "text",
  model: "text",
});
carSchema.index({ location: "2dsphere" });

export default mongoose.model("Car", carSchema);
