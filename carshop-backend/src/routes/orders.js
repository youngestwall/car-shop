import express from "express";
import { verifyToken, verifyManager } from "../middleware/auth.js";
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  addPaymentToOrder,
  updateOrderPaymentStatus,
  getOrdersByCustomer,
  getOrdersBySalesStaff,
} from "../services/orderService.js";
import {
  validateCreateOrder,
  handleValidationErrors,
} from "../validators/index.js";

const router = express.Router();

// Create order
router.post(
  "/",
  verifyToken,
  validateCreateOrder,
  handleValidationErrors,
  async (req, res) => {
    try {
      const order = await createOrder(req.body);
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
  }
);

// Get all orders
router.get("/", verifyToken, verifyManager, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      customerId,
      status,
      paymentStatus,
      salesStaffId,
    } = req.query;

    const result = await getOrders(
      { customerId, status, paymentStatus, salesStaffId },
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

// Get orders by customer
router.get("/customer/:customerId", verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await getOrdersByCustomer(req.params.customerId, {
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

// Get orders by sales staff
router.get(
  "/staff/:salesStaffId",
  verifyToken,
  verifyManager,
  async (req, res) => {
    try {
      const { page = 1, limit = 10 } = req.query;
      const result = await getOrdersBySalesStaff(req.params.salesStaffId, {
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
  }
);

// Get order by ID
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const order = await getOrderById(req.params.id);
    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
});

// Update order status
router.patch("/:id/status", verifyToken, verifyManager, async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await updateOrderStatus(req.params.id, status, note);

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
});

// Cancel order
router.post("/:id/cancel", verifyToken, async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await cancelOrder(req.params.id, reason);

    res.json({
      success: true,
      message: "Order cancelled",
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Add payment to order
router.post("/:id/add-payment", verifyToken, async (req, res) => {
  try {
    const { paymentId } = req.body;
    const order = await addPaymentToOrder(req.params.id, paymentId);

    res.json({
      success: true,
      message: "Payment added to order",
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
