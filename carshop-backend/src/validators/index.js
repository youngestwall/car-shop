import { body, param, query, validationResult } from "express-validator";

export const validateRegister = [
  body("firstName").trim().notEmpty().withMessage("First name is required"),
  body("lastName").trim().notEmpty().withMessage("Last name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("phone").trim().notEmpty().withMessage("Phone number is required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/[a-z]/)
    .withMessage("Password must contain lowercase letters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain uppercase letters")
    .matches(/[0-9]/)
    .withMessage("Password must contain numbers"),
];

export const validateLogin = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

export const validateAddCar = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("brand").trim().notEmpty().withMessage("Brand is required"),
  body("model").trim().notEmpty().withMessage("Model is required"),
  body("year")
    .isInt({ min: 1900, max: new Date().getFullYear() })
    .withMessage("Valid year is required"),
  body("color").trim().notEmpty().withMessage("Color is required"),
  body("fuelType")
    .isIn(["petrol", "diesel", "electric", "hybrid", "lpg"])
    .withMessage("Invalid fuel type"),
  body("transmission")
    .isIn(["manual", "automatic"])
    .withMessage("Invalid transmission type"),
  body("price").isFloat({ min: 0 }).withMessage("Valid price is required"),
];

export const validateCreateOrder = [
  body("carId").isMongoId().withMessage("Valid car ID is required"),
  body("customerId").isMongoId().withMessage("Valid customer ID is required"),
  body("totalPrice")
    .isFloat({ min: 0 })
    .withMessage("Valid total price is required"),
  body("paymentMethod")
    .isIn([
      "cash",
      "bank_transfer",
      "credit_card",
      "vnpay",
      "momo",
      "installment",
    ])
    .withMessage("Invalid payment method"),
];

export const validateCreateAppointment = [
  body("customerId").isMongoId().withMessage("Valid customer ID is required"),
  body("carId").isMongoId().withMessage("Valid car ID is required"),
  body("appointmentType")
    .isIn(["view_car", "test_drive", "consultation", "inspection"])
    .withMessage("Invalid appointment type"),
  body("appointmentDate")
    .isISO8601()
    .withMessage("Valid appointment date is required"),
];

export const validateAddArticle = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("content").trim().notEmpty().withMessage("Content is required"),
  body("summary").trim().notEmpty().withMessage("Summary is required"),
  body("category")
    .isIn(["news", "promotion", "review", "guide", "tips", "event"])
    .withMessage("Invalid category"),
];

export const validateAddReview = [
  body("carId").isMongoId().withMessage("Valid car ID is required"),
  body("customerId").isMongoId().withMessage("Valid customer ID is required"),
  body("rating")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be between 1 and 5"),
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("content").trim().notEmpty().withMessage("Content is required"),
];

export const validateUpdateProfile = [
  body("firstName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("First name cannot be empty"),
  body("lastName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Last name cannot be empty"),
  body("email").optional().isEmail().withMessage("Valid email is required"),
  body("phone")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Phone cannot be empty"),
];

export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation errors",
      errors: errors.array().map((err) => ({
        field: err.param,
        message: err.msg,
      })),
    });
  }
  next();
};
