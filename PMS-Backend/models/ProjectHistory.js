const mongoose = require("mongoose");

const projectHistorySchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        "created",
        "updated",
        "status_changed",
        "priority_changed",
        "team_member_added",
        "team_member_removed",
        "team_member_role_changed",
        "project_manager_changed",
        "task_added",
        "task_completed",
        "task_deleted",
        "file_uploaded",
        "file_deleted",
        "budget_updated",
        "timeline_updated",
        "archived",
        "unarchived",
        "deleted",
      ],
    },
    description: {
      type: String,
      required: true,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    changes: {
      // Store the changes made (before/after values)
      before: mongoose.Schema.Types.Mixed,
      after: mongoose.Schema.Types.Mixed,
    },
    metadata: {
      // Additional context for the action
      taskId: mongoose.Schema.Types.ObjectId,
      teamMemberId: mongoose.Schema.Types.ObjectId,
      fileName: String,
      fileSize: Number,
      oldValue: mongoose.Schema.Types.Mixed,
      newValue: mongoose.Schema.Types.Mixed,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better performance
projectHistorySchema.index({ project: 1, timestamp: -1 });
projectHistorySchema.index({ action: 1 });
projectHistorySchema.index({ performedBy: 1 });

// Static method to log project history
projectHistorySchema.statics.logAction = async function (data) {
  try {
    const {
      projectId,
      action,
      description,
      performedBy,
      changes = {},
      metadata = {},
    } = data;

    const historyEntry = new this({
      project: projectId,
      action,
      description,
      performedBy,
      changes,
      metadata,
    });

    await historyEntry.save();
    return historyEntry;
  } catch (error) {
    console.error("Error logging project history:", error);
    throw error;
  }
};

// Static method to get project history with pagination
projectHistorySchema.statics.getProjectHistory = async function (
  projectId,
  options = {}
) {
  try {
    const {
      page = 1,
      limit = 20,
      action,
      performedBy,
      startDate,
      endDate,
    } = options;

    const skip = (page - 1) * limit;
    const filter = { project: projectId };

    if (action) filter.action = action;
    if (performedBy) filter.performedBy = performedBy;
    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    const history = await this.find(filter)
      .populate("performedBy", "name email avatar role")
      .populate("metadata.taskId", "title")
      .populate("metadata.teamMemberId", "name email")
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit);

    const total = await this.countDocuments(filter);

    return {
      history,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        limit,
      },
    };
  } catch (error) {
    console.error("Error fetching project history:", error);
    throw error;
  }
};

module.exports = mongoose.model("ProjectHistory", projectHistorySchema);

