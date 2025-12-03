import express from "express";
import * as adminService from "../services/adminService.js";
import { verifyAdmin, verifyManager } from "../middleware/auth.js";
import errorHandler from "../middleware/errorHandler.js";

const router = express.Router();

// ============== USER MANAGEMENT ==============

/**
 * @route GET /api/admin/users
 * @access Admin only
 * @description Lấy danh sách tất cả người dùng
 * @query page, limit, role, status, searchTerm
 */
router.get("/users", verifyAdmin, async (req, res) => {
  try {
    const result = await adminService.getAllUsers(req.query, {
      page: req.query.page,
      limit: req.query.limit,
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/admin/users/:userId
 * @access Admin only
 * @description Lấy chi tiết người dùng
 */
router.get("/users/:userId", verifyAdmin, async (req, res) => {
  try {
    const user = await adminService.getUserById(req.params.userId);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route PUT /api/admin/users/:userId/role
 * @access Admin only
 * @description Cập nhật vai trò người dùng
 * @body { role: 'customer' | 'sales_staff' | 'manager' | 'admin' }
 */
router.put("/users/:userId/role", verifyAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    if (!role) {
      return res
        .status(400)
        .json({ success: false, message: "Role is required" });
    }
    const user = await adminService.updateUserRole(req.params.userId, role);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route PUT /api/admin/users/:userId/status
 * @access Admin only
 * @description Cập nhật trạng thái người dùng
 * @body { isActive: boolean }
 */
router.put("/users/:userId/status", verifyAdmin, async (req, res) => {
  try {
    const { isActive } = req.body;
    if (typeof isActive !== "boolean") {
      return res
        .status(400)
        .json({ success: false, message: "isActive must be boolean" });
    }
    const user = await adminService.updateUserStatus(
      req.params.userId,
      isActive
    );
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route DELETE /api/admin/users/:userId
 * @access Admin only
 * @description Xóa người dùng
 */
router.delete("/users/:userId", verifyAdmin, async (req, res) => {
  try {
    const result = await adminService.deleteUser(req.params.userId);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/admin/users/role/:role
 * @access Admin only
 * @description Lấy người dùng theo vai trò
 */
router.get("/users/role/:role", verifyAdmin, async (req, res) => {
  try {
    const result = await adminService.getUsersByRole(req.params.role, {
      page: req.query.page,
      limit: req.query.limit,
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

// ============== DASHBOARD & STATISTICS ==============

/**
 * @route GET /api/admin/dashboard
 * @access Admin only
 * @description Lấy thông tin dashboard
 */
router.get("/dashboard", verifyAdmin, async (req, res) => {
  try {
    const stats = await adminService.getDashboardStats();
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/admin/revenue
 * @access Manager+
 * @description Lấy thống kê doanh thu
 * @query startDate, endDate
 */
router.get("/revenue", verifyManager, async (req, res) => {
  try {
    const stats = await adminService.getRevenueStats({
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    });
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/admin/sales-performance
 * @access Manager+
 * @description Lấy hiệu suất nhân viên bán hàng
 * @query page, limit
 */
router.get("/sales-performance", verifyManager, async (req, res) => {
  try {
    const result = await adminService.getSalesStaffPerformance({
      page: req.query.page,
      limit: req.query.limit,
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/admin/orders/analytics
 * @access Manager+
 * @description Lấy phân tích đơn hàng
 * @query startDate, endDate
 */
router.get("/orders/analytics", verifyManager, async (req, res) => {
  try {
    const analytics = await adminService.getOrderAnalytics({
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    });
    res.status(200).json({ success: true, data: analytics });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/admin/complaints/analytics
 * @access Manager+
 * @description Lấy phân tích khiếu nại
 * @query startDate, endDate
 */
router.get("/complaints/analytics", verifyManager, async (req, res) => {
  try {
    const analytics = await adminService.getComplaintAnalytics({
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    });
    res.status(200).json({ success: true, data: analytics });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

// ============== SYSTEM ==============

/**
 * @route GET /api/admin/health
 * @access Public
 * @description Kiểm tra sức khỏe hệ thống
 */
router.get("/health", async (req, res) => {
  try {
    const health = await adminService.getSystemHealth();
    res.status(200).json({ success: true, data: health });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/admin/logs
 * @access Admin only
 * @description Lấy logs hệ thống
 */
router.get("/logs", verifyAdmin, async (req, res) => {
  try {
    const logs = await adminService.getSystemLogs({
      page: req.query.page,
      limit: req.query.limit,
    });
    res.status(200).json({ success: true, data: logs });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route POST /api/admin/notification/system
 * @access Admin only
 * @description Gửi thông báo hệ thống
 * @body { title, message, targetRole? }
 */
router.post("/notification/system", verifyAdmin, async (req, res) => {
  try {
    const { title, message, targetRole } = req.body;
    if (!title || !message) {
      return res
        .status(400)
        .json({ success: false, message: "Title and message are required" });
    }
    const result = await adminService.sendSystemNotification(
      title,
      message,
      targetRole
    );
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

export default router;
