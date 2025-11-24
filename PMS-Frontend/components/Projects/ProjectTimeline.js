import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import LoadingSpinner from "../UI/LoadingSpinner";
import FilterSelect from "../UI/FilterSelect";
import {
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { Menu, Transition } from "@headlessui/react";
import { Fragment } from "react";
import toast from "react-hot-toast";

export default function ProjectTimeline({ project, canEdit }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [showAddTimeline, setShowAddTimeline] = useState(false);
  const [editingTimeline, setEditingTimeline] = useState(null);
  const [errors, setErrors] = useState({});
  const [timelineForm, setTimelineForm] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    status: "pending",
    priority: "medium",
    assignedTo: "",
    tags: [],
  });

  // Fetch project tasks for timeline
  const { data: tasksData, isLoading: tasksLoading } = useQuery(
    ["project-tasks", project._id],
    () => api.getTasks({ project: project._id, limit: 1000 }),
    {
      enabled: !!project._id,
      staleTime: 30000,
    }
  );

  // Fetch project timelines
  const { data: timelinesData, isLoading: timelinesLoading } = useQuery(
    ["project-timelines", project._id],
    () => api.getTimelines(project._id),
    {
      enabled: !!project._id,
      staleTime: 30000,
    }
  );

  const tasks = tasksData?.data?.tasks || [];
  const timelines = timelinesData?.data?.timelines || [];

  // Memoize static options to prevent unnecessary re-renders
  const statusOptions = useMemo(() => [
    { value: "pending", label: "Pending" },
    { value: "in_progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
  ], []);

  const priorityOptions = useMemo(() => [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
  ], []);

  // Handle modal state when editingTimeline changes
  useEffect(() => {
    if (editingTimeline) {
      setShowAddTimeline(true);
    }
  }, [editingTimeline]);

  // Validation functions
  const validateForm = () => {
    const newErrors = {};

    if (!timelineForm.title.trim()) {
      newErrors.title = "Please enter the timeline's title.";
    }

    if (timelineForm.startDate && timelineForm.endDate) {
      const startDate = new Date(timelineForm.startDate);
      const endDate = new Date(timelineForm.endDate);
      if (endDate <= startDate) {
        newErrors.endDate = "End date should always be after start date.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleTitleFocus = () => {
    if (!timelineForm.title.trim()) {
      setErrors(prev => ({ ...prev, title: "Please enter the timeline's title." }));
    }
  };

  const handleTitleBlur = () => {
    if (!timelineForm.title.trim()) {
      setErrors(prev => ({ ...prev, title: "Please enter the timeline's title." }));
    } else {
      setErrors(prev => ({ ...prev, title: "" }));
    }
  };

  const handleTitleChange = (e) => {
    const value = e.target.value;
    setTimelineForm({ ...timelineForm, title: value });
    
    // Clear error if user starts typing
    if (value.trim()) {
      setErrors(prev => ({ ...prev, title: "" }));
    }
  };

  const handleDateChange = (field, value) => {
    const newForm = { ...timelineForm, [field]: value };
    setTimelineForm(newForm);

    // Clear previous date errors
    setErrors(prev => ({ ...prev, endDate: "" }));

    // Validate dates if both are present
    if (newForm.startDate && newForm.endDate) {
      const startDate = new Date(newForm.startDate);
      const endDate = new Date(newForm.endDate);
      if (endDate <= startDate) {
        setErrors(prev => ({ ...prev, endDate: "End date should always be after start date." }));
      }
    }
  };

  const handleSelectChange = (e) => {
    const { name, value } = e.target;
    setTimelineForm({ ...timelineForm, [name]: value });
  };

  // Calculate project progress
  const calculateProgress = () => {
    if (!project.startDate || !project.endDate) return 0;
    const start = new Date(project.startDate);
    const end = new Date(project.endDate);
    const now = new Date();
    const total = end - start;
    const elapsed = now - start;
    return Math.min(Math.max((elapsed / total) * 100, 0), 100);
  };

  const progress = calculateProgress();

  // Calculate days remaining
  const getDaysRemaining = () => {
    if (!project.endDate) return null;
    const end = new Date(project.endDate);
    const now = new Date();
    const diffTime = end - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysRemaining = getDaysRemaining();

  // Group tasks by status for timeline
  const tasksByStatus = tasks.reduce((acc, task) => {
    if (!acc[task.status]) {
      acc[task.status] = [];
    }
    acc[task.status].push(task);
    return acc;
  }, {});

  // Calculate task completion percentage
  const taskCompletionPercentage =
    tasks.length > 0
      ? Math.round(
          ((tasksByStatus.completed?.length || 0) / tasks.length) * 100
        )
      : 0;

  const formatDate = (date) => {
    if (!date) return "Not set";
    return new Date(date).toLocaleDateString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "pending":
        return "bg-gray-100 text-gray-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircleIcon className="w-5 h-5 text-green-600" />;
      case "in_progress":
        return <ClockIcon className="w-5 h-5 text-blue-600" />;
      case "cancelled":
        return <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />;
      default:
        return <CalendarIcon className="w-5 h-5 text-gray-600" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Timeline mutations
  const createTimelineMutation = useMutation(api.createTimeline, {
    onSuccess: () => {
      queryClient.invalidateQueries(["project-timelines", project._id]);
      setShowAddTimeline(false);
      setErrors({});
      setTimelineForm({
        title: "",
        description: "",
        startDate: "",
        endDate: "",
        status: "pending",
        priority: "medium",
        assignedTo: "",
        tags: [],
      });
      toast.success("Timeline created successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create timeline");
    },
  });

  const updateTimelineMutation = useMutation(
    ({ id, data }) => api.updateTimeline(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["project-timelines", project._id]);
        setShowAddTimeline(false);
        setEditingTimeline(null);
        setErrors({});
        setTimelineForm({
          title: "",
          description: "",
          startDate: "",
          endDate: "",
          status: "pending",
          priority: "medium",
          assignedTo: "",
          tags: [],
        });
        toast.success("Timeline updated successfully");
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to update timeline");
      },
    }
  );

  const deleteTimelineMutation = useMutation(api.deleteTimeline, {
    onSuccess: () => {
      queryClient.invalidateQueries(["project-timelines", project._id]);
      toast.success("Timeline deleted successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete timeline");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const timelineData = {
      ...timelineForm,
      project: project._id,
      assignedTo: timelineForm.assignedTo && timelineForm.assignedTo.trim() !== "" ? timelineForm.assignedTo : undefined,
    };

    if (editingTimeline) {
      updateTimelineMutation.mutate({ id: editingTimeline._id, data: timelineData });
    } else {
      createTimelineMutation.mutate(timelineData);
    }
  };

  const handleEdit = (timeline) => {
    setEditingTimeline(timeline);
    setTimelineForm({
      title: timeline.title,
      description: timeline.description || "",
      startDate: timeline.startDate ? timeline.startDate.split('T')[0] : "",
      endDate: timeline.endDate ? timeline.endDate.split('T')[0] : "",
      status: timeline.status,
      priority: timeline.priority,
      assignedTo: timeline.assignedTo?._id || "",
      tags: timeline.tags || [],
    });
  };

  const handleDelete = (timeline) => {
    if (window.confirm(`Are you sure you want to delete "${timeline.title}"?`)) {
      deleteTimelineMutation.mutate(timeline._id);
    }
  };

  if (tasksLoading || timelinesLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Project Overview */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Project Timeline Overview
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {Math.round(progress)}%
            </div>
            <div className="text-sm text-gray-600">Time Progress</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {taskCompletionPercentage}%
            </div>
            <div className="text-sm text-gray-600">Task Completion</div>
          </div>
          <div className="text-center">
            <div
              className={`text-2xl font-bold ${
                daysRemaining < 0
                  ? "text-red-600"
                  : daysRemaining <= 7
                  ? "text-orange-600"
                  : "text-gray-600"
              }`}
            >
              {daysRemaining !== null ? `${daysRemaining} days` : "N/A"}
            </div>
            <div className="text-sm text-gray-600">
              {daysRemaining < 0 ? "Overdue" : "Days Remaining"}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
            <span>Overall Progress</span>
            <span>{taskCompletionPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${taskCompletionPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Project Dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center text-gray-600">
            <CalendarIcon className="w-4 h-4 mr-2" />
            <span>Start Date: {formatDate(project.startDate)}</span>
          </div>
          <div className="flex items-center text-gray-600">
            <CalendarIcon className="w-4 h-4 mr-2" />
            <span>End Date: {formatDate(project.endDate)}</span>
          </div>
        </div>
      </div>

      {/* Task Status Overview */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Task Status Overview
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(tasksByStatus).map(([status, statusTasks]) => (
            <div key={status} className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">
                {statusTasks.length}
              </div>
              <div className="text-sm text-gray-600 capitalize">
                {status.replace("_", " ")}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Project Timelines */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            Project Timelines
          </h3>
          {canEdit && (
            <button
              onClick={() => {
                setShowAddTimeline(true);
                setEditingTimeline(null);
                setTimelineForm({
                  title: "",
                  description: "",
                  startDate: "",
                  endDate: "",
                  status: "pending",
                  priority: "medium",
                  assignedTo: "",
                  tags: [],
                });
              }}
              className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
            >
              <PlusIcon className="w-4 h-4" />
              Add Timeline
            </button>
          )}
        </div>

        <div className="space-y-4">
          {timelines.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <CalendarIcon className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No timelines created yet</p>
              <p className="text-sm">Create timelines to track project phases and milestones</p>
            </div>
          ) : (
            timelines.map((timeline) => (
              <div
                key={timeline._id}
                className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <div className="flex-shrink-0 mr-4">
                  {getStatusIcon(timeline.status)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-gray-900">
                      {timeline.title}
                    </h4>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(
                          timeline.priority
                        )}`}
                      >
                        {timeline.priority.toUpperCase()}
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                          timeline.status
                        )}`}
                      >
                        {timeline.status.replace("_", " ").toUpperCase()}
                      </span>
                    </div>
                  </div>
                  {timeline.description && (
                    <p className="text-sm text-gray-600 mt-1">
                      {timeline.description}
                    </p>
                  )}
                  <div className="flex items-center text-xs text-gray-500 mt-2">
                    <CalendarIcon className="w-3 h-3 mr-1" />
                    <span>Start: {formatDate(timeline.startDate)}</span>
                    <span className="mx-2">•</span>
                    <span>End: {formatDate(timeline.endDate)}</span>
                    {timeline.completedDate && (
                      <>
                        <span className="mx-2">•</span>
                        <span>
                          Completed: {formatDate(timeline.completedDate)}
                        </span>
                      </>
                    )}
                  </div>
                  {timeline.assignedTo && (
                    <div className="text-xs text-gray-500 mt-1">
                      Assigned to: {timeline.assignedTo.name}
                    </div>
                  )}
                  {timeline.tags && timeline.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {timeline.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {canEdit && (
                  <Menu as="div" className="relative ml-4">
                    <Menu.Button className="flex items-center p-1 rounded-full hover:bg-gray-100">
                      <svg
                        className="w-4 h-4 text-gray-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                      </svg>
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
                              onClick={() => handleEdit(timeline)}
                              className={`${
                                active ? "bg-gray-100" : ""
                              } flex w-full items-center px-4 py-2 text-sm text-gray-700`}
                            >
                              <PencilIcon className="w-4 h-4 mr-3" />
                              Edit Timeline
                            </button>
                          )}
                        </Menu.Item>
                        <Menu.Item>
                          {({ active }) => (
                            <button
                              onClick={() => handleDelete(timeline)}
                              className={`${
                                active ? "bg-gray-100" : ""
                              } flex w-full items-center px-4 py-2 text-sm text-red-700`}
                            >
                              <TrashIcon className="w-4 h-4 mr-3" />
                              Delete Timeline
                            </button>
                          )}
                        </Menu.Item>
                      </Menu.Items>
                    </Transition>
                  </Menu>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add/Edit Timeline Modal */}
      {showAddTimeline && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {editingTimeline ? "Edit Timeline" : "Add Timeline"}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  value={timelineForm.title}
                  onChange={handleTitleChange}
                  onFocus={handleTitleFocus}
                  onBlur={handleTitleBlur}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.title ? "border-red-300" : "border-gray-300"
                  }`}
                  required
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
                  value={timelineForm.description}
                  onChange={(e) => setTimelineForm({ ...timelineForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    value={timelineForm.startDate}
                    onChange={(e) => handleDateChange('startDate', e.target.value)}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.startDate ? "border-red-300" : "border-gray-300"
                    }`}
                    required
                  />
                  {errors.startDate && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.startDate}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date *
                  </label>
                  <input
                    type="date"
                    value={timelineForm.endDate}
                    onChange={(e) => handleDateChange('endDate', e.target.value)}
                    min={timelineForm.startDate}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.endDate ? "border-red-300" : "border-gray-300"
                    }`}
                    required
                  />
                  {errors.endDate && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.endDate}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <FilterSelect
                    name="status"
                    value={timelineForm.status}
                    onChange={handleSelectChange}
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
                    value={timelineForm.priority}
                    onChange={handleSelectChange}
                    options={priorityOptions}
                    placeholder="Select Priority"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddTimeline(false);
                    setEditingTimeline(null);
                    setErrors({});
                    setTimelineForm({
                      title: "",
                      description: "",
                      startDate: "",
                      endDate: "",
                      status: "pending",
                      priority: "medium",
                      assignedTo: "",
                      tags: [],
                    });
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createTimelineMutation.isLoading || updateTimelineMutation.isLoading}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {createTimelineMutation.isLoading || updateTimelineMutation.isLoading
                    ? "Saving..."
                    : editingTimeline
                    ? "Update Timeline"
                    : "Create Timeline"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}