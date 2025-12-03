import Payment from "../models/Payment.js";
import { generateUniqueCode } from "../utils/helpers.js";

export const createPayment = async (paymentData) => {
  try {
    const paymentCode = generateUniqueCode("PAY");

    const payment = await Payment.create({
      ...paymentData,
      paymentCode,
    });

    return payment;
  } catch (error) {
    throw error;
  }
};

export const getPayments = async (filters = {}, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;
    const query = {};

    if (filters.orderId) query.orderId = filters.orderId;
    if (filters.customerId) query.customerId = filters.customerId;
    if (filters.status) query.status = filters.status;
    if (filters.paymentMethod) query.paymentMethod = filters.paymentMethod;

    const payments = await Payment.find(query)
      .populate("orderId", "orderNumber totalPrice")
      .populate("customerId", "firstName lastName email")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Payment.countDocuments(query);

    return {
      data: payments,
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

export const getPaymentById = async (paymentId) => {
  try {
    const payment = await Payment.findById(paymentId)
      .populate("orderId")
      .populate("customerId");

    if (!payment) throw new Error("Payment not found");
    return payment;
  } catch (error) {
    throw error;
  }
};

export const updatePaymentStatus = async (
  paymentId,
  status,
  transactionId = null
) => {
  try {
    const payment = await Payment.findById(paymentId);
    if (!payment) throw new Error("Payment not found");

    payment.status = status;
    if (transactionId) payment.transactionId = transactionId;
    if (status === "success") payment.paymentDate = new Date();

    await payment.save();
    return payment;
  } catch (error) {
    throw error;
  }
};

export const refundPayment = async (paymentId, amount, reason) => {
  try {
    const payment = await Payment.findById(paymentId);
    if (!payment) throw new Error("Payment not found");

    payment.status = "refunded";
    payment.refundAmount = amount;
    payment.refundDate = new Date();
    payment.refundReason = reason;

    await payment.save();
    return payment;
  } catch (error) {
    throw error;
  }
};

export const getPaymentsByCustomer = async (customerId, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;

    const payments = await Payment.find({ customerId })
      .populate("orderId", "orderNumber totalPrice")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Payment.countDocuments({ customerId });

    return {
      data: payments,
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

export const getPaymentsByOrder = async (orderId) => {
  try {
    const payments = await Payment.find({ orderId }).populate(
      "customerId",
      "firstName lastName email"
    );

    return payments;
  } catch (error) {
    throw error;
  }
};

export const getPaymentsSummary = async (filters = {}) => {
  try {
    const matchQuery = {};

    if (filters.startDate || filters.endDate) {
      matchQuery.paymentDate = {};
      if (filters.startDate)
        matchQuery.paymentDate.$gte = new Date(filters.startDate);
      if (filters.endDate)
        matchQuery.paymentDate.$lte = new Date(filters.endDate);
    }

    if (filters.paymentMethod) matchQuery.paymentMethod = filters.paymentMethod;

    const summary = await Payment.aggregate([
      { $match: { ...matchQuery, status: "success" } },
      {
        $group: {
          _id: "$paymentMethod",
          totalAmount: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    const totalRevenue = await Payment.aggregate([
      { $match: { ...matchQuery, status: "success" } },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    return {
      byMethod: summary,
      total: totalRevenue[0]?.total || 0,
    };
  } catch (error) {
    throw error;
  }
};
