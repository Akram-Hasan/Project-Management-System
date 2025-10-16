const { body, param, query, validationResult } = require("express-validator");

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
        value: error.value,
      })),
    });
  }

  next();
};

// User validation rules
const validateUserRegistration = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),

  body("email")
    .isEmail()
    .withMessage("Please provide a valid email")
    .customSanitizer((value) => value.toLowerCase().trim()),

  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "Password must contain at least one lowercase letter, one uppercase letter, and one number"
    ),

  body("role")
    .optional()
    .isIn([
      "admin",
      "project_manager",
      "team_lead",
      "developer",
      "designer",
      "tester",
    ])
    .withMessage("Invalid role"),

  body("department")
    .optional()
    .isIn(["development", "design", "testing", "management", "hr", "marketing"])
    .withMessage("Invalid department"),

  handleValidationErrors,
];

const validateUserLogin = [
  body("email")
    .isEmail()
    .withMessage("Please provide a valid email")
    .customSanitizer((value) => value.toLowerCase().trim()),

  body("password").notEmpty().withMessage("Password is required"),

  handleValidationErrors,
];

// Project validation rules
const validateProject = [
  body("name")
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Project name must be between 3 and 100 characters"),

  body("description")
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage("Description must be between 10 and 1000 characters"),

  body("startDate")
    .isISO8601()
    .withMessage("Please provide a valid start date"),

  body("endDate")
    .isISO8601()
    .withMessage("Please provide a valid end date")
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.startDate)) {
        throw new Error("End date must be after start date");
      }
      return true;
    }),

  body("priority")
    .optional()
    .isIn(["low", "medium", "high", "critical"])
    .withMessage("Invalid priority"),

  body("status")
    .optional()
    .isIn(["planning", "active", "on_hold", "completed", "cancelled"])
    .withMessage("Invalid status"),

  body("budget")
    .optional()
    .isNumeric()
    .isFloat({ min: 0 })
    .withMessage("Budget must be a positive number"),

  handleValidationErrors,
];

// Task validation rules
const validateTask = [
  body("title")
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage("Task title must be between 3 and 200 characters"),

  body("description")
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Description cannot exceed 2000 characters"),

  body("priority")
    .optional()
    .isIn(["low", "medium", "high", "critical"])
    .withMessage("Invalid priority"),

  body("status")
    .optional()
    .isIn(["todo", "in_progress", "review", "testing", "completed"])
    .withMessage("Invalid status"),

  body("dueDate")
    .optional()
    .isISO8601()
    .withMessage("Please provide a valid due date"),

  body("estimatedHours")
    .optional()
    .isNumeric()
    .isFloat({ min: 0 })
    .withMessage("Estimated hours must be a positive number"),

  body("project").isMongoId().withMessage("Invalid project ID"),

  handleValidationErrors,
];

// Team validation rules
const validateTeam = [
  body("name")
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Team name must be between 3 and 100 characters"),

  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),

  body("department")
    .isIn(["development", "design", "testing", "management", "hr", "marketing"])
    .withMessage("Invalid department"),

  body("teamLead").isMongoId().withMessage("Invalid team lead ID"),

  handleValidationErrors,
];

// MongoDB ObjectId validation
const validateObjectId = (paramName) => [
  param(paramName).isMongoId().withMessage(`Invalid ${paramName}`),

  handleValidationErrors,
];

// Pagination validation
const validatePagination = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),

  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  validateUserRegistration,
  validateUserLogin,
  validateProject,
  validateTask,
  validateTeam,
  validateObjectId,
  validatePagination,
};
