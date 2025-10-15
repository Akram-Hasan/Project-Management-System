import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import CreateTaskModal from "./CreateTaskModal";
import TaskCard from "./TaskCard";
import TaskFilters from "./TaskFilters";
import LoadingSpinner from "../UI/LoadingSpinner";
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
    assignee: "",
    dueDate: "",
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState("kanban"); // kanban or list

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
        search: searchTerm 
      });
      console.log("Tasks API Response:", response);
      return response;
    },
    {
      enabled: !!project._id,
      staleTime: 30000, // 30 seconds
    }
  );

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

  const tasks = tasksData?.data?.tasks || [];

  // Group tasks by status
  const tasksByStatus = tasks.reduce((acc, task) => {
    if (!acc[task.status]) {
      acc[task.status] = [];
    }
    acc[task.status].push(task);
    return acc;
  }, {});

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
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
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
            />
          </div>
        )}
      </div>

      {/* Tasks Display */}
      {viewMode === "kanban" ? (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {columns.map((column) => (
              <div key={column.id} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium text-gray-900">{column.title}</h4>
                  <span className="text-sm text-gray-600">
                    {tasksByStatus[column.id]?.length || 0}
                  </span>
                </div>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`min-h-[200px] space-y-3 ${
                        snapshot.isDraggingOver ? "bg-blue-50" : ""
                      }`}
                    >
                      {tasksByStatus[column.id]?.map((task, index) => (
                        <Draggable
                          key={task._id}
                          draggableId={task._id}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`${
                                snapshot.isDragging
                                  ? "rotate-2 shadow-lg"
                                  : "hover:shadow-md"
                              } transition-all duration-200`}
                            >
                              <TaskCard
                                task={task}
                                canEdit={canEdit}
                                compact={true}
                              />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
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
    </div>
  );
}
