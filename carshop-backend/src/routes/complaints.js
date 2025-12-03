import express from "express";
import { verifyToken, verifyManager } from "../middleware/auth.js";
import { uploadMultiple } from "../middleware/upload.js";
import {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  assignComplaintToStaff,
  resolveComplaint,
  submitComplaintFeedback,
  getOpenComplaints,
  getComplaintsByCustomer,
  getComplaintStats,
} from "../services/complaintService.js";

const router = express.Router();

// Create complaint
router.post("/", verifyToken, uploadMultiple, async (req, res) => {
  try {
    const attachments = req.files
      ? req.files.map((f) => `/uploads/${f.filename}`)
      : [];

    const complaintData = {
      ...req.body,
      customerId: req.userId,
      attachments,
    };

    const complaint = await createComplaint(complaintData);

    res.status(201).json({
      success: true,
      message: "Complaint submitted successfully",
      data: complaint,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Get complaints
router.get("/", verifyToken, verifyManager, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      customerId,
      status,
      priority,
      assignedTo,
    } = req.query;

    const result = await getComplaints(
      { customerId, status, priority, assignedTo },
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

// Get open complaints
router.get("/open", verifyToken, verifyManager, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const result = await getOpenComplaints({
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

// Get complaints by customer
router.get("/customer/:customerId", verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const result = await getComplaintsByCustomer(req.params.customerId, {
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

// Get complaint stats
router.get("/stats", verifyToken, verifyManager, async (req, res) => {
  try {
    const stats = await getComplaintStats();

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
});

// Get complaint by ID
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const complaint = await getComplaintById(req.params.id);

    res.json({
      success: true,
      data: complaint,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
});

// Update complaint status
router.patch("/:id/status", verifyToken, verifyManager, async (req, res) => {
  try {
    const { status, note } = req.body;
    const complaint = await updateComplaintStatus(
      req.params.id,
      status,
      note,
      req.userId
    );

    res.json({
      success: true,
      message: "Complaint status updated",
      data: complaint,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Assign to staff
router.post("/:id/assign", verifyToken, verifyManager, async (req, res) => {
  try {
    const { staffId } = req.body;
    const complaint = await assignComplaintToStaff(req.params.id, staffId);

    res.json({
      success: true,
      message: "Complaint assigned",
      data: complaint,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Resolve complaint
router.post("/:id/resolve", verifyToken, verifyManager, async (req, res) => {
  try {
    const { resolution, compensation } = req.body;
    const complaint = await resolveComplaint(
      req.params.id,
      resolution,
      compensation,
      req.userId
    );

    res.json({
      success: true,
      message: "Complaint resolved",
      data: complaint,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Submit feedback
router.post("/:id/feedback", verifyToken, async (req, res) => {
  try {
    const complaint = await submitComplaintFeedback(req.params.id, req.body);

    res.json({
      success: true,
      message: "Feedback submitted",
      data: complaint,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
