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
  FunnelIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

const actionIcons = {
  created: PlusIcon,
  updated: PencilIcon,
  status_changed: ArrowPathIcon,
  priority_changed: ExclamationTriangleIcon,
  team_member_added: UserGroupIcon,
  team_member_removed: UserGroupIcon,
  team_member_role_changed: UserGroupIcon,
  project_manager_changed: UserIcon,
  task_added: DocumentTextIcon,
  task_completed: CheckCircleIcon,
  task_deleted: TrashIcon,
  file_uploaded: FolderIcon,
  file_deleted: TrashIcon,
  budget_updated: CurrencyDollarIcon,
  timeline_updated: CalendarIcon,
  archived: ArchiveBoxIcon,
  unarchived: ArchiveBoxIcon,
  deleted: TrashIcon,
};

const actionColors = {
  created: "text-green-600 bg-green-100",
  updated: "text-blue-600 bg-blue-100",
  status_changed: "text-purple-600 bg-purple-100",
  priority_changed: "text-orange-600 bg-orange-100",
  team_member_added: "text-green-600 bg-green-100",
  team_member_removed: "text-red-600 bg-red-100",
  team_member_role_changed: "text-indigo-600 bg-indigo-100",
  project_manager_changed: "text-yellow-600 bg-yellow-100",
  task_added: "text-blue-600 bg-blue-100",
  task_completed: "text-green-600 bg-green-100",
  task_deleted: "text-red-600 bg-red-100",
  file_uploaded: "text-gray-600 bg-gray-100",
  file_deleted: "text-red-600 bg-red-100",
  budget_updated: "text-emerald-600 bg-emerald-100",
  timeline_updated: "text-cyan-600 bg-cyan-100",
  archived: "text-gray-600 bg-gray-100",
  unarchived: "text-green-600 bg-green-100",
  deleted: "text-red-600 bg-red-100",
};

