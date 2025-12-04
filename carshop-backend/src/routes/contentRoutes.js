const express = require("express");
const router = express.Router();
const { authenticateToken, authorize } = require("../middleware/auth");
const { Review, BlogPost } = require("../models/Review");
const { USER_ROLES, REVIEW_STATUS, POST_STATUS } = require("../constants");

// ===== REVIEWS =====

// Create review
router.post("/reviews", authenticateToken, async (req, res) => {
  try {
    const { car, rating, title, comment } = req.body;

    if (!car || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    const review = new Review({
      car,
      user: req.user._id,
      rating,
      title,
      comment,
      status: REVIEW_STATUS.PENDING,
    });

    await review.save();

    res.status(201).json({
      success: true,
      message: "Review submitted",
      data: review,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Get car reviews
router.get("/reviews/car/:carId", async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({
      car: req.params.carId,
      status: REVIEW_STATUS.APPROVED,
    })
      .populate("user", "firstName lastName avatar")
      .sort("-createdAt")
      .skip(skip)
      .limit(limit);

    const total = await Review.countDocuments({
      car: req.params.carId,
      status: REVIEW_STATUS.APPROVED,
    });

    res.json({
      success: true,
      data: reviews,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get all reviews (Admin)
router.get(
  "/reviews",
  authenticateToken,
  authorize(USER_ROLES.ADMIN),
  async (req, res) => {
    try {
      const { page = 1, limit = 20, status } = req.query;
      const skip = (page - 1) * limit;

      const query = {};
      if (status) query.status = status;

      const reviews = await Review.find(query)
        .populate("car", "make model year")
        .populate("user", "firstName lastName email")
        .sort("-createdAt")
        .skip(skip)
        .limit(limit);

      const total = await Review.countDocuments(query);

      res.json({
        success: true,
        data: reviews,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Update review status (Admin)
router.patch(
  "/reviews/:id/status",
  authenticateToken,
  authorize(USER_ROLES.ADMIN),
  async (req, res) => {
    try {
      const { status, adminComment, rejectionReason } = req.body;

      const review = await Review.findByIdAndUpdate(
        req.params.id,
        { status, adminComment, rejectionReason },
        { new: true }
      );

      if (!review) {
        return res.status(404).json({
          success: false,
          message: "Review not found",
        });
      }

      res.json({
        success: true,
        message: "Review status updated",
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

// ===== BLOG POSTS =====

// Create blog post (Admin/Staff)
router.post(
  "/posts",
  authenticateToken,
  authorize(USER_ROLES.ADMIN, USER_ROLES.STAFF),
  async (req, res) => {
    try {
      const {
        title,
        content,
        excerpt,
        category,
        tags,
        featuredImage,
        metaTitle,
        metaDescription,
        metaKeywords,
      } = req.body;

      if (!title || !content) {
        return res.status(400).json({
          success: false,
          message: "Title and content required",
        });
      }

      const slug = title
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");

      const post = new BlogPost({
        title,
        slug,
        author: req.user._id,
        content,
        excerpt,
        category,
        tags,
        featuredImage,
        metaTitle,
        metaDescription,
        metaKeywords,
        status: POST_STATUS.DRAFT,
      });

      await post.save();

      res.status(201).json({
        success: true,
        message: "Blog post created",
        data: post,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Get published posts
router.get("/posts", async (req, res) => {
  try {
    const { page = 1, limit = 10, category, tag } = req.query;
    const skip = (page - 1) * limit;

    const query = { status: POST_STATUS.PUBLISHED };
    if (category) query.category = category;
    if (tag) query.tags = tag;

    const posts = await BlogPost.find(query)
      .populate("author", "firstName lastName")
      .sort("-publishedAt")
      .skip(skip)
      .limit(limit);

    const total = await BlogPost.countDocuments(query);

    res.json({
      success: true,
      data: posts,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get post by slug
router.get("/posts/:slug", async (req, res) => {
  try {
    const post = await BlogPost.findOne({
      slug: req.params.slug,
      status: POST_STATUS.PUBLISHED,
    })
      .populate("author", "firstName lastName avatar")
      .populate("relatedCars", "make model year");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Increment views
    post.views += 1;
    await post.save();

    res.json({
      success: true,
      data: post,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Update post (Admin/Staff)
router.put(
  "/posts/:id",
  authenticateToken,
  authorize(USER_ROLES.ADMIN, USER_ROLES.STAFF),
  async (req, res) => {
    try {
      const { title, content, excerpt, category, tags, status, featuredImage } =
        req.body;

      const post = await BlogPost.findByIdAndUpdate(
        req.params.id,
        {
          title,
          content,
          excerpt,
          category,
          tags,
          status,
          featuredImage,
          ...(status === POST_STATUS.PUBLISHED && { publishedAt: new Date() }),
        },
        { new: true }
      );

      if (!post) {
        return res.status(404).json({
          success: false,
          message: "Post not found",
        });
      }

      res.json({
        success: true,
        message: "Post updated",
        data: post,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Delete post (Admin)
router.delete(
  "/posts/:id",
  authenticateToken,
  authorize(USER_ROLES.ADMIN),
  async (req, res) => {
    try {
      const post = await BlogPost.findByIdAndUpdate(
        req.params.id,
        { deletedAt: new Date() },
        { new: true }
      );

      if (!post) {
        return res.status(404).json({
          success: false,
          message: "Post not found",
        });
      }

      res.json({
        success: true,
        message: "Post deleted",
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

module.exports = router;
