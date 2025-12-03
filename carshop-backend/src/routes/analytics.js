import express from "express";
import * as analyticsService from "../services/analyticsService.js";
import { verifyManager } from "../middleware/auth.js";
import errorHandler from "../middleware/errorHandler.js";

const router = express.Router();

/**
 * @route GET /api/analytics/revenue/monthly/:year
 * @access Manager+
 * @description Lấy doanh thu theo tháng
 */
router.get("/revenue/monthly/:year", verifyManager, async (req, res) => {
  try {
    const revenue = await analyticsService.getMonthlyRevenue(
      parseInt(req.params.year)
    );
    res.status(200).json({ success: true, data: revenue });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/revenue/daily
 * @access Manager+
 * @description Lấy doanh thu theo ngày
 * @query startDate, endDate
 */
router.get("/revenue/daily", verifyManager, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "startDate and endDate are required",
      });
    }
    const revenue = await analyticsService.getDailyRevenue(startDate, endDate);
    res.status(200).json({ success: true, data: revenue });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/revenue/gateway
 * @access Manager+
 * @description Lấy doanh thu theo gateway thanh toán
 * @query startDate, endDate
 */
router.get("/revenue/gateway", verifyManager, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "startDate and endDate are required",
      });
    }
    const revenue = await analyticsService.getRevenueByPaymentGateway(
      startDate,
      endDate
    );
    res.status(200).json({ success: true, data: revenue });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/sales/top-cars
 * @access Manager+
 * @description Lấy xe bán chạy nhất
 * @query limit (default: 10)
 */
router.get("/sales/top-cars", verifyManager, async (req, res) => {
  try {
    const limit = req.query.limit || 10;
    const cars = await analyticsService.getTopSellingCars(limit);
    res.status(200).json({ success: true, data: cars });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/sales/conversion-rate
 * @access Manager+
 * @description Lấy tỷ lệ chuyển đổi
 * @query startDate, endDate
 */
router.get("/sales/conversion-rate", verifyManager, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "startDate and endDate are required",
      });
    }
    const rate = await analyticsService.getSalesConversionRate(
      startDate,
      endDate
    );
    res.status(200).json({ success: true, data: rate });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/customers/segmentation
 * @access Manager+
 * @description Lấy phân khúc khách hàng
 */
router.get("/customers/segmentation", verifyManager, async (req, res) => {
  try {
    const segmentation = await analyticsService.getCustomerSegmentation();
    res.status(200).json({ success: true, data: segmentation });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/customers/top
 * @access Manager+
 * @description Lấy khách hàng hàng đầu
 * @query limit (default: 10)
 */
router.get("/customers/top", verifyManager, async (req, res) => {
  try {
    const limit = req.query.limit || 10;
    const customers = await analyticsService.getTopCustomers(limit);
    res.status(200).json({ success: true, data: customers });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/customers/new-trend
 * @access Manager+
 * @description Lấy xu hướng khách hàng mới
 * @query startDate, endDate
 */
router.get("/customers/new-trend", verifyManager, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "startDate and endDate are required",
      });
    }
    const trend = await analyticsService.getNewCustomerTrend(
      startDate,
      endDate
    );
    res.status(200).json({ success: true, data: trend });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/products/stats
 * @access Manager+
 * @description Lấy thống kê sản phẩm
 */
router.get("/products/stats", verifyManager, async (req, res) => {
  try {
    const stats = await analyticsService.getCarStats();
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/products/inventory
 * @access Manager+
 * @description Lấy trạng thái kho
 */
router.get("/products/inventory", verifyManager, async (req, res) => {
  try {
    const inventory = await analyticsService.getCarInventoryStatus();
    res.status(200).json({ success: true, data: inventory });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/products/most-viewed
 * @access Manager+
 * @description Lấy xe được xem nhiều nhất
 * @query limit (default: 10)
 */
router.get("/products/most-viewed", verifyManager, async (req, res) => {
  try {
    const limit = req.query.limit || 10;
    const cars = await analyticsService.getMostViewedCars(limit);
    res.status(200).json({ success: true, data: cars });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/ratings/average
 * @access Manager+
 * @description Lấy đánh giá trung bình
 */
router.get("/ratings/average", verifyManager, async (req, res) => {
  try {
    const avgRating = await analyticsService.getAverageRating();
    res.status(200).json({ success: true, data: avgRating });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/ratings/distribution
 * @access Manager+
 * @description Lấy phân bố đánh giá
 */
router.get("/ratings/distribution", verifyManager, async (req, res) => {
  try {
    const distribution = await analyticsService.getRatingDistribution();
    res.status(200).json({ success: true, data: distribution });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/ratings/top-cars
 * @access Manager+
 * @description Lấy xe có đánh giá cao nhất
 * @query limit (default: 10)
 */
router.get("/ratings/top-cars", verifyManager, async (req, res) => {
  try {
    const limit = req.query.limit || 10;
    const cars = await analyticsService.getTopRatedCars(limit);
    res.status(200).json({ success: true, data: cars });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/staff/:staffId
 * @access Manager+
 * @description Lấy hiệu suất nhân viên
 * @query startDate, endDate
 */
router.get("/staff/:staffId", verifyManager, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "startDate and endDate are required",
      });
    }
    const productivity = await analyticsService.getStaffProductivity(
      req.params.staffId,
      startDate,
      endDate
    );
    res.status(200).json({ success: true, data: productivity });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

/**
 * @route GET /api/analytics/report
 * @access Manager+
 * @description Lấy báo cáo phân tích đầy đủ
 * @query startDate, endDate
 */
router.get("/report", verifyManager, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "startDate and endDate are required",
      });
    }
    const report = await analyticsService.getFullAnalyticsReport(
      startDate,
      endDate
    );
    res.status(200).json({ success: true, data: report });
  } catch (error) {
    errorHandler(error, req, res);
  }
});

export default router;
