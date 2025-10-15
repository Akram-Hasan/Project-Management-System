const express = require("express");
const Project = require("../models/Project");
const Task = require("../models/Task");
const User = require("../models/User");
const { authenticateToken, requireManager } = require("../middleware/auth");
const {
  validateProject,
  validateObjectId,
  validatePagination,
} = require("../middleware/validation");

const router = express.Router();

// @route   GET /api/projects
// @desc    Get all projects with pagination and filtering
// @access  Private
router.get("/", authenticateToken, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};

    // Non-admin users can only see projects they're involved in
    if (!["admin", "project_manager"].includes(req.user.role)) {
      filter.$or = [
        { projectManager: req.user._id },
        { "teamMembers.user": req.user._id },
      ];
    }

    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.search) {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { name: { $regex: req.query.search, $options: "i" } },
          { description: { $regex: req.query.search, $options: "i" } },
          { tags: { $in: [new RegExp(req.query.search, "i")] } },
        ],
      });
    }

    const projects = await Project.find(filter)
      .populate("projectManager", "name email role")
      .populate("teamMembers.user", "name email role avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Project.countDocuments(filter);

    // Calculate progress for each project
    for (let project of projects) {
      await project.calculateProgress();
    }

    res.json({
      success: true,
      data: {
        projects,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit,
        },
      },
    });
  } catch (error) {
    console.error("Get projects error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    });
  }
});

// @route   POST /api/projects
// @desc    Create new project
// @access  Private (All authenticated users)
router.post("/", authenticateToken, validateProject, async (req, res) => {
  try {
    console.log(
      "Project creation request from user:",
      req.user.email,
      "Role:",
      req.user.role
    );
    console.log("Request body:", req.body);

    const {
      name,
      description,
      startDate,
      endDate,
      priority,
      budget,
      client,
      teamMembers,
      tags,
    } = req.body;

    // Verify team members exist
    if (teamMembers && teamMembers.length > 0) {
      const userIds = teamMembers.map((member) => member.user);
      const users = await User.find({ _id: { $in: userIds } });

      if (users.length !== userIds.length) {
        return res.status(400).json({
          success: false,
          message: "One or more team members not found",
        });
      }
    }

    const project = new Project({
      name,
      description,
      startDate,
      endDate,
      priority,
      budget,
      client,
      projectManager: req.user._id,
      teamMembers: teamMembers || [],
      tags: tags || [],
    });

    await project.save();

    // Update user's projects array
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { projects: project._id },
    });

    // Update team members' projects array
    if (teamMembers && teamMembers.length > 0) {
      const userIds = teamMembers.map((member) => member.user);
      await User.updateMany(
        { _id: { $in: userIds } },
        { $addToSet: { projects: project._id } }
      );
    }

    await project.populate([
      { path: "projectManager", select: "name email role" },
      { path: "teamMembers.user", select: "name email role avatar" },
    ]);

    // Emit real-time update
    req.io.emit("project-created", {
      project: project,
      createdBy: req.user,
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: { project },
    });
  } catch (error) {
    console.error("Create project error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create project",
    });
  }
});

// @route   GET /api/projects/:id
// @desc    Get project by ID
// @access  Private
router.get(
  "/:id",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const project = await Project.findById(req.params.id)
        .populate("projectManager", "name email role avatar")
        .populate("teamMembers.user", "name email role avatar department")
        .populate("tasks", "title status priority dueDate assignedTo")
        .populate({
          path: "tasks",
          populate: {
            path: "assignedTo",
            select: "name email avatar",
          },
        });

      if (!project) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      // Check if user has access to this project
      const hasAccess =
        ["admin", "project_manager"].includes(req.user.role) ||
        project.projectManager._id.toString() === req.user._id.toString() ||
        project.isTeamMember(req.user._id);

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      // Calculate and update progress
      await project.calculateProgress();

      res.json({
        success: true,
        data: { project },
      });
    } catch (error) {
      console.error("Get project error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch project",
      });
    }
  }
);

