import Document from "../models/Document.js";
import { generateUniqueCode } from "../utils/helpers.js";

export const uploadDocument = async (documentData) => {
  try {
    const documentCode = generateUniqueCode("DOC");

    const document = await Document.create({
      ...documentData,
      documentCode,
      status: "pending_verification",
    });

    return document;
  } catch (error) {
    throw error;
  }
};

export const getDocuments = async (filters = {}, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;
    const query = {};

    if (filters.customerId) query.customerId = filters.customerId;
    if (filters.orderId) query.orderId = filters.orderId;
    if (filters.documentType) query.documentType = filters.documentType;
    if (filters.status) query.status = filters.status;

    const documents = await Document.find(query)
      .populate("customerId", "firstName lastName email")
      .populate("orderId", "orderNumber")
      .populate("verifiedBy", "firstName lastName")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Document.countDocuments(query);

    return {
      data: documents,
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

export const getDocumentById = async (documentId) => {
  try {
    const document = await Document.findById(documentId)
      .populate("customerId", "firstName lastName email phone")
      .populate("orderId", "orderNumber")
      .populate("verifiedBy", "firstName lastName");

    if (!document) throw new Error("Document not found");
    return document;
  } catch (error) {
    throw error;
  }
};

export const getDocumentsByCustomer = async (customerId, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;

    const documents = await Document.find({ customerId })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Document.countDocuments({ customerId });

    return {
      data: documents,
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

export const verifyDocument = async (documentId, verifiedBy, notes = "") => {
  try {
    const document = await Document.findByIdAndUpdate(
      documentId,
      {
        status: "valid",
        verifiedBy,
        verificationDate: new Date(),
        notes,
      },
      { new: true }
    );

    if (!document) throw new Error("Document not found");
    return document;
  } catch (error) {
    throw error;
  }
};

export const rejectDocument = async (documentId, reason) => {
  try {
    const document = await Document.findByIdAndUpdate(
      documentId,
      {
        status: "expired",
        notes: reason,
      },
      { new: true }
    );

    if (!document) throw new Error("Document not found");
    return document;
  } catch (error) {
    throw error;
  }
};

export const updateDocument = async (documentId, updates) => {
  try {
    const allowedFields = [
      "fileName",
      "fileUrl",
      "documentDate",
      "expiryDate",
      "documentNumber",
      "issuedBy",
      "notes",
      "metadata",
    ];

    const fieldsToUpdate = {};
    allowedFields.forEach((field) => {
      if (updates[field] !== undefined) {
        fieldsToUpdate[field] = updates[field];
      }
    });

    const document = await Document.findByIdAndUpdate(
      documentId,
      fieldsToUpdate,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!document) throw new Error("Document not found");
    return document;
  } catch (error) {
    throw error;
  }
};

export const deleteDocument = async (documentId) => {
  try {
    await Document.findByIdAndDelete(documentId);
    return { success: true, message: "Document deleted successfully" };
  } catch (error) {
    throw error;
  }
};

export const getDocumentsByOrder = async (orderId) => {
  try {
    const documents = await Document.find({ orderId })
      .populate("customerId", "firstName lastName")
      .sort({ createdAt: -1 });

    return documents;
  } catch (error) {
    throw error;
  }
};

export const getExpiredDocuments = async (pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;

    const documents = await Document.find({
      expiryDate: { $lt: new Date() },
      status: "valid",
    })
      .populate("customerId", "firstName lastName email")
      .skip(skip)
      .limit(limit)
      .sort({ expiryDate: 1 });

    const total = await Document.countDocuments({
      expiryDate: { $lt: new Date() },
      status: "valid",
    });

    return {
      data: documents,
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
