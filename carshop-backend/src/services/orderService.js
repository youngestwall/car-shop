const Order = require("../models/Order");
const { ORDER_STATUS, PAYMENT_STATUS } = require("../constants");
const crypto = require("crypto");

class OrderService {
  static generateOrderNumber() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `ORD-${timestamp}-${random}`;
  }

  static async createOrder(orderData, userId) {
    try {
      orderData.user = userId;
      orderData.orderNumber = this.generateOrderNumber();
      orderData.status = ORDER_STATUS.PENDING;
      orderData.paymentStatus = PAYMENT_STATUS.PENDING;

      const order = new Order(orderData);
      await order.save();

      return order.populate("user car");
    } catch (error) {
      throw error;
    }
  }

  static async getOrderById(id) {
    try {
      const order = await Order.findById(id)
        .populate("user", "firstName lastName email phone")
        .populate("car", "make model year salePrice");

      if (!order) {
        throw new Error("Order not found");
      }

      return order;
    } catch (error) {
      throw error;
    }
  }

  static async getOrderByNumber(orderNumber) {
    try {
      const order = await Order.findOne({ orderNumber })
        .populate("user")
        .populate("car");

      if (!order) {
        throw new Error("Order not found");
      }

      return order;
    } catch (error) {
      throw error;
    }
  }

  static async getUserOrders(userId, options = {}) {
    try {
      const { page = 1, limit = 10, status } = options;
      const skip = (page - 1) * limit;

      const query = { user: userId };
      if (status) query.status = status;

      const orders = await Order.find(query)
        .sort("-createdAt")
        .skip(skip)
        .limit(limit)
        .populate("car", "make model year");

      const total = await Order.countDocuments(query);

      return {
        data: orders,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw error;
    }
  }

  static async updateOrderStatus(id, status) {
    try {
      const updateData = { status };

      if (status === ORDER_STATUS.CONFIRMED) {
        updateData.confirmedAt = new Date();
      } else if (status === ORDER_STATUS.PROCESSING) {
        updateData.processedAt = new Date();
      } else if (status === ORDER_STATUS.COMPLETED) {
        updateData.completedAt = new Date();
      } else if (status === ORDER_STATUS.CANCELLED) {
        updateData.cancelledAt = new Date();
      }

      const order = await Order.findByIdAndUpdate(id, updateData, {
        new: true,
      });

      if (!order) {
        throw new Error("Order not found");
      }

      return order;
    } catch (error) {
      throw error;
    }
  }

  static async updatePaymentStatus(id, paymentStatus, transactionId) {
    try {
      const updateData = { paymentStatus, transactionId };

      if (paymentStatus === PAYMENT_STATUS.COMPLETED) {
        updateData.fullPaymentDate = new Date();
      }

      const order = await Order.findByIdAndUpdate(id, updateData, {
        new: true,
      });

      if (!order) {
        throw new Error("Order not found");
      }

      return order;
    } catch (error) {
      throw error;
    }
  }

  static async cancelOrder(id, reason) {
    try {
      const order = await Order.findByIdAndUpdate(
        id,
        {
          status: ORDER_STATUS.CANCELLED,
          paymentStatus: PAYMENT_STATUS.REFUNDED,
          cancelledAt: new Date(),
          cancellationReason: reason,
        },
        { new: true }
      );

      if (!order) {
        throw new Error("Order not found");
      }

      return order;
    } catch (error) {
      throw error;
    }
  }

  static async getAllOrders(filters = {}, options = {}) {
    try {
      const {
        page = 1,
        limit = 20,
        sort = "-createdAt",
        status,
        paymentStatus,
      } = {
        ...filters,
        ...options,
      };

      const query = {};
      if (status) query.status = status;
      if (paymentStatus) query.paymentStatus = paymentStatus;

      const skip = (page - 1) * limit;

      const orders = await Order.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate("user", "firstName lastName email")
        .populate("car", "make model year");

      const total = await Order.countDocuments(query);

      return {
        data: orders,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw error;
    }
  }

  static async getOrderStats() {
    try {
      const stats = await Order.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            totalAmount: { $sum: "$totalAmount" },
          },
        },
      ]);

      return stats;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = OrderService;
