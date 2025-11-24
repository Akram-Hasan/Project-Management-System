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
const { sendTeamAdditionEmail } = require("../services/emailService");
const { logProjectHistory, createHistoryDescription } = require("../utils/projectHistoryHelper");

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
    if (req.query.department) filter.department = req.query.department;
    if (req.query.projectManager) filter.projectManager = req.query.projectManager;
    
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
    console.log("📊 Query params:", {
      status: req.query.status,
      priority: req.query.priority,
      department: req.query.department,
      projectManager: req.query.projectManager,
      search: req.query.search
    });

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
      department,
      budget,
      currency,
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
      department: department || "development",
      budget,
      currency: ["USD", "INR"].includes(currency) ? currency : "USD",
      client,
      projectManager: projectManager || (req.user ? req.user._id : null),
      teamMembers: req.body.teamMembers || [], // Use transformed data
      tags: tags || [],
    });

    await project.save();

    // Log project creation in history (non-blocking)
    logProjectHistory({
      projectId: project._id,
      action: "created",
      description: createHistoryDescription("created", { name: project.name }),
      performedBy: req.user ? req.user._id : null,
      changes: {
        before: null,
        after: {
          name: project.name,
          description: project.description,
          status: project.status,
          priority: project.priority,
          department: project.department,
          startDate: project.startDate,
          endDate: project.endDate,
          budget: project.budget,
          currency: project.currency,
          client: project.client,
          projectManager: project.projectManager,
          teamMembers: project.teamMembers,
        },
      },
      metadata: {
        projectManager: project.projectManager,
        teamMemberCount: project.teamMembers.length,
      },
    }).catch(err => console.error('History logging failed:', err));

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

    // Send email notifications to team members (non-blocking)
    if (req.body.teamMembers && req.body.teamMembers.length > 0) {
      const addedBy = req.user ? req.user : { name: "System", email: "system@mobiloitte.com" };
      
      // Send emails asynchronously without blocking the response
      setImmediate(async () => {
        for (const member of req.body.teamMembers) {
          try {
            const user = await User.findById(member.user).select("name email notificationPreferences");
            if (user && user.email) {
              // Check if user has email notifications enabled
              // Default to true if preferences don't exist (backward compatibility)
              const shouldSendEmail = !user.notificationPreferences || 
                (user.notificationPreferences?.emailNotifications !== false && 
                 user.notificationPreferences?.projectAllotment !== false);
              
              if (shouldSendEmail) {
                await sendTeamAdditionEmail(
                  user.email,
                  user.name,
                  project,
                  addedBy
                );
                console.log(`Team addition email sent to ${user.email}`);
              } else {
                console.log(`Skipping team addition email to ${user.email} - notifications disabled`);
              }
            }
          } catch (emailError) {
            console.error(`Failed to send team addition email:`, emailError);
            // Don't fail the request if email fails
          }
        }
      });
    }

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

      // All authenticated users can access any project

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

      // All authenticated users can edit any project

      const {
        name,
        description,
        status,
        priority,
        department,
        startDate,
        endDate,
        budget,
        currency,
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
      if (department) updateData.department = department;
      if (startDate) updateData.startDate = startDate;
      if (endDate) updateData.endDate = endDate;
      if (budget !== undefined) updateData.budget = budget;
      if (client) updateData.client = client;
      if (currency) updateData.currency = ["USD", "INR"].includes(currency) ? currency : "USD";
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

      // Check if there are actual changes before logging history
      const hasChanges = Object.keys(updateData).some(key => {
        const oldValue = project[key];
        const newValue = updatedProject[key];
        
        // Special handling for team members array
        if (key === 'teamMembers' && Array.isArray(oldValue) && Array.isArray(newValue)) {
          // Compare team members by user ID only, ignoring timestamps
          const oldUserIds = oldValue.map(member => 
            typeof member === 'object' && member.user ? member.user.toString() : member.toString()
          ).sort();
          const newUserIds = newValue.map(member => 
            typeof member === 'object' && member.user ? member.user.toString() : member.toString()
          ).sort();
          return JSON.stringify(oldUserIds) !== JSON.stringify(newUserIds);
        }
        
        // For other fields, use JSON comparison
        return JSON.stringify(oldValue) !== JSON.stringify(newValue);
      });

      // Only log history if there are actual changes
      if (hasChanges) {
        await logProjectHistory({
          projectId: req.params.id,
          action: "updated",
          description: createHistoryDescription("updated", { name: updatedProject.name }),
          performedBy: req.user._id,
          changes: {
            before: {
              name: project.name,
              description: project.description,
              status: project.status,
              priority: project.priority,
              department: project.department,
              startDate: project.startDate,
              endDate: project.endDate,
              budget: project.budget,
              currency: project.currency,
              client: project.client,
              teamMembers: project.teamMembers,
              tags: project.tags,
            },
            after: {
              name: updatedProject.name,
              description: updatedProject.description,
              status: updatedProject.status,
              priority: updatedProject.priority,
              department: updatedProject.department,
              startDate: updatedProject.startDate,
              endDate: updatedProject.endDate,
              budget: updatedProject.budget,
              currency: updatedProject.currency,
              client: updatedProject.client,
              teamMembers: updatedProject.teamMembers,
              tags: updatedProject.tags,
            },
          },
          metadata: {
            changedFields: Object.keys(updateData),
          },
        });
      }

      // Send email notifications to newly added team members
      if (teamMembers && teamMembers.length > 0) {
        const addedBy = req.user ? req.user : { name: "System", email: "system@mobiloitte.com" };
        
        // Get original team members to identify new additions
        const originalTeamMemberIds = project.teamMembers.map(member => member.user.toString());
        const newTeamMemberIds = req.body.teamMembers.map(member => member.user.toString());
        
        // Find newly added members
        const newlyAddedMemberIds = newTeamMemberIds.filter(id => !originalTeamMemberIds.includes(id));
        
        for (const memberId of newlyAddedMemberIds) {
          const user = await User.findById(memberId).select("name email notificationPreferences");
          if (user && user.email) {
            // Check if user has email notifications enabled
            // Default to true if preferences don't exist (backward compatibility)
            const shouldSendEmail = !user.notificationPreferences || 
              (user.notificationPreferences?.emailNotifications !== false && 
               user.notificationPreferences?.projectAllotment !== false);
            
            if (shouldSendEmail) {
              try {
                await sendTeamAdditionEmail(
                  user.email,
                  user.name,
                  updatedProject,
                  addedBy
                );
                console.log(`Team addition email sent to ${user.email}`);
              } catch (emailError) {
                console.error(`Failed to send team addition email to ${user.email}:`, emailError);
                // Don't fail the request if email fails
              }
            } else {
              console.log(`Skipping team addition email to ${user.email} - notifications disabled`);
            }
          }
        }
      }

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

      // All authenticated users can delete any project

      // Delete all tasks associated with this project
      await Task.deleteMany({ project: req.params.id });

      // Log project deletion in history
      await logProjectHistory({
        projectId: req.params.id,
        action: "deleted",
        description: createHistoryDescription("deleted", { name: project.name }),
        performedBy: req.user._id,
        changes: {
          before: {
            name: project.name,
            description: project.description,
            status: project.status,
            priority: project.priority,
            department: project.department,
            teamMembers: project.teamMembers.length,
          },
          after: null,
        },
        metadata: {
          projectName: project.name,
          teamMemberCount: project.teamMembers.length,
        },
      });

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

// @route   POST /api/projects/:id/members
// @desc    Add member to a project
// @access  Private (Admin or Project Manager or Project's PM)
router.post(
  "/:id/members",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const { userId, role = "developer" } = req.body;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: "User ID is required",
        });
      }

      const [project, user] = await Promise.all([
        Project.findById(req.params.id),
        User.findById(userId).select("name email notificationPreferences"),
      ]);

      if (!project) {
        return res.status(404).json({ success: false, message: "Project not found" });
      }
      if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
      }

      // All authenticated users can add members to any project

      // Prevent duplicates
      const alreadyMember = project.teamMembers.some(
        (m) => m.user.toString() === userId.toString()
      );
      if (alreadyMember) {
        return res.status(400).json({
          success: false,
          message: "User is already a project member",
        });
      }

      project.teamMembers.push({ user: userId, role, joinedAt: new Date() });
      await project.save();

      // Log team member addition in history
      await logProjectHistory({
        projectId: project._id,
        action: "team_member_added",
        description: createHistoryDescription("team_member_added", { memberName: user.name }),
        performedBy: req.user._id,
        changes: {
          before: { teamMembers: project.teamMembers.length - 1 },
          after: { teamMembers: project.teamMembers.length },
        },
        metadata: {
          teamMemberId: userId,
          role: role,
          memberName: user.name,
          memberEmail: user.email,
        },
      });

      // Add project to user's projects list
      await User.findByIdAndUpdate(userId, { $addToSet: { projects: project._id } });

      await project.populate([
        { path: "projectManager", select: "name email role" },
        { path: "teamMembers.user", select: "name email role avatar" },
      ]);

      // Send email notification to the newly added team member
      if (user.email) {
        // Check if user has email notifications enabled
        // Default to true if preferences don't exist (backward compatibility)
        const shouldSendEmail = !user.notificationPreferences || 
          (user.notificationPreferences?.emailNotifications !== false && 
           user.notificationPreferences?.projectAllotment !== false);
        
        if (shouldSendEmail) {
          try {
            const addedBy = req.user ? req.user : { name: "System", email: "system@mobiloitte.com" };
            await sendTeamAdditionEmail(
              user.email,
              user.name,
              project,
              addedBy
            );
            console.log(`Team addition email sent to ${user.email}`);
          } catch (emailError) {
            console.error(`Failed to send team addition email to ${user.email}:`, emailError);
            // Don't fail the request if email fails
          }
        } else {
          console.log(`Skipping team addition email to ${user.email} - notifications disabled`);
        }
      }

      // Emit real-time update
      if (req.io) {
        req.io.to(`project-${project._id}`).emit("project-updated", {
          project,
          updatedBy: req.user,
        });
      }

      return res.status(201).json({
        success: true,
        message: "Member added successfully",
        data: { project },
      });
    } catch (error) {
      console.error("Add project member error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to add project member",
      });
    }
  }
);

