import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import Car from "../models/Car.js";
import User from "../models/User.js";
import Review from "../models/Review.js";

/**
 * Analytics Service - Phân tích dữ liệu kinh doanh
 */

// ============== REVENUE ANALYTICS ==============

export const getMonthlyRevenue = async (year) => {
  try {
    const monthlyRevenue = await Payment.aggregate([
      {
        $match: {
          status: "completed",
          createdAt: {
            $gte: new Date(year, 0, 1),
            $lt: new Date(year + 1, 0, 1),
          },
        },
      },
      {
        $group: {
          _id: { $month: "$createdAt" },
          amount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return monthlyRevenue;
  } catch (error) {
    throw error;
  }
};

export const getDailyRevenue = async (startDate, endDate) => {
  try {
    const dailyRevenue = await Payment.aggregate([
      {
        $match: {
          status: "completed",
          createdAt: {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
          },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          amount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return dailyRevenue;
  } catch (error) {
    throw error;
  }
};

export const getRevenueByPaymentGateway = async (startDate, endDate) => {
  try {
    const revenueByGateway = await Payment.aggregate([
      {
        $match: {
          status: "completed",
          createdAt: {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
          },
        },
      },
      {
        $group: {
          _id: "$gateway",
          amount: { $sum: "$amount" },
          count: { $sum: 1 },
          avgAmount: { $avg: "$amount" },
        },
      },
      { $sort: { amount: -1 } },
    ]);

    return revenueByGateway;
  } catch (error) {
    throw error;
  }
};

// ============== SALES ANALYTICS ==============

export const getTopSellingCars = async (limit = 10) => {
  try {
    const topCars = await Order.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: "$carId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: "cars",
          localField: "_id",
          foreignField: "_id",
          as: "car",
        },
      },
      { $unwind: "$car" },
      {
        $project: {
          carId: "$_id",
          carName: "$car.name",
          brand: "$car.brand",
          model: "$car.model",
          sales: "$count",
          _id: 0,
        },
      },
    ]);

    return topCars;
  } catch (error) {
    throw error;
  }
};

export const getSalesConversionRate = async (startDate, endDate) => {
  try {
    const totalViews = await Car.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
          },
        },
      },
      { $group: { _id: null, totalViews: { $sum: "$viewCount" } } },
    ]);

    const totalSales = await Order.countDocuments({
      status: "completed",
      createdAt: {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      },
    });

    const conversionRate = totalViews[0]?.totalViews
      ? ((totalSales / totalViews[0].totalViews) * 100).toFixed(2)
      : 0;

    return {
      totalViews: totalViews[0]?.totalViews || 0,
      totalSales,
      conversionRate: `${conversionRate}%`,
    };
  } catch (error) {
    throw error;
  }
};

// ============== CUSTOMER ANALYTICS ==============

export const getCustomerSegmentation = async () => {
  try {
    const segmentation = await Order.aggregate([
      {
        $group: {
          _id: "$customerId",
          totalSpent: { $sum: "$totalPrice" },
          orderCount: { $sum: 1 },
          lastOrderDate: { $max: "$createdAt" },
        },
      },
      {
        $bucket: {
          groupBy: "$totalSpent",
          boundaries: [0, 10000000, 50000000, 100000000, 500000000],
          default: "500000000+",
          output: {
            count: { $sum: 1 },
            customers: { $push: "$_id" },
          },
        },
      },
    ]);

    return segmentation;
  } catch (error) {
    throw error;
  }
};

export const getTopCustomers = async (limit = 10) => {
  try {
    const topCustomers = await Order.aggregate([
      {
        $group: {
          _id: "$customerId",
          totalSpent: { $sum: "$totalPrice" },
          orderCount: { $sum: 1 },
        },
      },
      { $sort: { totalSpent: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "customer",
        },
      },
      { $unwind: "$customer" },
      {
        $project: {
          customerId: "$_id",
          name: "$customer.fullName",
          email: "$customer.email",
          phone: "$customer.phone",
          totalSpent: 1,
          orderCount: 1,
          _id: 0,
        },
      },
    ]);

    return topCustomers;
  } catch (error) {
    throw error;
  }
};

