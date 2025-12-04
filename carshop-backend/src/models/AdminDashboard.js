const mongoose = require("mongoose");

const adminDashboardSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      default: Date.now,
    },
    totalOrders: Number,
    totalRevenue: Number,
    totalUsers: Number,
    totalCars: Number,
    newOrders: Number,
    totalAppointments: Number,
    conversionRate: Number,
    averageOrderValue: Number,
    topSellingCars: [
      {
        car: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Car",
        },
        count: Number,
      },
    ],
    ordersByStatus: {
      pending: Number,
      confirmed: Number,
      processing: Number,
      completed: Number,
      cancelled: Number,
    },
    dailyRevenue: [
      {
        date: Date,
        amount: Number,
      },
    ],
  },
  {
    timestamps: true,
  }
);

adminDashboardSchema.index({ date: -1 });

module.exports = mongoose.model("AdminDashboard", adminDashboardSchema);
