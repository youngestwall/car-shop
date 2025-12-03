import express from "express";
import { verifyToken } from "../middleware/auth.js";
import {
  createPayment,
  getPayments,
  getPaymentById,
  updatePaymentStatus,
  refundPayment,
  getPaymentsByCustomer,
  getPaymentsByOrder,
  getPaymentsSummary,
} from "../services/paymentService.js";

const router = express.Router();

// Create payment
router.post("/", verifyToken, async (req, res) => {
  try {
    const payment = await createPayment(req.body);
    res.status(201).json({
      success: true,
      message: "Payment created successfully",
      data: payment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Get all payments
router.get("/", verifyToken, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      orderId,
      customerId,
      status,
      paymentMethod,
    } = req.query;

    const result = await getPayments(
      { orderId, customerId, status, paymentMethod },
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

// Get payments by customer
router.get("/customer/:customerId", verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const result = await getPaymentsByCustomer(req.params.customerId, {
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

// Get payments by order
router.get("/order/:orderId", verifyToken, async (req, res) => {
  try {
    const payments = await getPaymentsByOrder(req.params.orderId);
    res.json({
      success: true,
      data: payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get payment by ID
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const payment = await getPaymentById(req.params.id);
    res.json({
      success: true,
      data: payment,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
});

// Update payment status
router.patch("/:id/status", verifyToken, async (req, res) => {
  try {
    const { status, transactionId } = req.body;
    const payment = await updatePaymentStatus(
      req.params.id,
      status,
      transactionId
    );

    res.json({
      success: true,
      message: "Payment status updated",
      data: payment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Refund payment
router.post("/:id/refund", verifyToken, async (req, res) => {
  try {
    const { amount, reason } = req.body;
    const payment = await refundPayment(req.params.id, amount, reason);

    res.json({
      success: true,
      message: "Payment refunded",
      data: payment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Get payments summary
router.get("/summary/stats", verifyToken, async (req, res) => {
  try {
    const { startDate, endDate, paymentMethod } = req.query;
    const summary = await getPaymentsSummary({
      startDate,
      endDate,
      paymentMethod,
    });

    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
