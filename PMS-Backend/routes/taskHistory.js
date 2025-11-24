const express = require("express");
const mongoose = require("mongoose");
const TaskHistory = require("../models/TaskHistory");
const Task = require("../models/Task");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// @route   GET /api/tasks/:id/history
// @desc    Get task history with pagination and filtering
// @access  Private
router.get(
  "/:id/history",
  authenticateToken,
  async (req, res) => {
    try {
      const taskId = req.params.id;
      const {
        page = 1,
        limit = 20,
        action,
        performedBy,
        startDate,
        endDate,
      } = req.query;

      // Validate ObjectId format
      if (!mongoose.Types.ObjectId.isValid(taskId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid task ID format",
        });
      }

      // Verify task exists and user has access
      const task = await Task.findById(taskId).populate("project");
      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      // All authenticated users can access task history

      const result = await TaskHistory.getTaskHistory(taskId, {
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
      console.error("Get task history error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch task history",
      });
    }
  }
);

// @route   GET /api/tasks/:id/history/stats
// @desc    Get task history statistics
// @access  Private
router.get(
  "/:id/history/stats",
  authenticateToken,
  async (req, res) => {
    try {
      const taskId = req.params.id;

      // Validate ObjectId format
      if (!mongoose.Types.ObjectId.isValid(taskId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid task ID format",
        });
      }

      // Verify task exists and user has access
      const task = await Task.findById(taskId).populate("project");
      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      // All authenticated users can access task history stats

      const stats = await TaskHistory.getTaskHistoryStats(taskId);

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      console.error("Get task history stats error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch task history statistics",
        error: process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }
);

// @route   POST /api/tasks/:id/history
// @desc    Manually log a task history entry (for admin use)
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

      const taskId = req.params.id;
      const { action, description, changes = {}, metadata = {} } = req.body;

      // Validate ObjectId format
      if (!mongoose.Types.ObjectId.isValid(taskId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid task ID format",
        });
      }

      if (!action || !description) {
        return res.status(400).json({
          success: false,
          message: "Action and description are required",
        });
      }

      // Verify task exists
      const task = await Task.findById(taskId);
      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      const historyEntry = await TaskHistory.logAction({
        taskId,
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
      console.error("Log task history error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to log task history",
      });
    }
  }
);

module.exports = router;
