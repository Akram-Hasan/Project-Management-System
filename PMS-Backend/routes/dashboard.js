const express = require("express");
const Project = require("../models/Project");
const Task = require("../models/Task");
const User = require("../models/User");
const Department = require("../models/Department");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics (total projects, tasks, users) and upcoming tasks
// @access  Private (All authenticated users)
router.get("/stats", authenticateToken, async (req, res) => {
  try {
    console.log("📊 Dashboard stats request from user:", req.user.email, "ID:", req.user._id);
    
    // Get total counts
    const totalProjects = await Project.countDocuments({ isArchived: false });
    const totalTasks = await Task.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalDepartments = await Department.countDocuments();

    console.log("📈 Total counts:", { totalProjects, totalTasks, totalUsers, totalDepartments });

    // Get up to 4 upcoming tasks (not completed, sorted by due date)
    // Strategy: prioritize tasks assigned to the logged-in user, then fill remaining slots with other upcoming tasks
    const baseUpcomingFilter = {
      status: { $ne: "completed" },
      dueDate: { $exists: true, $ne: null, $gte: new Date() }, // exclude overdue for "upcoming"
    };

    // First, fetch tasks assigned to the current user (max 4)
    const userUpcomingTasks = await Task.find({
      ...baseUpcomingFilter,
      assignedTo: req.user._id,
    })
      .populate("project", "name")
      .populate("assignedTo", "name avatar")
      .populate("createdBy", "name avatar")
      .sort({ dueDate: 1 })
      .limit(4)
      .select("title dueDate priority status project assignedTo createdBy");

    let upcomingTasks = [...userUpcomingTasks];

    // If fewer than 4 found, fill with other upcoming tasks not assigned to the user (or unassigned)
    if (upcomingTasks.length < 4) {
      const excludeIds = upcomingTasks.map((t) => t._id);
      const remaining = 4 - upcomingTasks.length;
      const fillerTasks = await Task.find({
        ...baseUpcomingFilter,
        _id: { $nin: excludeIds },
      })
        .populate("project", "name")
        .populate("assignedTo", "name avatar")
        .populate("createdBy", "name avatar")
        .sort({ dueDate: 1 })
        .limit(remaining)
        .select("title dueDate priority status project assignedTo createdBy");

      upcomingTasks = upcomingTasks.concat(fillerTasks);
    }

    console.log("🎯 Upcoming tasks returned:", upcomingTasks.length);
    console.log("📋 Tasks details:", upcomingTasks.map(task => ({
      title: task.title,
      assignedTo: task.assignedTo?.name,
      assignedToId: task.assignedTo?._id,
      dueDate: task.dueDate,
      status: task.status
    })));

    // Format upcoming tasks for frontend
    const formattedUpcomingTasks = upcomingTasks.map((task) => {
      // Calculate time until due date
      const now = new Date();
      const dueDate = new Date(task.dueDate);
      const diffTime = dueDate - now;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let dueDateText;
      if (diffDays < 0) {
        dueDateText = "Overdue";
      } else if (diffDays === 0) {
        dueDateText = "Today";
      } else if (diffDays === 1) {
        dueDateText = "Tomorrow";
      } else if (diffDays <= 7) {
        dueDateText = `In ${diffDays} days`;
      } else {
        dueDateText = dueDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
      }

      return {
        _id: task._id,
        title: task.title,
        dueDate: dueDateText,
        rawDueDate: task.dueDate,
        priority: task.priority,
        status: task.status,
        project: task.project,
        assignedTo: task.assignedTo,
        createdBy: task.createdBy,
      };
    });

    res.json({
      success: true,
      data: {
        stats: {
          totalProjects,
          totalTasks,
          totalUsers,
          totalDepartments,
        },
        upcomingTasks: formattedUpcomingTasks,
      },
    });
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
});

module.exports = router;