// @route   PUT /api/projects/:id
// @desc    Update project
// @access  Private (Manager+ or Project Manager)
router.put(
  "/:id",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const project = await Project.findById(req.params.id);

      if (!project) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      // Check permissions
      const canEdit =
        ["admin", "project_manager"].includes(req.user.role) ||
        project.projectManager.toString() === req.user._id.toString();

      if (!canEdit) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      const {
        name,
        description,
        status,
        priority,
        startDate,
        endDate,
        budget,
        client,
        teamMembers,
        tags,
      } = req.body;

      // Verify team members exist if provided
      if (teamMembers && teamMembers.length > 0) {
        const userIds = teamMembers.map((member) => member.user);
        const users = await User.find({ _id: { $in: userIds } });

        if (users.length !== userIds.length) {
          return res.status(400).json({
            success: false,
            message: "One or more team members not found",
          });
        }
      }

      const updateData = {};
      if (name) updateData.name = name;
      if (description) updateData.description = description;
      if (status) updateData.status = status;
      if (priority) updateData.priority = priority;
      if (startDate) updateData.startDate = startDate;
      if (endDate) updateData.endDate = endDate;
      if (budget !== undefined) updateData.budget = budget;
      if (client) updateData.client = client;
      if (teamMembers) updateData.teamMembers = teamMembers;
      if (tags) updateData.tags = tags;

      const updatedProject = await Project.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true, runValidators: true }
      ).populate([
        { path: "projectManager", select: "name email role" },
        { path: "teamMembers.user", select: "name email role avatar" },
      ]);

      // Emit real-time update
      req.io.to(`project-${req.params.id}`).emit("project-updated", {
        project: updatedProject,
        updatedBy: req.user,
      });

      res.json({
        success: true,
        message: "Project updated successfully",
        data: { project: updatedProject },
      });
    } catch (error) {
      console.error("Update project error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update project",
      });
    }
  }
);

// @route   DELETE /api/projects/:id
// @desc    Delete project
// @access  Private (Admin or Project Manager)
router.delete(
  "/:id",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const project = await Project.findById(req.params.id);

      if (!project) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      // Check permissions
      const canDelete =
        req.user.role === "admin" ||
        (req.user.role === "project_manager" &&
          project.projectManager.toString() === req.user._id.toString());

      if (!canDelete) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      // Delete all tasks associated with this project
      await Task.deleteMany({ project: req.params.id });

      // Remove project from users' projects array
      await User.updateMany(
        { projects: req.params.id },
        { $pull: { projects: req.params.id } }
      );

      await Project.findByIdAndDelete(req.params.id);

      res.json({
        success: true,
        message: "Project deleted successfully",
      });
    } catch (error) {
      console.error("Delete project error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete project",
      });
    }
  }
);

// @route   GET /api/projects/stats/overview
// @desc    Get project statistics
// @access  Private (Manager+)
router.get(
  "/stats/overview",
  authenticateToken,
  requireManager,
  async (req, res) => {
    try {
      const totalProjects = await Project.countDocuments();

      // Projects by status
      const projectsByStatus = await Project.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]);

      // Projects by priority
      const projectsByPriority = await Project.aggregate([
        { $group: { _id: "$priority", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]);

      // Overdue projects
      const overdueProjects = await Project.countDocuments({
        endDate: { $lt: new Date() },
        status: { $nin: ["completed", "cancelled"] },
      });

      // Projects created this month
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const projectsThisMonth = await Project.countDocuments({
        createdAt: { $gte: startOfMonth },
      });

      res.json({
        success: true,
        data: {
          totalProjects,
          projectsByStatus,
          projectsByPriority,
          overdueProjects,
          projectsThisMonth,
        },
      });
    } catch (error) {
      console.error("Get project stats error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch project statistics",
      });
    }
  }
);

module.exports = router;
