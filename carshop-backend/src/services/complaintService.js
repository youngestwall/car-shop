import Complaint from "../models/Complaint.js";
import { generateUniqueCode } from "../utils/helpers.js";

export const createComplaint = async (complaintData) => {
  try {
    const complaintCode = generateUniqueCode("CMP");

    const complaint = await Complaint.create({
      ...complaintData,
      complaintCode,
      status: "open",
    });

    return complaint;
  } catch (error) {
    throw error;
  }
};

export const getComplaints = async (filters = {}, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;
    const query = {};

    if (filters.customerId) query.customerId = filters.customerId;
    if (filters.status) query.status = filters.status;
    if (filters.priority) query.priority = filters.priority;
    if (filters.assignedTo) query.assignedTo = filters.assignedTo;

    const complaints = await Complaint.find(query)
      .populate("customerId", "firstName lastName email phone")
      .populate("orderId", "orderNumber")
      .populate("carId", "brand model year")
      .populate("assignedTo", "firstName lastName email")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Complaint.countDocuments(query);

    return {
      data: complaints,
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

export const getComplaintById = async (complaintId) => {
  try {
    const complaint = await Complaint.findById(complaintId)
      .populate("customerId", "firstName lastName email phone")
      .populate("orderId", "orderNumber")
      .populate("carId", "brand model year")
      .populate("assignedTo", "firstName lastName email")
      .populate("timeline.updatedBy", "firstName lastName email");

    if (!complaint) throw new Error("Complaint not found");
    return complaint;
  } catch (error) {
    throw error;
  }
};

export const updateComplaintStatus = async (
  complaintId,
  status,
  note = "",
  updatedBy
) => {
  try {
    const complaint = await Complaint.findById(complaintId);
    if (!complaint) throw new Error("Complaint not found");

    complaint.status = status;
    complaint.timeline.push({
      status,
      note,
      updatedBy,
      timestamp: new Date(),
    });

    await complaint.save();
    return complaint;
  } catch (error) {
    throw error;
  }
};

export const assignComplaintToStaff = async (complaintId, staffId) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(
      complaintId,
      { assignedTo: staffId },
      { new: true }
    );

    if (!complaint) throw new Error("Complaint not found");
    return complaint;
  } catch (error) {
    throw error;
  }
};

export const resolveComplaint = async (
  complaintId,
  resolution,
  compensation,
  updatedBy
) => {
  try {
    const complaint = await Complaint.findById(complaintId);
    if (!complaint) throw new Error("Complaint not found");

    complaint.status = "resolved";
    complaint.resolution = resolution;
    complaint.resolutionDate = new Date();

    if (compensation) {
      complaint.compensationType = compensation.type;
      complaint.compensationAmount = compensation.amount;
    }

    complaint.timeline.push({
      status: "resolved",
      note: resolution,
      updatedBy,
      timestamp: new Date(),
    });

    await complaint.save();
    return complaint;
  } catch (error) {
    throw error;
  }
};

export const submitComplaintFeedback = async (complaintId, feedback) => {
  try {
    const complaint = await Complaint.findByIdAndUpdate(
      complaintId,
      {
        feedback: {
          ...feedback,
          submittedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!complaint) throw new Error("Complaint not found");
    return complaint;
  } catch (error) {
    throw error;
  }
};

export const getOpenComplaints = async (pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;

    const complaints = await Complaint.find({
      status: { $in: ["open", "in_progress"] },
    })
      .populate("customerId", "firstName lastName email")
      .populate("assignedTo", "firstName lastName")
      .skip(skip)
      .limit(limit)
      .sort({ priority: 1, createdAt: 1 });

    const total = await Complaint.countDocuments({
      status: { $in: ["open", "in_progress"] },
    });

    return {
      data: complaints,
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

export const getComplaintsByCustomer = async (customerId, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;

    const complaints = await Complaint.find({ customerId })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Complaint.countDocuments({ customerId });

    return {
      data: complaints,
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

export const getComplaintStats = async () => {
  try {
    const stats = await Complaint.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const categoryStats = await Complaint.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
    ]);

    return {
      byStatus: stats,
      byCategory: categoryStats,
    };
  } catch (error) {
    throw error;
  }
};
