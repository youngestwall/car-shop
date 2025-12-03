import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    company: String,
    jobTitle: String,
    industry: String,
    websiteUrl: String,
    annualRevenue: String,
    numberOfEmployees: String,
    customerType: {
      type: String,
      enum: ["individual", "business", "enterprise"],
      default: "individual",
    },
    source: {
      type: String,
      enum: [
        "website",
        "phone",
        "walk_in",
        "referral",
        "social_media",
        "advertisement",
      ],
    },
    interestLevel: {
      type: String,
      enum: ["hot", "warm", "cold"],
      default: "warm",
    },
    interestedCars: [
      {
        carId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Car",
        },
        addedAt: Date,
      },
    ],
    budgetRange: {
      minPrice: Number,
      maxPrice: Number,
    },
    preferredBrands: [String],
    preferredFuelTypes: [String],
    preferredColors: [String],
    purchaseTimeline: {
      type: String,
      enum: [
        "immediate",
        "within_1_month",
        "within_3_months",
        "within_6_months",
        "no_timeline",
      ],
    },
    assignedSalesStaff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    notes: [
      {
        content: String,
        addedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        addedAt: Date,
      },
    ],
    previousPurchases: [
      {
        orderId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Order",
        },
        purchaseDate: Date,
      },
    ],
    ratings: {
      averageRating: Number,
      totalRatings: Number,
    },
    followUpDate: Date,
    communicationPreference: {
      type: String,
      enum: ["email", "phone", "sms", "whatsapp", "zalo"],
    },
    status: {
      type: String,
      enum: ["active", "inactive", "blocked"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
customerSchema.index({ userId: 1 });
customerSchema.index({ phone: 1 });
customerSchema.index({ email: 1 });
customerSchema.index({ interestLevel: 1 });
customerSchema.index({ assignedSalesStaff: 1 });

export default mongoose.model("Customer", customerSchema);
