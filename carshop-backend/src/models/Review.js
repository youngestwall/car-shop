const mongoose = require("mongoose");
const { REVIEW_STATUS, POST_STATUS } = require("../constants");

const reviewSchema = new mongoose.Schema(
  {
    // Review Details
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    title: String,
    comment: {
      type: String,
      required: true,
    },

    // Status
    status: {
      type: String,
      enum: Object.values(REVIEW_STATUS),
      default: REVIEW_STATUS.PENDING,
    },

    // Helpful
    helpful: {
      type: Number,
      default: 0,
    },
    notHelpful: {
      type: Number,
      default: 0,
    },

    // Admin
    adminComment: String,
    rejectionReason: String,

    deletedAt: Date,
  },
  {
    timestamps: true,
  }
);

// Indexes
reviewSchema.index({ car: 1 });
reviewSchema.index({ user: 1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ status: 1 });

const blogPostSchema = new mongoose.Schema(
  {
    // Post Details
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    excerpt: String,
    featuredImage: String,

    // Categorization
    category: {
      type: String,
      enum: [
        "news",
        "review",
        "tutorial",
        "maintenance",
        "buying-guide",
        "comparison",
        "other",
      ],
    },
    tags: [String],

    // Status
    status: {
      type: String,
      enum: Object.values(POST_STATUS),
      default: POST_STATUS.DRAFT,
    },
    publishedAt: Date,
    scheduledAt: Date,

    // SEO
    metaTitle: String,
    metaDescription: String,
    metaKeywords: [String],

    // Statistics
    views: {
      type: Number,
      default: 0,
    },
    likes: {
      type: Number,
      default: 0,
    },
    comments: {
      type: Number,
      default: 0,
    },

    // Related
    relatedCars: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Car",
      },
    ],

    deletedAt: Date,
  },
  {
    timestamps: true,
  }
);

// Indexes for blog post
blogPostSchema.index({ slug: 1 });
blogPostSchema.index({ author: 1 });
blogPostSchema.index({ status: 1, publishedAt: -1 });
blogPostSchema.index({ category: 1 });

module.exports = {
  Review: mongoose.model("Review", reviewSchema),
  BlogPost: mongoose.model("BlogPost", blogPostSchema),
};
