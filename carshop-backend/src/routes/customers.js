import express from "express";
import { verifyToken, verifyManager } from "../middleware/auth.js";
import {
  createCustomerProfile,
  getCustomerProfile,
  updateCustomerProfile,
  addInterestedCar,
  removeInterestedCar,
  addCustomerNote,
  assignSalesStaff,
  updateInterestLevel,
  getCustomersByInterestLevel,
  getCustomersBySalesStaff,
} from "../services/customerService.js";

const router = express.Router();

// Create customer profile
router.post("/profile", verifyToken, async (req, res) => {
  try {
    const profile = await createCustomerProfile(req.userId);

    res.status(201).json({
      success: true,
      message: "Customer profile created",
      data: profile,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Get customer profile
router.get("/profile", verifyToken, async (req, res) => {
  try {
    const profile = await getCustomerProfile(req.userId);

    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
});

// Update customer profile
router.put("/profile", verifyToken, async (req, res) => {
  try {
    const profile = await updateCustomerProfile(req.userId, req.body);

    res.json({
      success: true,
      message: "Profile updated",
      data: profile,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Add interested car
router.post("/interested-cars/:carId", verifyToken, async (req, res) => {
  try {
    const profile = await addInterestedCar(req.userId, req.params.carId);

    res.json({
      success: true,
      message: "Car added to interested list",
      data: profile,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Remove interested car
router.delete("/interested-cars/:carId", verifyToken, async (req, res) => {
  try {
    const profile = await removeInterestedCar(req.userId, req.params.carId);

    res.json({
      success: true,
      message: "Car removed from interested list",
      data: profile,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Add customer note
router.post(
  "/:customerId/notes",
  verifyToken,
  verifyManager,
  async (req, res) => {
    try {
      const { content } = req.body;
      const profile = await addCustomerNote(
        req.params.customerId,
        content,
        req.userId
      );

      res.json({
        success: true,
        message: "Note added",
        data: profile,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Assign sales staff
router.post(
  "/:customerId/assign-staff",
  verifyToken,
  verifyManager,
  async (req, res) => {
    try {
      const { salesStaffId } = req.body;
      const profile = await assignSalesStaff(
        req.params.customerId,
        salesStaffId
      );

      res.json({
        success: true,
        message: "Sales staff assigned",
        data: profile,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Update interest level
router.patch(
  "/:customerId/interest-level",
  verifyToken,
  verifyManager,
  async (req, res) => {
    try {
      const { level } = req.body;
      const profile = await updateInterestLevel(req.params.customerId, level);

      res.json({
        success: true,
        message: "Interest level updated",
        data: profile,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Get customers by interest level
router.get("/level/:level", verifyToken, verifyManager, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const result = await getCustomersByInterestLevel(req.params.level, {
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

// Get customers by sales staff
router.get(
  "/staff/:salesStaffId",
  verifyToken,
  verifyManager,
  async (req, res) => {
    try {
      const { page = 1, limit = 10 } = req.query;

      const result = await getCustomersBySalesStaff(req.params.salesStaffId, {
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
  }
);

export default router;
