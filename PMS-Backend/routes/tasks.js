const express = require("express");
const Task = require("../models/Task");
const Project = require("../models/Project");
const { authenticateToken, optionalAuth } = require("../middleware/auth");
const {
  validateTask,
  validateObjectId,
  validatePagination,
} = require("../middleware/validation");

const router = express.Router();

// @route   GET /api/tasks
// @desc    Get all tasks with pagination and filtering
// @access  Public (optional auth for filtering)
router.get("/", optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};

    // If user is authenticated and not admin/PM, filter their tasks
    if (req.user && !["admin", "project_manager"].includes(req.user.role)) {
      const userProjects = await Project.find({
        $or: [
          { projectManager: req.user._id },
          { "teamMembers.user": req.user._id },
        ],
      }).select("_id");

      // Only filter by project if user has projects
      if (userProjects.length > 0) {
        filter.$or = [
          { project: { $in: userProjects.map((p) => p._id) } },
          { project: null }, // Include tasks without a project
        ];
      }
    }

    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.project) filter.project = req.query.project;
    if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;
    if (req.query.createdBy) filter.createdBy = req.query.createdBy;

    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: "i" } },
        { description: { $regex: req.query.search, $options: "i" } },
        { tags: { $in: [new RegExp(req.query.search, "i")] } },
      ];
    }

    // Date filters
    if (req.query.dueDateFrom || req.query.dueDateTo) {
      filter.dueDate = {};
      if (req.query.dueDateFrom)
        filter.dueDate.$gte = new Date(req.query.dueDateFrom);
      if (req.query.dueDateTo)
        filter.dueDate.$lte = new Date(req.query.dueDateTo);
    }

    const tasks = await Task.find(filter)
      .populate("project", "name status")
      .populate("assignedTo", "name email avatar")
      .populate("createdBy", "name email")
      .populate("comments.user", "name avatar")
      .sort({ position: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Task.countDocuments(filter);

    res.json({
      success: true,
      data: {
        tasks,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit,
        },
      },
    });
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch tasks",
    });
  }
});

// @route   POST /api/tasks
// @desc    Create new task
// @access  Public (no authentication required)
router.post("/", optionalAuth, async (req, res) => {
  try {
    const {
      title,
      description,
      priority,
      project,
      assignedTo,
      dueDate,
      estimatedHours,
      tags,
      createdBy,
    } = req.body;

    // Basic validation
    if (!title || title.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Task title is required",
      });
    }

    // Project is now optional - verify only if provided
    let projectDoc = null;
    if (project) {
      projectDoc = await Project.findById(project);
      if (!projectDoc) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }
    }

    const task = new Task({
      title,
      description: description || "",
      priority: priority || "medium",
      project: project || null, // Can be null
      assignedTo: assignedTo || null,
      createdBy: createdBy || (req.user ? req.user._id : null),
      dueDate: dueDate || null,
      estimatedHours: estimatedHours || 0,
      tags: tags || [],
    });

    await task.save();

    // Add task to project only if project exists
    if (project && projectDoc) {
      await Project.findByIdAndUpdate(project, {
        $push: { tasks: task._id },
      });
    }

    await task.populate([
      { path: "project", select: "name status" },
      { path: "assignedTo", select: "name email avatar" },
      { path: "createdBy", select: "name email" },
    ]);

    // Emit real-time update if io is available
    if (req.io && project) {
      req.io.to(`project-${project}`).emit("task-created", {
        task: task,
        createdBy: req.user,
      });
    }

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: { task },
    });
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create task",
    });
  }
});

// @route   GET /api/tasks/:id
// @desc    Get task by ID
// @access  Private
router.get(
  "/:id",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const task = await Task.findById(req.params.id)
        .populate("project", "name status teamMembers projectManager")
        .populate("assignedTo", "name email avatar role")
        .populate("createdBy", "name email avatar")
        .populate("comments.user", "name email avatar")
        .populate("dependencies", "title status priority");

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      // Check if user has access to this task
      const project = task.project;
      const hasAccess =
        ["admin", "project_manager"].includes(req.user.role) ||
        project.projectManager.toString() === req.user._id.toString() ||
        project.teamMembers.some(
          (member) => member.user.toString() === req.user._id.toString()
        );

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      res.json({
        success: true,
        data: { task },
      });
    } catch (error) {
      console.error("Get task error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch task",
      });
    }
  }
);

