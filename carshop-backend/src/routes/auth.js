import express from "express";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";
import { loginLimiter } from "../middleware/rateLimiter.js";
import {
  registerUser,
  verifyOTP,
  loginUser,
  requestPasswordReset,
  resetPassword,
  getUserById,
  updateUserProfile,
  enableTwoFactorAuth,
  disableTwoFactorAuth,
} from "../services/authService.js";
import {
  validateRegister,
  validateLogin,
  handleValidationErrors,
  validateUpdateProfile,
} from "../validators/index.js";

const router = express.Router();

// Register
router.post(
  "/register",
  validateRegister,
  handleValidationErrors,
  async (req, res) => {
    try {
      const result = await registerUser(req.body);
      res.status(201).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Verify OTP
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    const result = await verifyOTP(email, otp);
    res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Login
router.post(
  "/login",
  loginLimiter,
  validateLogin,
  handleValidationErrors,
  async (req, res) => {
    try {
      const { email, password } = req.body;
      const result = await loginUser(email, password);
      res.json({
        success: true,
        message: "Login successful",
        data: result,
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Request Password Reset
router.post("/request-password-reset", async (req, res) => {
  try {
    const { email } = req.body;
    const result = await requestPasswordReset(email);
    res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Reset Password
router.post("/reset-password", async (req, res) => {
  try {
    const { email, resetToken, newPassword } = req.body;
    const result = await resetPassword(email, resetToken, newPassword);
    res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Get Current User
router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await getUserById(req.userId);
    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
});

// Update Profile
router.put(
  "/profile",
  verifyToken,
  validateUpdateProfile,
  handleValidationErrors,
  async (req, res) => {
    try {
      const user = await updateUserProfile(req.userId, req.body);
      res.json({
        success: true,
        message: "Profile updated successfully",
        data: user,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Enable 2FA
router.post("/2fa/enable", verifyToken, async (req, res) => {
  try {
    const result = await enableTwoFactorAuth(req.userId);
    res.json({
      success: true,
      message: result.message,
      data: { secret: result.secret },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Disable 2FA
router.post("/2fa/disable", verifyToken, async (req, res) => {
  try {
    const result = await disableTwoFactorAuth(req.userId);
    res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
