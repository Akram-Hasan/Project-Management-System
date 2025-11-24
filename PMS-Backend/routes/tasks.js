const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const xlsx = require("xlsx");
const csv = require("csv-parser");
const fs = require("fs");
const path = require("path");
const Task = require("../models/Task");
const Project = require("../models/Project");
const User = require("../models/User");
const { authenticateToken, optionalAuth } = require("../middleware/auth");
const {
  validateTask,
  validateObjectId,
  validatePagination,
} = require("../middleware/validation");
const { sendTaskAssignmentEmail } = require("../services/emailService");
const { logTaskHistory, createHistoryDescription, formatValue } = require("../utils/taskHistoryHelper");

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  dest: "uploads/",
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "text/csv",
      "application/csv"
    ];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only Excel and CSV files are allowed."));
    }
  },
});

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

    // All authenticated users can see all tasks
    // No need to filter by user assignment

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
      status,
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

      // If task is assigned to someone and has a project, verify that person is part of the project team
      if (assignedTo) {
        const isTeamMember = projectDoc.teamMembers.some(
          member => member.user.toString() === assignedTo
        ) || projectDoc.projectManager?.toString() === assignedTo;
        
        if (!isTeamMember) {
          return res.status(400).json({
            success: false,
            message: "Assigned user must be a member of the project team",
          });
        }
      }
    }

    const task = new Task({
      title,
      description: description || "",
      status: status || "todo",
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

    // Log task creation history
    if (req.user) {
      await logTaskHistory({
        taskId: task._id,
        action: "created",
        description: createHistoryDescription("created", { title: task.title }),
        performedBy: req.user._id,
        changes: {
          after: {
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority,
            assignedTo: task.assignedTo?.name || null,
            dueDate: task.dueDate,
            estimatedHours: task.estimatedHours,
            tags: task.tags,
          },
        },
      });
    }

    // Send email notification if task is assigned to someone
    if (task.assignedTo && task.assignedTo.email) {
      try {
        // Check if user has email notifications enabled
        const assignedUser = await User.findById(task.assignedTo._id).select("notificationPreferences");
        
        // Default to true if preferences don't exist (backward compatibility for existing users)
        const shouldSendEmail = !assignedUser?.notificationPreferences || 
          (assignedUser.notificationPreferences?.emailNotifications !== false && 
           assignedUser.notificationPreferences?.taskAssignments !== false);
        
        if (shouldSendEmail) {
          const assignedBy = req.user ? req.user : { name: "System", email: "system@mobiloitte.com" };
          await sendTaskAssignmentEmail(
            task.assignedTo.email,
            task.assignedTo.name,
            task,
            assignedBy
          );
          console.log(`Task assignment email sent to ${task.assignedTo.email}`);
        } else {
          console.log(`Task assignment email skipped for ${task.assignedTo.email}: notification preferences disabled`);
        }
      } catch (emailError) {
        console.error("Failed to send task assignment email:", emailError);
        // Don't fail the request if email fails
      }
    }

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

      // All authenticated users can access any task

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

      // All authenticated users can edit any task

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
      // Check both current project and new project being assigned
      const checkProject = project ? project : (task.project ? task.project._id : null);
      
      if (assignedTo && checkProject) {
        // Fetch the project to check team membership
        const projectDoc = await Project.findById(checkProject);
        if (!projectDoc) {
          return res.status(404).json({
            success: false,
            message: "Project not found",
          });
        }

        const isTeamMember = projectDoc.teamMembers.some(
          member => member.user.toString() === assignedTo
        ) || projectDoc.projectManager?.toString() === assignedTo;

        if (!isTeamMember) {
          return res.status(400).json({
            success: false,
            message: "Assigned user must be a member of the project team",
          });
        }
      }

      const updateData = {};
      const changes = { before: {}, after: {} };
      
      if (title && title !== task.title) {
        updateData.title = title;
        changes.before.title = task.title;
        changes.after.title = title;
      }
      if (description !== undefined) {
        const currentDescription = task.description || "";
        const newDescription = description || "";
        
        if (currentDescription !== newDescription) {
          updateData.description = description;
          changes.before.description = task.description;
          changes.after.description = description;
        }
      }
      if (status && status !== task.status) {
        updateData.status = status;
        changes.before.status = task.status;
        changes.after.status = status;
      }
      if (priority && priority !== task.priority) {
        updateData.priority = priority;
        changes.before.priority = task.priority;
        changes.after.priority = priority;
      }
      if (assignedTo !== undefined) {
        const oldAssignedTo = task.assignedTo ? task.assignedTo.toString() : null;
        const newAssignedTo = assignedTo ? assignedTo.toString() : null;
        if (oldAssignedTo !== newAssignedTo) {
          updateData.assignedTo = assignedTo;
          changes.before.assignedTo = oldAssignedTo;
          changes.after.assignedTo = newAssignedTo;
        }
      }
      if (dueDate !== undefined) {
        const currentDueDate = task.dueDate ? task.dueDate.toISOString() : null;
        const newDueDate = dueDate ? new Date(dueDate).toISOString() : null;
        
        if (currentDueDate !== newDueDate) {
          updateData.dueDate = dueDate;
          changes.before.dueDate = task.dueDate;
          changes.after.dueDate = dueDate;
        }
      }
      if (estimatedHours !== undefined && estimatedHours !== task.estimatedHours) {
        updateData.estimatedHours = estimatedHours;
        changes.before.estimatedHours = task.estimatedHours;
        changes.after.estimatedHours = estimatedHours;
      }
      if (actualHours !== undefined && actualHours !== task.actualHours) {
        updateData.actualHours = actualHours;
        changes.before.actualHours = task.actualHours;
        changes.after.actualHours = actualHours;
      }
      if (tags !== undefined) {
        const currentTags = JSON.stringify(task.tags || []);
        const newTags = JSON.stringify(tags || []);
        
        if (currentTags !== newTags) {
          updateData.tags = tags;
          changes.before.tags = task.tags;
          changes.after.tags = tags;
        }
      }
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

      // Log task update history if there were changes
      if (Object.keys(changes.before).length > 0) {
        await logTaskHistory({
          taskId: task._id,
          action: "updated",
          description: createHistoryDescription("updated", { title: task.title }),
          performedBy: req.user._id,
          changes,
        });
      }

      // Send email notification if task assignment changed
      if (assignedTo !== undefined && updatedTask.assignedTo && updatedTask.assignedTo.email) {
        // Check if assignment actually changed
        const originalAssignedTo = task.assignedTo ? task.assignedTo.toString() : null;
        const newAssignedTo = assignedTo ? assignedTo.toString() : null;
        
        if (originalAssignedTo !== newAssignedTo) {
          try {
            // Check if user has email notifications enabled
            const assignedUser = await User.findById(updatedTask.assignedTo._id).select("notificationPreferences");
            
            // Default to true if preferences don't exist (backward compatibility for existing users)
            const shouldSendEmail = !assignedUser?.notificationPreferences || 
              (assignedUser.notificationPreferences?.emailNotifications !== false && 
               assignedUser.notificationPreferences?.taskAssignments !== false);
            
            if (shouldSendEmail) {
              const assignedBy = req.user ? req.user : { name: "System", email: "system@mobiloitte.com" };
              await sendTaskAssignmentEmail(
                updatedTask.assignedTo.email,
                updatedTask.assignedTo.name,
                updatedTask,
                assignedBy
              );
              console.log(`Task assignment email sent to ${updatedTask.assignedTo.email}`);
            } else {
              console.log(`Task assignment email skipped for ${updatedTask.assignedTo.email}: notification preferences disabled`);
            }
          } catch (emailError) {
            console.error("Failed to send task assignment email:", emailError);
            // Don't fail the request if email fails
          }
        }
      }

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


      // All authenticated users can delete any task

      // Remove task from project only if task belongs to a project
      if (task.project) {
        await Project.findByIdAndUpdate(task.project._id, {
          $pull: { tasks: task._id },
        });
      } else {
      }

      // Log task deletion history
      await logTaskHistory({
        taskId: task._id,
        action: "deleted",
        description: createHistoryDescription("deleted", { title: task.title }),
        performedBy: req.user._id,
        changes: {
          before: {
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority,
            assignedTo: task.assignedTo?.name || null,
            dueDate: task.dueDate,
            estimatedHours: task.estimatedHours,
            tags: task.tags,
          },
        },
      });

      await Task.findByIdAndDelete(req.params.id);
      console.log(`Task deleted successfully`);

      res.json({
        success: true,
        message: "Task deleted successfully",
      });
    } catch (error) {
      console.error("Delete task error:", error);
      console.error("Error details:", {
        message: error.message,
        stack: error.stack,
        taskId: req.params.id,
        userId: req.user._id
      });
      res.status(500).json({
        success: false,
        message: "Failed to delete task",
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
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

      // All authenticated users can access any task - no permission check needed

      await task.addComment(req.user._id, text.trim());

      await task.populate("comments.user", "name email avatar");

      // Log comment addition history
      await logTaskHistory({
        taskId: task._id,
        action: "comment_added",
        description: createHistoryDescription("comment_added", { title: task.title }),
        performedBy: req.user._id,
        metadata: {
          commentId: task.comments[task.comments.length - 1]._id,
        },
      });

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

      // All authenticated users can edit any task

      await task.addSubtask(title.trim());

      // Log subtask addition history
      await logTaskHistory({
        taskId: task._id,
        action: "subtask_added",
        description: createHistoryDescription("subtask_added", { 
          title: task.title, 
          subtaskTitle: title.trim() 
        }),
        performedBy: req.user._id,
        metadata: {
          subtaskId: task.subtasks[task.subtasks.length - 1]._id,
        },
      });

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

      // All authenticated users can edit any task

      const subtask = task.subtasks.id(req.params.subtaskId);
      if (!subtask) {
        return res.status(404).json({
          success: false,
          message: "Subtask not found",
        });
      }

      const wasCompleted = subtask.completed;
      await task.toggleSubtask(req.params.subtaskId);

      // Log subtask completion history
      await logTaskHistory({
        taskId: task._id,
        action: "subtask_completed",
        description: createHistoryDescription("subtask_completed", { 
          title: task.title, 
          subtaskTitle: subtask.title 
        }),
        performedBy: req.user._id,
        metadata: {
          subtaskId: subtask._id,
        },
      });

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

// @route   GET /api/tasks/user/:userId
// @desc    Get all tasks assigned to a specific user
// @access  Private (Admin/SuperAdmin only)
router.get(
  "/user/:userId",
  authenticateToken,
  validateObjectId("userId"),
  async (req, res) => {
    try {
      // Only admins and superadmins can access this endpoint
      if (!["admin", "superAdmin"].includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: "Access denied. Admin or Super Admin role required.",
        });
      }

      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;

      // Filter by assigned user
      const filter = { assignedTo: req.params.userId };

      if (req.query.status) filter.status = req.query.status;
      if (req.query.priority) filter.priority = req.query.priority;
      if (req.query.project) filter.project = req.query.project;

      if (req.query.search) {
        filter.$or = [
          { title: { $regex: req.query.search, $options: "i" } },
          { description: { $regex: req.query.search, $options: "i" } },
          { tags: { $in: [new RegExp(req.query.search, "i")] } },
        ];
      }

      const tasks = await Task.find(filter)
        .populate("project", "name status priority")
        .populate("assignedTo", "name email avatar role")
        .populate("createdBy", "name email avatar")
        .sort({ dueDate: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Task.countDocuments(filter);

      // Get task statistics
      const stats = {
        total,
        byStatus: await Task.aggregate([
          { $match: { assignedTo: new mongoose.Types.ObjectId(req.params.userId) } },
          { $group: { _id: "$status", count: { $sum: 1 } } },
        ]),
        byPriority: await Task.aggregate([
          { $match: { assignedTo: new mongoose.Types.ObjectId(req.params.userId) } },
          { $group: { _id: "$priority", count: { $sum: 1 } } },
        ]),
        overdue: await Task.countDocuments({
          assignedTo: req.params.userId,
          dueDate: { $lt: new Date() },
          status: { $ne: "completed" },
        }),
      };

      res.json({
        success: true,
        data: {
          tasks,
          stats,
          pagination: {
            current: page,
            pages: Math.ceil(total / limit),
            total,
            limit,
          },
        },
      });
    } catch (error) {
      console.error("Get user tasks error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch user tasks",
      });
    }
  }
);

// @route   POST /api/tasks/bulk-upload
// @desc    Bulk upload tasks from Excel or CSV file
// @access  Private
router.post(
  "/bulk-upload",
  authenticateToken,
  upload.single("file"),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    try {
      const tasks = [];
      const errors = [];
      const fileExtension = path.extname(req.file.originalname).toLowerCase();
      
      // Read file based on extension
      let data = [];
      
      if (fileExtension === ".csv") {
        // Read CSV file
        await new Promise((resolve, reject) => {
          fs.createReadStream(req.file.path)
            .pipe(csv())
            .on("data", (row) => data.push(row))
            .on("end", resolve)
            .on("error", reject);
        });
      } else if ([".xlsx", ".xls"].includes(fileExtension)) {
        // Read Excel file
        const workbook = xlsx.readFile(req.file.path);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        data = xlsx.utils.sheet_to_json(worksheet);
      } else {
        // Delete uploaded file
        fs.unlinkSync(req.file.path);
        return res.status(400).json({
          success: false,
          message: "Invalid file format. Only Excel and CSV files are supported.",
        });
      }

      // Clean up uploaded file
      fs.unlinkSync(req.file.path);

      // Validate and process each row
      for (let i = 0; i < data.length; i++) {
        const row = data[i];
        
        // Validate required fields
        if (!row.title && !row.Title) {
          errors.push(`Row ${i + 2}: Title is required`);
          continue;
        }

        if (!row.description && !row.Description) {
          errors.push(`Row ${i + 2}: Description is required`);
          continue;
        }

        try {
          // Map row data to task object
          const taskData = {
            title: row.title || row.Title,
            description: row.description || row.Description,
            status: row.status || row.Status || "todo",
            priority: row.priority || row.Priority || "medium",
            dueDate: row.dueDate || row["Due Date"] || row.due_date,
            estimatedHours: row.estimatedHours || row["Estimated Hours"] || row.estimated_hours,
            tags: row.tags || row.Tags ? (typeof (row.tags || row.Tags) === 'string' 
              ? (row.tags || row.Tags).split(',').map(t => t.trim()).filter(t => t)
              : []) : [],
          };

          // Handle project assignment
          if (row.project || row.Project || row.projectName || row["Project Name"]) {
            const projectName = row.project || row.Project || row.projectName || row["Project Name"];
            const project = await Project.findOne({ name: projectName });
            if (project) {
              taskData.project = project._id;
            }
          }

          // Handle user assignment
          if (row.assignedTo || row["Assigned To"] || row.assigned_to || row.assignee) {
            const userName = row.assignedTo || row["Assigned To"] || row.assigned_to || row.assignee;
            const user = await User.findOne({ name: userName });
            if (user) {
              taskData.assignedTo = user._id;
            }
          }

          // Set createdBy
          taskData.createdBy = req.user._id;

          // Convert status and priority to lowercase
          taskData.status = taskData.status.toLowerCase().replace(/\s+/g, "_");
          taskData.priority = taskData.priority.toLowerCase();

          // Validate status values
          const validStatuses = ["todo", "in_progress", "review", "testing", "completed"];
          if (!validStatuses.includes(taskData.status)) {
            taskData.status = "todo";
          }

          // Validate priority values
          const validPriorities = ["low", "medium", "high"];
          if (!validPriorities.includes(taskData.priority)) {
            taskData.priority = "medium";
          }

          // Parse due date
          if (taskData.dueDate) {
            const parsedDate = new Date(taskData.dueDate);
            if (!isNaN(parsedDate.getTime())) {
              taskData.dueDate = parsedDate;
            } else {
              errors.push(`Row ${i + 2}: Invalid due date format`);
              continue;
            }
          }

          // Parse estimated hours
          if (taskData.estimatedHours) {
            const hours = parseFloat(taskData.estimatedHours);
            if (!isNaN(hours)) {
              taskData.estimatedHours = hours;
            }
          }

          // Create task
          const task = new Task(taskData);
          await task.save();

          // Log history
          await logTaskHistory({
            taskId: task._id,
            action: "created",
            description: createHistoryDescription("created", { title: task.title }),
            performedBy: req.user._id,
            changes: {
              before: null,
              after: {
                title: task.title,
                status: task.status,
                priority: task.priority,
              },
            },
          });

          tasks.push(task);
        } catch (error) {
          errors.push(`Row ${i + 2}: ${error.message}`);
        }
      }

      res.json({
        success: true,
        message: `${tasks.length} tasks imported successfully`,
        data: {
          imported: tasks.length,
          failed: errors.length,
          errors: errors.slice(0, 10), // Limit errors to first 10
        },
      });
    } catch (error) {
      console.error("Bulk upload error:", error);
      
      // Clean up uploaded file if still exists
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      
      res.status(500).json({
        success: false,
        message: "Failed to process file",
        error: error.message,
      });
    }
  }
);

module.exports = router;
