import express from "express";
import { verifyToken, verifyManager } from "../middleware/auth.js";
import { uploadSingle } from "../middleware/upload.js";
import {
  uploadDocument,
  getDocuments,
  getDocumentById,
  getDocumentsByCustomer,
  verifyDocument,
  rejectDocument,
  updateDocument,
  deleteDocument,
  getDocumentsByOrder,
  getExpiredDocuments,
} from "../services/documentService.js";

const router = express.Router();

// Upload document
router.post("/", verifyToken, uploadSingle, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const documentData = {
      ...req.body,
      fileUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
    };

    const document = await uploadDocument(documentData);

    res.status(201).json({
      success: true,
      message: "Document uploaded successfully",
      data: document,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Get documents
router.get("/", verifyToken, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      customerId,
      orderId,
      documentType,
      status,
    } = req.query;

    const result = await getDocuments(
      { customerId, orderId, documentType, status },
      { page: parseInt(page), limit: parseInt(limit) }
    );

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get documents by customer
router.get("/customer/:customerId", verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const result = await getDocumentsByCustomer(req.params.customerId, {
      page: parseInt(page),
      limit: parseInt(limit),
    });

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get documents by order
router.get("/order/:orderId", verifyToken, async (req, res) => {
  try {
    const documents = await getDocumentsByOrder(req.params.orderId);

    res.json({
      success: true,
      data: documents,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get expired documents
router.get("/expired/list", verifyToken, verifyManager, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const result = await getExpiredDocuments({
      page: parseInt(page),
      limit: parseInt(limit),
    });

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get document by ID
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const document = await getDocumentById(req.params.id);

    res.json({
      success: true,
      data: document,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
});

// Verify document
router.post("/:id/verify", verifyToken, verifyManager, async (req, res) => {
  try {
    const { notes } = req.body;
    const document = await verifyDocument(req.params.id, req.userId, notes);

    res.json({
      success: true,
      message: "Document verified",
      data: document,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Reject document
router.post("/:id/reject", verifyToken, verifyManager, async (req, res) => {
  try {
    const { reason } = req.body;
    const document = await rejectDocument(req.params.id, reason);

    res.json({
      success: true,
      message: "Document rejected",
      data: document,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Update document
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const document = await updateDocument(req.params.id, req.body);

    res.json({
      success: true,
      message: "Document updated",
      data: document,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Delete document
router.delete("/:id", verifyToken, verifyManager, async (req, res) => {
  try {
    const result = await deleteDocument(req.params.id);

    res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
