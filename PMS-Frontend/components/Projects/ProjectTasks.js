import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import CreateTaskModal from "./CreateTaskModal";
import EditTaskModal from "./EditTaskModal";
import TaskCard from "./TaskCard";
import TaskFilters from "./TaskFilters";
import LoadingSpinner from "../UI/LoadingSpinner";
import ConfirmationDialog from "../UI/ConfirmationDialog";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ViewColumnsIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

const columns = [
  { id: "todo", title: "To Do", color: "bg-gray-100" },
  { id: "in_progress", title: "In Progress", color: "bg-blue-100" },
  { id: "review", title: "Review", color: "bg-yellow-100" },
  { id: "testing", title: "Testing", color: "bg-purple-100" },
  { id: "completed", title: "Completed", color: "bg-green-100" },
];

export default function ProjectTasks({ project, canEdit }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    priority: "",
    assignedTo: "",
    dueDate: "",
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState("kanban"); // kanban or list
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);

  // Fetch tasks for the project
  const {
    data: tasksData,
    isLoading,
    error,
  } = useQuery(
    ["project-tasks", project._id, filters, searchTerm],
    async () => {
      const response = await api.getTasks({ 
        project: project._id, 
        ...filters, 
        search: searchTerm,
        limit: 1000
      });
      console.log("Tasks API Response:", response);
      return response;
    },
    {
      enabled: !!project._id,
      staleTime: 30000, // 30 seconds
    }
  );

  // Fetch all users for assignee filter
  const { data: usersData } = useQuery(
    "users",
    () => api.getUsers(),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const allUsers = usersData?.data?.users || [];

  // Create task mutation
  const createTaskMutation = useMutation(
    async (taskData) => {
      const response = await api.createTask(taskData);
      return response;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["project-tasks", project._id]);
        queryClient.invalidateQueries(["project", project._id]);
        setShowCreateModal(false);
        toast.success("Task created successfully!");
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to create task");
      },
    }
  );

  // Update task mutation
  const updateTaskMutation = useMutation(
    ({ taskId, data }) => api.updateTask(taskId, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["project-tasks", project._id]);
        queryClient.invalidateQueries(["project", project._id]);
        toast.success("Task updated successfully");
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to update task");
      },
    }
  );

  // Delete task mutation
  const deleteTaskMutation = useMutation(
    (taskId) => api.deleteTask(taskId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["project-tasks", project._id]);
        queryClient.invalidateQueries(["project", project._id]);
        setShowDeleteDialog(false);
        setTaskToDelete(null);
        toast.success("Task deleted successfully");
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to delete task");
      },
    }
  );

  const tasks = tasksData?.data?.tasks || [];

  // Debug: Log task statuses to see what we're working with
  console.log("Task statuses from API:", tasks.map(t => t.status));
  console.log("Column IDs:", columns.map(c => c.id));

  // Group tasks by status - ensure all column IDs exist
  const tasksByStatus = tasks.reduce((acc, task) => {
    if (!acc[task.status]) {
      acc[task.status] = [];
    }
    acc[task.status].push(task);
    return acc;
  }, {});

  // Ensure all column IDs exist in tasksByStatus to prevent droppable errors
  columns.forEach(column => {
    if (!tasksByStatus[column.id]) {
      tasksByStatus[column.id] = [];
    }
  });

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const taskId = draggableId;
    const newStatus = destination.droppableId;

    try {
      await updateTaskMutation.mutateAsync({
        taskId,
        data: { status: newStatus },
      });
    } catch (error) {
      console.error("Error updating task status:", error);
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      await createTaskMutation.mutateAsync({
        ...taskData,
        project: project._id,
      });
    } catch (error) {
      console.error("Error creating task:", error);
    }
  };

  const handleEditTask = (task) => {
    setSelectedTask(task);
    setShowEditModal(true);
  };

  const handleUpdateTask = async (taskData) => {
    try {
      await updateTaskMutation.mutateAsync({
        taskId: selectedTask._id,
        data: taskData,
      });
      setShowEditModal(false);
      setSelectedTask(null);
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  const handleDeleteTask = (task) => {
    setTaskToDelete(task);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteTaskMutation.mutateAsync(taskToDelete._id);
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteDialog(false);
    setTaskToDelete(null);
  };

  const handleViewTask = (task) => {
    // Navigate to task detail page
    window.open(`/tasks/${task._id}`, '_blank');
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
      assignedTo: "",
      dueDate: "",
    });
    setSearchTerm("");
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Error Loading Tasks
        </h3>
        <p className="text-gray-600">{error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Tasks</h3>
          <p className="text-sm text-gray-600">
            Manage and track project tasks
          </p>
        </div>

        {canEdit && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="mt-4 sm:mt-0 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <PlusIcon className="w-5 h-5" />
            Create Task
          </button>
        )}
      </div>

      {/* Search and Filters */}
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
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode("kanban")}
              className={`px-3 py-2 rounded-lg text-sm font-medium ${
                viewMode === "kanban"
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <ViewColumnsIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-2 rounded-lg text-sm font-medium ${
                viewMode === "list"
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              List
            </button>
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
          >
            <FunnelIcon className="w-5 h-5" />
            Filters
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <TaskFilters
              filters={filters}
              onFilterChange={handleFilterChange}
              onClearFilters={clearFilters}
              projectId={project._id}
              users={allUsers}
            />
          </div>
        )}
      </div>

      {/* Tasks Display */}
      {viewMode === "kanban" ? (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4">
              <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                <div className="flex gap-6 min-w-max pb-4">
                  {columns.map((column) => (
                    <div key={column.id} className="flex-shrink-0 w-80">
                      <div className="bg-gray-50 rounded-lg p-4 h-full min-h-[500px]">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-medium text-gray-900">{column.title}</h4>
                          <span className="text-sm text-gray-600 bg-white px-2 py-1 rounded-full font-medium">
                            {tasksByStatus[column.id]?.length || 0}
                          </span>
                        </div>

                        <Droppable
                          droppableId={column.id}
                          isDropDisabled={false}
                          isCombineEnabled={false}
                          ignoreContainerClipping={false}
                          type="TASK"
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.droppableProps}
                              className={`min-h-[400px] space-y-3 transition-colors duration-200 ${
                                snapshot.isDraggingOver 
                                  ? "bg-blue-50 border-2 border-dashed border-blue-300 rounded-lg" 
                                  : ""
                              }`}
                            >
                              {tasksByStatus[column.id]?.map((task, index) => (
                                <Draggable
                                  key={task._id}
                                  draggableId={task._id}
                                  index={index}
                                  isDragDisabled={!canEdit}
                                >
                                  {(provided, snapshot) => (
                                    <div
                                      ref={provided.innerRef}
                                      {...provided.draggableProps}
                                      {...provided.dragHandleProps}
                                      className={`${
                                        snapshot.isDragging
                                          ? "rotate-2 shadow-2xl scale-105 z-50"
                                          : "hover:shadow-lg hover:-translate-y-1"
                                      } transition-all duration-200 ease-out`}
                                    >
                                      <TaskCard
                                        task={task}
                                        canEdit={canEdit}
                                        compact={true}
                                        onEdit={() => handleEditTask(task)}
                                        onDelete={() => handleDeleteTask(task)}
                                        onView={() => handleViewTask(task)}
                                      />
                                    </div>
                                  )}
                                </Draggable>
                              ))}
                              {provided.placeholder}
                              
                              {/* Empty state for columns with no tasks */}
                              {(!tasksByStatus[column.id] || tasksByStatus[column.id].length === 0) && (
                                <div className="text-center py-8 text-gray-400">
                                  <div className="text-4xl mb-2">📋</div>
                                  <p className="text-sm">No tasks</p>
                                </div>
                              )}
                            </div>
                          )}
                        </Droppable>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </DragDropContext>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6">
            <div className="space-y-4">
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  canEdit={canEdit}
                  compact={false}
                  onEdit={() => handleEditTask(task)}
                  onDelete={() => handleDeleteTask(task)}
                  onView={() => handleViewTask(task)}
                />
              ))}
              {tasks.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <svg
                      className="mx-auto h-12 w-12"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No tasks found
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {searchTerm || Object.values(filters).some((f) => f)
                      ? "Try adjusting your search or filters"
                      : "Get started by creating your first task"}
                  </p>
                  {canEdit && (
                    <button
                      onClick={() => setShowCreateModal(true)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                      Create Task
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {showCreateModal && (
        <CreateTaskModal
          project={project}
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateTask}
          isLoading={createTaskMutation.isLoading}
        />
      )}

      {/* Edit Task Modal */}
      {showEditModal && selectedTask && (
        <EditTaskModal
          task={selectedTask}
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setSelectedTask(null);
          }}
          onSubmit={handleUpdateTask}
          isLoading={updateTaskMutation.isLoading}
        />
      )}

      {/* Delete Confirmation Dialog */}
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
    </div>
  );
}
