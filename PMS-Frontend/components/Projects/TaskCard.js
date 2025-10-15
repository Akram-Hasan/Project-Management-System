import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import {
  CalendarIcon,
  UserIcon,
  ClockIcon,
  FlagIcon,
  EllipsisVerticalIcon,
  PencilIcon,
  TrashIcon,
  ChatBubbleLeftIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";
import { Menu, Transition } from "@headlessui/react";
import { Fragment } from "react";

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

  return (
    <div
      className={`bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow duration-200 ${
        compact ? "p-4" : "p-6"
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h4
            className={`font-medium text-gray-900 truncate ${
              compact ? "text-sm" : "text-base"
            }`}
          >
            {task.title}
          </h4>
          {!compact && task.description && (
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
              {task.description}
            </p>
          )}
        </div>

        <Menu as="div" className="relative ml-2">
          <Menu.Button className="flex items-center p-1 rounded-full hover:bg-gray-100">
            <EllipsisVerticalIcon className="w-4 h-4 text-gray-400" />
          </Menu.Button>
          <Transition
            as={Fragment}
            enter="transition ease-out duration-100"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="transform opacity-100 scale-100"
            leaveTo="transform opacity-0 scale-95"
          >
            <Menu.Items className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={onView}
                    className={`${
                      active ? "bg-gray-100" : ""
                    } flex w-full items-center px-4 py-2 text-sm text-gray-700`}
                  >
                    <EyeIcon className="w-4 h-4 mr-3" />
                    View Details
                  </button>
                )}
              </Menu.Item>
              {canEditTask && (
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={onEdit}
                      className={`${
                        active ? "bg-gray-100" : ""
                      } flex w-full items-center px-4 py-2 text-sm text-gray-700`}
                    >
                      <PencilIcon className="w-4 h-4 mr-3" />
                      Edit Task
                    </button>
                  )}
                </Menu.Item>
              )}
              {canDeleteTask && (
                <Menu.Item>
                  {({ active }) => (
                    <button
                      onClick={onDelete}
                      disabled={isDeleting}
                      className={`${
                        active ? "bg-gray-100" : ""
                      } flex w-full items-center px-4 py-2 text-sm text-red-700 disabled:opacity-50`}
                    >
                      <TrashIcon className="w-4 h-4 mr-3" />
                      {isDeleting ? "Deleting..." : "Delete Task"}
                    </button>
                  )}
                </Menu.Item>
              )}
            </Menu.Items>
          </Transition>
        </Menu>
      </div>

      {/* Status and Priority */}
      <div className="flex items-center gap-2 mb-3">
        <span
          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
            statusColors[task.status]
          }`}
        >
          {task.status?.replace("_", " ").toUpperCase()}
        </span>
        <span
          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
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
          className={`flex items-center text-xs mb-3 ${
            isOverdue
              ? "text-red-600"
              : daysUntilDue <= 3
              ? "text-orange-600"
              : "text-gray-600"
          }`}
        >
          <CalendarIcon className="w-3 h-3 mr-1" />
          <span>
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
              <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center mr-2">
                <span className="text-xs font-medium text-gray-700">
                  {task.assignedTo.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-xs text-gray-600">
                {task.assignedTo.name}
              </span>
            </div>
          ) : (
            <div className="flex items-center text-gray-400">
              <UserIcon className="w-4 h-4 mr-1" />
              <span className="text-xs">Unassigned</span>
            </div>
          )}
        </div>

        {/* Comments Count */}
        {task.comments && task.comments.length > 0 && (
          <div className="flex items-center text-gray-500">
            <ChatBubbleLeftIcon className="w-4 h-4 mr-1" />
            <span className="text-xs">{task.comments.length}</span>
          </div>
        )}
      </div>

      {/* Progress Bar for Subtasks */}
      {task.subtasks && task.subtasks.length > 0 && (
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
            <span>Subtasks</span>
            <span>
              {task.subtasks.filter((st) => st.completed).length}/
              {task.subtasks.length}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1">
            <div
              className="bg-blue-600 h-1 rounded-full transition-all duration-300"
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
        <div className="mt-3 flex items-center text-xs text-gray-600">
          <ClockIcon className="w-3 h-3 mr-1" />
          <span>{task.estimatedHours}h estimated</span>
          {task.actualHours && (
            <span className="ml-2">({task.actualHours}h actual)</span>
          )}
        </div>
      )}
    </div>
  );
}