// @route   DELETE /api/projects/:id/members/:userId
// @desc    Remove member from a project
// @access  Private (Admin or Project Manager or Project's PM)
router.delete(
  "/:id/members/:userId",
  authenticateToken,
  validateObjectId("id"),
  validateObjectId("userId"),
  async (req, res) => {
    try {
      const { id, userId } = req.params;
      const project = await Project.findById(id);

      if (!project) {
        return res.status(404).json({ success: false, message: "Project not found" });
      }

      // All authenticated users can remove members from any project

      // Prevent removing the project manager
      if (project.projectManager && project.projectManager.toString() === userId) {
        return res.status(400).json({
          success: false,
          message: "Cannot remove the project manager from team members",
        });
      }

      const beforeCount = project.teamMembers.length;
      project.teamMembers = project.teamMembers.filter(
        (m) => m.user.toString() !== userId.toString()
      );

      if (project.teamMembers.length === beforeCount) {
        return res.status(404).json({ success: false, message: "Member not found" });
      }

      // Get user info for history logging
      const removedUser = await User.findById(userId).select("name email");

      await project.save();

      // Log team member removal in history
      await logProjectHistory({
        projectId: project._id,
        action: "team_member_removed",
        description: createHistoryDescription("team_member_removed", { memberName: removedUser.name }),
        performedBy: req.user._id,
        changes: {
          before: { teamMembers: beforeCount },
          after: { teamMembers: project.teamMembers.length },
        },
        metadata: {
          teamMemberId: userId,
          memberName: removedUser.name,
          memberEmail: removedUser.email,
        },
      });

      await User.findByIdAndUpdate(userId, { $pull: { projects: project._id } });

      await project.populate([
        { path: "projectManager", select: "name email role" },
        { path: "teamMembers.user", select: "name email role avatar" },
      ]);

      if (req.io) {
        req.io.to(`project-${project._id}`).emit("project-updated", {
          project,
          updatedBy: req.user,
        });
      }

      return res.json({
        success: true,
        message: "Member removed successfully",
        data: { project },
      });
    } catch (error) {
      console.error("Remove project member error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to remove project member",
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
