import express from "express";
import { verifyToken, verifyManager } from "../middleware/auth.js";
import {
  getNotifications,
  getUnreadNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  archiveNotification,
} from "../services/notificationService.js";

const router = express.Router();

// Get notifications
router.get("/", verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const result = await getNotifications(req.userId, {
      page: parseInt(page),
      limit: parseInt(limit),
    });

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get unread notifications
router.get("/unread", verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const result = await getUnreadNotifications(req.userId, {
      page: parseInt(page),
      limit: parseInt(limit),
    });

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Mark notification as read
router.post("/:id/read", verifyToken, async (req, res) => {
  try {
    const notification = await markNotificationAsRead(req.params.id);

    res.json({
      success: true,
      message: "Notification marked as read",
      data: notification,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Mark all as read
router.post("/read-all", verifyToken, async (req, res) => {
  try {
    const result = await markAllNotificationsAsRead(req.userId);

    res.json({
      success: true,
      message: "All notifications marked as read",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Archive notification
router.post("/:id/archive", verifyToken, async (req, res) => {
  try {
    const notification = await archiveNotification(req.params.id);

    res.json({
      success: true,
      message: "Notification archived",
      data: notification,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Delete notification
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const result = await deleteNotification(req.params.id);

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
