const mongoose = require("mongoose");
const { APPOINTMENT_STATUS, APPOINTMENT_TYPE } = require("../constants");

const appointmentSchema = new mongoose.Schema(
  {
    // Appointment Information
    appointmentNumber: {
      type: String,
      unique: true,
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(APPOINTMENT_TYPE),
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
    },

    // Schedule
    appointmentDate: {
      type: Date,
      required: true,
    },
    startTime: String,
    endTime: String,
    duration: Number, // in minutes

    // Status
    status: {
      type: String,
      enum: Object.values(APPOINTMENT_STATUS),
      default: APPOINTMENT_STATUS.PENDING,
    },

    // Branch & Staff
    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
    },
    assignedStaff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // Contact Information
    firstName: String,
    lastName: String,
    email: String,
    phone: String,

    // Details
    purpose: String,
    notes: String,
    internalNotes: String,

    // Timeline
    confirmedAt: Date,
    completedAt: Date,
    cancelledAt: Date,

    // Cancellation
    cancellationReason: String,

    // Follow-up
    followUpRequired: Boolean,
    followUpDate: Date,

    // Rating
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    feedback: String,

    deletedAt: Date,
  },
  {
    timestamps: true,
  }
);

// Indexes
appointmentSchema.index({ appointmentNumber: 1 });
appointmentSchema.index({ user: 1 });
appointmentSchema.index({ car: 1 });
appointmentSchema.index({ appointmentDate: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ type: 1 });
appointmentSchema.index({ branch: 1 });
appointmentSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Appointment", appointmentSchema);
