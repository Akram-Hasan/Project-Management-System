const express = require("express");
const Department = require("../models/Department");
const { authenticateToken, requireAdmin, optionalAuth } = require("../middleware/auth");
const { validatePagination, validateObjectId } = require("../middleware/validation");

const router = express.Router();

// Simple router health check
router.get("/health", (req, res) => {
  res.json({ success: true, message: "Departments route is mounted" });
});

// @route   GET /api/departments
// @desc    List departments with pagination and search
// @access  Public (optional auth)
router.get("/", optionalAuth, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.q) {
      filter.$or = [
        { name: { $regex: req.query.q, $options: "i" } },
        { displayName: { $regex: req.query.q, $options: "i" } },
      ];
    }
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === "true";
    }

    const [items, total] = await Promise.all([
      Department.find(filter).sort({ displayName: 1 }).skip(skip).limit(limit),
      Department.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        departments: items,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit,
        },
      },
    });
  } catch (error) {
    console.error("Get departments error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch departments" });
  }
});

// @route   POST /api/departments
// @desc    Create department
// @access  Private (Admin)
router.post("/", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, displayName, description, isActive } = req.body;

    if (!name || !displayName) {
      return res.status(400).json({ success: false, message: "Name and display name are required" });
    }

    const normalizedName = name.toLowerCase().trim().replace(/\s+/g, "_");
    const exists = await Department.findOne({ name: normalizedName });
    if (exists) {
      return res.status(400).json({ success: false, message: "Department already exists" });
    }

    const department = await Department.create({
      name: normalizedName,
      displayName: displayName.trim(),
      description: description || "",
      isActive: isActive !== undefined ? !!isActive : true,
    });

    res.status(201).json({ success: true, message: "Department created", data: { department } });
  } catch (error) {
    console.error("Create department error:", error);
    res.status(500).json({ success: false, message: "Failed to create department" });
  }
});

// @route   PUT /api/departments/:id
// @desc    Update department
// @access  Private (Admin)
router.put(
  "/:id",
  authenticateToken,
  requireAdmin,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const { displayName, description, isActive } = req.body;
      const update = {};
      if (displayName !== undefined) update.displayName = displayName;
      if (description !== undefined) update.description = description;
      if (isActive !== undefined) update.isActive = !!isActive;

      const department = await Department.findByIdAndUpdate(req.params.id, update, {
        new: true,
        runValidators: true,
      });

      if (!department) {
        return res.status(404).json({ success: false, message: "Department not found" });
      }

      res.json({ success: true, message: "Department updated", data: { department } });
    } catch (error) {
      console.error("Update department error:", error);
      res.status(500).json({ success: false, message: "Failed to update department" });
    }
  }
);

// @route   DELETE /api/departments/:id
// @desc    Delete department
// @access  Private (Admin)
router.delete(
  "/:id",
  authenticateToken,
  requireAdmin,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const department = await Department.findByIdAndDelete(req.params.id);
      if (!department) {
        return res.status(404).json({ success: false, message: "Department not found" });
      }
      res.json({ success: true, message: "Department deleted" });
    } catch (error) {
      console.error("Delete department error:", error);
      res.status(500).json({ success: false, message: "Failed to delete department" });
    }
  }
);

module.exports = router;


