const express = require("express");
const Timeline = require("../models/Timeline");
const Project = require("../models/Project");
const { authenticateToken } = require("../middleware/auth");

const router = express.Router();

// @route   GET /api/timelines
// @desc    Get timelines for a specific project
// @access  Private
router.get("/", authenticateToken, async (req, res) => {
  try {
    const { project } = req.query;

    if (!project) {
      return res.status(400).json({
        success: false,
        message: "Project ID is required",
      });
    }

    // Verify project exists and user has access
    const projectExists = await Project.findById(project);
    if (!projectExists) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const timelines = await Timeline.find({ project })
      .populate("createdBy", "name email avatar")
      .populate("assignedTo", "name email avatar")
      .sort({ startDate: 1 });

    res.json({
      success: true,
      data: {
        timelines,
        count: timelines.length,
      },
    });
  } catch (error) {
    console.error("Get timelines error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch timelines",
    });
  }
});

// @route   POST /api/timelines
// @desc    Create a new timeline
// @access  Private
router.post("/", authenticateToken, async (req, res) => {
  try {
    const {
      title,
      description,
      project,
      startDate,
      endDate,
      status = "pending",
      priority = "medium",
      assignedTo,
      tags = [],
    } = req.body;

    // Validate required fields
    if (!title || !project || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: "Title, project, start date, and end date are required",
      });
    }

    // Verify project exists
    const projectExists = await Project.findById(project);
    if (!projectExists) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Validate date range
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start >= end) {
      return res.status(400).json({
        success: false,
        message: "End date must be after start date",
      });
    }

    const timeline = new Timeline({
      title,
      description,
      project,
      startDate,
      endDate,
      status,
      priority,
      assignedTo: assignedTo && assignedTo.trim() !== "" ? assignedTo : undefined,
      tags,
      createdBy: req.user._id,
    });

    await timeline.save();

    // Populate the created timeline
    await timeline.populate([
      { path: "createdBy", select: "name email avatar" },
      { path: "assignedTo", select: "name email avatar" },
    ]);

    res.status(201).json({
      success: true,
      data: {
        timeline,
      },
      message: "Timeline created successfully",
    });
  } catch (error) {
    console.error("Create timeline error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create timeline",
    });
  }
});

// @route   PUT /api/timelines/:id
// @desc    Update a timeline
// @access  Private
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      startDate,
      endDate,
      status,
      priority,
      assignedTo,
      tags,
    } = req.body;

    const timeline = await Timeline.findById(id);
    if (!timeline) {
      return res.status(404).json({
        success: false,
        message: "Timeline not found",
      });
    }

    // Check if user can edit (created by user or has permission)
    if (timeline.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to edit this timeline",
      });
    }

    // Validate date range if dates are being updated
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (start >= end) {
        return res.status(400).json({
          success: false,
          message: "End date must be after start date",
        });
      }
    }

    // Update fields
    if (title !== undefined) timeline.title = title;
    if (description !== undefined) timeline.description = description;
    if (startDate !== undefined) timeline.startDate = startDate;
    if (endDate !== undefined) timeline.endDate = endDate;
    if (status !== undefined) {
      timeline.status = status;
      // Set completed date if status is completed
      if (status === "completed" && timeline.status !== "completed") {
        timeline.completedDate = new Date();
      } else if (status !== "completed") {
        timeline.completedDate = undefined;
      }
    }
    if (priority !== undefined) timeline.priority = priority;
    if (assignedTo !== undefined) timeline.assignedTo = assignedTo && assignedTo.trim() !== "" ? assignedTo : undefined;
    if (tags !== undefined) timeline.tags = tags;

    await timeline.save();

    // Populate the updated timeline
    await timeline.populate([
      { path: "createdBy", select: "name email avatar" },
      { path: "assignedTo", select: "name email avatar" },
    ]);

    res.json({
      success: true,
      data: {
        timeline,
      },
      message: "Timeline updated successfully",
    });
  } catch (error) {
    console.error("Update timeline error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update timeline",
    });
  }
});

// @route   DELETE /api/timelines/:id
// @desc    Delete a timeline
// @access  Private
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const timeline = await Timeline.findById(id);
    if (!timeline) {
      return res.status(404).json({
        success: false,
        message: "Timeline not found",
      });
    }

    // Check if user can delete (created by user or has permission)
    if (timeline.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this timeline",
      });
    }

    await Timeline.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Timeline deleted successfully",
    });
  } catch (error) {
    console.error("Delete timeline error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete timeline",
    });
  }
});

module.exports = router;
