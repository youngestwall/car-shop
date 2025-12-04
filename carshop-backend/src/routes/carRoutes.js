const express = require("express");
const router = express.Router();
const { authenticateToken, authorize } = require("../middleware/auth");
const CarService = require("../services/carService");
const { USER_ROLES } = require("../constants");
const Car = require("../models/Car");

// Get all cars
router.get("/", async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      make,
      model,
      year,
      minPrice,
      maxPrice,
      fuelType,
      bodyType,
      transmission,
      search,
    } = req.query;

    const result = await CarService.getAllCars(
      {
        make,
        model,
        year,
        minPrice,
        maxPrice,
        fuelType,
        bodyType,
        transmission,
        search,
      },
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

// Get featured cars
router.get("/featured", async (req, res) => {
  try {
    const cars = await CarService.getFeaturedCars();

    res.json({
      success: true,
      data: cars,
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
    const car = await CarService.getCarById(req.params.id);

    res.json({
      success: true,
      data: car,
    });
  } catch (error) {
    if (error.message === "Car not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Create car (Admin/Staff only)
router.post(
  "/",
  authenticateToken,
  authorize(USER_ROLES.ADMIN, USER_ROLES.STAFF),
  async (req, res) => {
    try {
      const car = await CarService.createCar(req.body, req.user._id);

      res.status(201).json({
        success: true,
        message: "Car created successfully",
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

// Update car (Admin/Staff only)
router.put(
  "/:id",
  authenticateToken,
  authorize(USER_ROLES.ADMIN, USER_ROLES.STAFF),
  async (req, res) => {
    try {
      const car = await CarService.updateCar(
        req.params.id,
        req.body,
        req.user._id
      );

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
  }
);

// Delete car (Admin only)
router.delete(
  "/:id",
  authenticateToken,
  authorize(USER_ROLES.ADMIN),
  async (req, res) => {
    try {
      const car = await CarService.deleteCar(req.params.id);

      res.json({
        success: true,
        message: "Car deleted successfully",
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

// Search cars
router.get("/search/:term", async (req, res) => {
  try {
    const cars = await CarService.searchCars(req.params.term);

    res.json({
      success: true,
      data: cars,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
