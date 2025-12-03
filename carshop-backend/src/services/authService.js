import User from "../models/User.js";
import {
  hashPassword,
  comparePassword,
  generateOTP,
} from "../utils/helpers.js";
import { sendOTPEmail, sendPasswordResetEmail } from "../utils/emailService.js";
import { sendOTPSMS } from "../utils/smsService.js";
import { generateToken, generateRefreshToken } from "../middleware/auth.js";

export const registerUser = async (userData) => {
  try {
    const { email, phone, password, firstName, lastName } = userData;

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }],
    });

    if (existingUser) {
      throw new Error("Email or phone already registered");
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password: hashedPassword,
      verified: false,
    });

    // Generate OTP
    const otp = generateOTP(6);
    user.otp = {
      code: otp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    };
    await user.save();

    // Send OTP
    await sendOTPEmail(email, otp);
    await sendOTPSMS(phone, otp);

    return {
      userId: user._id,
      email: user.email,
      phone: user.phone,
      message:
        "User registered successfully. Please verify your email and phone.",
    };
  } catch (error) {
    throw error;
  }
};

export const verifyOTP = async (email, otp) => {
  try {
    const user = await User.findOne({ email });

    if (!user) {
      throw new Error("User not found");
    }

    if (!user.otp || user.otp.code !== otp) {
      throw new Error("Invalid OTP");
    }

    if (new Date() > user.otp.expiresAt) {
      throw new Error("OTP has expired");
    }

    user.verified = true;
    user.otp = undefined;
    await user.save();

    return {
      success: true,
      message: "Email verified successfully",
    };
  } catch (error) {
    throw error;
  }
};

export const loginUser = async (email, password) => {
  try {
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      throw new Error("Invalid email or password");
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      user.loginAttempts += 1;
      if (user.loginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 30 * 60 * 1000);
      }
      await user.save();
      throw new Error("Invalid email or password");
    }

    // Check if user is locked
    if (user.lockUntil && new Date() < user.lockUntil) {
      throw new Error("Account is locked. Please try again later");
    }

    // Reset login attempts
    user.loginAttempts = 0;
    user.lockUntil = null;
    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id.toString(), user.role);
    const refreshToken = generateRefreshToken(user._id.toString());

    return {
      token,
      refreshToken,
      user: {
        id: user._id,
        email: user.email,
        phone: user.phone,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatar: user.avatar,
      },
    };
  } catch (error) {
    throw error;
  }
};

export const requestPasswordReset = async (email) => {
  try {
    const user = await User.findOne({ email });

    if (!user) {
      throw new Error("User not found");
    }

    const resetToken = generateOTP(32);
    user.passwordResetToken = resetToken;
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    await sendPasswordResetEmail(email, resetToken);

    return {
      success: true,
      message: "Password reset link sent to your email",
    };
  } catch (error) {
    throw error;
  }
};

export const resetPassword = async (email, resetToken, newPassword) => {
  try {
    const user = await User.findOne({
      email,
      passwordResetToken: resetToken,
      passwordResetExpires: { $gt: new Date() },
    });

    if (!user) {
      throw new Error("Invalid or expired reset token");
    }

    user.password = await hashPassword(newPassword);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return {
      success: true,
      message: "Password reset successfully",
    };
  } catch (error) {
    throw error;
  }
};

export const getUserById = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) throw new Error("User not found");
    return user;
  } catch (error) {
    throw error;
  }
};

export const updateUserProfile = async (userId, updates) => {
  try {
    const allowedFields = [
      "firstName",
      "lastName",
      "avatar",
      "dateOfBirth",
      "gender",
      "address",
      "preferences",
    ];
    const fieldsToUpdate = {};

    allowedFields.forEach((field) => {
      if (updates[field] !== undefined) {
        fieldsToUpdate[field] = updates[field];
      }
    });

    const user = await User.findByIdAndUpdate(userId, fieldsToUpdate, {
      new: true,
      runValidators: true,
    });

    return user;
  } catch (error) {
    throw error;
  }
};

export const enableTwoFactorAuth = async (userId) => {
  try {
    const user = await User.findById(userId);
    user.twoFactorEnabled = true;
    user.twoFactorSecret = generateOTP(32);
    await user.save();

    return {
      secret: user.twoFactorSecret,
      message: "Two-factor authentication enabled",
    };
  } catch (error) {
    throw error;
  }
};

export const disableTwoFactorAuth = async (userId) => {
  try {
    const user = await User.findById(userId);
    user.twoFactorEnabled = false;
    user.twoFactorSecret = undefined;
    await user.save();

    return {
      success: true,
      message: "Two-factor authentication disabled",
    };
  } catch (error) {
    throw error;
  }
};
