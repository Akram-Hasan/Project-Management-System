import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import {
  CalendarIcon,
  UserGroupIcon,
  ClockIcon,
  CurrencyDollarIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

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
  critical: "bg-red-100 text-red-800", // Changed from 'urgent' to 'critical' to match backend
};

export default function ProjectCard({ project, onEdit, onView, onDelete }) {
  const { user, hasPermission } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);

  const formatDate = (date) => {
    if (!date) return "Not set";
    return new Date(date).toLocaleDateString();
  };

  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return "Not set";
    const currency = project.currency || "USD";
    const locale = currency === "INR" ? "en-IN" : "en-US";
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
      }).format(Number(amount));
    } catch (_) {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(Number(amount));
    }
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

  // All authenticated users can edit and delete any project
  const canEdit = true;
  const canDelete = true;

  const handleCardClick = (e) => {
    // Don't navigate if clicking on buttons
    if (e.target.closest('button')) {
      return;
    }
    onView();
  };

  return (
    <div 
      className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200 cursor-pointer"
      onClick={handleCardClick}
    >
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

          <div className="flex items-center space-x-2 ml-4">
            {canEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
                className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-gray-200 hover:border-green-300"
                title="Edit Project"
              >
                <PencilIcon className="h-5 w-5" />
              </button>
            )}
            {canDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                disabled={isDeleting}
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-gray-200 hover:border-red-300 disabled:opacity-50"
                title="Delete Project"
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            )}
          </div>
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
          <div className="flex items-center text-gray-700">
            <CalendarIcon className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="truncate font-medium" title={`Start: ${formatDate(project.startDate)} - End: ${formatDate(project.endDate)}`}>
              Due: {formatDate(project.endDate)}
            </span>
          </div>
          <div className="flex items-center text-gray-700">
            <UserGroupIcon className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="font-medium">{project.teamMembers?.length || 0} members</span>
          </div>
          <div className="flex items-center text-gray-700">
            <ClockIcon className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="font-medium">{project.tasks?.length || 0} tasks</span>
          </div>
          <div className="flex items-center text-gray-700">
            <CurrencyDollarIcon className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="truncate font-medium">{formatCurrency(project.budget)}</span>
          </div>
        </div>
        {/* Project Manager and Department */}
        {(project.projectManager || project.department) && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex items-center justify-between text-xs text-gray-600">
              <div className="flex items-center">
                {project.projectManager ? (
                  <>
                    <span className="font-semibold">PM:</span>
                    <span className="ml-1 truncate">{project.projectManager.name || 'N/A'}</span>
                  </>
                ) : (
                  <span className="text-gray-400">No PM assigned</span>
                )}
              </div>
              {project.department && (
                <div className="flex items-center">
                  <span className="font-semibold">Dept:</span>
                  <span className="ml-1 truncate capitalize">{project.department}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
