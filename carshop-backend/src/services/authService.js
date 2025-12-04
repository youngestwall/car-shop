const jwt = require("jsonwebtoken");
const User = require("../models/User");
const EmailService = require("./emailService");
const crypto = require("crypto");

class AuthService {
  static generateToken(userId, expiresIn = process.env.JWT_EXPIRE) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn });
  }

  static generateRefreshToken(
    userId,
    expiresIn = process.env.REFRESH_TOKEN_EXPIRE
  ) {
    return jwt.sign({ id: userId }, process.env.REFRESH_TOKEN_SECRET, {
      expiresIn,
    });
  }

  static generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  static generateVerificationToken() {
    return crypto.randomBytes(32).toString("hex");
  }

  static async registerUser(userData) {
    try {
      const user = new User(userData);

      // Generate verification token
      const verificationToken = this.generateVerificationToken();
      user.emailVerificationToken = verificationToken;
      user.emailVerificationExpires = new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ); // 24 hours

      await user.save();

      // Send verification email
      try {
        await EmailService.sendVerificationEmail(user.email, verificationToken);
      } catch (emailError) {
        console.error("Error sending verification email:", emailError);
        // Don't fail registration if email fails
      }

      return user;
    } catch (error) {
      throw error;
    }
  }

  static async loginUser(email, password) {
    try {
      const user = await User.findOne({ email }).select("+password");

      if (!user) {
        throw new Error("Invalid email or password");
      }

      // Check if account is locked
      if (user.isLocked()) {
        throw new Error("Account is locked. Please try again later.");
      }

      // Compare password
      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        await user.incLoginAttempts();
        throw new Error("Invalid email or password");
      }

      // Reset login attempts
      if (user.loginAttempts > 0) {
        await user.resetLoginAttempts();
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      return user;
    } catch (error) {
      throw error;
    }
  }

  static async sendOTP(email) {
    try {
      const user = await User.findOne({ email });

      if (!user) {
        throw new Error("User not found");
      }

      const otp = this.generateOTP();
      const otpExpires = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

      user.otpCode = otp;
      user.otpExpires = otpExpires;
      user.otpAttempts = 0;

      await user.save();

      // Send OTP via email
      await EmailService.sendOTPEmail(email, otp);

      return {
        message: "OTP sent to email",
      };
    } catch (error) {
      throw error;
    }
  }

  static async verifyOTP(email, otp) {
    try {
      const user = await User.findOne({ email });

      if (!user) {
        throw new Error("User not found");
      }

      if (!user.otpCode || user.otpExpires < new Date()) {
        throw new Error("OTP expired");
      }

      if (user.otpAttempts >= 3) {
        throw new Error("Too many OTP attempts");
      }

      if (user.otpCode !== otp) {
        user.otpAttempts += 1;
        await user.save();
        throw new Error("Invalid OTP");
      }

      // OTP verified
      user.phoneVerified = true;
      user.otpCode = null;
      user.otpExpires = null;
      user.otpAttempts = 0;

      await user.save();

      return {
        message: "OTP verified successfully",
      };
    } catch (error) {
      throw error;
    }
  }

  static async verifyEmail(token) {
    try {
      const user = await User.findOne({
        emailVerificationToken: token,
        emailVerificationExpires: { $gt: new Date() },
      });

      if (!user) {
        throw new Error("Invalid or expired verification token");
      }

      user.emailVerified = true;
      user.status = "active";
      user.emailVerificationToken = null;
      user.emailVerificationExpires = null;

      await user.save();

      return {
        message: "Email verified successfully",
      };
    } catch (error) {
      throw error;
    }
  }

  static async refreshToken(refreshToken) {
    try {
      const decoded = jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET
      );
      const user = await User.findById(decoded.id);

      if (!user) {
        throw new Error("User not found");
      }

      const newAccessToken = this.generateToken(user._id);

      return {
        accessToken: newAccessToken,
      };
    } catch (error) {
      throw error;
    }
  }

  static async resetPassword(email, newPassword) {
    try {
      const user = await User.findOne({ email });

      if (!user) {
        throw new Error("User not found");
      }

      user.password = newPassword;
      await user.save();

      return {
        message: "Password reset successfully",
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = AuthService;
