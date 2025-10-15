import { useState, useEffect } from "react";
import { useQuery } from "react-query";
import { api } from "../../utils/api";
import { XMarkIcon } from "@heroicons/react/24/outline";

export default function TaskFilters({
  filters,
  onFilterChange,
  onClearFilters,
  projectId,
}) {
  const [localFilters, setLocalFilters] = useState(filters);

  // Fetch project team members for assignee filter
  const { data: projectData } = useQuery(
    ["project", projectId],
    () => api.getProject(projectId),
    {
      enabled: !!projectId,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const projectTeamMembers = projectData?.data?.project?.teamMembers || [];

  const priorityOptions = [
    { value: "", label: "All Priorities" },
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
    { value: "urgent", label: "Urgent" },
  ];

  const dueDateOptions = [
    { value: "", label: "All Due Dates" },
    { value: "overdue", label: "Overdue" },
    { value: "today", label: "Due Today" },
    { value: "this_week", label: "Due This Week" },
    { value: "next_week", label: "Due Next Week" },
    { value: "this_month", label: "Due This Month" },
    { value: "no_due_date", label: "No Due Date" },
  ];

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleFilterChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleClearFilters = () => {
    setLocalFilters({
      priority: "",
      assignee: "",
      dueDate: "",
    });
    onClearFilters();
  };

  const hasActiveFilters = Object.values(localFilters).some(
    (value) => value !== ""
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-900">Filter Tasks</h3>
        {hasActiveFilters && (
          <button
            onClick={handleClearFilters}
            className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <XMarkIcon className="w-4 h-4" />
            Clear all
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Priority Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <select
            value={localFilters.priority}
            onChange={(e) => handleFilterChange("priority", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {priorityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Assignee Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Assignee
          </label>
          <select
            value={localFilters.assignee}
            onChange={(e) => handleFilterChange("assignee", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Assignees</option>
            <option value="unassigned">Unassigned</option>
            {projectTeamMembers.map((member) => (
              <option key={member._id} value={member._id}>
                {member.name}
              </option>
            ))}
          </select>
        </div>

        {/* Due Date Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Due Date
          </label>
          <select
            value={localFilters.dueDate}
            onChange={(e) => handleFilterChange("dueDate", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {dueDateOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-200">
          <span className="text-sm text-gray-600">Active filters:</span>
          {localFilters.priority && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              Priority:{" "}
              {
                priorityOptions.find(
                  (opt) => opt.value === localFilters.priority
                )?.label
              }
            </span>
          )}
          {localFilters.assignee && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              Assignee:{" "}
              {localFilters.assignee === "unassigned"
                ? "Unassigned"
                : projectTeamMembers.find(
                    (m) => m._id === localFilters.assignee
                  )?.name}
            </span>
          )}
          {localFilters.dueDate && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
              Due Date:{" "}
              {
                dueDateOptions.find((opt) => opt.value === localFilters.dueDate)
                  ?.label
              }
            </span>
          )}
        </div>
      )}
    </div>
  );
}
