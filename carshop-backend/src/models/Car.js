const mongoose = require("mongoose");
const { CAR_STATUS, INVENTORY_STATUS } = require("../constants");

const carSchema = new mongoose.Schema(
  {
    // Basic Information
    make: {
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
      min: 1900,
      max: new Date().getFullYear() + 1,
    },
    vin: {
      type: String,
      unique: true,
      sparse: true,
    },
    licensePlate: {
      type: String,
      unique: true,
      sparse: true,
    },

    // Physical Properties
    color: String,
    fuelType: {
      type: String,
      enum: ["petrol", "diesel", "electric", "hybrid", "lpg"],
    },
    transmission: {
      type: String,
      enum: ["manual", "automatic"],
    },
    bodyType: {
      type: String,
      enum: [
        "sedan",
        "suv",
        "coupe",
        "hatchback",
        "wagon",
        "van",
        "truck",
        "other",
      ],
    },
    driveType: {
      type: String,
      enum: ["fwd", "rwd", "awd", "other"],
    },
    doors: Number,
    seats: Number,
    mileage: {
      type: Number,
      default: 0,
    },
    engineCapacity: String, // e.g., "2.0L"
    horsepower: Number,
    fuelConsumption: String, // e.g., "8.5 L/100km"

    // Pricing
    originalPrice: {
      type: Number,
      required: true,
    },
    salePrice: {
      type: Number,
      required: true,
    },
    discount: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: "VND",
    },

    // Status
    status: {
      type: String,
      enum: Object.values(CAR_STATUS),
      default: CAR_STATUS.NEW,
    },
    inventoryStatus: {
      type: String,
      enum: Object.values(INVENTORY_STATUS),
      default: INVENTORY_STATUS.IN_STOCK,
    },

    // Media
    images: [
      {
        url: String,
        alt: String,
        order: Number,
        is360: Boolean,
      },
    ],
    videos: [
      {
        url: String,
        title: String,
        thumbnail: String,
      },
    ],
    brochureUrl: String,

    // Features & Specifications
    features: [
      {
        name: String,
        description: String,
      },
    ],
    specifications: {
      length: String,
      width: String,
      height: String,
      weight: String,
      maxSpeed: String,
      acceleration: String, // 0-100 km/h
    },

    // Description
    description: String,
    highlight: String,

    // Inventory Management
    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
    },
    quantity: {
      type: Number,
      default: 1,
    },
    sku: String,

    // SEO
    slug: String,
    metaTitle: String,
    metaDescription: String,
    metaKeywords: [String],

    // Statistics
    views: {
      type: Number,
      default: 0,
    },
    favorites: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },

    // Relations
    similarCars: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Car",
      },
    ],

    // Tracking
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    deletedAt: Date,

    // SEO & Marketing
    isFeatured: {
      type: Boolean,
      default: false,
    },
    featuredUntil: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: Full Name
carSchema.virtual("fullName").get(function () {
  return `${this.year} ${this.make} ${this.model}`;
});

// Indexes
carSchema.index({ make: 1, model: 1 });
carSchema.index({ year: 1 });
carSchema.index({ salePrice: 1 });
carSchema.index({ status: 1 });
carSchema.index({ inventoryStatus: 1 });
carSchema.index({ branch: 1 });
carSchema.index({ slug: 1 });
carSchema.index({ createdAt: -1 });
carSchema.index({ isFeatured: 1, createdAt: -1 });
carSchema.text("make", "model", "fuelType", "bodyType", "color");

module.exports = mongoose.model("Car", carSchema);
