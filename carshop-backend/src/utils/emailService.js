import nodemailer from "nodemailer";
import sgMail from "@sendgrid/mail";
import dotenv from "dotenv";

dotenv.config();

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export const sendEmailViaSendGrid = async (
  to,
  subject,
  htmlContent,
  plainText = ""
) => {
  try {
    const msg = {
      to,
      from: process.env.SUPPORT_EMAIL || "noreply@carshop.com",
      subject,
      text: plainText,
      html: htmlContent,
    };

    await sgMail.send(msg);
    console.log(`✓ Email sent to ${to}`);
    return { success: true };
  } catch (error) {
    console.error("✗ Error sending email:", error);
    return { success: false, error: error.message };
  }
};

export const sendOTPEmail = async (email, otp) => {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2>Verify Your Email</h2>
      <p>Your OTP code is:</p>
      <h1 style="color: #007bff; letter-spacing: 2px;">${otp}</h1>
      <p>This code will expire in 5 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
    </div>
  `;

  return sendEmailViaSendGrid(
    email,
    "Your OTP Code",
    htmlContent,
    `Your OTP: ${otp}`
  );
};

export const sendPasswordResetEmail = async (email, resetToken) => {
  const resetLink = `${process.env.APP_URL}/reset-password?token=${resetToken}`;
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2>Reset Your Password</h2>
      <p>Click the link below to reset your password:</p>
      <a href="${resetLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
        Reset Password
      </a>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    </div>
  `;

  return sendEmailViaSendGrid(
    email,
    "Reset Your Password",
    htmlContent,
    `Reset your password here: ${resetLink}`
  );
};

export const sendOrderConfirmationEmail = async (email, orderDetails) => {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2>Order Confirmation</h2>
      <p>Thank you for your order!</p>
      <h3>Order Details:</h3>
      <ul>
        <li>Order Number: ${orderDetails.orderNumber}</li>
        <li>Car: ${orderDetails.brand} ${orderDetails.model} (${
    orderDetails.year
  })</li>
        <li>Total Price: ${orderDetails.totalPrice.toLocaleString(
          "vi-VN"
        )} VND</li>
        <li>Status: ${orderDetails.status}</li>
      </ul>
      <p>You will receive updates about your order via email and SMS.</p>
    </div>
  `;

  return sendEmailViaSendGrid(email, "Order Confirmation", htmlContent);
};

export const sendAppointmentReminderEmail = async (
  email,
  appointmentDetails
) => {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2>Appointment Reminder</h2>
      <p>You have an upcoming appointment:</p>
      <ul>
        <li>Type: ${appointmentDetails.type}</li>
        <li>Car: ${appointmentDetails.carName}</li>
        <li>Date: ${appointmentDetails.date}</li>
        <li>Time: ${appointmentDetails.time}</li>
        <li>Location: ${appointmentDetails.location}</li>
      </ul>
      <p>Please arrive 10 minutes early.</p>
    </div>
  `;

  return sendEmailViaSendGrid(email, "Appointment Reminder", htmlContent);
};

export const sendWelcomeEmail = async (email, userName) => {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px;">
      <h2>Welcome to CarShop, ${userName}!</h2>
      <p>We're excited to have you as part of our community.</p>
      <p>Browse our collection of quality vehicles and find your perfect car today.</p>
      <a href="${process.env.APP_URL}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
        Start Shopping
      </a>
    </div>
  `;

  return sendEmailViaSendGrid(email, "Welcome to CarShop", htmlContent);
};
