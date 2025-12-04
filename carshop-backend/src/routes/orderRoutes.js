const express = require("express");
const router = express.Router();
const { authenticateToken, authorize } = require("../middleware/auth");
const OrderService = require("../services/orderService");
const { USER_ROLES } = require("../constants");
const Order = require("../models/Order");

// Create order
router.post("/", authenticateToken, async (req, res) => {
  try {
    const order = await OrderService.createOrder(req.body, req.user._id);

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Get user orders
router.get("/", authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const result = await OrderService.getUserOrders(req.user._id, {
      page: parseInt(page),
      limit: parseInt(limit),
      status,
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

// Get order by ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const order = await OrderService.getOrderById(req.params.id);

    // Check authorization
    if (
      order.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== USER_ROLES.ADMIN
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    if (error.message === "Order not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get all orders (Admin only)
router.get(
  "/admin/all",
  authenticateToken,
  authorize(USER_ROLES.ADMIN),
  async (req, res) => {
    try {
      const { page = 1, limit = 20, status, paymentStatus } = req.query;

      const result = await OrderService.getAllOrders(
        { status, paymentStatus },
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
  }
);

// Update order status (Admin/Staff only)
router.patch(
  "/:id/status",
  authenticateToken,
  authorize(USER_ROLES.ADMIN, USER_ROLES.STAFF),
  async (req, res) => {
    try {
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({
          success: false,
          message: "Status required",
        });
      }

      const order = await OrderService.updateOrderStatus(req.params.id, status);

      res.json({
        success: true,
        message: "Order status updated",
        data: order,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Update payment status (Admin only)
router.patch(
  "/:id/payment-status",
  authenticateToken,
  authorize(USER_ROLES.ADMIN),
  async (req, res) => {
    try {
      const { paymentStatus, transactionId } = req.body;

      if (!paymentStatus) {
        return res.status(400).json({
          success: false,
          message: "Payment status required",
        });
      }

      const order = await OrderService.updatePaymentStatus(
        req.params.id,
        paymentStatus,
        transactionId
      );

      res.json({
        success: true,
        message: "Payment status updated",
        data: order,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Cancel order
router.patch("/:id/cancel", authenticateToken, async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await OrderService.getOrderById(req.params.id);

    // Check authorization
    if (
      order.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== USER_ROLES.ADMIN
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const cancelledOrder = await OrderService.cancelOrder(
      req.params.id,
      reason
    );

    res.json({
      success: true,
      message: "Order cancelled",
      data: cancelledOrder,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Get order stats (Admin only)
router.get(
  "/stats/overview",
  authenticateToken,
  authorize(USER_ROLES.ADMIN),
  async (req, res) => {
    try {
      const stats = await OrderService.getOrderStats();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

module.exports = router;
