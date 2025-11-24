"use client";
import { useState, useCallback, memo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import Layout from "../../components/Layout/Layout";
import LoadingSpinner from "../../components/UI/LoadingSpinner";
import TaskCard from "../../components/Projects/TaskCard";
import CreateTaskModal from "../../components/Projects/CreateTaskModal";
import EditTaskModal from "../../components/Projects/EditTaskModal";
import BulkUploadModal from "../../components/Tasks/BulkUploadModal";
import TaskFilters from "../../components/Projects/TaskFilters";
import AITaskAssistant from "../../components/AI/AITaskAssistant";
import ConfirmationDialog from "../../components/UI/ConfirmationDialog";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ViewColumnsIcon,
  ListBulletIcon,
  CalendarIcon,
  SparklesIcon,
  CheckCircleIcon,
  ClockIcon,
  PlayIcon,
  EyeIcon,
  CalendarDaysIcon,
  PencilIcon,
  TrashIcon,
  ArrowUpTrayIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

const StatsCard = ({ title, value, icon: Icon, color, description }) => (
  <div className="group bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300 p-3 hover:-translate-y-1">
    <div className="flex items-center justify-between mb-2">
      <div
        className={`p-2 rounded-lg ${color} group-hover:scale-110 transition-transform duration-300`}
      >
        <Icon className="h-4 w-4 text-white" />
      </div>
    </div>
    <div className="space-y-1">
      <h3 className="text-lg font-bold text-gray-900">{value}</h3>
      <p className="text-xs font-medium text-gray-600">{title}</p>
      {description && <p className="text-xs text-gray-500">{description}</p>}
    </div>
  </div>
);

export default memo(function TasksPage() {
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState("");
  // Initialize filters from URL so the first API call includes assignedTo
  const initialAssignedTo = typeof window !== "undefined"
    ? new URLSearchParams(window.location.search).get("assignedTo") || ""
    : "";
  const [filters, setFilters] = useState({
    priority: "",
    assignedTo: initialAssignedTo,
    dueDate: "",
    status: "",
    project: "",
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState("kanban");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);

  const {
    data: tasksData,
    isLoading,
    error,
  } = useQuery(
    ["tasks", filters, searchTerm],
    () => api.getTasks({ ...filters, search: searchTerm, limit: 1000 }),
    { keepPreviousData: true, staleTime: 30000 }
  );
  const { data: projectsData } = useQuery("projects", () => api.getProjectsList(), {
    staleTime: 5 * 60 * 1000,
  });
  const { data: usersData } = useQuery("users", () => api.getUsers(), {
    staleTime: 5 * 60 * 1000,
  });

  // Read URL parameter and set the filter
  useEffect(() => {
    const assignedToParam = searchParams?.get("assignedTo");
    if (assignedToParam) {
      setFilters(prev => ({ ...prev, assignedTo: assignedToParam }));
      // Ensure filters panel is visible when coming from "View all"
      setShowFilters(true);
    }
  }, [searchParams]);

  const updateTaskMutation = useMutation(
    ({ taskId, data }) => api.updateTask(taskId, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries("tasks");
        toast.success("Task updated successfully");
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to update task");
      },
    }
  );
  const createTaskMutation = useMutation(api.createTask, {
    onSuccess: () => {
      queryClient.invalidateQueries("tasks");
      setShowCreateModal(false);
      toast.success("Task created successfully!");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create task");
    },
  });

  const deleteTaskMutation = useMutation(api.deleteTask, {
    onSuccess: () => {
      queryClient.invalidateQueries("tasks");
      setShowDeleteDialog(false);
      setTaskToDelete(null);
      toast.success("Task deleted successfully");
    },
    onError: (error) => {
      console.error("Delete task error:", error);
      console.error("Error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        taskId: taskToDelete?._id
      });
      toast.error(error.response?.data?.message || "Failed to delete task");
    },
  });

  const tasks = tasksData?.data?.tasks || [];
  const projects = projectsData?.data?.projects || [];
  const users = usersData?.data?.users || [];

  const tasksByStatus = tasks.reduce((acc, task) => {
    (acc[task.status] ||= []).push(task);
    return acc;
  }, {});

  const columns = [
    { id: "todo", title: "To Do", color: "from-gray-50 to-gray-100" },
    {
      id: "in_progress",
      title: "In Progress",
      color: "from-blue-50 to-blue-100",
    },
    { id: "review", title: "Review", color: "from-amber-50 to-amber-100" },
    { id: "testing", title: "Testing", color: "from-purple-50 to-purple-100" },
    {
      id: "completed",
      title: "Completed",
      color: "from-green-50 to-green-100",
    },
  ];

  const [draggedTask, setDraggedTask] = useState(null);
  
  const handleDragStart = useCallback((e, task) => {
    setDraggedTask(task);
    e.dataTransfer.setData("text/plain", task._id);
    e.dataTransfer.effectAllowed = "move";
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback(async (e, newStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("text/plain") || draggedTask?._id;
    if (!taskId) return;
    const current = tasks.find((t) => t._id === taskId);
    if (current?.status === newStatus) return;
    try {
      await updateTaskMutation.mutateAsync({
        taskId,
        data: { status: newStatus },
      });
      queryClient.invalidateQueries(["tasks", filters, searchTerm]);
    } finally {
      setDraggedTask(null);
    }
  }, [draggedTask, tasks, updateTaskMutation, queryClient, filters, searchTerm]);

  const handleCreateTask = useCallback(async (taskData) => {
    try {
      await createTaskMutation.mutateAsync(taskData);
    } catch (e) {}
  }, []); // Remove createTaskMutation from dependencies

  const handleCloseCreateModal = useCallback(() => {
    setShowCreateModal(false);
  }, []);

  const handleAITaskGenerated = useCallback(
    (aiTask) => {
      setShowCreateModal(true);
      handleCreateTask(aiTask);
    },
    [handleCreateTask]
  );
  const handleViewTask = useCallback((task) => {
    router.push(`/tasks/${task._id}`);
  }, [router]);

  const handleEditTask = useCallback((task) => {
    setTaskToEdit(task);
    setShowEditModal(true);
  }, []);

  const handleUpdateTask = useCallback(async (taskData) => {
    if (!taskToEdit) return;
    try {
      await updateTaskMutation.mutateAsync({
        taskId: taskToEdit._id,
        data: taskData,
      });
      setShowEditModal(false);
      setTaskToEdit(null);
    } catch (e) {}
  }, [taskToEdit, updateTaskMutation]);

  const handleDeleteTask = useCallback((task) => {
    setTaskToDelete(task);
    setShowDeleteDialog(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!taskToDelete) return;
    try {
      console.log(`Attempting to delete task: ${taskToDelete._id}`);
      await deleteTaskMutation.mutateAsync(taskToDelete._id);
    } catch (error) {
      console.error("Error deleting task:", error);
      // Don't close dialog on error, let user try again
    }
  }, [taskToDelete, deleteTaskMutation]);

  const handleCancelDelete = useCallback(() => {
    setShowDeleteDialog(false);
    setTaskToDelete(null);
  }, []);

  const handleSearch = useCallback((e) => setSearchTerm(e.target.value), []);

  const handleFilterChange = useCallback((newFilters) =>
    setFilters((prev) => ({ ...prev, ...newFilters })), []);

  const clearFilters = useCallback(() => {
    setFilters({
      priority: "",
      assignedTo: "",
      dueDate: "",
      status: "",
      project: "",
    });
    setSearchTerm("");
  }, []);

  const stats = {
    total: tasks.length,
    todo: tasksByStatus.todo?.length || 0,
    inProgress: tasksByStatus.in_progress?.length || 0,
    review: tasksByStatus.review?.length || 0,
    completed: tasksByStatus.completed?.length || 0,
  };

  if (error) {
    return (
      <Layout>
        <div className="px-3 sm:px-4 lg:px-6 xl:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <div className="text-red-600 mb-4">
              <svg
                className="w-16 h-16 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-red-800 mb-2">
              Error Loading Tasks
            </h3>
            <p className="text-red-700 mb-6">{error.message}</p>
            <button
              onClick={() => globalThis.location.reload()}
              className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Try Again
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 xl:px-8 py-4 sm:py-6 lg:py-8">
        {/* Header Section */}
        <div className="mb-6 lg:mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="mb-4 lg:mb-0">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                Tasks
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-gray-600">
                Manage and track all your tasks across projects
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-500">
                <CalendarDaysIcon className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
                <span className="sm:hidden">
                  {new Date().toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
              {hasPermission("create_task") && (
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => setShowAIAssistant(true)}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-3 sm:px-4 py-2 sm:py-3 rounded-xl hover:from-purple-700 hover:to-blue-700 flex items-center justify-center gap-2 transition-all duration-200 font-medium shadow-lg hover:shadow-xl text-sm sm:text-base"
                  >
                    <SparklesIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="hidden sm:inline">AI Assistant</span>
                    <span className="sm:hidden">AI</span>
                  </button>
                  <button
                    onClick={() => setShowBulkUploadModal(true)}
                    className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-3 sm:px-4 py-2 sm:py-3 rounded-xl hover:from-green-700 hover:to-emerald-700 flex items-center justify-center gap-2 transition-all duration-200 font-medium shadow-lg hover:shadow-xl text-sm sm:text-base"
                  >
                    <ArrowUpTrayIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="hidden sm:inline">Bulk Upload</span>
                    <span className="sm:hidden">Upload</span>
                  </button>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 flex items-center justify-center gap-2 transition-all duration-200 font-medium shadow-lg hover:shadow-xl text-sm sm:text-base"
                  >
                    <PlusIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="hidden sm:inline">Create Task</span>
                    <span className="sm:hidden">Create</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Search and Controls */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6 mb-6 lg:mb-8">
          <div className="flex flex-col lg:flex-row gap-3 sm:gap-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full pl-10 sm:pl-12 pr-4 py-2 sm:py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 focus:bg-white transition-colors text-sm sm:text-base"
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                <button
                  onClick={() => setViewMode("kanban")}
                  className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${
                    viewMode === "kanban"
                      ? "bg-white text-blue-700 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <ViewColumnsIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Kanban</span>
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${
                    viewMode === "list"
                      ? "bg-white text-blue-700 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <ListBulletIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">List</span>
                </button>
                <button
                  onClick={() => setViewMode("calendar")}
                  className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${
                    viewMode === "calendar"
                      ? "bg-white text-blue-700 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <CalendarIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Calendar</span>
                </button>
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-1 sm:gap-2 px-3 sm:px-6 py-2 sm:py-3 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-700 transition-colors font-medium text-xs sm:text-sm"
              >
                <FunnelIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Filters</span>
              </button>
            </div>
          </div>
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <TaskFilters
                filters={filters}
                onFilterChange={handleFilterChange}
                onClearFilters={clearFilters}
                projects={projects}
                users={users}
              />
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 mb-4">
          <StatsCard
            title="Total Tasks"
            value={stats.total}
            icon={CheckCircleIcon}
            color="bg-gradient-to-r from-gray-500 to-gray-600"
            description="All tasks"
          />
          <StatsCard
            title="To Do"
            value={stats.todo}
            icon={ClockIcon}
            color="bg-gradient-to-r from-gray-500 to-gray-600"
            description="Pending tasks"
          />
          <StatsCard
            title="In Progress"
            value={stats.inProgress}
            icon={PlayIcon}
            color="bg-gradient-to-r from-blue-500 to-blue-600"
            description="Active work"
          />
          <StatsCard
            title="Review"
            value={stats.review}
            icon={EyeIcon}
            color="bg-gradient-to-r from-yellow-500 to-yellow-600"
            description="Under review"
          />
          <StatsCard
            title="Completed"
            value={stats.completed}
            icon={CheckCircleIcon}
            color="bg-gradient-to-r from-green-500 to-green-600"
            description="Finished tasks"
          />
        </div>

        {/* Tasks Content */}
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="text-center">
              <LoadingSpinner />
              <p className="mt-4 text-gray-600">Loading tasks...</p>
            </div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-8 sm:py-12 lg:py-16">
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8 lg:p-12">
              <div className="text-gray-400 mb-4 sm:mb-6">
                <svg
                  className="mx-auto h-16 w-16 sm:h-20 sm:w-20"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  />
                </svg>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">
                No tasks found
              </h3>
              <p className="text-gray-600 mb-6 sm:mb-8 text-sm sm:text-base lg:text-lg max-w-md mx-auto">
                {searchTerm || Object.values(filters).some((f) => f)
                  ? "Try adjusting your search or filters to find what you're looking for"
                  : "Get started by creating your first task to organize your work"}
              </p>
              {hasPermission("create_task") && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 sm:px-8 py-2 sm:py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-medium shadow-lg hover:shadow-xl text-sm sm:text-base"
                >
                  Create Your First Task
                </button>
              )}
            </div>
          </div>
        ) : viewMode === "kanban" ? (
          <div
            className="overflow-x-auto pb-4"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "#CBD5E0 #F7FAFC",
            }}
          >
            <div
              className="flex gap-2 sm:gap-3 px-1 sm:px-2"
              style={{ minWidth: "900px" }}
            >
              {columns.map((column) => (
                <div
                  key={column.id}
                  className={`rounded-xl shadow-sm border border-gray-200 overflow-hidden bg-gradient-to-b ${column.color} w-[260px] sm:w-[280px] flex-shrink-0`}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, column.id)}
                  role="region"
                  aria-label={`${column.title} tasks`}
                >
                  <div className="p-3 border-b border-gray-200 backdrop-blur bg-white/60">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-gray-900 tracking-wide">
                        {column.title}
                      </h3>
                      <span className="bg-white text-gray-700 text-xs font-semibold px-2 py-1 rounded-full shadow-sm">
                        {tasksByStatus[column.id]?.length || 0}
                      </span>
                    </div>
                  </div>
                  <div className="p-3 space-y-2 min-h-[240px]">
                    {tasksByStatus[column.id]?.map((task) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        canEdit={hasPermission("edit_task")}
                        compact={true}
                        draggable={true}
                        onDragStart={handleDragStart}
                        onView={() => handleViewTask(task)}
                        onEdit={() => handleEditTask(task)}
                        onDelete={() => handleDeleteTask(task)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : viewMode === "list" ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Task
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Project
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Assignee
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Priority
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {tasks.map((task) => (
                    <tr
                      key={task._id}
                      className="hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => handleViewTask(task)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {task.title}
                          </div>
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            {task.description}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {task.project?.name || "No Project"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {task.assignedTo ? (
                            <>
                              <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center mr-2">
                                <span className="text-xs font-medium text-gray-700">
                                  {task.assignedTo.name
                                    ?.charAt(0)
                                    .toUpperCase()}
                                </span>
                              </div>
                              <div className="text-sm text-gray-900">
                                {task.assignedTo.name}
                              </div>
                            </>
                          ) : (
                            <span className="text-sm text-gray-500">
                              Unassigned
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            task.priority === "critical"
                              ? "bg-red-100 text-red-800"
                              : task.priority === "high"
                              ? "bg-orange-100 text-orange-800"
                              : task.priority === "medium"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {task.priority?.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {task.dueDate
                          ? new Date(task.dueDate).toLocaleDateString()
                          : "Not set"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            task.status === "completed"
                              ? "bg-green-100 text-green-800"
                              : task.status === "in_progress"
                              ? "bg-blue-100 text-blue-800"
                              : task.status === "review"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {task.status?.replace("_", " ").toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          {(hasPermission("edit_task") ||
                            (task.assignedTo && task.assignedTo._id === user?._id) ||
                            (task.createdBy && task.createdBy._id === user?._id)) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditTask(task);
                              }}
                              className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Edit Task"
                            >
                              <PencilIcon className="w-4 h-4" />
                            </button>
                          )}
                          {hasPermission("edit_task") && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteTask(task);
                              }}
                              className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Task"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : viewMode === "calendar" ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6">
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Calendar View
                </h3>
                <p className="text-sm text-gray-600">
                  View tasks by due date and schedule
                </p>
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1 mb-4">
                {/* Calendar Headers */}
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                  (day) => (
                    <div
                      key={day}
                      className="p-2 text-center text-sm font-medium text-gray-500 bg-gray-50 rounded-lg"
                    >
                      {day}
                    </div>
                  )
                )}

                {/* Calendar Days */}
                {Array.from({ length: 35 }, (_, i) => {
                  const date = new Date();
                  const firstDay = new Date(
                    date.getFullYear(),
                    date.getMonth(),
                    1
                  );
                  const startDate = new Date(firstDay);
                  startDate.setDate(startDate.getDate() - firstDay.getDay());
                  startDate.setDate(startDate.getDate() + i);

                  const isCurrentMonth =
                    startDate.getMonth() === date.getMonth();
                  const isToday =
                    startDate.toDateString() === new Date().toDateString();
                  const dayTasks = tasks.filter((task) => {
                    if (!task.dueDate) return false;
                    const taskDate = new Date(task.dueDate);
                    return taskDate.toDateString() === startDate.toDateString();
                  });

                  return (
                    <div
                      key={i}
                      className={`min-h-[130px] p-2 border border-gray-200 rounded-lg ${
                        isCurrentMonth ? "bg-white" : "bg-gray-50"
                      } ${isToday ? "ring-2 ring-blue-500 bg-blue-50" : ""}`}
                    >
                      <div
                        className={`text-sm font-medium mb-2 ${
                          isCurrentMonth ? "text-gray-900" : "text-gray-400"
                        } ${isToday ? "text-blue-700" : ""}`}
                      >
                        {startDate.getDate()}
                      </div>
                      <div className="space-y-1.5 max-h-[100px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 pr-1">
                        {dayTasks.map((task) => (
                          <div
                            key={task._id}
                            onClick={() => handleViewTask(task)}
                            className={`group relative p-2 rounded-md cursor-pointer transition-all duration-200 hover:shadow-sm border-l-2 ${
                              task.priority === "critical"
                                ? "bg-red-50 text-red-900 hover:bg-red-100 border-red-400 hover:shadow-red-100"
                                : task.priority === "high"
                                ? "bg-orange-50 text-orange-900 hover:bg-orange-100 border-orange-400 hover:shadow-orange-100"
                                : task.priority === "medium"
                                ? "bg-yellow-50 text-yellow-900 hover:bg-yellow-100 border-yellow-400 hover:shadow-yellow-100"
                                : "bg-blue-50 text-blue-900 hover:bg-blue-100 border-blue-400 hover:shadow-blue-100"
                            }`}
                          >
                            {/* Priority indicator dot */}
                            <div className={`absolute top-1 right-1 w-2 h-2 rounded-full ${
                              task.priority === "critical"
                                ? "bg-red-500"
                                : task.priority === "high"
                                ? "bg-orange-500"
                                : task.priority === "medium"
                                ? "bg-yellow-500"
                                : "bg-blue-500"
                            }`}></div>
                            
                            {/* Task title */}
                            <div className="text-xs font-semibold leading-tight mb-1 pr-3 group-hover:text-gray-900">
                              {task.title.length > 20 ? `${task.title.substring(0, 20)}...` : task.title}
                            </div>
                            
                            {/* Project name */}
                            <div className="text-xs opacity-80 leading-tight">
                              {task.project?.name || "No Project"}
                            </div>
                            
                            {/* Status indicator */}
                            <div className="mt-1 flex items-center justify-between">
                              <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                                task.status === "completed"
                                  ? "bg-green-100 text-green-700"
                                  : task.status === "in_progress"
                                  ? "bg-blue-100 text-blue-700"
                                  : task.status === "review"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-gray-100 text-gray-700"
                              }`}>
                                {task.status?.replace('_', ' ') || 'todo'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Task Details Panel */}
              <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">
                  Task Details
                </h4>
                <div className="space-y-2">
                  {tasks
                    .filter((task) => task.dueDate)
                    .slice(0, 5)
                    .map((task) => (
                      <div
                        key={task._id}
                        onClick={() => handleViewTask(task)}
                        className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200 hover:border-blue-300 cursor-pointer transition-colors"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h5 className="text-sm font-medium text-gray-900">
                              {task.title}
                            </h5>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                task.priority === "critical"
                                  ? "bg-red-100 text-red-800"
                                  : task.priority === "high"
                                  ? "bg-orange-100 text-orange-800"
                                  : task.priority === "medium"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-blue-100 text-blue-800"
                              }`}
                            >
                              {task.priority?.toUpperCase()}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>{task.project?.name || "No Project"}</span>
                            <span>
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                task.status === "completed"
                                  ? "bg-green-100 text-green-800"
                                  : task.status === "in_progress"
                                  ? "bg-blue-100 text-blue-800"
                                  : task.status === "review"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {task.status?.replace("_", " ").toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {task.assignedTo && (
                            <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                              <span className="text-xs font-medium text-gray-700">
                                {task.assignedTo.name?.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditTask(task);
                            }}
                            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  {tasks.filter((task) => task.dueDate).length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <CalendarIcon className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">No tasks with due dates found</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-16">
            <div className="text-center">
              <LoadingSpinner />
              <p className="mt-4 text-gray-600">Loading tasks...</p>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <EditTaskModal
        task={taskToEdit}
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setTaskToEdit(null);
        }}
        onSubmit={handleUpdateTask}
        isLoading={updateTaskMutation.isLoading}
      />
      <BulkUploadModal
        isOpen={showBulkUploadModal}
        onClose={() => setShowBulkUploadModal(false)}
        onSuccess={() => queryClient.invalidateQueries("tasks")}
      />
      <AITaskAssistant
        isOpen={showAIAssistant}
        onClose={() => setShowAIAssistant(false)}
        onTaskGenerated={handleAITaskGenerated}
      />
      {showCreateModal && (
        <CreateTaskModal
          project={null}
          isOpen={showCreateModal}
          onClose={handleCloseCreateModal}
          onSubmit={handleCreateTask}
          isLoading={createTaskMutation.isLoading}
        />
      )}

      <ConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${taskToDelete?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        isLoading={deleteTaskMutation.isLoading}
      />
    </Layout>
  );
});
