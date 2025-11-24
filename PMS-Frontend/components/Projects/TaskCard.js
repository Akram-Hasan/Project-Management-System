import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import {
  CalendarIcon,
  UserIcon,
  ClockIcon,
  FlagIcon,
  PencilIcon,
  TrashIcon,
  ChatBubbleLeftIcon,
} from "@heroicons/react/24/outline";

const priorityColors = {
  low: "bg-blue-100 text-blue-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-orange-100 text-orange-800",
  critical: "bg-red-100 text-red-800",
};

const statusColors = {
  todo: "bg-gray-100 text-gray-800",
  in_progress: "bg-blue-100 text-blue-800",
  review: "bg-yellow-100 text-yellow-800",
  testing: "bg-purple-100 text-purple-800",
  completed: "bg-green-100 text-green-800",
};

export default function TaskCard({
  task,
  canEdit,
  compact = true,
  onEdit,
  onDelete,
  onView,
  draggable = false,
  onDragStart,
}) {
  const { user } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);

  const formatDate = (date) => {
    if (!date) return "Not set";
    return new Date(date).toLocaleDateString();
  };

  const getDaysUntilDue = () => {
    if (!task.dueDate) return null;
    const today = new Date();
    const dueDate = new Date(task.dueDate);
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysUntilDue = getDaysUntilDue();
  const isOverdue =
    daysUntilDue !== null && daysUntilDue < 0 && task.status !== "completed";

  const canEditTask =
    canEdit ||
    (task.assignedTo && task.assignedTo._id === user?._id) ||
    (task.createdBy && task.createdBy._id === user?._id);

  const canDeleteTask = canEdit;

  const handleCardClick = (e) => {
    // Don't navigate if clicking on buttons
    if (e.target.closest('button')) {
      return;
    }
    onView();
  };

  return (
    <div
      className={`group bg-white rounded-xl border border-gray-200 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 cursor-pointer hover:-translate-y-1 ${
        compact ? "p-4" : "p-6"
      }`}
      draggable={draggable}
      onDragStart={(e) => {
        if (draggable && onDragStart) onDragStart(e, task);
      }}
      onClick={handleCardClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <h4
            className={`font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors ${
              compact ? "text-sm" : "text-base"
            }`}
          >
            {task.title}
          </h4>
          {!compact && task.description && (
            <p className="text-sm text-gray-600 mt-2 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}
        </div>

        <div className="flex items-center space-x-1 ml-3">
          {canEditTask && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
              title="Edit Task"
            >
              <PencilIcon className="w-4 h-4" />
            </button>
          )}
          {canDeleteTask && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              disabled={isDeleting}
              className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100 disabled:opacity-50"
              title="Delete Task"
            >
              <TrashIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Status and Priority */}
      <div className="flex items-center gap-2 mb-4">
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm ${
            statusColors[task.status]
          }`}
        >
          {task.status?.replace("_", " ").toUpperCase()}
        </span>
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm ${
            priorityColors[task.priority]
          }`}
        >
          <FlagIcon className="w-3 h-3 mr-1" />
          {task.priority?.toUpperCase()}
        </span>
      </div>

      {/* Due Date */}
      {task.dueDate && (
        <div
          className={`flex items-center text-xs mb-4 px-2 py-1 rounded-lg ${
            isOverdue
              ? "bg-red-50 text-red-700 border border-red-200"
              : daysUntilDue <= 3
              ? "bg-orange-50 text-orange-700 border border-orange-200"
              : "bg-gray-50 text-gray-600 border border-gray-200"
          }`}
        >
          <CalendarIcon className="w-3 h-3 mr-1.5" />
          <span className="font-medium">
            {isOverdue
              ? `${Math.abs(daysUntilDue)} days overdue`
              : daysUntilDue === 0
              ? "Due today"
              : `${daysUntilDue} days left`}
          </span>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        {/* Assignee */}
        <div className="flex items-center">
          {task.assignedTo ? (
            <div className="flex items-center">
              <div className="w-7 h-7 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-2 shadow-sm">
                <span className="text-xs font-bold text-white">
                  {task.assignedTo.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-xs font-medium text-gray-700">
                {task.assignedTo.name}
              </span>
            </div>
          ) : (
            <div className="flex items-center text-gray-400">
              <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center mr-2">
                <UserIcon className="w-3 h-3" />
              </div>
              <span className="text-xs font-medium">Unassigned</span>
            </div>
          )}
        </div>

        {/* Comments Count */}
        {task.comments && task.comments.length > 0 && (
          <div className="flex items-center text-gray-500 bg-gray-50 px-2 py-1 rounded-lg">
            <ChatBubbleLeftIcon className="w-3 h-3 mr-1" />
            <span className="text-xs font-medium">{task.comments.length}</span>
          </div>
        )}
      </div>

      {/* Progress Bar for Subtasks */}
      {task.subtasks && task.subtasks.length > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
            <span className="font-medium">Subtasks</span>
            <span className="font-semibold">
              {task.subtasks.filter((st) => st.completed).length}/
              {task.subtasks.length}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${
                  (task.subtasks.filter((st) => st.completed).length /
                    task.subtasks.length) *
                  100
                }%`,
              }}
            ></div>
          </div>
        </div>
      )}

      {/* Estimated Hours */}
      {task.estimatedHours && (
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded-lg">
          <ClockIcon className="w-3 h-3 mr-1.5" />
          <span className="font-medium">{task.estimatedHours}h estimated</span>
          {task.actualHours && (
            <span className="ml-2 text-gray-500">({task.actualHours}h actual)</span>
          )}
        </div>
      )}
    </div>
  );
}
