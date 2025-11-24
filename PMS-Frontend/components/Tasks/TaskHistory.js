import { useState, useEffect } from "react";
import { useQuery } from "react-query";
import { api } from "../../utils/api";
import LoadingSpinner from "../UI/LoadingSpinner";
import FilterSelect from "../UI/FilterSelect";
import {
  ClockIcon,
  UserIcon,
  DocumentTextIcon,
  UserGroupIcon,
  TrashIcon,
  PlusIcon,
  PencilIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  TagIcon,
  FolderIcon,
  ArchiveBoxIcon,
  ArrowPathIcon,
  ChatBubbleLeftIcon,
  ListBulletIcon,
  PaperClipIcon,
  LinkIcon,
  FunnelIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

const actionIcons = {
  created: PlusIcon,
  updated: PencilIcon,
  status_changed: ArrowPathIcon,
  priority_changed: ExclamationTriangleIcon,
  assigned: UserGroupIcon,
  unassigned: UserGroupIcon,
  reassigned: UserGroupIcon,
  due_date_changed: CalendarIcon,
  estimated_hours_changed: ClockIcon,
  actual_hours_changed: ClockIcon,
  tags_updated: TagIcon,
  description_updated: DocumentTextIcon,
  title_updated: DocumentTextIcon,
  comment_added: ChatBubbleLeftIcon,
  subtask_added: ListBulletIcon,
  subtask_completed: CheckCircleIcon,
  subtask_deleted: TrashIcon,
  attachment_added: PaperClipIcon,
  attachment_deleted: TrashIcon,
  dependency_added: LinkIcon,
  dependency_removed: LinkIcon,
  completed: CheckCircleIcon,
  reopened: ArrowPathIcon,
  deleted: TrashIcon,
};

const actionColors = {
  created: "text-green-600 bg-green-100",
  updated: "text-blue-600 bg-blue-100",
  status_changed: "text-purple-600 bg-purple-100",
  priority_changed: "text-orange-600 bg-orange-100",
  assigned: "text-green-600 bg-green-100",
  unassigned: "text-red-600 bg-red-100",
  reassigned: "text-indigo-600 bg-indigo-100",
  due_date_changed: "text-cyan-600 bg-cyan-100",
  estimated_hours_changed: "text-yellow-600 bg-yellow-100",
  actual_hours_changed: "text-yellow-600 bg-yellow-100",
  tags_updated: "text-blue-600 bg-blue-100",
  description_updated: "text-gray-600 bg-gray-100",
  title_updated: "text-gray-600 bg-gray-100",
  comment_added: "text-blue-600 bg-blue-100",
  subtask_added: "text-green-600 bg-green-100",
  subtask_completed: "text-green-600 bg-green-100",
  subtask_deleted: "text-red-600 bg-red-100",
  attachment_added: "text-gray-600 bg-gray-100",
  attachment_deleted: "text-red-600 bg-red-100",
  dependency_added: "text-blue-600 bg-blue-100",
  dependency_removed: "text-red-600 bg-red-100",
  completed: "text-green-600 bg-green-100",
  reopened: "text-orange-600 bg-orange-100",
  deleted: "text-red-600 bg-red-100",
};

export default function TaskHistory({ task }) {
  const [filters, setFilters] = useState({
    action: "",
    performedBy: "",
    startDate: "",
    endDate: "",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const {
    data: historyData,
    isLoading,
    error,
    refetch,
  } = useQuery(
    ["task-history", task._id, currentPage, filters],
    () => api.getTaskHistory(task._id, { page: currentPage, ...filters }),
    {
      enabled: !!task._id,
      staleTime: 30000,
    }
  );

  const {
    data: statsData,
    isLoading: statsLoading,
  } = useQuery(
    ["task-history-stats", task._id],
    () => api.getTaskHistoryStats(task._id),
    {
      enabled: !!task._id,
      staleTime: 60000,
    }
  );

  const history = historyData?.data?.history || [];
  const pagination = historyData?.data?.pagination || {};
  const stats = statsData?.data || {};

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const formatActionName = (action) => {
    return action
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      action: "",
      performedBy: "",
      startDate: "",
      endDate: "",
    });
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const hasActiveFilters = Object.values(filters).some((value) => value !== "");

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

  const renderChanges = (changes) => {
    if (!changes || (!changes.before && !changes.after)) return null;

    const fields = new Set([
      ...Object.keys(changes.before || {}),
      ...Object.keys(changes.after || {}),
    ]);

    return (
      <div className="mt-2 space-y-1">
        {Array.from(fields).map((field) => {
          const oldValue = changes.before?.[field];
          const newValue = changes.after?.[field];
          
          if (oldValue === newValue) return null;

          return (
            <div key={field} className="text-sm">
              <span className="font-medium text-gray-700">
                {formatFieldName(field)}:
              </span>
              <div className="ml-2">
                {oldValue !== undefined && (
                  <div className="text-red-600">
                    <span className="font-medium">From:</span> {formatValue(oldValue, field)}
                  </div>
                )}
                {newValue !== undefined && (
                  <div className="text-green-600">
                    <span className="font-medium">To:</span> {formatValue(newValue, field)}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const actionOptions = [
    { value: "created", label: "Created" },
    { value: "updated", label: "Updated" },
    { value: "status_changed", label: "Status Changed" },
    { value: "priority_changed", label: "Priority Changed" },
    { value: "assigned", label: "Assigned" },
    { value: "unassigned", label: "Unassigned" },
    { value: "reassigned", label: "Reassigned" },
    { value: "due_date_changed", label: "Due Date Changed" },
    { value: "estimated_hours_changed", label: "Estimated Hours Changed" },
    { value: "actual_hours_changed", label: "Actual Hours Changed" },
    { value: "tags_updated", label: "Tags Updated" },
    { value: "description_updated", label: "Description Updated" },
    { value: "title_updated", label: "Title Updated" },
    { value: "comment_added", label: "Comment Added" },
    { value: "subtask_added", label: "Subtask Added" },
    { value: "subtask_completed", label: "Subtask Completed" },
    { value: "subtask_deleted", label: "Subtask Deleted" },
    { value: "attachment_added", label: "Attachment Added" },
    { value: "attachment_deleted", label: "Attachment Deleted" },
    { value: "dependency_added", label: "Dependency Added" },
    { value: "dependency_removed", label: "Dependency Removed" },
    { value: "completed", label: "Completed" },
    { value: "reopened", label: "Reopened" },
    { value: "deleted", label: "Deleted" },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <div className="text-red-600 mb-2">
          <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-red-900 mb-2">Error Loading History</h3>
        <p className="text-red-700 mb-4">Failed to load task history. Please try again.</p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      {stats && Object.keys(stats).length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ClockIcon className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Actions</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.totalActions || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <UserIcon className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Active Users</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.activityByUser?.length || 0}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <DocumentTextIcon className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Action Types</p>
                <p className="text-2xl font-semibold text-gray-900">{stats.actionsByType?.length || 0}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Task History</h3>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-700 transition-colors font-medium"
          >
            <FunnelIcon className="w-5 h-5" />
            <span>{showFilters ? "Hide Filters" : "Show Filters"}</span>
          </button>
        </div>

        {showFilters && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-gray-900">Filter History</h4>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <XMarkIcon className="w-4 h-4" />
                  Clear all
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Action Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Action Type
                </label>
                <FilterSelect
                  name="action"
                  value={filters.action}
                  onChange={(e) => handleFilterChange("action", e.target.value)}
                  options={[
                    { value: "", label: "All Actions" },
                    ...actionOptions,
                  ]}
                  placeholder="All Actions"
                />
              </div>

              {/* Start Date Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => handleFilterChange("startDate", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 focus:bg-white transition-colors"
                />
              </div>

              {/* End Date Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => handleFilterChange("endDate", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 focus:bg-white transition-colors"
                />
              </div>

              {/* Clear Filters Button */}
              <div className="flex items-end">
                <button
                  onClick={clearFilters}
                  className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium"
                >
                  Clear Filters
                </button>
              </div>
            </div>

            {/* Active Filters Display */}
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
                <span className="text-sm text-gray-600">Active filters:</span>
                {filters.action && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Action: {actionOptions.find((opt) => opt.value === filters.action)?.label}
                  </span>
                )}
                {filters.startDate && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    From: {new Date(filters.startDate).toLocaleDateString()}
                  </span>
                )}
                {filters.endDate && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                    To: {new Date(filters.endDate).toLocaleDateString()}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* History List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {history.length === 0 ? (
          <div className="text-center py-8">
            <ClockIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No History Found</h3>
            <p className="text-gray-600">No history entries match your current filters.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {history.map((entry, index) => {
              const IconComponent = actionIcons[entry.action] || DocumentTextIcon;
              const colorClass = actionColors[entry.action] || "text-gray-600 bg-gray-100";

              return (
                <div key={entry._id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start space-x-4">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full ${colorClass} flex items-center justify-center`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <p className="text-sm font-medium text-gray-900">
                            {formatActionName(entry.action)}
                          </p>
                          <span className="text-xs text-gray-500">
                            {formatDate(entry.timestamp)}
                          </span>
                        </div>
                        {entry.performedBy && (
                          <div className="flex items-center space-x-2">
                            {entry.performedBy.avatar ? (
                              <img
                                src={entry.performedBy.avatar}
                                alt={entry.performedBy.name}
                                className="w-6 h-6 rounded-full"
                              />
                            ) : (
                              <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                                <UserIcon className="w-4 h-4 text-gray-600" />
                              </div>
                            )}
                            <span className="text-sm text-gray-600">{entry.performedBy.name}</span>
                          </div>
                        )}
                      </div>
                      
                      <p className="mt-1 text-sm text-gray-700">{entry.description}</p>
                      
                      {renderChanges(entry.changes)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing {((pagination.current - 1) * pagination.limit) + 1} to{" "}
                {Math.min(pagination.current * pagination.limit, pagination.total)} of{" "}
                {pagination.total} results
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => handlePageChange(pagination.current - 1)}
                  disabled={pagination.current === 1}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-1 text-sm border rounded-md ${
                      page === pagination.current
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}
                
                <button
                  onClick={() => handlePageChange(pagination.current + 1)}
                  disabled={pagination.current === pagination.pages}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
