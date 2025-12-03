import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    appointmentCode: {
      type: String,
      unique: true,
      required: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    carId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: true,
    },
    salesStaffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    appointmentType: {
      type: String,
      enum: ["view_car", "test_drive", "consultation", "inspection"],
      required: true,
    },
    appointmentDate: {
      type: Date,
      required: true,
    },
    startTime: String,
    endTime: String,
    location: {
      address: String,
      latitude: Number,
      longitude: Number,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "in_progress",
        "completed",
        "cancelled",
        "no_show",
      ],
      default: "pending",
    },
    notes: String,
    cancellationReason: String,
    cancelledAt: Date,
    reminderSent: {
      type: Boolean,
      default: false,
    },
    reminderSentDate: Date,
    attachments: [String],
    feedback: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
      comment: String,
      submittedAt: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
appointmentSchema.index({ appointmentCode: 1 });
appointmentSchema.index({ customerId: 1 });
appointmentSchema.index({ carId: 1 });
appointmentSchema.index({ appointmentDate: 1 });
appointmentSchema.index({ status: 1 });

export default mongoose.model("Appointment", appointmentSchema);
