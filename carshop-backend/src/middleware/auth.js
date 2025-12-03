import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const verifyToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No token provided",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid token",
      error: error.message,
    });
  }
};

export const verifyAdmin = (req, res, next) => {
  if (req.userRole !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required",
    });
  }
  next();
};

export const verifyManager = (req, res, next) => {
  if (!["manager", "admin"].includes(req.userRole)) {
    return res.status(403).json({
      success: false,
      message: "Manager access required",
    });
  }
  next();
};

export const verifySalesStaff = (req, res, next) => {
  if (!["sales_staff", "manager", "admin"].includes(req.userRole)) {
    return res.status(403).json({
      success: false,
      message: "Sales staff access required",
    });
  }
  next();
};

export const verifyOwnerOrAdmin = (req, res, next) => {
  const userId = req.params.userId || req.body.userId;
  if (req.userId !== userId && req.userRole !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied",
    });
  }
  next();
};

export const generateToken = (
  userId,
  role,
  expiresIn = process.env.JWT_EXPIRE
) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, { expiresIn });
};

export const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE,
  });
};

export const verifyRefreshToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    return decoded;
  } catch (error) {
    throw new Error("Invalid refresh token");
  }
};
