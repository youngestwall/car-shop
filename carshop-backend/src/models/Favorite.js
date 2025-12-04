const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Unique constraint on user and car combination
favoriteSchema.index({ user: 1, car: 1 }, { unique: true });

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    phone: String,
    subject: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["new", "replied", "closed"],
      default: "new",
    },
    response: String,
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    respondedAt: Date,
  },
  {
    timestamps: true,
  }
);

// Indexes
contactSchema.index({ email: 1 });
contactSchema.index({ status: 1 });
contactSchema.index({ createdAt: -1 });

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: true,
    },
    quantity: {
      type: Number,
      default: 1,
    },
    carPrice: Number,
    notes: String,
  },
  {
    timestamps: true,
  }
);

// Unique constraint on user and car
cartSchema.index({ user: 1, car: 1 }, { unique: true });

module.exports = {
  Favorite: mongoose.model("Favorite", favoriteSchema),
  Contact: mongoose.model("Contact", contactSchema),
  Cart: mongoose.model("Cart", cartSchema),
};
