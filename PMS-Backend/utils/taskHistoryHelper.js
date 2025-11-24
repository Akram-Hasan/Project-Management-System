const TaskHistory = require("../models/TaskHistory");

/**
 * Helper function to log task history events
 * @param {Object} data - History data
 * @param {string} data.taskId - Task ID
 * @param {string} data.action - Action type
 * @param {string} data.description - Description of the action
 * @param {string} data.performedBy - User ID who performed the action
 * @param {Object} data.changes - Before/after changes
 * @param {Object} data.metadata - Additional metadata
 */
const logTaskHistory = async (data) => {
  try {
    await TaskHistory.logAction(data);
  } catch (error) {
    console.error("Failed to log task history:", error);
    // Don't throw error to avoid breaking the main operation
  }
};

/**
 * Helper function to create history descriptions for common actions
 */
const createHistoryDescription = (action, data) => {
  const descriptions = {
    created: `Task "${data.title}" was created`,
    updated: `Task "${data.title}" was updated`,
    status_changed: `Task status changed from "${data.oldStatus}" to "${data.newStatus}"`,
    priority_changed: `Task priority changed from "${data.oldPriority}" to "${data.newPriority}"`,
    assigned: `Task assigned to ${data.assigneeName}`,
    unassigned: `Task unassigned from ${data.assigneeName}`,
    reassigned: `Task reassigned from ${data.oldAssigneeName} to ${data.newAssigneeName}`,
    due_date_changed: `Due date changed from "${data.oldDueDate}" to "${data.newDueDate}"`,
    estimated_hours_changed: `Estimated hours changed from ${data.oldHours} to ${data.newHours}`,
    actual_hours_changed: `Actual hours changed from ${data.oldHours} to ${data.newHours}`,
    tags_updated: `Tags updated`,
    description_updated: `Description updated`,
    title_updated: `Title changed from "${data.oldTitle}" to "${data.newTitle}"`,
    comment_added: `Comment added`,
    subtask_added: `Subtask "${data.subtaskTitle}" added`,
    subtask_completed: `Subtask "${data.subtaskTitle}" completed`,
    subtask_deleted: `Subtask "${data.subtaskTitle}" deleted`,
    attachment_added: `Attachment "${data.fileName}" added`,
    attachment_deleted: `Attachment "${data.fileName}" deleted`,
    dependency_added: `Dependency added`,
    dependency_removed: `Dependency removed`,
    completed: `Task completed`,
    reopened: `Task reopened`,
    deleted: `Task deleted`,
  };

  return descriptions[action] || `Task ${action.replace("_", " ")}`;
};

/**
 * Helper function to format field names for display
 */
const formatFieldName = (fieldName) => {
  const fieldMap = {
    title: "Title",
    description: "Description",
    status: "Status",
    priority: "Priority",
    assignedTo: "Assigned To",
    dueDate: "Due Date",
    estimatedHours: "Estimated Hours",
    actualHours: "Actual Hours",
    tags: "Tags",
    project: "Project",
  };

  return fieldMap[fieldName] || fieldName;
};

/**
 * Helper function to format values for display
 */
const formatValue = (value, fieldName) => {
  if (value === null || value === undefined) return "None";
  
  switch (fieldName) {
    case "dueDate":
      return new Date(value).toLocaleDateString();
    case "estimatedHours":
    case "actualHours":
      return `${value} hours`;
    case "tags":
      return Array.isArray(value) ? value.join(", ") : value;
    case "assignedTo":
      return value?.name || "Unassigned";
    case "project":
      return value?.name || "No project";
    default:
      return String(value);
  }
};

module.exports = {
  logTaskHistory,
  createHistoryDescription,
  formatFieldName,
  formatValue,
};
