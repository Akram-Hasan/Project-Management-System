const mongoose = require("mongoose");

const taskHistorySchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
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
        "assigned",
        "unassigned",
        "reassigned",
        "due_date_changed",
        "estimated_hours_changed",
        "actual_hours_changed",
        "tags_updated",
        "description_updated",
        "title_updated",
        "comment_added",
        "subtask_added",
        "subtask_completed",
        "subtask_deleted",
        "attachment_added",
        "attachment_deleted",
        "dependency_added",
        "dependency_removed",
        "completed",
        "reopened",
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
      required: true,
    },
    changes: {
      // Store the changes made (before/after values)
      before: mongoose.Schema.Types.Mixed,
      after: mongoose.Schema.Types.Mixed,
    },
    metadata: {
      // Additional context for the action
      commentId: mongoose.Schema.Types.ObjectId,
      subtaskId: mongoose.Schema.Types.ObjectId,
      attachmentId: mongoose.Schema.Types.ObjectId,
      dependencyId: mongoose.Schema.Types.ObjectId,
      oldValue: mongoose.Schema.Types.Mixed,
      newValue: mongoose.Schema.Types.Mixed,
      fieldName: String,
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
taskHistorySchema.index({ task: 1, timestamp: -1 });
taskHistorySchema.index({ action: 1 });
taskHistorySchema.index({ performedBy: 1 });

// Static method to log task history
taskHistorySchema.statics.logAction = async function (data) {
  try {
    const {
      taskId,
      action,
      description,
      performedBy,
      changes = {},
      metadata = {},
    } = data;

    const historyEntry = new this({
      task: taskId,
      action,
      description,
      performedBy,
      changes,
      metadata,
    });

    await historyEntry.save();
    return historyEntry;
  } catch (error) {
    console.error("Error logging task history:", error);
    throw error;
  }
};

// Static method to get task history with pagination
taskHistorySchema.statics.getTaskHistory = async function (
  taskId,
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
    const filter = { task: taskId };

    if (action) filter.action = action;
    if (performedBy) filter.performedBy = performedBy;
    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = new Date(startDate);
      if (endDate) filter.timestamp.$lte = new Date(endDate);
    }

    const history = await this.find(filter)
      .populate("performedBy", "name email avatar role")
      .populate("metadata.commentId", "text")
      .populate("metadata.subtaskId", "title")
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
    console.error("Error fetching task history:", error);
    throw error;
  }
};

// Static method to get task history statistics
taskHistorySchema.statics.getTaskHistoryStats = async function (taskId) {
  try {
    const totalActions = await this.countDocuments({ task: taskId });

    const actionsByType = await this.aggregate([
      { $match: { task: new mongoose.Types.ObjectId(taskId) } },
      { $group: { _id: "$action", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const recentActivity = await this.find({ task: taskId })
      .populate("performedBy", "name email avatar")
      .sort({ timestamp: -1 })
      .limit(5);

    const activityByUser = await this.aggregate([
      { $match: { task: new mongoose.Types.ObjectId(taskId) } },
      {
        $group: {
          _id: "$performedBy",
          count: { $sum: 1 },
          lastActivity: { $max: "$timestamp" },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 1,
          count: 1,
          lastActivity: 1,
          "user.name": 1,
          "user.email": 1,
          "user.avatar": 1,
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    return {
      totalActions,
      actionsByType,
      recentActivity,
      activityByUser,
    };
  } catch (error) {
    console.error("Error fetching task history statistics:", error);
    throw error;
  }
};

module.exports = mongoose.model("TaskHistory", taskHistorySchema);
