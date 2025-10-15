const express = require("express");
const User = require("../models/User");
const {
  authenticateToken,
  requireAdmin,
  requireManager,
} = require("../middleware/auth");
const {
  validatePagination,
  validateObjectId,
} = require("../middleware/validation");

const router = express.Router();

// @route   GET /api/users
// @desc    Get all users with pagination and filtering
// @access  Private (Admin/Manager)
router.get(
  "/",
  authenticateToken,
  requireManager,
  validatePagination,
  async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      // Build filter object
      const filter = {};
      if (req.query.role) filter.role = req.query.role;
      if (req.query.department) filter.department = req.query.department;
      if (req.query.isActive !== undefined)
        filter.isActive = req.query.isActive === "true";
      if (req.query.search) {
        filter.$or = [
          { name: { $regex: req.query.search, $options: "i" } },
          { email: { $regex: req.query.search, $options: "i" } },
          { designation: { $regex: req.query.search, $options: "i" } },
        ];
      }

      const users = await User.find(filter)
        .select("-password")
        .populate("projects", "name status")
        .populate("teams", "name department")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await User.countDocuments(filter);

      res.json({
        success: true,
        data: {
          users,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit,
          },
        },
      });
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch users",
      });
    }
  }
);

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private
router.get(
  "/:id",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const user = await User.findById(req.params.id)
        .select("-password")
        .populate("projects", "name status priority startDate endDate")
        .populate("teams", "name department teamLead");

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      // Check if user can view this profile
      if (
        req.user._id.toString() !== req.params.id &&
        !["admin", "project_manager"].includes(req.user.role)
      ) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      res.json({
        success: true,
        data: { user },
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch user",
      });
    }
  }
);

// @route   PUT /api/users/:id
// @desc    Update user (Admin only)
// @access  Private (Admin)
router.put(
  "/:id",
  authenticateToken,
  requireAdmin,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const {
        name,
        email,
        role,
        department,
        phone,
        designation,
        skills,
        isActive,
      } = req.body;

      // Check if email is already taken by another user
      if (email) {
        const existingUser = await User.findOne({
          email,
          _id: { $ne: req.params.id },
        });

        if (existingUser) {
          return res.status(400).json({
            success: false,
            message: "Email is already taken",
          });
        }
      }

      const updateData = {};
      if (name) updateData.name = name;
      if (email) updateData.email = email;
      if (role) updateData.role = role;
      if (department) updateData.department = department;
      if (phone) updateData.phone = phone;
      if (designation) updateData.designation = designation;
      if (skills) updateData.skills = skills;
      if (isActive !== undefined) updateData.isActive = isActive;

      const user = await User.findByIdAndUpdate(req.params.id, updateData, {
        new: true,
        runValidators: true,
      }).select("-password");

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      res.json({
        success: true,
        message: "User updated successfully",
        data: { user },
      });
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update user",
      });
    }
  }
);

// @route   DELETE /api/users/:id
// @desc    Delete user (Admin only)
// @access  Private (Admin)
router.delete(
  "/:id",
  authenticateToken,
  requireAdmin,
  validateObjectId("id"),
  async (req, res) => {
    try {
      // Prevent admin from deleting themselves
      if (req.user._id.toString() === req.params.id) {
        return res.status(400).json({
          success: false,
          message: "Cannot delete your own account",
        });
      }

      const user = await User.findByIdAndDelete(req.params.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      res.json({
        success: true,
        message: "User deleted successfully",
      });
    } catch (error) {
      console.error("Delete user error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete user",
      });
    }
  }
);

// @route   GET /api/users/stats/overview
// @desc    Get user statistics
// @access  Private (Admin/Manager)
router.get(
  "/stats/overview",
  authenticateToken,
  requireManager,
  async (req, res) => {
    try {
      const totalUsers = await User.countDocuments();
      const activeUsers = await User.countDocuments({ isActive: true });
      const inactiveUsers = totalUsers - activeUsers;

      // Users by role
      const usersByRole = await User.aggregate([
        { $group: { _id: "$role", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]);

      // Users by department
      const usersByDepartment = await User.aggregate([
        { $group: { _id: "$department", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]);

      // Recent registrations (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const recentRegistrations = await User.countDocuments({
        createdAt: { $gte: thirtyDaysAgo },
      });

      res.json({
        success: true,
        data: {
          totalUsers,
          activeUsers,
          inactiveUsers,
          usersByRole,
          usersByDepartment,
          recentRegistrations,
        },
      });
    } catch (error) {
      console.error("Get user stats error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch user statistics",
      });
    }
  }
);

// @route   GET /api/users/search
// @desc    Search users by name or email
// @access  Private
router.get("/search", authenticateToken, async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Search query must be at least 2 characters long",
      });
    }

    const users = await User.find({
      $or: [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
      ],
      isActive: true,
    })
      .select("name email role department avatar")
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { users },
    });
  } catch (error) {
    console.error("Search users error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to search users",
    });
  }
});

module.exports = router;
