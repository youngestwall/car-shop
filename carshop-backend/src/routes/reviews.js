import express from "express";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";
import {
  createReview,
  getReviews,
  getReviewById,
  getCarReviews,
  updateReview,
  approveReview,
  rejectReview,
  addReviewResponse,
  markReviewHelpful,
  markReviewUnhelpful,
  getPendingReviews,
} from "../services/reviewService.js";
import {
  validateAddReview,
  handleValidationErrors,
} from "../validators/index.js";

const router = express.Router();

// Create review
router.post(
  "/",
  verifyToken,
  validateAddReview,
  handleValidationErrors,
  async (req, res) => {
    try {
      const review = await createReview(req.body);

      res.status(201).json({
        success: true,
        message: "Review created successfully",
        data: review,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Get reviews
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 10, carId, rating, customerId } = req.query;

    const result = await getReviews(
      { carId, rating, customerId },
      { page: parseInt(page), limit: parseInt(limit) }
    );

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get car reviews
router.get("/car/:carId", async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const result = await getCarReviews(req.params.carId, {
      page: parseInt(page),
      limit: parseInt(limit),
    });

    res.json({
      success: true,
      data: result.data,
      stats: result.stats,
      pagination: result.pagination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get pending reviews
router.get("/pending", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const result = await getPendingReviews({
      page: parseInt(page),
      limit: parseInt(limit),
    });

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get review by ID
router.get("/:id", async (req, res) => {
  try {
    const review = await getReviewById(req.params.id);

    res.json({
      success: true,
      data: review,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
});

// Update review
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const review = await updateReview(req.params.id, req.body, req.userId);

    res.json({
      success: true,
      message: "Review updated successfully",
      data: review,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Approve review
router.post("/:id/approve", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const review = await approveReview(req.params.id);

    res.json({
      success: true,
      message: "Review approved",
      data: review,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Reject review
router.post("/:id/reject", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { reason } = req.body;
    const review = await rejectReview(req.params.id, reason);

    res.json({
      success: true,
      message: "Review rejected",
      data: review,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Add review response
router.post("/:id/response", verifyToken, async (req, res) => {
  try {
    const { response } = req.body;
    const review = await addReviewResponse(req.params.id, response, req.userId);

    res.json({
      success: true,
      message: "Response added",
      data: review,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Mark helpful
router.post("/:id/helpful", async (req, res) => {
  try {
    const review = await markReviewHelpful(req.params.id);

    res.json({
      success: true,
      message: "Marked as helpful",
      data: review,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Mark unhelpful
router.post("/:id/unhelpful", async (req, res) => {
  try {
    const review = await markReviewUnhelpful(req.params.id);

    res.json({
      success: true,
      message: "Marked as unhelpful",
      data: review,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
