import User from "../models/User.js";
import Car from "../models/Car.js";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import Appointment from "../models/Appointment.js";
import Review from "../models/Review.js";
import Complaint from "../models/Complaint.js";
import Notification from "../models/Notification.js";

/**
 * Admin Service - Quản lý người dùng, hệ thống, thống kê
 */

// ============== USER MANAGEMENT ==============

export const getAllUsers = async (filters = {}, pagination = {}) => {
  try {
    const page = pagination.page || 1;
    const limit = pagination.limit || 20;
    const skip = (page - 1) * limit;

    let query = {};
    if (filters.role) query.role = filters.role;
    if (filters.status) query.isActive = filters.status === "active";
    if (filters.searchTerm) {
      query.$or = [
        { email: new RegExp(filters.searchTerm, "i") },
        { fullName: new RegExp(filters.searchTerm, "i") },
        { phone: new RegExp(filters.searchTerm, "i") },
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select("-password -otp -resetToken")
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    return {
      data: users,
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

export const getUserById = async (userId) => {
  try {
    const user = await User.findById(userId).select(
      "-password -otp -resetToken"
    );
    if (!user) throw new Error("User not found");
    return user;
  } catch (error) {
    throw error;
  }
};

export const updateUserRole = async (userId, newRole) => {
  try {
    const validRoles = ["customer", "sales_staff", "manager", "admin"];
    if (!validRoles.includes(newRole)) {
      throw new Error("Invalid role");
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role: newRole },
      { new: true }
    ).select("-password -otp -resetToken");

    if (!user) throw new Error("User not found");
    return user;
  } catch (error) {
    throw error;
  }
};

export const updateUserStatus = async (userId, isActive) => {
  try {
    const user = await User.findByIdAndUpdate(
      userId,
      { isActive },
      { new: true }
    ).select("-password -otp -resetToken");

    if (!user) throw new Error("User not found");
    return user;
  } catch (error) {
    throw error;
  }
};

export const deleteUser = async (userId) => {
  try {
    const user = await User.findByIdAndDelete(userId);
    if (!user) throw new Error("User not found");
    return { message: "User deleted successfully" };
  } catch (error) {
    throw error;
  }
};

export const getUsersByRole = async (role, pagination = {}) => {
  try {
    const page = pagination.page || 1;
    const limit = pagination.limit || 20;
    const skip = (page - 1) * limit;

    const total = await User.countDocuments({ role });
    const users = await User.find({ role })
      .select("-password -otp -resetToken")
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    return {
      data: users,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  } catch (error) {
    throw error;
  }
};

// ============== SYSTEM STATISTICS ==============

export const getDashboardStats = async () => {
  try {
    const [
      totalUsers,
      totalSalesStaff,
      totalManagers,
      totalCars,
      totalOrders,
      totalPayments,
      totalAppointments,
      totalReviews,
      totalComplaints,
      activeUsers,
      pendingOrders,
      completedOrders,
      totalRevenue,
      pendingComplaints,
      resolvedComplaints,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "sales_staff" }),
      User.countDocuments({ role: "manager" }),
      Car.countDocuments(),
      Order.countDocuments(),
      Payment.countDocuments(),
      Appointment.countDocuments(),
      Review.countDocuments(),
      Complaint.countDocuments(),
      User.countDocuments({ isActive: true }),
      Order.countDocuments({ status: "pending" }),
      Order.countDocuments({ status: "completed" }),
      Payment.aggregate([
        { $match: { status: "completed" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Complaint.countDocuments({ status: { $in: ["open", "in_progress"] } }),
      Complaint.countDocuments({ status: "resolved" }),
    ]);

    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        salesStaff: totalSalesStaff,
        managers: totalManagers,
      },
      cars: {
        total: totalCars,
      },
      orders: {
        total: totalOrders,
        pending: pendingOrders,
        completed: completedOrders,
      },
      payments: {
        total: totalPayments,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
      appointments: {
        total: totalAppointments,
      },
      reviews: {
        total: totalReviews,
      },
      complaints: {
        total: totalComplaints,
        pending: pendingComplaints,
        resolved: resolvedComplaints,
      },
    };
  } catch (error) {
    throw error;
  }
};

export const getRevenueStats = async (dateRange = {}) => {
  try {
    const { startDate, endDate } = dateRange;
    const query = { status: "completed" };

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const revenueByDate = await Payment.aggregate([
      { $match: query },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          amount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const revenueByGateway = await Payment.aggregate([
      { $match: query },
      {
        $group: {
          _id: "$gateway",
          amount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    const totalRevenue = revenueByDate.reduce(
      (sum, item) => sum + item.amount,
      0
    );

    return {
      byDate: revenueByDate,
      byGateway: revenueByGateway,
      total: totalRevenue,
    };
  } catch (error) {
    throw error;
  }
};

export const getSalesStaffPerformance = async (pagination = {}) => {
  try {
    const page = pagination.page || 1;
    const limit = pagination.limit || 20;
    const skip = (page - 1) * limit;

    const performance = await Order.aggregate([
      {
        $group: {
          _id: "$salesStaffId",
          totalOrders: { $sum: 1 },
          completedOrders: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
          },
          totalRevenue: { $sum: "$totalPrice" },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "staff",
        },
      },
      { $unwind: "$staff" },
      {
        $project: {
          staffId: "$_id",
          staffName: "$staff.fullName",
          staffEmail: "$staff.email",
          totalOrders: 1,
          completedOrders: 1,
          totalRevenue: 1,
          conversionRate: {
            $cond: [
              { $eq: ["$totalOrders", 0] },
              0,
              { $divide: ["$completedOrders", "$totalOrders"] },
            ],
          },
          _id: 0,
        },
      },
      { $sort: { totalRevenue: -1 } },
      { $skip: skip },
      { $limit: limit },
    ]);

    const total = await User.countDocuments({ role: "sales_staff" });

    return {
      data: performance,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  } catch (error) {
    throw error;
  }
};

// ============== ORDER MANAGEMENT ==============

export const getOrderAnalytics = async (dateRange = {}) => {
  try {
    const { startDate, endDate } = dateRange;
    const query = {};

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const ordersByStatus = await Order.aggregate([
      { $match: query },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const ordersByDate = await Order.aggregate([
      { $match: query },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return {
      byStatus: ordersByStatus,
      byDate: ordersByDate,
    };
  } catch (error) {
    throw error;
  }
};

// ============== COMPLAINT ANALYTICS ==============

export const getComplaintAnalytics = async (dateRange = {}) => {
  try {
    const { startDate, endDate } = dateRange;
    const query = {};

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const complaintsByStatus = await Complaint.aggregate([
      { $match: query },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const complaintsByPriority = await Complaint.aggregate([
      { $match: query },
      { $group: { _id: "$priority", count: { $sum: 1 } } },
    ]);

    const avgResolutionTime = await Complaint.aggregate([
      {
        $match: {
          ...query,
          status: "resolved",
          resolvedAt: { $exists: true },
        },
      },
      {
        $group: {
          _id: null,
          avgTime: {
            $avg: {
              $subtract: ["$resolvedAt", "$createdAt"],
            },
          },
        },
      },
    ]);

    return {
      byStatus: complaintsByStatus,
      byPriority: complaintsByPriority,
      avgResolutionTime: avgResolutionTime[0]?.avgTime || 0,
    };
  } catch (error) {
    throw error;
  }
};

// ============== SYSTEM LOGS & AUDIT ==============

export const getSystemLogs = async (pagination = {}) => {
  try {
    const page = pagination.page || 1;
    const limit = pagination.limit || 50;
    const skip = (page - 1) * limit;

    // Đọc từ file logs
    const fs = await import("fs").then((m) => m.promises);
    const logsPath = "./logs";

    try {
      const files = await fs.readdir(logsPath);
      const logFiles = files.filter((f) => f.endsWith(".log"));

      return {
        logFiles,
        message: "Check logs folder for detailed logs",
      };
    } catch (err) {
      return { message: "Logs not available" };
    }
  } catch (error) {
    throw error;
  }
};

// ============== SYSTEM MAINTENANCE ==============

export const getSystemHealth = async () => {
  try {
    return {
      status: "healthy",
      timestamp: new Date(),
      database: "connected",
      uptime: process.uptime(),
    };
  } catch (error) {
    throw error;
  }
};

export const sendSystemNotification = async (
  title,
  message,
  targetRole = null
) => {
  try {
    let users;
    if (targetRole) {
      users = await User.find({ role: targetRole });
    } else {
      users = await User.find();
    }

    const notifications = users.map((user) => ({
      userId: user._id,
      type: "system",
      title,
      message,
      read: false,
      createdAt: new Date(),
    }));

    await Notification.insertMany(notifications);

    return { message: "Notifications sent", count: notifications.length };
  } catch (error) {
    throw error;
  }
};