export default function ProjectHistory({ project }) {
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
    ["project-history", project._id, currentPage, filters],
    () => api.getProjectHistory(project._id, { page: currentPage, ...filters }),
    {
      enabled: !!project._id,
      staleTime: 30000,
    }
  );

  const {
    data: statsData,
    isLoading: statsLoading,
  } = useQuery(
    ["project-history-stats", project._id],
    () => api.getProjectHistoryStats(project._id),
    {
      enabled: !!project._id,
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
      name: "Project Name",
      description: "Description",
      status: "Status",
      priority: "Priority",
      department: "Department",
      startDate: "Start Date",
      endDate: "End Date",
      budget: "Budget",
      currency: "Currency",
      client: "Client",
      projectManager: "Project Manager",
      teamMembers: "Team Members",
      tags: "Tags",
    };
    return fieldMap[fieldName] || fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
  };

  const formatFieldValue = (value, fieldName) => {
    if (value === null || value === undefined) return "None";
    
    if (fieldName === "startDate" || fieldName === "endDate") {
      return new Date(value).toLocaleDateString();
    }
    
    if (fieldName === "budget") {
      // Use the project's currency to format budget values
      const currency = project?.currency || "USD";
      const symbol = currency === "INR" ? "₹" : "$";
      return `${symbol}${value}`;
    }
    
    if (fieldName === "status") {
      const statusMap = {
        planning: "Planning",
        active: "Active",
        on_hold: "On Hold",
        completed: "Completed",
        cancelled: "Cancelled",
      };
      return statusMap[value] || value;
    }
    
    if (fieldName === "priority") {
      const priorityMap = {
        low: "Low",
        medium: "Medium",
        high: "High",
        critical: "Critical",
      };
      return priorityMap[value] || value;
    }
    
    if (fieldName === "department") {
      const deptMap = {
        development: "Development",
        design: "Design",
        testing: "Testing",
        management: "Management",
        hr: "HR",
        marketing: "Marketing",
      };
      return deptMap[value] || value;
    }
    
    if (fieldName === "teamMembers" && Array.isArray(value)) {
      return `${value.length} member${value.length !== 1 ? 's' : ''}`;
    }
    
    if (typeof value === "object" && value !== null) {
      if (value.name) return value.name;
      if (value.email) return value.email;
      return JSON.stringify(value);
    }
    
    return String(value);
  };

  const renderChanges = (changes) => {
    if (!changes || (!changes.before && !changes.after)) return null;

    const before = changes.before || {};
    const after = changes.after || {};
    
    // Find changed fields
    const changedFields = [];
    
    // Check all fields in both before and after
    const allFields = new Set([...Object.keys(before), ...Object.keys(after)]);
    
    allFields.forEach(field => {
      const beforeValue = before[field];
      const afterValue = after[field];
      
      // Special handling for team members array
      if (field === 'teamMembers' && Array.isArray(beforeValue) && Array.isArray(afterValue)) {
        // Compare team members by user ID only, ignoring timestamps and other metadata
        const beforeUserIds = beforeValue.map(member => 
          typeof member === 'object' && member.user ? member.user.toString() : member.toString()
        ).sort();
        const afterUserIds = afterValue.map(member => 
          typeof member === 'object' && member.user ? member.user.toString() : member.toString()
        ).sort();
        
        // Only consider it changed if the actual user IDs are different
        if (JSON.stringify(beforeUserIds) === JSON.stringify(afterUserIds)) {
          return;
        }
      }
      
      // Skip if values are the same
      if (JSON.stringify(beforeValue) === JSON.stringify(afterValue)) {
        return;
      }
      
      changedFields.push({
        field,
        before: beforeValue,
        after: afterValue,
      });
    });

    if (changedFields.length === 0) return null;

    return (
      <div className="mt-3 bg-gray-50 rounded-lg p-3 border border-gray-200">
        <div className="space-y-2">
          {changedFields.map((change, index) => (
            <div key={index} className="flex items-start gap-3">
              <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900">
                  {formatFieldName(change.field)}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {change.before !== undefined ? (
                    <span>
                      Changed from <span className="font-medium text-red-600">"{formatFieldValue(change.before, change.field)}"</span> to <span className="font-medium text-green-600">"{formatFieldValue(change.after, change.field)}"</span>
                    </span>
                  ) : (
                    <span>
                      Set to <span className="font-medium text-green-600">"{formatFieldValue(change.after, change.field)}"</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">
          Error Loading History
        </h3>
        <p className="mt-1 text-sm text-gray-500">{error.message}</p>
        <button
          onClick={() => refetch()}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      {stats && !statsLoading && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <ClockIcon className="h-8 w-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Total Actions</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.totalActions || 0}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <UserGroupIcon className="h-8 w-8 text-green-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Team Changes</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {(stats.actionsByType || [])
                    .filter((action) =>
                      ["team_member_added", "team_member_removed"].includes(
                        action._id
                      )
                    )
                    .reduce((sum, action) => sum + action.count, 0)}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <DocumentTextIcon className="h-8 w-8 text-purple-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Task Actions</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {(stats.actionsByType || [])
                    .filter((action) =>
                      ["task_added", "task_completed", "task_deleted"].includes(
                        action._id
                      )
                    )
                    .reduce((sum, action) => sum + action.count, 0)}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <PencilIcon className="h-8 w-8 text-orange-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-500">Updates</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {(stats.actionsByType || []).find(
                    (action) => action._id === "updated"
                  )?.count || 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Project History</h3>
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
                    { value: "created", label: "Created" },
                    { value: "updated", label: "Updated" },
                    { value: "status_changed", label: "Status Changed" },
                    { value: "priority_changed", label: "Priority Changed" },
                    { value: "team_member_added", label: "Team Member Added" },
                    { value: "team_member_removed", label: "Team Member Removed" },
                    { value: "team_member_role_changed", label: "Team Member Role Changed" },
                    { value: "project_manager_changed", label: "Project Manager Changed" },
                    { value: "task_added", label: "Task Added" },
                    { value: "task_completed", label: "Task Completed" },
                    { value: "task_deleted", label: "Task Deleted" },
                    { value: "file_uploaded", label: "File Uploaded" },
                    { value: "file_deleted", label: "File Deleted" },
                    { value: "budget_updated", label: "Budget Updated" },
                    { value: "timeline_updated", label: "Timeline Updated" },
                    { value: "archived", label: "Archived" },
                    { value: "unarchived", label: "Unarchived" },
                    { value: "deleted", label: "Deleted" },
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
                    Action: {filters.action.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase())}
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
      <div className="bg-white rounded-lg border border-gray-200">
        {history.length === 0 ? (
          <div className="text-center py-8">
            <ClockIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No History Found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              No history entries match your current filters.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {history.map((entry) => {
              const IconComponent = actionIcons[entry.action] || ClockIcon;
              const colorClass = actionColors[entry.action] || "text-gray-600 bg-gray-100";

              return (
                <div key={entry._id} className="p-6 hover:bg-gray-50">
                  <div className="flex items-start space-x-4">
                    <div className={`flex-shrink-0 p-2 rounded-full ${colorClass}`}>
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <p className="text-sm font-medium text-gray-900">
                            {entry.description}
                          </p>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
                            {formatActionName(entry.action)}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <ClockIcon className="h-4 w-4" />
                          <span>{formatDate(entry.timestamp)}</span>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <UserIcon className="h-4 w-4" />
                          <span>
                            {entry.performedBy?.name || "System"}
                          </span>
                        </div>
                        {entry.performedBy?.role && (
                          <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {entry.performedBy.role}
                          </span>
                        )}
                      </div>
                      {renderChanges(entry.changes)}
                      {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {entry.metadata.fileName && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              📁 {entry.metadata.fileName}
                            </span>
                          )}
                          {entry.metadata.taskTitle && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                              📋 {entry.metadata.taskTitle}
                            </span>
                          )}
                          {entry.metadata.memberName && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              👤 {entry.metadata.memberName}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
            <div className="flex items-center justify-between">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === pagination.pages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing{" "}
                    <span className="font-medium">
                      {(currentPage - 1) * pagination.limit + 1}
                    </span>{" "}
                    to{" "}
                    <span className="font-medium">
                      {Math.min(currentPage * pagination.limit, pagination.total)}
                    </span>{" "}
                    of <span className="font-medium">{pagination.total}</span>{" "}
                    results
                  </p>
                </div>
                <div>
                  <nav
                    className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
                    aria-label="Pagination"
                  >
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                      .filter(
                        (page) =>
                          page === 1 ||
                          page === pagination.pages ||
                          Math.abs(page - currentPage) <= 2
                      )
                      .map((page, index, array) => (
                        <div key={page}>
                          {index > 0 && array[index - 1] !== page - 1 && (
                            <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                              ...
                            </span>
                          )}
                          <button
                            onClick={() => handlePageChange(page)}
                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                              page === currentPage
                                ? "z-10 bg-blue-50 border-blue-500 text-blue-600"
                                : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                            }`}
                          >
                            {page}
                          </button>
                        </div>
                      ))}
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === pagination.pages}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
