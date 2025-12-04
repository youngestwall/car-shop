const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

class EmailService {
  static async sendEmail(to, subject, html, text = "") {
    try {
      const mailOptions = {
        from: process.env.SMTP_FROM_EMAIL,
        to,
        subject,
        html,
        text: text || html.replace(/<[^>]*>/g, ""),
      };

      const result = await transporter.sendMail(mailOptions);
      console.log("Email sent:", result.messageId);
      return result;
    } catch (error) {
      console.error("Error sending email:", error);
      throw error;
    }
  }

  static async sendVerificationEmail(email, token) {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
    const html = `
      <h1>Xác minh Email</h1>
      <p>Click vào link bên dưới để xác minh email của bạn:</p>
      <a href="${verificationUrl}">Xác minh Email</a>
      <p>Hoặc sao chép link: ${verificationUrl}</p>
    `;

    return this.sendEmail(email, "Xác minh Email - CarShop", html);
  }

  static async sendResetPasswordEmail(email, token) {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    const html = `
      <h1>Đặt lại Mật khẩu</h1>
      <p>Click vào link bên dưới để đặt lại mật khẩu của bạn:</p>
      <a href="${resetUrl}">Đặt lại Mật khẩu</a>
      <p>Link hết hạn trong 1 giờ.</p>
    `;

    return this.sendEmail(email, "Đặt lại Mật khẩu - CarShop", html);
  }

  static async sendOTPEmail(email, otp) {
    const html = `
      <h1>Mã OTP của bạn</h1>
      <p>Mã OTP của bạn là: <strong>${otp}</strong></p>
      <p>Mã này hết hạn trong 5 phút.</p>
    `;

    return this.sendEmail(email, "Mã OTP - CarShop", html);
  }

  static async sendOrderConfirmation(email, orderData) {
    const html = `
      <h1>Xác nhận Đơn hàng</h1>
      <p>Số đơn hàng: ${orderData.orderNumber}</p>
      <p>Xe: ${orderData.carName}</p>
      <p>Giá: ${orderData.totalAmount} VND</p>
      <p>Tình trạng: ${orderData.status}</p>
      <p>Cảm ơn bạn đã đặt hàng!</p>
    `;

    return this.sendEmail(email, "Xác nhận Đơn hàng - CarShop", html);
  }

  static async sendAppointmentConfirmation(email, appointmentData) {
    const html = `
      <h1>Xác nhận Lịch hẹn</h1>
      <p>Số lịch hẹn: ${appointmentData.appointmentNumber}</p>
      <p>Loại: ${appointmentData.type}</p>
      <p>Ngày: ${appointmentData.appointmentDate}</p>
      <p>Giờ: ${appointmentData.startTime}</p>
      <p>Cảm ơn bạn đã đặt lịch!</p>
    `;

    return this.sendEmail(email, "Xác nhận Lịch hẹn - CarShop", html);
  }

  static async sendPromotionEmail(email, promotionData) {
    const html = `
      <h1>Khuyến mãi Đặc biệt</h1>
      <p>${promotionData.message}</p>
      <p>Mã: ${promotionData.code}</p>
      <p>Giảm: ${promotionData.discount}%</p>
      <p>Hết hạn: ${promotionData.expiryDate}</p>
    `;

    return this.sendEmail(email, "Khuyến mãi - CarShop", html);
  }
}

module.exports = EmailService;
