import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { useRouter } from "next/router";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import Layout from "../../components/Layout/Layout";
import LoadingSpinner from "../../components/UI/LoadingSpinner";
import TaskCard from "../../components/Projects/TaskCard";
import CreateTaskModal from "../../components/Projects/CreateTaskModal";
import EditTaskModal from "../../components/Projects/EditTaskModal";
import TaskFilters from "../../components/Projects/TaskFilters";
import AITaskAssistant from "../../components/AI/AITaskAssistant";
import ViewTaskModal from "../../components/Projects/ViewTaskModal";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ViewColumnsIcon,
  ListBulletIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

export default function TasksPage() {
  const router = useRouter();
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    priority: "",
    assignee: "",
    dueDate: "",
    status: "",
    project: "",
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState("kanban"); // kanban or list
  const [selectedTask, setSelectedTask] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);

  // Fetch all tasks
  const {
    data: tasksData,
    isLoading,
    error,
  } = useQuery(
    ["tasks", filters, searchTerm],
    () => api.getTasks({ ...filters, search: searchTerm }),
    {
      keepPreviousData: true,
      staleTime: 30000, // 30 seconds
    }
  );

  // Fetch projects for project filter
  const { data: projectsData } = useQuery("projects", () => api.getProjects(), {
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch users for assignee filter
  const { data: usersData } = useQuery("users", () => api.getUsers(), {
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Update task mutation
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

  // Create task mutation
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

  const tasks = tasksData?.data?.tasks || [];
  const projects = projectsData?.data?.projects || [];
  const users = usersData?.data?.users || [];

  // Group tasks by status for kanban view
  const tasksByStatus = tasks.reduce((acc, task) => {
    if (!acc[task.status]) {
      acc[task.status] = [];
    }
    acc[task.status].push(task);
    return acc;
  }, {});

  const columns = [
    { id: "todo", title: "To Do", color: "bg-gray-100" },
    { id: "in_progress", title: "In Progress", color: "bg-blue-100" },
    { id: "review", title: "Review", color: "bg-yellow-100" },
    { id: "testing", title: "Testing", color: "bg-purple-100" },
    { id: "completed", title: "Completed", color: "bg-green-100" },
  ];

  const handleCreateTask = async (taskData) => {
    try {
      await createTaskMutation.mutateAsync(taskData);
    } catch (error) {
      console.error("Error creating task:", error);
    }
  };

  const handleAITaskGenerated = (aiTask) => {
    // Pre-fill the create task modal with AI-generated data
    setShowCreateModal(true);
    // You can pass the AI task data to the modal or store it in state
    handleCreateTask(aiTask);
  };

  const handleViewTask = (task) => {
    setSelectedTask(task);
    setShowViewModal(true);
  };

  const handleEditTask = (task) => {
    setTaskToEdit(task);
    setShowEditModal(true);
  };

  const handleUpdateTask = async (taskData) => {
    if (!taskToEdit) return;
    try {
      await updateTaskMutation.mutateAsync({
        taskId: taskToEdit._id,
        data: taskData,
      });
      setShowEditModal(false);
      setTaskToEdit(null);
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const clearFilters = () => {
    setFilters({
      priority: "",
      assignee: "",
      dueDate: "",
      status: "",
      project: "",
    });
    setSearchTerm("");
  };

  const getTaskStats = () => {
    return {
      total: tasks.length,
      todo: tasksByStatus.todo?.length || 0,
      inProgress: tasksByStatus.in_progress?.length || 0,
      review: tasksByStatus.review?.length || 0,
      completed: tasksByStatus.completed?.length || 0,
    };
  };

  const stats = getTaskStats();

  if (error) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Error Loading Tasks
            </h2>
            <p className="text-gray-600 mb-4">{error.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
            <p className="text-gray-600 mt-1">
              Manage and track all your tasks across projects
            </p>
          </div>

          {hasPermission("create_task") && (
            <div className="mt-4 sm:mt-0 flex gap-2">
              <button
                onClick={() => setShowAIAssistant(true)}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 flex items-center gap-2 transition-all"
              >
                <SparklesIcon className="w-5 h-5" />
                AI Assistant
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <PlusIcon className="w-5 h-5" />
                Create Task
              </button>
            </div>
          )}
        </div>

        {/* Search and Controls */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode("kanban")}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === "kanban"
                    ? "bg-white text-blue-700 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <ViewColumnsIcon className="w-4 h-4" />
                Kanban
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === "list"
                    ? "bg-white text-blue-700 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <ListBulletIcon className="w-4 h-4" />
                List
              </button>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
            >
              <FunnelIcon className="w-5 h-5" />
              <span>Filters</span>
            </button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200">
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

        {/* Task Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {stats.total}
            </div>
            <div className="text-sm font-medium text-gray-600">Total Tasks</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="text-3xl font-bold text-gray-600 mb-1">
              {stats.todo}
            </div>
            <div className="text-sm font-medium text-gray-600">To Do</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="text-3xl font-bold text-blue-600 mb-1">
              {stats.inProgress}
            </div>
            <div className="text-sm font-medium text-gray-600">In Progress</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="text-3xl font-bold text-yellow-600 mb-1">
              {stats.review}
            </div>
            <div className="text-sm font-medium text-gray-600">Review</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="text-3xl font-bold text-green-600 mb-1">
              {stats.completed}
            </div>
            <div className="text-sm font-medium text-gray-600">Completed</div>
          </div>
        </div>

        {/* Tasks Content */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
            <div className="text-center">
              <div className="text-gray-400 mb-6">
                <svg
                  className="mx-auto h-16 w-16"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                No tasks found
              </h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                {searchTerm || Object.values(filters).some((f) => f)
                  ? "Try adjusting your search or filters to find tasks"
                  : "Get started by creating your first task"}
              </p>
              {hasPermission("create_task") && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-medium"
                >
                  Create First Task
                </button>
              )}
            </div>
          </div>
        ) : viewMode === "kanban" ? (
          /* Kanban View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {columns.map((column) => (
              <div
                key={column.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200"
              >
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-900">
                      {column.title}
                    </h3>
                    <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-1 rounded-full">
                      {tasksByStatus[column.id]?.length || 0}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-3 min-h-[200px]">
                  {tasksByStatus[column.id]?.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      canEdit={hasPermission("edit_task")}
                      compact={true}
                      onView={() => handleViewTask(task)}
                      onEdit={() => handleEditTask(task)}
                      onDelete={() => {
                        if (
                          window.confirm(
                            "Are you sure you want to delete this task?"
                          )
                        ) {
                          // Handle delete
                          toast.success("Task deleted");
                        }
                      }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* List View */
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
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
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {tasks.map((task) => (
                    <tr
                      key={task._id}
                      className="hover:bg-gray-50 cursor-pointer"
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
                            task.priority === "urgent"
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* View Task Modal */}
        <ViewTaskModal
          task={selectedTask}
          isOpen={showViewModal}
          onClose={() => {
            setShowViewModal(false);
            setSelectedTask(null);
          }}
        />

        {/* Edit Task Modal */}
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

        {/* AI Task Assistant */}
        <AITaskAssistant
          isOpen={showAIAssistant}
          onClose={() => setShowAIAssistant(false)}
          onTaskGenerated={handleAITaskGenerated}
        />

        {/* Create Task Modal */}
        {showCreateModal && (
          <CreateTaskModal
            project={null} // Global task creation
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            onSubmit={handleCreateTask}
            isLoading={createTaskMutation.isLoading}
          />
        )}
      </div>
    </Layout>
  );
}
