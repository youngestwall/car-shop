import twilio from "twilio";
import dotenv from "dotenv";

dotenv.config();

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export const sendSMS = async (phone, message) => {
  try {
    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });

    console.log(`✓ SMS sent to ${phone}, SID: ${result.sid}`);
    return { success: true, sid: result.sid };
  } catch (error) {
    console.error("✗ Error sending SMS:", error);
    return { success: false, error: error.message };
  }
};

export const sendOTPSMS = async (phone, otp) => {
  const message = `Your OTP code is: ${otp}. This code will expire in 5 minutes.`;
  return sendSMS(phone, message);
};

export const sendOrderUpdateSMS = async (phone, orderNumber, status) => {
  const message = `CarShop: Đơn hàng #${orderNumber} của bạn đã ${status}. Vui lòng kiểm tra email để biết chi tiết.`;
  return sendSMS(phone, message);
};

export const sendAppointmentReminderSMS = async (
  phone,
  appointmentTime,
  carName
) => {
  const message = `CarShop: Nhắc nhở: Bạn có cuộc hẹn xem xe ${carName} vào ${appointmentTime}. Vui lòng đến sớm 10 phút.`;
  return sendSMS(phone, message);
};

export const sendPaymentReminderSMS = async (phone, amount, dueDate) => {
  const message = `CarShop: Nhắc nhở thanh toán ${amount.toLocaleString(
    "vi-VN"
  )} VND trước ${dueDate}.`;
  return sendSMS(phone, message);
};

export const sendWelcomeSMS = async (phone, userName) => {
  const message = `Chào mừng ${userName} đến với CarShop! Cảm ơn bạn đã đăng ký.`;
  return sendSMS(phone, message);
};
