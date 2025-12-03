import express from "express";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";
import { uploadSingle } from "../middleware/upload.js";
import {
  createArticle,
  getArticles,
  getArticleBySlug,
  updateArticle,
  publishArticle,
  deleteArticle,
  addCommentToArticle,
  approveComment,
  getFeaturedArticles,
  getRelatedArticles,
} from "../services/articleService.js";
import {
  validateAddArticle,
  handleValidationErrors,
} from "../validators/index.js";

const router = express.Router();

// Get featured articles
router.get("/featured", async (req, res) => {
  try {
    const limit = req.query.limit || 5;
    const articles = await getFeaturedArticles(parseInt(limit));

    res.json({
      success: true,
      data: articles,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get articles
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 10, category, featured, search } = req.query;

    const result = await getArticles(
      { category, featured, search },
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

// Get article by slug
router.get("/:slug", async (req, res) => {
  try {
    const article = await getArticleBySlug(req.params.slug);
    const relatedArticles = await getRelatedArticles(article._id);

    res.json({
      success: true,
      data: article,
      related: relatedArticles,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
});

// Create article
router.post(
  "/",
  verifyToken,
  validateAddArticle,
  handleValidationErrors,
  async (req, res) => {
    try {
      const article = await createArticle(req.body, req.userId);

      res.status(201).json({
        success: true,
        message: "Article created successfully",
        data: article,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Update article
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const article = await updateArticle(req.params.id, req.body, req.userId);

    res.json({
      success: true,
      message: "Article updated successfully",
      data: article,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Publish article
router.post("/:id/publish", verifyToken, async (req, res) => {
  try {
    const article = await publishArticle(req.params.id);

    res.json({
      success: true,
      message: "Article published",
      data: article,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Delete article
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const result = await deleteArticle(req.params.id, req.userId);

    res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Add comment
router.post("/:id/comments", async (req, res) => {
  try {
    const article = await addCommentToArticle(req.params.id, req.body);

    res.json({
      success: true,
      message: "Comment added",
      data: article,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Approve comment
router.post(
  "/:id/comments/:commentIndex/approve",
  verifyToken,
  verifyAdmin,
  async (req, res) => {
    try {
      const article = await approveComment(
        req.params.id,
        parseInt(req.params.commentIndex)
      );

      res.json({
        success: true,
        message: "Comment approved",
        data: article,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

export default router;
