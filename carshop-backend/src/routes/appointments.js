import express from "express";
import { verifyToken } from "../middleware/auth.js";
import {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  cancelAppointment,
  sendAppointmentReminder,
  submitAppointmentFeedback,
  getUpcomingAppointments,
} from "../services/appointmentService.js";
import {
  validateCreateAppointment,
  handleValidationErrors,
} from "../validators/index.js";

const router = express.Router();

// Create appointment
router.post(
  "/",
  verifyToken,
  validateCreateAppointment,
  handleValidationErrors,
  async (req, res) => {
    try {
      const appointment = await createAppointment(req.body);
      res.status(201).json({
        success: true,
        message: "Appointment created successfully",
        data: appointment,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Get all appointments
router.get("/", verifyToken, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      customerId,
      carId,
      salesStaffId,
      status,
      appointmentType,
    } = req.query;

    const result = await getAppointments(
      { customerId, carId, salesStaffId, status, appointmentType },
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

// Get upcoming appointments
router.get("/upcoming/:daysAhead", verifyToken, async (req, res) => {
  try {
    const daysAhead = parseInt(req.params.daysAhead) || 7;
    const appointments = await getUpcomingAppointments(daysAhead);

    res.json({
      success: true,
      data: appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get appointment by ID
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const appointment = await getAppointmentById(req.params.id);
    res.json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
});

// Update appointment status
router.patch("/:id/status", verifyToken, async (req, res) => {
  try {
    const { status, note } = req.body;
    const appointment = await updateAppointmentStatus(
      req.params.id,
      status,
      note
    );

    res.json({
      success: true,
      message: "Appointment status updated",
      data: appointment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Cancel appointment
router.post("/:id/cancel", verifyToken, async (req, res) => {
  try {
    const { reason } = req.body;
    const appointment = await cancelAppointment(req.params.id, reason);

    res.json({
      success: true,
      message: "Appointment cancelled",
      data: appointment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Send appointment reminder
router.post("/:id/send-reminder", verifyToken, async (req, res) => {
  try {
    const appointment = await sendAppointmentReminder(req.params.id);

    res.json({
      success: true,
      message: "Appointment reminder sent",
      data: appointment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Submit appointment feedback
router.post("/:id/feedback", verifyToken, async (req, res) => {
  try {
    const appointment = await submitAppointmentFeedback(
      req.params.id,
      req.body
    );

    res.json({
      success: true,
      message: "Feedback submitted",
      data: appointment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
