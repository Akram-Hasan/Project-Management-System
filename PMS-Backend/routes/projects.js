const express = require("express");
const Project = require("../models/Project");
const Task = require("../models/Task");
const User = require("../models/User");
const { authenticateToken, requireManager, optionalAuth } = require("../middleware/auth");
const {
  validateProject,
  validateObjectId,
  validatePagination,
} = require("../middleware/validation");

const router = express.Router();

// @route   GET /api/projects/list
// @desc    Get list of project names for selection (lightweight endpoint)
// @access  Public (no authentication required)
router.get("/list", async (req, res) => {
  try {
    // Only fetch active projects
    const filter = { isArchived: false };

    // Fetch only _id and name fields for lightweight response
    const projects = await Project.find(filter)
      .select("_id name status")
      .sort({ name: 1 }); // Sort alphabetically

    res.json({
      success: true,
      data: { projects },
    });
  } catch (error) {
    console.error("Get project list error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch project list",
    });
  }
});

// @route   GET /api/projects
// @desc    Get all projects with pagination and filtering
// @access  Public (optional auth for filtering)
router.get("/", optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    console.log("📊 GET /api/projects - User:", req.user?.email, "Role:", req.user?.role);

    // Build filter object
    const filter = {};

    // Note: Removed filtering by user assignment
    // All authenticated users can see all projects now
    // Only filter by search/status/priority parameters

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

    console.log("🔍 Query filter:", JSON.stringify(filter));

    const projects = await Project.find(filter)
      .populate("projectManager", "name email role")
      .populate("teamMembers.user", "name email role avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Project.countDocuments(filter);

    console.log(`✅ Found ${projects.length} projects (total: ${total})`);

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
// @access  Public (no authentication required)
router.post("/", optionalAuth, async (req, res) => {
  try {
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
      projectManager,
    } = req.body;

    // Basic validation
    if (!name || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Project name is required",
      });
    }

    // Verify team members exist if provided
    if (teamMembers && teamMembers.length > 0) {
      // Handle both formats: array of IDs or array of objects with user property
      const userIds = teamMembers.map((member) => 
        typeof member === 'string' ? member : member.user
      );
      const users = await User.find({ _id: { $in: userIds } });

      if (users.length !== userIds.length) {
        return res.status(400).json({
          success: false,
          message: "One or more team members not found",
        });
      }

      // Transform simple array of IDs to proper format if needed
      if (typeof teamMembers[0] === 'string') {
        req.body.teamMembers = teamMembers.map((userId) => ({
          user: userId,
          role: 'developer',
          joinedAt: new Date()
        }));
      }
    }

    const project = new Project({
      name,
      description: description || "",
      startDate: startDate || new Date(),
      endDate: endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Default 30 days
      priority: priority || "medium",
      budget,
      client,
      projectManager: projectManager || (req.user ? req.user._id : null),
      teamMembers: req.body.teamMembers || [], // Use transformed data
      tags: tags || [],
    });

    await project.save();

    // Update user's projects array if user exists
    if (project.projectManager) {
      await User.findByIdAndUpdate(project.projectManager, {
        $addToSet: { projects: project._id },
      });
    }

    // Update team members' projects array
    if (req.body.teamMembers && req.body.teamMembers.length > 0) {
      const userIds = req.body.teamMembers.map((member) => member.user);
      await User.updateMany(
        { _id: { $in: userIds } },
        { $addToSet: { projects: project._id } }
      );
    }

    await project.populate([
      { path: "projectManager", select: "name email role" },
      { path: "teamMembers.user", select: "name email role avatar" },
    ]);

    // Emit real-time update if io is available
    if (req.io) {
      req.io.emit("project-created", {
        project: project,
        createdBy: req.user,
      });
    }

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
        // Handle both formats: array of IDs or array of objects with user property
        const userIds = teamMembers.map((member) => 
          typeof member === 'string' ? member : member.user
        );
        const users = await User.find({ _id: { $in: userIds } });

        if (users.length !== userIds.length) {
          return res.status(400).json({
            success: false,
            message: "One or more team members not found",
          });
        }

        // Transform simple array of IDs to proper format if needed
        if (typeof teamMembers[0] === 'string') {
          req.body.teamMembers = teamMembers.map((userId) => ({
            user: userId,
            role: 'developer',
            joinedAt: new Date()
          }));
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
      if (teamMembers) updateData.teamMembers = req.body.teamMembers; // Use transformed data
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
