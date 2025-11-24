import { useState, useEffect } from "react";
import { useQuery } from "react-query";
import { api } from "../../utils/api";
import { XMarkIcon } from "@heroicons/react/24/outline";
import FilterSelect from "../UI/FilterSelect";

export default function TaskFilters({
  filters,
  onFilterChange,
  onClearFilters,
  projectId,
  users = [], // Accept users as prop for global task filtering
  projects = [], // Accept projects as prop for global task filtering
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
  
  // Use all users if provided (for global task filtering), otherwise use project team members
  const assigneeOptions = users.length > 0 ? users : projectTeamMembers;

  const priorityOptions = [
    { value: "", label: "All Priorities" },
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
    { value: "critical", label: "Critical" }, // Changed from "urgent" to "critical" to match backend model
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

  const statusOptions = [
    { value: "", label: "All Statuses" },
    { value: "todo", label: "To Do" },
    { value: "in_progress", label: "In Progress" },
    { value: "review", label: "Review" },
    { value: "testing", label: "Testing" },
    { value: "completed", label: "Completed" },
  ];

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleFilterChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleFilterSelectChange = (e) => {
    const { name, value } = e.target;
    handleFilterChange(name, value);
  };

  const handleClearFilters = () => {
    setLocalFilters({
      priority: "",
      assignedTo: "",
      dueDate: "",
      status: "",
      project: "",
    });
    onClearFilters();
  };

  const hasActiveFilters = Object.values(localFilters).some(
    (value) => value !== ""
  );

  return (
    <div className="space-y-4 filter-dropdown">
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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Priority Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <FilterSelect
            name="priority"
            value={localFilters.priority}
            onChange={handleFilterSelectChange}
            options={priorityOptions}
            placeholder="All Priorities"
          />
        </div>

        {/* Assignee Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Assignee
          </label>
          <FilterSelect
            name="assignedTo"
            value={localFilters.assignedTo}
            onChange={handleFilterSelectChange}
            options={[
              { value: "", label: "All Assignees" },
              { value: "unassigned", label: "Unassigned" },
              ...assigneeOptions.map((member) => ({
                value: member._id,
                label: member.name,
              })),
            ]}
            placeholder="All Assignees"
          />
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <FilterSelect
            name="status"
            value={localFilters.status}
            onChange={handleFilterSelectChange}
            options={statusOptions}
            placeholder="All Statuses"
          />
        </div>

        {/* Project Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Project
          </label>
          <FilterSelect
            name="project"
            value={localFilters.project}
            onChange={handleFilterSelectChange}
            options={[
              { value: "", label: "All Projects" },
              ...projects.map((project) => ({
                value: project._id,
                label: project.name,
              })),
            ]}
            placeholder="All Projects"
          />
        </div>

        {/* Due Date Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Due Date
          </label>
          <FilterSelect
            name="dueDate"
            value={localFilters.dueDate}
            onChange={handleFilterSelectChange}
            options={dueDateOptions}
            placeholder="All Due Dates"
          />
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
          {localFilters.assignedTo && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              Assignee:{" "}
              {localFilters.assignedTo === "unassigned"
                ? "Unassigned"
                : assigneeOptions.find(
                    (m) => m._id === localFilters.assignedTo
                  )?.name}
            </span>
          )}
          {localFilters.status && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
              Status:{" "}
              {
                statusOptions.find((opt) => opt.value === localFilters.status)
                  ?.label
              }
            </span>
          )}
          {localFilters.project && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
              Project:{" "}
              {
                projects.find((p) => p._id === localFilters.project)
                  ?.name
              }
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
