import Appointment from "../models/Appointment.js";
import Notification from "../models/Notification.js";
import {
  sendAppointmentReminderEmail,
  sendAppointmentReminderSMS,
} from "../utils/emailService.js";

/**
 * Scheduled Jobs Service - Xử lý các công việc định kỳ
 */

// ============== APPOINTMENT REMINDERS ==============

/**
 * Gửi nhắc nhở cho lịch hẹn trong 24 giờ tới
 */
export const sendAppointmentReminders = async () => {
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const appointments = await Appointment.find({
      appointmentDate: {
        $gte: today,
        $lte: tomorrow,
      },
      status: "scheduled",
      reminderSent: false,
    }).populate("customerId carId");

    for (const appointment of appointments) {
      try {
        const customer = appointment.customerId;
        const car = appointment.carId;

        // Gửi email
        await sendAppointmentReminderEmail(customer.email, {
          customerName: customer.fullName,
          appointmentTime: appointment.appointmentDate,
          location: appointment.location,
          carName: car.name,
        });

        // Gửi SMS
        await sendAppointmentReminderSMS(
          customer.phone,
          appointment.appointmentDate,
          car.name
        );

        // Tạo notification
        await Notification.create({
          userId: customer._id,
          type: "appointment",
          title: "Nhắc nhở lịch hẹn",
          message: `Bạn có lịch hẹn xem ${
            car.name
          } vào ngày ${appointment.appointmentDate.toLocaleDateString(
            "vi-VN"
          )}`,
          read: false,
        });

        // Cập nhật reminder sent flag
        appointment.reminderSent = true;
        await appointment.save();

        console.log(`✓ Sent reminder for appointment ${appointment._id}`);
      } catch (error) {
        console.error(
          `❌ Error sending reminder for appointment ${appointment._id}:`,
          error
        );
      }
    }

    console.log(`✓ Appointment reminders job completed`);
  } catch (error) {
    console.error("❌ Error in appointment reminders job:", error);
  }
};

// ============== DOCUMENT EXPIRY NOTIFICATIONS ==============

export const checkExpiredDocuments = async () => {
  try {
    const { Document } = await import("../models/Document.js");

    const expiredDocuments = await Document.find({
      expiryDate: {
        $lte: new Date(),
        $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
      },
      expiryNotificationSent: false,
    }).populate("userId");

    for (const doc of expiredDocuments) {
      try {
        await Notification.create({
          userId: doc.userId._id,
          type: "document_expiry",
          title: "Tài liệu sắp hết hạn",
          message: `Tài liệu "${
            doc.fileName
          }" của bạn sẽ hết hạn vào ${doc.expiryDate.toLocaleDateString(
            "vi-VN"
          )}`,
          read: false,
        });

        doc.expiryNotificationSent = true;
        await doc.save();

        console.log(`✓ Sent expiry notification for document ${doc._id}`);
      } catch (error) {
        console.error(`❌ Error notifying document expiry ${doc._id}:`, error);
      }
    }

    console.log(`✓ Document expiry check job completed`);
  } catch (error) {
    console.error("❌ Error in document expiry check job:", error);
  }
};

// ============== ORDER STATUS NOTIFICATIONS ==============

export const sendOrderStatusNotifications = async () => {
  try {
    const Order = (await import("../models/Order.js")).default;

    const recentOrders = await Order.find({
      updatedAt: {
        $gte: new Date(Date.now() - 1 * 60 * 60 * 1000), // Last 1 hour
      },
      statusNotificationSent: false,
    }).populate("customerId");

    for (const order of recentOrders) {
      try {
        const customer = order.customerId;
        const statusMessage = {
          pending: "Đơn hàng của bạn đang chờ xác nhận",
          processing: "Đơn hàng của bạn đang được xử lý",
          shipped: "Đơn hàng của bạn đã được gửi đi",
          delivered: "Đơn hàng của bạn đã được giao",
          completed: "Đơn hàng của bạn đã hoàn thành",
          cancelled: "Đơn hàng của bạn đã bị hủy",
        };

        await Notification.create({
          userId: customer._id,
          type: "order",
          title: "Cập nhật đơn hàng",
          message:
            statusMessage[order.status] || "Cập nhật trạng thái đơn hàng",
          orderId: order._id,
          read: false,
        });

        order.statusNotificationSent = true;
        await order.save();

        console.log(`✓ Sent status notification for order ${order._id}`);
      } catch (error) {
        console.error(`❌ Error notifying order status ${order._id}:`, error);
      }
    }

    console.log(`✓ Order status notification job completed`);
  } catch (error) {
    console.error("❌ Error in order status notification job:", error);
  }
};

// ============== COMPLAINT FOLLOW-UP ==============

export const sendComplaintFollowUp = async () => {
  try {
    const { Complaint } = await import("../models/Complaint.js");

    const openComplaints = await Complaint.find({
      status: { $in: ["open", "in_progress"] },
      createdAt: {
        $lte: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // More than 3 days old
      },
      followUpNotificationSent: false,
    }).populate("customerId");

    for (const complaint of openComplaints) {
      try {
        await Notification.create({
          userId: complaint.customerId._id,
          type: "complaint",
          title: "Theo dõi khiếu nại",
          message: `Khiếu nại của bạn (${complaint._id}) vẫn đang được xử lý. Chúng tôi sẽ sớm liên hệ bạn.`,
          complaintId: complaint._id,
          read: false,
        });

        complaint.followUpNotificationSent = true;
        await complaint.save();

        console.log(`✓ Sent follow-up for complaint ${complaint._id}`);
      } catch (error) {
        console.error(
          `❌ Error sending follow-up for complaint ${complaint._id}:`,
          error
        );
      }
    }

    console.log(`✓ Complaint follow-up job completed`);
  } catch (error) {
    console.error("❌ Error in complaint follow-up job:", error);
  }
};

// ============== JOB SCHEDULER ==============

/**
 * Khởi động tất cả scheduled jobs
 */
export const startScheduledJobs = () => {
  console.log("🚀 Starting scheduled jobs...");

  // Appointment reminders - Chạy mỗi 6 giờ
  setInterval(sendAppointmentReminders, 6 * 60 * 60 * 1000);

  // Document expiry check - Chạy mỗi 24 giờ
  setInterval(checkExpiredDocuments, 24 * 60 * 60 * 1000);

  // Order status notifications - Chạy mỗi 1 giờ
  setInterval(sendOrderStatusNotifications, 60 * 60 * 1000);

  // Complaint follow-up - Chạy mỗi 12 giờ
  setInterval(sendComplaintFollowUp, 12 * 60 * 60 * 1000);

  console.log("✓ All scheduled jobs started");
};

/**
 * Kiểm tra và chạy jobs khi server khởi động
 */
export const runInitialJobs = async () => {
  console.log("🔄 Running initial jobs on server startup...");
  await sendAppointmentReminders();
  await checkExpiredDocuments();
  await sendOrderStatusNotifications();
  await sendComplaintFollowUp();
  console.log("✓ Initial jobs completed");
};
