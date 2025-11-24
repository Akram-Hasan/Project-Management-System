import { useState, useEffect } from "react";
import { useQuery } from "react-query";
import { api } from "../../utils/api";
import { XMarkIcon } from "@heroicons/react/24/outline";
import FilterSelect from "../UI/FilterSelect";
import { useDepartments } from "../../hooks/useDepartments";

export default function ProjectFilters({
  filters,
  onFilterChange,
  onClearFilters,
}) {
  const [localFilters, setLocalFilters] = useState(filters);
  const { departmentOptions } = useDepartments();

  const statusOptions = [
    { value: "", label: "All Statuses" },
    { value: "planning", label: "Planning" },
    { value: "active", label: "Active" },
    { value: "on_hold", label: "On Hold" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const priorityOptions = [
    {
      value: "",
      label: "All Priorities"
    },
    {
      value: "low",
      label: "Low"
    },
    {
      value: "medium",
      label: "Medium"
    },
    {
      value: "high",
      label: "High"
    }
    // Removed "urgent" option to match backend model
  ];

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    const newFilters = { ...localFilters, [name]: value };
    setLocalFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleClearFilters = () => {
    setLocalFilters({
      status: "",
      priority: "",
      department: "",
    });
    onClearFilters();
  };

  const hasActiveFilters = Object.values(localFilters).some(
    (value) => value !== ""
  );

  return (
    <div className="space-y-4 filter-dropdown">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-900">Filter Projects</h3>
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
        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <FilterSelect
            name="status"
            value={localFilters.status}
            onChange={handleFilterChange}
            options={statusOptions}
            placeholder="All Statuses"
          />
        </div>

        {/* Priority Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <FilterSelect
            name="priority"
            value={localFilters.priority}
            onChange={handleFilterChange}
            options={priorityOptions}
            placeholder="All Priorities"
          />
        </div>

        {/* Department Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Department
          </label>
          <FilterSelect
            name="department"
            value={localFilters.department}
            onChange={handleFilterChange}
            options={departmentOptions}
            placeholder="All Departments"
          />
        </div>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-200">
          <span className="text-sm text-gray-600">Active filters:</span>
          {localFilters.status && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              Status:{" "}
              {
                statusOptions.find((opt) => opt.value === localFilters.status)
                  ?.label
              }
            </span>
          )}
          {localFilters.priority && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              Priority:{" "}
              {
                priorityOptions.find(
                  (opt) => opt.value === localFilters.priority
                )?.label
              }
            </span>
          )}
          {localFilters.department && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
              Department:{" "}
              {
                departmentOptions.find(
                  (opt) => opt.value === localFilters.department
                )?.label
              }
            </span>
          )}
        </div>
      )}
    </div>
  );
}
