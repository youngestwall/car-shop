import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import { generateUniqueCode } from "../utils/helpers.js";

export const createOrder = async (orderData) => {
  try {
    const orderNumber = generateUniqueCode("ORD");

    const order = await Order.create({
      ...orderData,
      orderNumber,
      remainingAmount: orderData.totalPrice - (orderData.depositAmount || 0),
    });

    return order;
  } catch (error) {
    throw error;
  }
};

export const getOrders = async (filters = {}, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;
    const query = {};

    if (filters.customerId) query.customerId = filters.customerId;
    if (filters.status) query.status = filters.status;
    if (filters.paymentStatus) query.paymentStatus = filters.paymentStatus;
    if (filters.salesStaffId) query.salesStaffId = filters.salesStaffId;

    const orders = await Order.find(query)
      .populate("customerId", "firstName lastName email phone")
      .populate("carId", "brand model year color")
      .populate("payments")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Order.countDocuments(query);

    return {
      data: orders,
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

export const getOrderById = async (orderId) => {
  try {
    const order = await Order.findById(orderId)
      .populate("customerId")
      .populate("carId")
      .populate("salesStaffId", "firstName lastName email")
      .populate("payments");

    if (!order) throw new Error("Order not found");
    return order;
  } catch (error) {
    throw error;
  }
};

export const updateOrderStatus = async (orderId, status, note = "") => {
  try {
    const order = await Order.findById(orderId);
    if (!order) throw new Error("Order not found");

    order.status = status;
    order.trackingHistory.push({
      status,
      timestamp: new Date(),
      note,
    });

    await order.save();
    return order;
  } catch (error) {
    throw error;
  }
};

export const cancelOrder = async (orderId, reason) => {
  try {
    const order = await Order.findById(orderId);
    if (!order) throw new Error("Order not found");

    order.status = "cancelled";
    order.cancellationReason = reason;
    order.cancelledAt = new Date();
    await order.save();

    return order;
  } catch (error) {
    throw error;
  }
};

export const addPaymentToOrder = async (orderId, paymentId) => {
  try {
    const order = await Order.findById(orderId);
    if (!order) throw new Error("Order not found");

    order.payments.push(paymentId);
    await order.save();

    return order;
  } catch (error) {
    throw error;
  }
};

export const updateOrderPaymentStatus = async (orderId) => {
  try {
    const order = await Order.findById(orderId).populate("payments");

    if (!order) throw new Error("Order not found");

    const totalPaid = order.payments
      .filter((p) => p.status === "success")
      .reduce((sum, p) => sum + p.amount, 0);

    if (totalPaid === 0) {
      order.paymentStatus = "pending";
    } else if (totalPaid >= order.totalPrice) {
      order.paymentStatus = "completed";
    } else {
      order.paymentStatus = "partial";
    }

    order.remainingAmount = order.totalPrice - totalPaid;
    await order.save();

    return order;
  } catch (error) {
    throw error;
  }
};

export const getOrdersByCustomer = async (customerId, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;

    const orders = await Order.find({ customerId })
      .populate("carId", "brand model year color price")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Order.countDocuments({ customerId });

    return {
      data: orders,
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

export const getOrdersBySalesStaff = async (salesStaffId, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;

    const orders = await Order.find({ salesStaffId })
      .populate("customerId", "firstName lastName email phone")
      .populate("carId", "brand model year color price")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Order.countDocuments({ salesStaffId });

    return {
      data: orders,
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
