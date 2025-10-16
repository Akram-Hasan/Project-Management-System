import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import {
  CalendarIcon,
  UserGroupIcon,
  ClockIcon,
  CurrencyDollarIcon,
  EllipsisVerticalIcon,
  PencilIcon,
  EyeIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { Menu, Transition } from "@headlessui/react";
import { Fragment } from "react";

const statusColors = {
  planning: "bg-yellow-100 text-yellow-800",
  active: "bg-green-100 text-green-800",
  on_hold: "bg-orange-100 text-orange-800",
  completed: "bg-gray-100 text-gray-800",
  cancelled: "bg-red-100 text-red-800",
};

const priorityColors = {
  low: "bg-blue-100 text-blue-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-orange-100 text-orange-800",
  urgent: "bg-red-100 text-red-800",
};

export default function ProjectCard({ project, onEdit, onView, onDelete }) {
  const { user, hasPermission } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);

  const formatDate = (date) => {
    if (!date) return "Not set";
    return new Date(date).toLocaleDateString();
  };

  const formatCurrency = (amount) => {
    if (!amount) return "Not set";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const calculateProgress = () => {
    // Use backend-calculated progress if available
    if (typeof project.progress === 'number') {
      return project.progress;
    }
    
    // Fallback: Calculate from tasks if available
    if (!project.tasks || project.tasks.length === 0) return 0;
    const totalTasks = project.tasks.length;
    const completedTasks = project.tasks.filter(
      (task) => task.status === "completed"
    ).length;
    return Math.round((completedTasks / totalTasks) * 100);
  };

  const getStatusLabel = (status) => {
    const labels = {
      planning: "Planning",
      active: "Active",
      on_hold: "On Hold",
      completed: "Completed",
      cancelled: "Cancelled"
    };
    return labels[status] || status;
  };

  const progress = calculateProgress();

  const canEdit =
    hasPermission("edit_project") ||
    (project.projectManager && project.projectManager._id === user?._id) ||
    project.teamMembers?.some((member) => member._id === user?._id);

  const canDelete = hasPermission("delete_project");

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {project.name}
            </h3>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
              {project.description}
            </p>
          </div>

          <Menu as="div" className="relative ml-3">
            <Menu.Button className="flex items-center p-1 rounded-full hover:bg-gray-100">
              <EllipsisVerticalIcon className="w-5 h-5 text-gray-400" />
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
                {canEdit && (
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={onEdit}
                        className={`${
                          active ? "bg-gray-100" : ""
                        } flex w-full items-center px-4 py-2 text-sm text-gray-700`}
                      >
                        <PencilIcon className="w-4 h-4 mr-3" />
                        Edit Project
                      </button>
                    )}
                  </Menu.Item>
                )}
                {canDelete && (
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
                        {isDeleting ? "Deleting..." : "Delete Project"}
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
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              statusColors[project.status]
            }`}
          >
            {project.status?.replace("_", " ").toUpperCase()}
          </span>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              priorityColors[project.priority]
            }`}
          >
            {project.priority?.toUpperCase()}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="px-6 py-3 bg-gray-50 rounded-b-lg">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center text-gray-600">
            <CalendarIcon className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="truncate" title={`Start: ${formatDate(project.startDate)} - End: ${formatDate(project.endDate)}`}>
              Due: {formatDate(project.endDate)}
            </span>
          </div>
          <div className="flex items-center text-gray-600">
            <UserGroupIcon className="w-4 h-4 mr-2 flex-shrink-0" />
            <span>{project.teamMembers?.length || 0} members</span>
          </div>
          <div className="flex items-center text-gray-600">
            <ClockIcon className="w-4 h-4 mr-2 flex-shrink-0" />
            <span>{project.tasks?.length || 0} tasks</span>
          </div>
          <div className="flex items-center text-gray-600">
            <CurrencyDollarIcon className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="truncate">{formatCurrency(project.budget)}</span>
          </div>
        </div>
        {/* Project Manager */}
        {project.projectManager && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex items-center text-xs text-gray-500">
              <span className="font-medium">PM:</span>
              <span className="ml-1 truncate">{project.projectManager.name || 'N/A'}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
