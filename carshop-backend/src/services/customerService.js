import Customer from "../models/Customer.js";
import User from "../models/User.js";

export const createCustomerProfile = async (userId) => {
  try {
    // Check if customer profile already exists
    const existingCustomer = await Customer.findOne({ userId });
    if (existingCustomer) throw new Error("Customer profile already exists");

    const user = await User.findById(userId);
    if (!user) throw new Error("User not found");

    const customer = await Customer.create({
      userId,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
    });

    return customer;
  } catch (error) {
    throw error;
  }
};

export const getCustomerProfile = async (userId) => {
  try {
    const customer = await Customer.findOne({ userId })
      .populate("userId", "firstName lastName email phone avatar")
      .populate("interestedCars.carId", "brand model year price")
      .populate("assignedSalesStaff", "firstName lastName email phone")
      .populate(
        "previousPurchases.orderId",
        "orderNumber totalPrice createdAt"
      );

    if (!customer) throw new Error("Customer profile not found");
    return customer;
  } catch (error) {
    throw error;
  }
};

export const updateCustomerProfile = async (userId, updates) => {
  try {
    const allowedFields = [
      "company",
      "jobTitle",
      "industry",
      "websiteUrl",
      "customerType",
      "source",
      "budgetRange",
      "preferredBrands",
      "preferredFuelTypes",
      "preferredColors",
      "purchaseTimeline",
      "communicationPreference",
    ];

    const fieldsToUpdate = {};
    allowedFields.forEach((field) => {
      if (updates[field] !== undefined) {
        fieldsToUpdate[field] = updates[field];
      }
    });

    const customer = await Customer.findOneAndUpdate(
      { userId },
      fieldsToUpdate,
      { new: true, runValidators: true }
    );

    if (!customer) throw new Error("Customer profile not found");
    return customer;
  } catch (error) {
    throw error;
  }
};

export const addInterestedCar = async (userId, carId) => {
  try {
    const customer = await Customer.findOne({ userId });
    if (!customer) throw new Error("Customer profile not found");

    const isAlreadyInterested = customer.interestedCars.some(
      (car) => car.carId.toString() === carId
    );

    if (!isAlreadyInterested) {
      customer.interestedCars.push({
        carId,
        addedAt: new Date(),
      });
      await customer.save();
    }

    return customer;
  } catch (error) {
    throw error;
  }
};

export const removeInterestedCar = async (userId, carId) => {
  try {
    const customer = await Customer.findOne({ userId });
    if (!customer) throw new Error("Customer profile not found");

    customer.interestedCars = customer.interestedCars.filter(
      (car) => car.carId.toString() !== carId
    );
    await customer.save();

    return customer;
  } catch (error) {
    throw error;
  }
};

export const addCustomerNote = async (userId, content, addedBy) => {
  try {
    const customer = await Customer.findOne({ userId });
    if (!customer) throw new Error("Customer profile not found");

    customer.notes.push({
      content,
      addedBy,
      addedAt: new Date(),
    });

    await customer.save();
    return customer;
  } catch (error) {
    throw error;
  }
};

export const assignSalesStaff = async (customerId, salesStaffId) => {
  try {
    const customer = await Customer.findByIdAndUpdate(
      customerId,
      { assignedSalesStaff: salesStaffId },
      { new: true }
    );

    if (!customer) throw new Error("Customer not found");
    return customer;
  } catch (error) {
    throw error;
  }
};

export const updateInterestLevel = async (customerId, level) => {
  try {
    const validLevels = ["hot", "warm", "cold"];
    if (!validLevels.includes(level)) throw new Error("Invalid interest level");

    const customer = await Customer.findByIdAndUpdate(
      customerId,
      { interestLevel: level },
      { new: true }
    );

    if (!customer) throw new Error("Customer not found");
    return customer;
  } catch (error) {
    throw error;
  }
};

export const getCustomersByInterestLevel = async (level, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;

    const customers = await Customer.find({ interestLevel: level })
      .populate("userId", "firstName lastName email phone")
      .populate("assignedSalesStaff", "firstName lastName email")
      .skip(skip)
      .limit(limit)
      .sort({ updatedAt: -1 });

    const total = await Customer.countDocuments({ interestLevel: level });

    return {
      data: customers,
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

export const getCustomersBySalesStaff = async (
  salesStaffId,
  pagination = {}
) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;

    const customers = await Customer.find({ assignedSalesStaff: salesStaffId })
      .populate("userId", "firstName lastName email phone")
      .populate("interestedCars.carId", "brand model year price")
      .skip(skip)
      .limit(limit)
      .sort({ updatedAt: -1 });

    const total = await Customer.countDocuments({
      assignedSalesStaff: salesStaffId,
    });

    return {
      data: customers,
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
