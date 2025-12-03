import Appointment from "../models/Appointment.js";
import { generateUniqueCode } from "../utils/helpers.js";
import { sendAppointmentReminderEmail } from "../utils/emailService.js";
import { sendAppointmentReminderSMS } from "../utils/smsService.js";

export const createAppointment = async (appointmentData) => {
  try {
    const appointmentCode = generateUniqueCode("APT");

    const appointment = await Appointment.create({
      ...appointmentData,
      appointmentCode,
    });

    return appointment;
  } catch (error) {
    throw error;
  }
};

export const getAppointments = async (filters = {}, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;
    const query = {};

    if (filters.customerId) query.customerId = filters.customerId;
    if (filters.carId) query.carId = filters.carId;
    if (filters.salesStaffId) query.salesStaffId = filters.salesStaffId;
    if (filters.status) query.status = filters.status;
    if (filters.appointmentType)
      query.appointmentType = filters.appointmentType;

    const appointments = await Appointment.find(query)
      .populate("customerId", "firstName lastName email phone")
      .populate("carId", "brand model year")
      .populate("salesStaffId", "firstName lastName email")
      .skip(skip)
      .limit(limit)
      .sort({ appointmentDate: 1 });

    const total = await Appointment.countDocuments(query);

    return {
      data: appointments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};

export const getAppointmentById = async (appointmentId) => {
  try {
    const appointment = await Appointment.findById(appointmentId)
      .populate("customerId")
      .populate("carId")
      .populate("salesStaffId");

    if (!appointment) throw new Error("Appointment not found");
    return appointment;
  } catch (error) {
    throw error;
  }
};

export const updateAppointmentStatus = async (
  appointmentId,
  status,
  note = ""
) => {
  try {
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) throw new Error("Appointment not found");

    appointment.status = status;
    await appointment.save();

    return appointment;
  } catch (error) {
    throw error;
  }
};

export const cancelAppointment = async (appointmentId, reason) => {
  try {
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) throw new Error("Appointment not found");

    appointment.status = "cancelled";
    appointment.cancellationReason = reason;
    appointment.cancelledAt = new Date();

    await appointment.save();
    return appointment;
  } catch (error) {
    throw error;
  }
};

export const sendAppointmentReminder = async (appointmentId) => {
  try {
    const appointment = await Appointment.findById(appointmentId)
      .populate("customerId")
      .populate("carId");

    if (!appointment) throw new Error("Appointment not found");

    const customer = appointment.customerId;
    const car = appointment.carId;

    const appointmentDetails = {
      type: appointment.appointmentType,
      carName: `${car.brand} ${car.model}`,
      date: appointment.appointmentDate.toLocaleDateString("vi-VN"),
      time: appointment.startTime,
      location: appointment.location?.address,
    };

    // Send email and SMS reminders
    await sendAppointmentReminderEmail(customer.email, appointmentDetails);
    await sendAppointmentReminderSMS(
      customer.phone,
      appointmentDetails.time,
      appointmentDetails.carName
    );

    appointment.reminderSent = true;
    appointment.reminderSentDate = new Date();
    await appointment.save();

    return appointment;
  } catch (error) {
    throw error;
  }
};

export const submitAppointmentFeedback = async (appointmentId, feedback) => {
  try {
    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) throw new Error("Appointment not found");

    appointment.feedback = {
      ...feedback,
      submittedAt: new Date(),
    };

    await appointment.save();
    return appointment;
  } catch (error) {
    throw error;
  }
};

export const getUpcomingAppointments = async (daysAhead = 7) => {
  try {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + daysAhead);

    const appointments = await Appointment.find({
      appointmentDate: {
        $gte: startDate,
        $lte: endDate,
      },
      status: { $ne: "cancelled" },
    })
      .populate("customerId", "firstName lastName email phone")
      .populate("carId", "brand model year")
      .sort({ appointmentDate: 1 });

    return appointments;
  } catch (error) {
    throw error;
  }
};
