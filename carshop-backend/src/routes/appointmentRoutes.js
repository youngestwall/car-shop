const express = require("express");
const router = express.Router();
const { authenticateToken, authorize } = require("../middleware/auth");
const Appointment = require("../models/Appointment");
const { USER_ROLES, APPOINTMENT_STATUS } = require("../constants");
const crypto = require("crypto");

function generateAppointmentNumber() {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `APT-${timestamp}-${random}`;
}

// Create appointment
router.post("/", authenticateToken, async (req, res) => {
  try {
    const {
      type,
      appointmentDate,
      startTime,
      endTime,
      carId,
      branch,
      purpose,
      notes,
    } = req.body;

    if (!type || !appointmentDate || !startTime) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    const appointment = new Appointment({
      appointmentNumber: generateAppointmentNumber(),
      type,
      user: req.user._id,
      car: carId,
      appointmentDate: new Date(appointmentDate),
      startTime,
      endTime,
      branch,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      email: req.user.email,
      phone: req.user.phone,
      purpose,
      notes,
      status: APPOINTMENT_STATUS.PENDING,
    });

    await appointment.save();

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
});

// Get user appointments
router.get("/", authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    const query = { user: req.user._id };
    if (status) query.status = status;

    const appointments = await Appointment.find(query)
      .sort("-appointmentDate")
      .skip(skip)
      .limit(limit)
      .populate("car", "make model year")
      .populate("branch", "name city");

    const total = await Appointment.countDocuments(query);

    res.json({
      success: true,
      data: appointments,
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

// Get appointment by ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("user", "firstName lastName email phone")
      .populate("car")
      .populate("branch")
      .populate("assignedStaff", "firstName lastName email");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Check authorization
    if (
      appointment.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== USER_ROLES.ADMIN &&
      req.user.role !== USER_ROLES.STAFF
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    res.json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get all appointments (Admin/Staff only)
router.get(
  "/admin/all",
  authenticateToken,
  authorize(USER_ROLES.ADMIN, USER_ROLES.STAFF),
  async (req, res) => {
    try {
      const { page = 1, limit = 20, status, branch } = req.query;
      const skip = (page - 1) * limit;

      const query = {};
      if (status) query.status = status;
      if (branch) query.branch = branch;

      const appointments = await Appointment.find(query)
        .sort("-appointmentDate")
        .skip(skip)
        .limit(limit)
        .populate("user", "firstName lastName email phone")
        .populate("car", "make model year")
        .populate("branch", "name")
        .populate("assignedStaff", "firstName lastName");

      const total = await Appointment.countDocuments(query);

      res.json({
        success: true,
        data: appointments,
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

// Update appointment (Admin/Staff only)
router.put(
  "/:id",
  authenticateToken,
  authorize(USER_ROLES.ADMIN, USER_ROLES.STAFF),
  async (req, res) => {
    try {
      const {
        status,
        assignedStaff,
        internalNotes,
        followUpRequired,
        followUpDate,
      } = req.body;

      const appointment = await Appointment.findByIdAndUpdate(
        req.params.id,
        {
          status,
          assignedStaff,
          internalNotes,
          followUpRequired,
          followUpDate,
          ...(status === APPOINTMENT_STATUS.CONFIRMED && {
            confirmedAt: new Date(),
          }),
          ...(status === APPOINTMENT_STATUS.COMPLETED && {
            completedAt: new Date(),
          }),
        },
        { new: true }
      );

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found",
        });
      }

      res.json({
        success: true,
        message: "Appointment updated",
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

// Cancel appointment
router.patch("/:id/cancel", authenticateToken, async (req, res) => {
  try {
    const { reason } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Check authorization
    if (
      appointment.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== USER_ROLES.ADMIN
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    appointment.status = APPOINTMENT_STATUS.CANCELLED;
    appointment.cancelledAt = new Date();
    appointment.cancellationReason = reason;

    await appointment.save();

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

// Add rating to appointment
router.patch("/:id/rate", authenticateToken, async (req, res) => {
  try {
    const { rating, feedback } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Check authorization
    if (appointment.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    appointment.rating = rating;
    appointment.feedback = feedback;

    await appointment.save();

    res.json({
      success: true,
      message: "Rating added",
      data: appointment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
