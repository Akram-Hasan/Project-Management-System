import { useState, useEffect, memo, useMemo, useCallback } from "react";
import { useQuery } from "react-query";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import {
  XMarkIcon,
  CalendarIcon,
  UserIcon,
  FlagIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import SearchableSelect from "../UI/SearchableSelect";
import FilterSelect from "../UI/FilterSelect";

export default memo(function CreateTaskModal({
  project,
  isOpen,
  onClose,
  onSubmit,
  isLoading,
}) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "todo",
    priority: "medium",
    dueDate: "",
    estimatedHours: "",
    assignedTo: "",
    tags: [],
    project: "", // For when project is null
  });

  const [errors, setErrors] = useState({});
  const [tagInput, setTagInput] = useState("");
  const [showTitleMessage, setShowTitleMessage] = useState(false);
  const [showDescriptionMessage, setShowDescriptionMessage] = useState(false);

  // Character limits
  const TITLE_MAX_LENGTH = 100;
  const DESCRIPTION_MAX_LENGTH = 500;

  // Fetch project team members
  const { data: usersData } = useQuery(
    ["availableUsers"],
    () => api.getAvailableUsers(),
    {
      enabled: isOpen,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  // Fetch projects when project prop is null (for dashboard)
  const { data: projectsData } = useQuery(
    ["projectsList"],
    () => api.getProjectsList(),
    {
      enabled: isOpen && !project,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  // Fetch selected project details if project is selected from dropdown
  const selectedProjectId = formData.project || project?._id;
  const { data: selectedProjectData } = useQuery(
    ["project", selectedProjectId],
    () => api.getProject(selectedProjectId),
    {
      enabled: isOpen && !!selectedProjectId,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const users = usersData?.data?.users || [];
  const projects = projectsData?.data?.projects || [];
  
  // Get team members from either the prop project or the selected project
  const currentProject = project || selectedProjectData?.data?.project;
  const projectTeamMembers = currentProject?.teamMembers || [];

  // Debug logging
  console.log("CreateTaskModal Debug:", {
    project: currentProject?.name,
    projectId: currentProject?._id,
    selectedProjectId: formData.project,
    usersCount: users.length,
    projectTeamMembersCount: projectTeamMembers.length,
  });

  // Memoize static options to prevent unnecessary re-renders
  const statusOptions = useMemo(() => [
    { value: "todo", label: "To Do" },
    { value: "in_progress", label: "In Progress" },
    { value: "review", label: "Review" },
    { value: "testing", label: "Testing" },
    { value: "completed", label: "Completed" },
  ], []);

  const priorityOptions = useMemo(() => [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
  ], []);

  // Memoize dynamic options based on data
  const projectOptions = useMemo(() => {
    const options = [
      { value: "", label: "No Project" }, // Add "No Project" option
      ...projects.map((proj) => ({
        value: proj._id,
        label: proj.name,
      }))
    ];
    return options;
  }, [projects]);

  const assigneeOptions = useMemo(() => {
    // If we have a specific project, use its team members
    if (currentProject && projectTeamMembers.length > 0) {
      return projectTeamMembers.map((member) => ({
        value: member.user?._id || member.user || member._id,
        label: `${member.user?.name || member.name || 'Unknown'} (${member.role || 'member'})`,
      }));
    }
    // Otherwise, use all available users
    return users.map((user) => ({
      value: user._id,
      label: `${user.name} (${user.role})`,
    }));
  }, [currentProject, projectTeamMembers, users]);

  // Reset form only when modal opens or closes
  useEffect(() => {
    if (isOpen) {
      setFormData({
        title: "",
        description: "",
        status: "todo",
        priority: "medium",
        dueDate: "",
        estimatedHours: "",
        assignedTo: "",
        tags: [],
        project: project?._id || "",
      });
      setTagInput("");
      setErrors({});
    }
  }, [isOpen]);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      // Clear assignedTo if project changes to prevent invalid assignments
      if (name === 'project') {
        return {
          ...prev,
          [name]: value,
          assignedTo: '', // Clear assignment when project changes
        };
      }
      return {
        ...prev,
        [name]: value,
      };
    });

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  }, [errors]);

  const handleAddTag = useCallback(() => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput("");
    }
  }, [tagInput, formData.tags]);

  const handleRemoveTag = useCallback((tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  }, []);

  const handleKeyPress = useCallback((e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  }, [handleAddTag]);

  const validateForm = useCallback(() => {
    const newErrors = {};

    // Validate title field
    if (!formData.title.trim()) {
      newErrors.title = "Please enter task title.";
    } else if (formData.title.length > TITLE_MAX_LENGTH) {
      newErrors.title = `Title must be ${TITLE_MAX_LENGTH} characters or less`;
    }

    // Validate description field
    if (formData.description.length > DESCRIPTION_MAX_LENGTH) {
      newErrors.description = `Description must be ${DESCRIPTION_MAX_LENGTH} characters or less`;
    }

    // Validate estimated hours field
    if (formData.estimatedHours && formData.estimatedHours > 1000) {
      newErrors.estimatedHours = "Estimated hours cannot exceed 1000 hours";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData.title, formData.description, formData.estimatedHours]);

  const isFormValid = useMemo(() => {
    // Only require title field
    const hasValidTitle = formData.title.trim().length >= 1;

    const isValid = hasValidTitle;

    // Debug logging
    console.log("Form Validation Debug:", {
      hasValidTitle,
      isValid,
      title: formData.title
    });

    return isValid;
  }, [formData.title]);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const submitData = {
      ...formData,
      project: project?._id || formData.project,
      estimatedHours: formData.estimatedHours
        ? parseFloat(formData.estimatedHours)
        : undefined,
      createdBy: user?._id, // Optional - only if user is logged in
    };

    onSubmit(submitData);
  }, [formData, project, user?._id, validateForm, onSubmit]);

  const handleClose = useCallback(() => {
    setErrors({});
    onClose();
  }, [onClose]);

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-lg max-h-[90vh] transform overflow-hidden rounded-2xl bg-white text-left align-middle shadow-xl transition-all flex flex-col">
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900"
                  >
                    Create New Task
                  </Dialog.Title>
                  <button
                    onClick={handleClose}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Information */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Task Title *
                        </label>
                        <input
                          type="text"
                          name="title"
                          value={formData.title}
                          onChange={handleInputChange}
                          onFocus={() => {
                            // Clear error when field is focused
                            if (errors.title) {
                              setErrors((prev) => ({
                                ...prev,
                                title: "",
                              }));
                            }
                          }}
                          onBlur={() => {
                            // Validate on blur - show error if field is empty
                            if (!formData.title.trim()) {
                              setErrors((prev) => ({
                                ...prev,
                                title: "Please enter task title.",
                              }));
                            }
                          }}
                          className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors.title ? "border-red-300" : "border-gray-300"
                          }`}
                          placeholder="Enter task title"
                          maxLength={TITLE_MAX_LENGTH}
                        />
                        {errors.title && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.title}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Description
                        </label>
                        <textarea
                          name="description"
                          value={formData.description}
                          onChange={handleInputChange}
                          onFocus={() => {
                            // Clear error when field is focused
                            if (errors.description) {
                              setErrors((prev) => ({
                                ...prev,
                                description: "",
                              }));
                            }
                          }}
                          onBlur={() => {
                            // Validate on blur - show error if description exceeds limit
                            if (formData.description.length > DESCRIPTION_MAX_LENGTH) {
                              setErrors((prev) => ({
                                ...prev,
                                description: `Description must be ${DESCRIPTION_MAX_LENGTH} characters or less`,
                              }));
                            }
                          }}
                          rows={3}
                          className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors.description ? "border-red-300" : "border-gray-300"
                          }`}
                          placeholder="Describe the task..."
                          maxLength={DESCRIPTION_MAX_LENGTH}
                        />
                        {errors.description && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.description}
                          </p>
                        )}
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-xs text-gray-500">
                            {formData.description.length}/{DESCRIPTION_MAX_LENGTH} characters
                          </span>
                          {formData.description.length > DESCRIPTION_MAX_LENGTH * 0.9 && (
                            <span className="text-xs text-orange-600">
                              {DESCRIPTION_MAX_LENGTH - formData.description.length} characters remaining
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Project selector - show for both dashboard and project page */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Project
                        </label>
                        <SearchableSelect
                          name="project"
                          value={formData.project}
                          onChange={handleInputChange}
                          options={projectOptions}
                          placeholder="Select Project"
                          searchPlaceholder="Search projects..."
                          error={!!errors.project}
                          disabled={!!project} // Disable if project is provided
                        />
                        {errors.project && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.project}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Status
                          </label>
                          <FilterSelect
                            name="status"
                            value={formData.status}
                            onChange={handleInputChange}
                            options={statusOptions}
                            placeholder="Select Status"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Priority
                          </label>
                          <FilterSelect
                            name="priority"
                            value={formData.priority}
                            onChange={handleInputChange}
                            options={priorityOptions}
                            placeholder="Select Priority"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Assignment and Timeline */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-medium text-gray-900 flex items-center">
                        <UserIcon className="w-4 h-4 mr-2" />
                        Assignment & Timeline
                      </h4>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Assign To
                        </label>
                        <SearchableSelect
                          name="assignedTo"
                          value={formData.assignedTo}
                          onChange={handleInputChange}
                          options={assigneeOptions}
                          placeholder="Select Assignee"
                          searchPlaceholder="Search assignees..."
                          error={!!errors.assignedTo}
                        />
                        {errors.assignedTo && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.assignedTo}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Due Date
                          </label>
                          <input
                            type="date"
                            name="dueDate"
                            value={formData.dueDate}
                            onChange={handleInputChange}
                            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                              errors.dueDate
                                ? "border-red-300"
                                : "border-gray-300"
                            }`}
                          />
                          {errors.dueDate && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors.dueDate}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Estimated Hours
                          </label>
                          <input
                            type="number"
                            name="estimatedHours"
                            value={formData.estimatedHours}
                            onChange={handleInputChange}
                            onFocus={() => {
                              // Clear error when field is focused
                              if (errors.estimatedHours) {
                                setErrors((prev) => ({
                                  ...prev,
                                  estimatedHours: "",
                                }));
                              }
                            }}
                            onBlur={() => {
                              // Validate on blur - show error if hours exceed limit
                              if (formData.estimatedHours && formData.estimatedHours > 1000) {
                                setErrors((prev) => ({
                                  ...prev,
                                  estimatedHours: "Estimated hours cannot exceed 1000 hours",
                                }));
                              }
                            }}
                            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                              errors.estimatedHours
                                ? "border-red-300"
                                : "border-gray-300"
                            }`}
                            placeholder="0"
                            step="0.5"
                            min="0"
                            max="1000"
                          />
                          {errors.estimatedHours && (
                            <p className="text-red-500 text-xs mt-1">
                              {errors.estimatedHours}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-medium text-gray-900 flex items-center">
                        <FlagIcon className="w-4 h-4 mr-2" />
                        Tags
                      </h4>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Add Tags
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Enter tag and press Enter"
                          />
                          <button
                            type="button"
                            onClick={handleAddTag}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                          >
                            Add
                          </button>
                        </div>
                      </div>

                      {formData.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {formData.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                            >
                              {tag}
                              <button
                                type="button"
                                onClick={() => handleRemoveTag(tag)}
                                className="ml-1 text-blue-600 hover:text-blue-800"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </form>
                </div>

                {/* Actions - Fixed at bottom */}
                <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading || !isFormValid}
                    onClick={handleSubmit}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? "Creating..." : "Create Task"}
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
});
