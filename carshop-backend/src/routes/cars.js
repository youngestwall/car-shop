import express from "express";
import {
  verifyToken,
  verifyManager,
  verifySalesStaff,
  verifyAdmin,
} from "../middleware/auth.js";
import {
  uploadCarImages,
  uploadCarVideos,
  uploadSingle,
} from "../middleware/upload.js";
import {
  createCar,
  getCars,
  getCarById,
  updateCar,
  deleteCar,
  addCarImages,
  addCarVideos,
  likeCar,
  searchCars,
} from "../services/carService.js";
import { validateAddCar, handleValidationErrors } from "../validators/index.js";

const router = express.Router();

// Get all cars
router.get("/", async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      brand,
      model,
      year,
      status,
      fuelType,
      minPrice,
      maxPrice,
      search,
    } = req.query;

    const result = await getCars(
      { brand, model, year, status, fuelType, minPrice, maxPrice, search },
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

// Search cars
router.post("/search", async (req, res) => {
  try {
    const result = await searchCars(req.body);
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

// Get car by ID
router.get("/:id", async (req, res) => {
  try {
    const car = await getCarById(req.params.id);
    res.json({
      success: true,
      data: car,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
});

// Create car
router.post(
  "/",
  verifyToken,
  verifySalesStaff,
  validateAddCar,
  handleValidationErrors,
  async (req, res) => {
    try {
      const car = await createCar(req.body, req.userId);
      res.status(201).json({
        success: true,
        message: "Car added successfully",
        data: car,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// Update car
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const car = await updateCar(req.params.id, req.body, req.userId);
    res.json({
      success: true,
      message: "Car updated successfully",
      data: car,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Delete car
router.delete("/:id", verifyToken, verifyManager, async (req, res) => {
  try {
    const result = await deleteCar(req.params.id, req.userId);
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

// Upload images
router.post("/:id/images", verifyToken, uploadCarImages, async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No images uploaded",
      });
    }

    const imageUrls = req.files.map((file) => `/uploads/${file.filename}`);
    const car = await addCarImages(req.params.id, imageUrls);

    res.json({
      success: true,
      message: "Images added successfully",
      data: car,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Upload videos
router.post("/:id/videos", verifyToken, uploadCarVideos, async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No videos uploaded",
      });
    }

    const videoUrls = req.files.map((file) => `/uploads/${file.filename}`);
    const car = await addCarVideos(req.params.id, videoUrls);

    res.json({
      success: true,
      message: "Videos added successfully",
      data: car,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Like/Unlike car
router.post("/:id/like", verifyToken, async (req, res) => {
  try {
    const car = await likeCar(req.params.id, req.userId);
    res.json({
      success: true,
      message: "Like toggled successfully",
      data: car,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
