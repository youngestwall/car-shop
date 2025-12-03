import mongoose from "mongoose";

const articleSchema = new mongoose.Schema(
  {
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
    content: {
      type: String,
      required: true,
    },
    summary: {
      type: String,
      required: true,
    },
    thumbnail: String,
    images: [String],
    category: {
      type: String,
      enum: ["news", "promotion", "review", "guide", "tips", "event"],
      required: true,
    },
    tags: [String],
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },
    featured: {
      type: Boolean,
      default: false,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    shares: {
      facebook: { type: Number, default: 0 },
      twitter: { type: Number, default: 0 },
      linkedin: { type: Number, default: 0 },
      others: { type: Number, default: 0 },
    },
    comments: [
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        content: String,
        rating: Number,
        status: {
          type: String,
          enum: ["pending", "approved", "rejected"],
          default: "pending",
        },
        createdAt: Date,
        replies: [
          {
            userId: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "User",
            },
            content: String,
            createdAt: Date,
          },
        ],
      },
    ],
    seoTitle: String,
    seoDescription: String,
    seoKeywords: [String],
    publishedAt: Date,
    relatedArticles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Article",
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes
articleSchema.index({ slug: 1 });
articleSchema.index({ status: 1 });
articleSchema.index({ authorId: 1 });
articleSchema.index({ category: 1 });
articleSchema.index({ title: "text", content: "text", tags: "text" });
articleSchema.index({ publishedAt: -1 });

export default mongoose.model("Article", articleSchema);
