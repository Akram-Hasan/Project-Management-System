const express = require("express");
const Team = require("../models/Team");
const User = require("../models/User");
const {
  authenticateToken,
  requireManager,
  requireTeamLead,
} = require("../middleware/auth");
const {
  validateTeam,
  validateObjectId,
  validatePagination,
} = require("../middleware/validation");

const router = express.Router();

// @route   GET /api/teams
// @desc    Get all teams with pagination and filtering
// @access  Private
router.get("/", authenticateToken, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};

    // Non-admin users can only see teams they're part of
    if (!["admin", "superAdmin", "project_manager"].includes(req.user.role)) {
      filter.$or = [
        { teamLead: req.user._id },
        { "members.user": req.user._id },
      ];
    }

    if (req.query.department) filter.department = req.query.department;
    if (req.query.isActive !== undefined)
      filter.isActive = req.query.isActive === "true";
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: "i" } },
        { description: { $regex: req.query.search, $options: "i" } },
        { skills: { $in: [new RegExp(req.query.search, "i")] } },
      ];
    }

    const teams = await Team.find(filter)
      .populate("teamLead", "name email role avatar")
      .populate("members.user", "name email role avatar department")
      .populate("projects", "name status priority")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Team.countDocuments(filter);

    res.json({
      success: true,
      data: {
        teams,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit,
        },
      },
    });
  } catch (error) {
    console.error("Get teams error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch teams",
    });
  }
});

// @route   POST /api/teams
// @desc    Create new team
// @access  Private (Manager+)
router.post(
  "/",
  authenticateToken,
  requireManager,
  validateTeam,
  async (req, res) => {
    try {
      const { name, description, department, teamLead, members, skills } =
        req.body;

      // Verify team lead exists
      const teamLeadUser = await User.findById(teamLead);
      if (!teamLeadUser) {
        return res.status(404).json({
          success: false,
          message: "Team lead not found",
        });
      }

      // Verify members exist
      if (members && members.length > 0) {
        const memberIds = members.map((member) => member.user);
        const users = await User.find({ _id: { $in: memberIds } });

        if (users.length !== memberIds.length) {
          return res.status(400).json({
            success: false,
            message: "One or more team members not found",
          });
        }
      }

      const team = new Team({
        name,
        description,
        department,
        teamLead,
        members: members || [],
        skills: skills || [],
      });

      await team.save();

      // Update users' teams array
      const allUserIds = [teamLead];
      if (members && members.length > 0) {
        allUserIds.push(...members.map((member) => member.user));
      }

      await User.updateMany(
        { _id: { $in: allUserIds } },
        { $addToSet: { teams: team._id } }
      );

      await team.populate([
        { path: "teamLead", select: "name email role avatar" },
        { path: "members.user", select: "name email role avatar department" },
      ]);

      res.status(201).json({
        success: true,
        message: "Team created successfully",
        data: { team },
      });
    } catch (error) {
      console.error("Create team error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create team",
      });
    }
  }
);

// @route   GET /api/teams/:id
// @desc    Get team by ID
// @access  Private
router.get(
  "/:id",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const team = await Team.findById(req.params.id)
        .populate("teamLead", "name email role avatar department phone")
        .populate(
          "members.user",
          "name email role avatar department phone skills"
        )
        .populate(
          "projects",
          "name status priority startDate endDate progress"
        );

      if (!team) {
        return res.status(404).json({
          success: false,
          message: "Team not found",
        });
      }

      // Check if user has access to this team
      const hasAccess =
        ["admin", "superAdmin", "project_manager"].includes(req.user.role) ||
        team.teamLead._id.toString() === req.user._id.toString() ||
        team.isMember(req.user._id);

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      res.json({
        success: true,
        data: { team },
      });
    } catch (error) {
      console.error("Get team error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch team",
      });
    }
  }
);

// @route   PUT /api/teams/:id
// @desc    Update team
// @access  Private (Manager+ or Team Lead)
router.put(
  "/:id",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const team = await Team.findById(req.params.id);

      if (!team) {
        return res.status(404).json({
          success: false,
          message: "Team not found",
        });
      }

      // Check permissions
      const canEdit =
        ["admin", "superAdmin", "project_manager"].includes(req.user.role) ||
        team.teamLead.toString() === req.user._id.toString();

      if (!canEdit) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      const {
        name,
        description,
        department,
        teamLead,
        members,
        skills,
        isActive,
      } = req.body;

      // Verify team lead exists if provided
      if (teamLead) {
        const teamLeadUser = await User.findById(teamLead);
        if (!teamLeadUser) {
          return res.status(404).json({
            success: false,
            message: "Team lead not found",
          });
        }
      }

      // Verify members exist if provided
      if (members && members.length > 0) {
        const memberIds = members.map((member) => member.user);
        const users = await User.find({ _id: { $in: memberIds } });

        if (users.length !== memberIds.length) {
          return res.status(400).json({
            success: false,
            message: "One or more team members not found",
          });
        }
      }

      const updateData = {};
      if (name) updateData.name = name;
      if (description !== undefined) updateData.description = description;
      if (department) updateData.department = department;
      if (teamLead) updateData.teamLead = teamLead;
      if (members) updateData.members = members;
      if (skills) updateData.skills = skills;
      if (isActive !== undefined) updateData.isActive = isActive;

      const updatedTeam = await Team.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true, runValidators: true }
      ).populate([
        { path: "teamLead", select: "name email role avatar" },
        { path: "members.user", select: "name email role avatar department" },
      ]);

      res.json({
        success: true,
        message: "Team updated successfully",
        data: { team: updatedTeam },
      });
    } catch (error) {
      console.error("Update team error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update team",
      });
    }
  }
);

