const express = require("express");
const router = express.Router();
const { authenticateToken } = require("../middleware/auth");
const { Favorite, Contact, Cart } = require("../models/Favorite");

// ===== FAVORITES =====

// Add to favorites
router.post("/favorites", authenticateToken, async (req, res) => {
  try {
    const { carId } = req.body;

    if (!carId) {
      return res.status(400).json({
        success: false,
        message: "Car ID required",
      });
    }

    const favorite = new Favorite({
      user: req.user._id,
      car: carId,
    });

    await favorite.save();

    res.status(201).json({
      success: true,
      message: "Added to favorites",
      data: favorite,
    });
  } catch (error) {
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Already in favorites",
      });
    }

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Get user favorites
router.get("/favorites", authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const favorites = await Favorite.find({ user: req.user._id })
      .populate("car")
      .sort("-createdAt")
      .skip(skip)
      .limit(limit);

    const total = await Favorite.countDocuments({ user: req.user._id });

    res.json({
      success: true,
      data: favorites,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Remove from favorites
router.delete("/favorites/:carId", authenticateToken, async (req, res) => {
  try {
    const result = await Favorite.findOneAndDelete({
      user: req.user._id,
      car: req.params.carId,
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Favorite not found",
      });
    }

    res.json({
      success: true,
      message: "Removed from favorites",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// ===== SHOPPING CART =====

// Add to cart
router.post("/cart", authenticateToken, async (req, res) => {
  try {
    const { carId, quantity = 1, carPrice } = req.body;

    if (!carId) {
      return res.status(400).json({
        success: false,
        message: "Car ID required",
      });
    }

    let cartItem = await Cart.findOne({
      user: req.user._id,
      car: carId,
    });

    if (cartItem) {
      cartItem.quantity += quantity;
      await cartItem.save();
    } else {
      cartItem = new Cart({
        user: req.user._id,
        car: carId,
        quantity,
        carPrice,
      });
      await cartItem.save();
    }

    res.status(201).json({
      success: true,
      message: "Added to cart",
      data: cartItem,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Get cart
router.get("/cart", authenticateToken, async (req, res) => {
  try {
    const cartItems = await Cart.find({ user: req.user._id })
      .populate("car")
      .sort("-createdAt");

    const total = cartItems.reduce(
      (sum, item) => sum + item.carPrice * item.quantity,
      0
    );

    res.json({
      success: true,
      data: cartItems,
      summary: {
        total,
        items: cartItems.length,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Update cart item
router.patch("/cart/:carId", authenticateToken, async (req, res) => {
  try {
    const { quantity, notes } = req.body;

    const cartItem = await Cart.findOneAndUpdate(
      {
        user: req.user._id,
        car: req.params.carId,
      },
      { quantity, notes },
      { new: true }
    ).populate("car");

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    res.json({
      success: true,
      message: "Cart item updated",
      data: cartItem,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Remove from cart
router.delete("/cart/:carId", authenticateToken, async (req, res) => {
  try {
    const result = await Cart.findOneAndDelete({
      user: req.user._id,
      car: req.params.carId,
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    res.json({
      success: true,
      message: "Removed from cart",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Clear cart
router.delete("/cart", authenticateToken, async (req, res) => {
  try {
    await Cart.deleteMany({ user: req.user._id });

    res.json({
      success: true,
      message: "Cart cleared",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// ===== CONTACT & INQUIRIES =====

// Submit contact form
router.post("/contact", async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    const contact = new Contact({
      name,
      email,
      phone,
      subject,
      message,
    });

    await contact.save();

    res.status(201).json({
      success: true,
      message: "Contact form submitted",
      data: contact,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Get contacts (Admin only)
router.get("/contacts", authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (status) query.status = status;

    const contacts = await Contact.find(query)
      .sort("-createdAt")
      .skip(skip)
      .limit(limit);

    const total = await Contact.countDocuments(query);

    res.json({
      success: true,
      data: contacts,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
