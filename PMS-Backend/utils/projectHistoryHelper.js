const ProjectHistory = require("../models/ProjectHistory");

/**
 * Helper function to log project history events
 * @param {Object} data - History data
 * @param {string} data.projectId - Project ID
 * @param {string} data.action - Action type
 * @param {string} data.description - Description of the action
 * @param {string} data.performedBy - User ID who performed the action
 * @param {Object} data.changes - Before/after changes
 * @param {Object} data.metadata - Additional metadata
 */
const logProjectHistory = async (data) => {
  try {
    await ProjectHistory.logAction(data);
  } catch (error) {
    console.error("Failed to log project history:", error);
    // Don't throw error to avoid breaking the main operation
  }
};

/**
 * Helper function to create history descriptions for common actions
 */
const createHistoryDescription = (action, data) => {
  const descriptions = {
    created: `Project "${data.name}" was created`,
    updated: `Project "${data.name}" was updated`,
    status_changed: `Project status changed from "${data.oldStatus}" to "${data.newStatus}"`,
    priority_changed: `Project priority changed from "${data.oldPriority}" to "${data.newPriority}"`,
    team_member_added: `Team member "${data.memberName}" was added to the project`,
    team_member_removed: `Team member "${data.memberName}" was removed from the project`,
    team_member_role_changed: `Team member "${data.memberName}" role changed from "${data.oldRole}" to "${data.newRole}"`,
    project_manager_changed: `Project manager changed from "${data.oldManager}" to "${data.newManager}"`,
    task_added: `Task "${data.taskTitle}" was added to the project`,
    task_completed: `Task "${data.taskTitle}" was completed`,
    task_deleted: `Task "${data.taskTitle}" was deleted`,
    file_uploaded: `File "${data.fileName}" was uploaded`,
    file_deleted: `File "${data.fileName}" was deleted`,
    budget_updated: `Project budget updated from ${data.oldBudget} to ${data.newBudget}`,
    timeline_updated: `Project timeline updated`,
    archived: `Project was archived`,
    unarchived: `Project was unarchived`,
    deleted: `Project was deleted`,
  };

  return descriptions[action] || `Project action: ${action}`;
};

module.exports = {
  logProjectHistory,
  createHistoryDescription,
};

