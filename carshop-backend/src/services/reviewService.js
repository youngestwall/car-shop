import Review from "../models/Review.js";
import { generateUniqueCode } from "../utils/helpers.js";

export const createReview = async (reviewData) => {
  try {
    const reviewCode = generateUniqueCode("REV");

    const review = await Review.create({
      ...reviewData,
      reviewCode,
      status: "pending",
    });

    return review;
  } catch (error) {
    throw error;
  }
};

export const getReviews = async (filters = {}, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;
    const query = { status: "approved" };

    if (filters.carId) query.carId = filters.carId;
    if (filters.rating) query.rating = filters.rating;
    if (filters.customerId) query.customerId = filters.customerId;

    const reviews = await Review.find(query)
      .populate("customerId", "firstName lastName avatar")
      .populate("carId", "brand model year")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Review.countDocuments(query);

    return {
      data: reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};

export const getReviewById = async (reviewId) => {
  try {
    const review = await Review.findById(reviewId)
      .populate("customerId", "firstName lastName avatar")
      .populate("carId", "brand model year")
      .populate("response.respondedBy", "firstName lastName");

    if (!review) throw new Error("Review not found");
    return review;
  } catch (error) {
    throw error;
  }
};

export const getCarReviews = async (carId, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;

    const reviews = await Review.find({ carId, status: "approved" })
      .populate("customerId", "firstName lastName avatar")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Review.countDocuments({ carId, status: "approved" });

    const ratingStats = await Review.aggregate([
      {
        $match: {
          carId: require("mongoose").Types.ObjectId(carId),
          status: "approved",
        },
      },
      {
        $group: {
          _id: null,
          avgRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
          ratingDistribution: {
            $push: {
              rating: "$rating",
            },
          },
        },
      },
    ]);

    return {
      data: reviews,
      stats: ratingStats[0] || {},
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};

export const updateReview = async (reviewId, updates, userId) => {
  try {
    const review = await Review.findById(reviewId);
    if (!review) throw new Error("Review not found");

    if (review.customerId.toString() !== userId) {
      throw new Error("Unauthorized to update this review");
    }

    const allowedFields = ["title", "content", "rating", "aspects", "images"];
    const fieldsToUpdate = {};

    allowedFields.forEach((field) => {
      if (updates[field] !== undefined) {
        fieldsToUpdate[field] = updates[field];
      }
    });

    const updatedReview = await Review.findByIdAndUpdate(
      reviewId,
      fieldsToUpdate,
      {
        new: true,
        runValidators: true,
      }
    );

    return updatedReview;
  } catch (error) {
    throw error;
  }
};

export const approveReview = async (reviewId) => {
  try {
    const review = await Review.findByIdAndUpdate(
      reviewId,
      { status: "approved" },
      { new: true }
    );

    if (!review) throw new Error("Review not found");
    return review;
  } catch (error) {
    throw error;
  }
};

export const rejectReview = async (reviewId, reason) => {
  try {
    const review = await Review.findByIdAndUpdate(
      reviewId,
      { status: "rejected", rejectionReason: reason },
      { new: true }
    );

    if (!review) throw new Error("Review not found");
    return review;
  } catch (error) {
    throw error;
  }
};

export const addReviewResponse = async (reviewId, response, userId) => {
  try {
    const review = await Review.findByIdAndUpdate(
      reviewId,
      {
        response: {
          content: response,
          respondedBy: userId,
          respondedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!review) throw new Error("Review not found");
    return review;
  } catch (error) {
    throw error;
  }
};

export const markReviewHelpful = async (reviewId) => {
  try {
    const review = await Review.findByIdAndUpdate(
      reviewId,
      { $inc: { helpful: 1 } },
      { new: true }
    );

    if (!review) throw new Error("Review not found");
    return review;
  } catch (error) {
    throw error;
  }
};

export const markReviewUnhelpful = async (reviewId) => {
  try {
    const review = await Review.findByIdAndUpdate(
      reviewId,
      { $inc: { unhelpful: 1 } },
      { new: true }
    );

    if (!review) throw new Error("Review not found");
    return review;
  } catch (error) {
    throw error;
  }
};

export const getPendingReviews = async (pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;

    const reviews = await Review.find({ status: "pending" })
      .populate("customerId", "firstName lastName")
      .populate("carId", "brand model year")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: 1 });

    const total = await Review.countDocuments({ status: "pending" });

    return {
      data: reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};
