// User Roles
const USER_ROLES = {
  ADMIN: "admin",
  STAFF: "staff",
  USER: "user",
};

// User Status
const USER_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  BLOCKED: "blocked",
  PENDING: "pending",
};

// Car Status
const CAR_STATUS = {
  NEW: "new",
  USED: "used",
};

// Car INVENTORY Status
const INVENTORY_STATUS = {
  IN_STOCK: "in_stock",
  SOLD: "sold",
  RESERVED: "reserved",
  DAMAGED: "damaged",
};

// Order Status
const ORDER_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PROCESSING: "processing",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
};

// Payment Status
const PAYMENT_STATUS = {
  PENDING: "pending",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
  REFUNDED: "refunded",
};

// Payment Method
const PAYMENT_METHOD = {
  VNPAY: "vnpay",
  MOMO: "momo",
  STRIPE: "stripe",
  BANK_TRANSFER: "bank_transfer",
  CASH: "cash",
};

// Appointment Status
const APPOINTMENT_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  NO_SHOW: "no_show",
};

// Appointment Type
const APPOINTMENT_TYPE = {
  TEST_DRIVE: "test_drive",
  VIEWING: "viewing",
  CONSULTATION: "consultation",
};

// Notification Type
const NOTIFICATION_TYPE = {
  ORDER: "order",
  APPOINTMENT: "appointment",
  PROMOTION: "promotion",
  REMINDER: "reminder",
  PRICE_DROP: "price_drop",
  NEW_CAR: "new_car",
};

// Review Status
const REVIEW_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
};

// Blog Post Status
const POST_STATUS = {
  DRAFT: "draft",
  PUBLISHED: "published",
  ARCHIVED: "archived",
};

module.exports = {
  USER_ROLES,
  USER_STATUS,
  CAR_STATUS,
  INVENTORY_STATUS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHOD,
  APPOINTMENT_STATUS,
  APPOINTMENT_TYPE,
  NOTIFICATION_TYPE,
  REVIEW_STATUS,
  POST_STATUS,
};