// @route   DELETE /api/teams/:id
// @desc    Delete team
// @access  Private (Admin or Manager)
router.delete(
  "/:id",
  authenticateToken,
  requireManager,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const team = await Team.findById(req.params.id);

      if (!team) {
        return res.status(404).json({
          success: false,
          message: "Team not found",
        });
      }

      // Remove team from users' teams array
      const allUserIds = [team.teamLead];
      if (team.members && team.members.length > 0) {
        allUserIds.push(...team.members.map((member) => member.user));
      }

      await User.updateMany(
        { _id: { $in: allUserIds } },
        { $pull: { teams: req.params.id } }
      );

      await Team.findByIdAndDelete(req.params.id);

      res.json({
        success: true,
        message: "Team deleted successfully",
      });
    } catch (error) {
      console.error("Delete team error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete team",
      });
    }
  }
);

// @route   POST /api/teams/:id/members
// @desc    Add member to team
// @access  Private (Manager+ or Team Lead)
router.post(
  "/:id/members",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const { userId, role = "junior" } = req.body;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: "User ID is required",
        });
      }

      const team = await Team.findById(req.params.id);

      if (!team) {
        return res.status(404).json({
          success: false,
          message: "Team not found",
        });
      }

      // Check permissions
      const canEdit =
        ["admin", "superAdmin", "project_manager"].includes(req.user.role) ||
        team.teamLead.toString() === req.user._id.toString();

      if (!canEdit) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      // Verify user exists
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      await team.addMember(userId, role);

      // Update user's teams array
      await User.findByIdAndUpdate(userId, {
        $addToSet: { teams: team._id },
      });

      await team.populate("members.user", "name email role avatar");

      res.status(201).json({
        success: true,
        message: "Member added successfully",
        data: {
          member: team.members[team.members.length - 1],
        },
      });
    } catch (error) {
      console.error("Add member error:", error);
      res.status(500).json({
        success: false,
        message: error.message || "Failed to add member",
      });
    }
  }
);

// @route   DELETE /api/teams/:id/members/:userId
// @desc    Remove member from team
// @access  Private (Manager+ or Team Lead)
router.delete(
  "/:id/members/:userId",
  authenticateToken,
  validateObjectId("id"),
  async (req, res) => {
    try {
      const team = await Team.findById(req.params.id);

      if (!team) {
        return res.status(404).json({
          success: false,
          message: "Team not found",
        });
      }

      // Check permissions
      const canEdit =
        ["admin", "superAdmin", "project_manager"].includes(req.user.role) ||
        team.teamLead.toString() === req.user._id.toString();

      if (!canEdit) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      // Cannot remove team lead
      if (team.teamLead.toString() === req.params.userId) {
        return res.status(400).json({
          success: false,
          message: "Cannot remove team lead. Transfer leadership first.",
        });
      }

      await team.removeMember(req.params.userId);

      // Update user's teams array
      await User.findByIdAndUpdate(req.params.userId, {
        $pull: { teams: team._id },
      });

      res.json({
        success: true,
        message: "Member removed successfully",
      });
    } catch (error) {
      console.error("Remove member error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to remove member",
      });
    }
  }
);

// @route   GET /api/teams/stats/overview
// @desc    Get team statistics
// @access  Private (Manager+)
router.get(
  "/stats/overview",
  authenticateToken,
  requireManager,
  async (req, res) => {
    try {
      const totalTeams = await Team.countDocuments();
      const activeTeams = await Team.countDocuments({ isActive: true });

      // Teams by department
      const teamsByDepartment = await Team.aggregate([
        { $group: { _id: "$department", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]);

      // Average team size
      const teamSizes = await Team.aggregate([
        { $project: { memberCount: { $size: "$members" } } },
        { $group: { _id: null, avgSize: { $avg: "$memberCount" } } },
      ]);

      const averageTeamSize =
        teamSizes.length > 0 ? Math.round(teamSizes[0].avgSize) : 0;

      res.json({
        success: true,
        data: {
          totalTeams,
          activeTeams,
          teamsByDepartment,
          averageTeamSize,
        },
      });
    } catch (error) {
      console.error("Get team stats error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch team statistics",
      });
    }
  }
);

module.exports = router;
