const express = require("express");
const mongoose = require("mongoose");
const ProjectHistory = require("../models/ProjectHistory");
const Project = require("../models/Project");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// @route   GET /api/projects/:id/history
// @desc    Get project history with pagination and filtering
// @access  Private
router.get(
  "/:id/history",
  authenticateToken,
  async (req, res) => {
    try {
      const projectId = req.params.id;
      const {
        page = 1,
        limit = 20,
        action,
        performedBy,
        startDate,
        endDate,
      } = req.query;

      // Validate ObjectId format
      if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project ID format",
        });
      }

      // Verify project exists
      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      // All authenticated users can access project history

      const result = await ProjectHistory.getProjectHistory(projectId, {
        page: parseInt(page),
        limit: parseInt(limit),
        action,
        performedBy,
        startDate,
        endDate,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error("Get project history error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch project history",
      });
    }
  }
);

// @route   GET /api/projects/:id/history/stats
// @desc    Get project history statistics
// @access  Private
router.get(
  "/:id/history/stats",
  authenticateToken,
  async (req, res) => {
    try {
      const projectId = req.params.id;

      // Validate ObjectId format
      if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project ID format",
        });
      }

      // Verify project exists and user has access
      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      // All authenticated users can access project history stats

      // Get history statistics
      const totalActions = await ProjectHistory.countDocuments({ project: projectId });

      const actionsByType = await ProjectHistory.aggregate([
        { $match: { project: new mongoose.Types.ObjectId(projectId) } },
        { $group: { _id: "$action", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]);

      const recentActivity = await ProjectHistory.find({ project: projectId })
        .populate("performedBy", "name email avatar")
        .sort({ timestamp: -1 })
        .limit(5);

      const activityByUser = await ProjectHistory.aggregate([
        { $match: { project: new mongoose.Types.ObjectId(projectId) } },
        {
          $group: {
            _id: "$performedBy",
            count: { $sum: 1 },
            lastActivity: { $max: "$timestamp" },
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "_id",
            foreignField: "_id",
            as: "user",
          },
        },
        { $unwind: "$user" },
        {
          $project: {
            _id: 1,
            count: 1,
            lastActivity: 1,
            "user.name": 1,
            "user.email": 1,
            "user.avatar": 1,
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]);

      res.json({
        success: true,
        data: {
          totalActions,
          actionsByType,
          recentActivity,
          activityByUser,
        },
      });
    } catch (error) {
      console.error("Get project history stats error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch project history statistics",
        error: process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }
);

// @route   POST /api/projects/:id/history
// @desc    Manually log a project history entry (for admin use)
// @access  Private (Admin only)
router.post(
  "/:id/history",
  authenticateToken,
  async (req, res) => {
    try {
      // Only admins can manually log history
      if (req.user.role !== "admin") {
        return res.status(403).json({
          success: false,
          message: "Access denied. Admin role required.",
        });
      }

      const projectId = req.params.id;
      const { action, description, changes = {}, metadata = {} } = req.body;

      // Validate ObjectId format
      if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project ID format",
        });
      }

      if (!action || !description) {
        return res.status(400).json({
          success: false,
          message: "Action and description are required",
        });
      }

      // Verify project exists
      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      const historyEntry = await ProjectHistory.logAction({
        projectId,
        action,
        description,
        performedBy: req.user._id,
        changes,
        metadata,
      });

      await historyEntry.populate("performedBy", "name email avatar");

      res.status(201).json({
        success: true,
        message: "History entry logged successfully",
        data: { historyEntry },
      });
    } catch (error) {
      console.error("Log project history error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to log project history",
      });
    }
  }
);

module.exports = router;