export const getNewCustomerTrend = async (startDate, endDate) => {
  try {
    const trend = await User.aggregate([
      {
        $match: {
          role: "customer",
          createdAt: {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
          },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return trend;
  } catch (error) {
    throw error;
  }
};

// ============== PRODUCT ANALYTICS ==============

export const getCarStats = async () => {
  try {
    const stats = await Car.aggregate([
      {
        $group: {
          _id: "$brand",
          count: { $sum: 1 },
          avgPrice: { $avg: "$price" },
          totalViews: { $sum: "$viewCount" },
          totalLikes: { $sum: "$likeCount" },
        },
      },
      { $sort: { count: -1 } },
    ]);

    return stats;
  } catch (error) {
    throw error;
  }
};

export const getCarInventoryStatus = async () => {
  try {
    const inventoryStatus = await Car.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    return inventoryStatus;
  } catch (error) {
    throw error;
  }
};

export const getMostViewedCars = async (limit = 10) => {
  try {
    const mostViewed = await Car.find()
      .sort({ viewCount: -1 })
      .limit(limit)
      .select("_id name brand model price viewCount likeCount");

    return mostViewed;
  } catch (error) {
    throw error;
  }
};

// ============== RATING & REVIEW ANALYTICS ==============

export const getAverageRating = async () => {
  try {
    const avgRating = await Review.aggregate([
      { $match: { isApproved: true } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    return avgRating[0] || { avgRating: 0, totalReviews: 0 };
  } catch (error) {
    throw error;
  }
};

export const getRatingDistribution = async () => {
  try {
    const distribution = await Review.aggregate([
      { $match: { isApproved: true } },
      {
        $group: {
          _id: "$rating",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
    ]);

    return distribution;
  } catch (error) {
    throw error;
  }
};

export const getTopRatedCars = async (limit = 10) => {
  try {
    const topRated = await Review.aggregate([
      { $match: { isApproved: true } },
      {
        $group: {
          _id: "$carId",
          avgRating: { $avg: "$rating" },
          reviewCount: { $sum: 1 },
        },
      },
      { $sort: { avgRating: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: "cars",
          localField: "_id",
          foreignField: "_id",
          as: "car",
        },
      },
      { $unwind: "$car" },
      {
        $project: {
          carId: "$_id",
          carName: "$car.name",
          brand: "$car.brand",
          model: "$car.model",
          avgRating: { $round: ["$avgRating", 2] },
          reviewCount: 1,
          _id: 0,
        },
      },
    ]);

    return topRated;
  } catch (error) {
    throw error;
  }
};

// ============== STAFF PERFORMANCE ==============

export const getStaffProductivity = async (staffId, startDate, endDate) => {
  try {
    const productivity = await Order.aggregate([
      {
        $match: {
          salesStaffId: staffId,
          createdAt: {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
          },
        },
      },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          completedOrders: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
          },
          totalRevenue: { $sum: "$totalPrice" },
          avgOrderValue: { $avg: "$totalPrice" },
        },
      },
    ]);

    return (
      productivity[0] || {
        totalOrders: 0,
        completedOrders: 0,
        totalRevenue: 0,
        avgOrderValue: 0,
      }
    );
  } catch (error) {
    throw error;
  }
};

// ============== EXPORT ANALYTICS ==============

export const getFullAnalyticsReport = async (startDate, endDate) => {
  try {
    const [
      monthlyRevenue,
      dailyRevenue,
      topCars,
      topCustomers,
      carStats,
      avgRating,
      conversionRate,
    ] = await Promise.all([
      getMonthlyRevenue(new Date(startDate).getFullYear()),
      getDailyRevenue(startDate, endDate),
      getTopSellingCars(5),
      getTopCustomers(5),
      getCarStats(),
      getAverageRating(),
      getSalesConversionRate(startDate, endDate),
    ]);

    return {
      period: { startDate, endDate },
      revenue: {
        monthly: monthlyRevenue,
        daily: dailyRevenue,
      },
      sales: {
        topCars,
        conversionRate,
      },
      customers: {
        topCustomers,
      },
      products: {
        carStats,
      },
      ratings: {
        avgRating: avgRating.avgRating,
        totalReviews: avgRating.totalReviews,
      },
    };
  } catch (error) {
    throw error;
  }
};
