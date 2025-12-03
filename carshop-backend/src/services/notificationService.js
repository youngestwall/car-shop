import Notification from "../models/Notification.js";
import { sendEmailViaSendGrid } from "../utils/emailService.js";
import { sendSMS } from "../utils/smsService.js";

export const createNotification = async (notificationData) => {
  try {
    const notification = await Notification.create(notificationData);
    return notification;
  } catch (error) {
    throw error;
  }
};

export const getNotifications = async (userId, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;

    const notifications = await Notification.find({ userId })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Notification.countDocuments({ userId });

    return {
      data: notifications,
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

export const getUnreadNotifications = async (userId, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;

    const notifications = await Notification.find({ userId, status: "unread" })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Notification.countDocuments({
      userId,
      status: "unread",
    });

    return {
      data: notifications,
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

export const markNotificationAsRead = async (notificationId) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      notificationId,
      { status: "read", readAt: new Date() },
      { new: true }
    );

    if (!notification) throw new Error("Notification not found");
    return notification;
  } catch (error) {
    throw error;
  }
};

export const markAllNotificationsAsRead = async (userId) => {
  try {
    const result = await Notification.updateMany(
      { userId, status: "unread" },
      { status: "read", readAt: new Date() }
    );

    return result;
  } catch (error) {
    throw error;
  }
};

export const deleteNotification = async (notificationId) => {
  try {
    await Notification.findByIdAndDelete(notificationId);
    return { success: true, message: "Notification deleted" };
  } catch (error) {
    throw error;
  }
};

export const archiveNotification = async (notificationId) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      notificationId,
      { status: "archived" },
      { new: true }
    );

    if (!notification) throw new Error("Notification not found");
    return notification;
  } catch (error) {
    throw error;
  }
};

export const sendOrderNotification = async (userId, orderDetails, user) => {
  try {
    // Create in-app notification
    const notification = await createNotification({
      userId,
      title: "Đơn hàng mới",
      message: `Đơn hàng #${
        orderDetails.orderNumber
      } đã được tạo. Giá: ${orderDetails.totalPrice.toLocaleString(
        "vi-VN"
      )} VND`,
      type: "order_update",
      relatedEntityId: orderDetails._id,
      relatedEntityType: "Order",
      channels: {
        inApp: true,
        email: user.preferences?.emailNotifications,
        sms: user.preferences?.smsNotifications,
        push: user.preferences?.pushNotifications,
      },
    });

    // Send email if enabled
    if (user.preferences?.emailNotifications) {
      await sendEmailViaSendGrid(
        user.email,
        "Đơn hàng mới từ CarShop",
        `<p>Đơn hàng #${orderDetails.orderNumber} của bạn đã được tạo.</p>`
      );
    }

    // Send SMS if enabled
    if (user.preferences?.smsNotifications) {
      await sendSMS(
        user.phone,
        `Đơn hàng #${orderDetails.orderNumber} đã được tạo.`
      );
    }

    return notification;
  } catch (error) {
    console.error("Error sending order notification:", error);
    throw error;
  }
};

export const sendAppointmentNotification = async (
  userId,
  appointmentDetails,
  user
) => {
  try {
    const notification = await createNotification({
      userId,
      title: "Lịch hẹn xem xe",
      message: `Bạn có lịch hẹn xem xe ${appointmentDetails.carName} vào ${appointmentDetails.date} lúc ${appointmentDetails.time}`,
      type: "appointment",
      relatedEntityId: appointmentDetails._id,
      relatedEntityType: "Appointment",
      channels: {
        inApp: true,
        email: user.preferences?.emailNotifications,
        sms: user.preferences?.smsNotifications,
      },
    });

    return notification;
  } catch (error) {
    console.error("Error sending appointment notification:", error);
    throw error;
  }
};

export const sendPaymentNotification = async (userId, paymentDetails, user) => {
  try {
    const notification = await createNotification({
      userId,
      title: "Thanh toán thành công",
      message: `Thanh toán ${paymentDetails.amount.toLocaleString(
        "vi-VN"
      )} VND đã được xác nhận.`,
      type: "payment",
      relatedEntityId: paymentDetails._id,
      relatedEntityType: "Payment",
      channels: {
        inApp: true,
        email: user.preferences?.emailNotifications,
        sms: user.preferences?.smsNotifications,
      },
    });

    return notification;
  } catch (error) {
    console.error("Error sending payment notification:", error);
    throw error;
  }
};

export const sendPromotionNotification = async (userIds, promotionDetails) => {
  try {
    const notifications = [];

    for (const userId of userIds) {
      const notification = await createNotification({
        userId,
        title: "Khuyến mãi mới",
        message: promotionDetails.message,
        type: "promotion",
        channels: {
          inApp: true,
          email: true,
          sms: false,
        },
      });
      notifications.push(notification);
    }

    return notifications;
  } catch (error) {
    console.error("Error sending promotion notifications:", error);
    throw error;
  }
};