// @route   PUT /api/tasks/:id
// @desc    Update task
// @access  Private
router.put(
  "/:id",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const task = await Task.findById(req.params.id).populate("project");

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      // Check if user can edit this task
      if (!task.canEdit(req.user._id, req.user.role)) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      const {
        title,
        description,
        status,
        priority,
        assignedTo,
        dueDate,
        estimatedHours,
        actualHours,
        tags,
        position,
        project,
      } = req.body;

      // Verify assignee is part of the project (if provided and project exists)
      if (assignedTo && task.project) {
        if (
          !task.project.isTeamMember(assignedTo) &&
          task.project.projectManager.toString() !== assignedTo
        ) {
          return res.status(400).json({
            success: false,
            message: "Assigned user is not part of this project",
          });
        }
      }

      const updateData = {};
      if (title) updateData.title = title;
      if (description !== undefined) updateData.description = description;
      if (status) updateData.status = status;
      if (priority) updateData.priority = priority;
      if (assignedTo !== undefined) updateData.assignedTo = assignedTo;
      if (dueDate !== undefined) updateData.dueDate = dueDate;
      if (estimatedHours !== undefined)
        updateData.estimatedHours = estimatedHours;
      if (actualHours !== undefined) updateData.actualHours = actualHours;
      if (tags) updateData.tags = tags;
      if (position !== undefined) updateData.position = position;
      if (project !== undefined) updateData.project = project;

      const updatedTask = await Task.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true, runValidators: true }
      ).populate([
        { path: "project", select: "name status" },
        { path: "assignedTo", select: "name email avatar" },
        { path: "createdBy", select: "name email" },
      ]);

      // Update project progress if task status changed and project exists
      if (status && updatedTask.project) {
        await updatedTask.project.calculateProgress();
        await updatedTask.project.save();
      }

      // Emit real-time update if project exists
      if (req.io && updatedTask.project) {
        req.io.to(`project-${updatedTask.project._id}`).emit("task-updated", {
          task: updatedTask,
          updatedBy: req.user,
        });
      }

      res.json({
        success: true,
        message: "Task updated successfully",
        data: { task: updatedTask },
      });
    } catch (error) {
      console.error("Update task error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update task",
      });
    }
  }
);

// @route   DELETE /api/tasks/:id
// @desc    Delete task
// @access  Private
router.delete(
  "/:id",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const task = await Task.findById(req.params.id).populate("project");

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      // Check if user can delete this task
      const canDelete =
        ["admin", "project_manager"].includes(req.user.role) ||
        task.project.projectManager.toString() === req.user._id.toString() ||
        task.createdBy.toString() === req.user._id.toString();

      if (!canDelete) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      // Remove task from project
      await Project.findByIdAndUpdate(task.project._id, {
        $pull: { tasks: task._id },
      });

      await Task.findByIdAndDelete(req.params.id);

      res.json({
        success: true,
        message: "Task deleted successfully",
      });
    } catch (error) {
      console.error("Delete task error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete task",
      });
    }
  }
);

// @route   POST /api/tasks/:id/comments
// @desc    Add comment to task
// @access  Private
router.post(
  "/:id/comments",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const { text } = req.body;

      if (!text || text.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: "Comment text is required",
        });
      }

      const task = await Task.findById(req.params.id).populate("project");

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      // Check if user has access to this task
      const project = task.project;
      const hasAccess =
        ["admin", "project_manager"].includes(req.user.role) ||
        project.projectManager.toString() === req.user._id.toString() ||
        project.teamMembers.some(
          (member) => member.user.toString() === req.user._id.toString()
        );

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      await task.addComment(req.user._id, text.trim());

      await task.populate("comments.user", "name email avatar");

      // Emit real-time update
      req.io.to(`project-${task.project._id}`).emit("task-comment-added", {
        taskId: task._id,
        comment: task.comments[task.comments.length - 1],
        addedBy: req.user,
      });

      res.status(201).json({
        success: true,
        message: "Comment added successfully",
        data: {
          comment: task.comments[task.comments.length - 1],
        },
      });
    } catch (error) {
      console.error("Add comment error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to add comment",
      });
    }
  }
);

// @route   POST /api/tasks/:id/subtasks
// @desc    Add subtask
// @access  Private
router.post(
  "/:id/subtasks",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const { title } = req.body;

      if (!title || title.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: "Subtask title is required",
        });
      }

      const task = await Task.findById(req.params.id).populate("project");

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      // Check if user can edit this task
      if (!task.canEdit(req.user._id, req.user.role)) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      await task.addSubtask(title.trim());

      res.status(201).json({
        success: true,
        message: "Subtask added successfully",
        data: {
          subtask: task.subtasks[task.subtasks.length - 1],
        },
      });
    } catch (error) {
      console.error("Add subtask error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to add subtask",
      });
    }
  }
);

// @route   PUT /api/tasks/:id/subtasks/:subtaskId
// @desc    Toggle subtask completion
// @access  Private
router.put(
  "/:id/subtasks/:subtaskId",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const task = await Task.findById(req.params.id).populate("project");

      if (!task) {
        return res.status(404).json({
          success: false,
          message: "Task not found",
        });
      }

      // Check if user can edit this task
      if (!task.canEdit(req.user._id, req.user.role)) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      await task.toggleSubtask(req.params.subtaskId);

      res.json({
        success: true,
        message: "Subtask updated successfully",
        data: { task },
      });
    } catch (error) {
      console.error("Toggle subtask error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update subtask",
      });
    }
  }
);

module.exports = router;
