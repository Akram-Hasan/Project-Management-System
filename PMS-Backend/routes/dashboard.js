const express = require("express");
const Project = require("../models/Project");
const Task = require("../models/Task");
const User = require("../models/User");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics (total projects, tasks, users) and upcoming tasks
// @access  Private (All authenticated users)
router.get("/stats", authenticateToken, async (req, res) => {
  try {
    // Get total counts
    const totalProjects = await Project.countDocuments({ isArchived: false });
    const totalTasks = await Task.countDocuments();
    const totalUsers = await User.countDocuments();

    // Get 4 most recent upcoming tasks (not completed, sorted by due date)
    const upcomingTasks = await Task.find({
      status: { $ne: "completed" },
      dueDate: { $exists: true, $ne: null },
    })
      .populate("project", "name")
      .populate("assignedTo", "name avatar")
      .sort({ dueDate: 1 }) // Sort by due date ascending (earliest first)
      .limit(4)
      .select("title dueDate priority status project assignedTo");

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
      };
    });

    res.json({
      success: true,
      data: {
        stats: {
          totalProjects,
          totalTasks,
          totalUsers,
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
