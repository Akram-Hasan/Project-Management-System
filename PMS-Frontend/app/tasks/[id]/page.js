"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "../../../contexts/AuthContext";
import { api } from "../../../utils/api";
import Layout from "../../../components/Layout/Layout";
import LoadingSpinner from "../../../components/UI/LoadingSpinner";
import ConfirmationDialog from "../../../components/UI/ConfirmationDialog";
import TaskHistory from "../../../components/Tasks/TaskHistory";
import { Tab } from "@headlessui/react";
import { Fragment } from "react";
import {
  ArrowLeftIcon,
  CalendarIcon,
  ClockIcon,
  UserIcon,
  FolderIcon,
  TagIcon,
  FlagIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

const statusColors = {
  todo: "bg-gray-100 text-gray-800",
  in_progress: "bg-blue-100 text-blue-800",
  review: "bg-yellow-100 text-yellow-800",
  testing: "bg-purple-100 text-purple-800",
  completed: "bg-green-100 text-green-800",
};

const priorityColors = {
  low: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-red-100 text-red-800",
};

export default function TaskDetailPage() {
  const params = useParams();
  const id = params?.id;
  const router = useRouter();
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const {
    data: taskData,
    isLoading,
    error,
  } = useQuery(["task", id], () => api.getTask(id), {
    enabled: !!id,
    staleTime: 30000,
  });

  const deleteTaskMutation = useMutation(api.deleteTask, {
    onSuccess: () => {
      queryClient.invalidateQueries("tasks");
      toast.success("Task deleted successfully");
      setShowDeleteDialog(false);
      router.push("/tasks");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete task");
      setShowDeleteDialog(false);
    },
  });

  const formatDate = (date) => {
    if (!date) return "Not set";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "Not set";
    return new Date(date).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getDaysRemaining = (dueDate) => {
    if (!dueDate) return null;
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    if (task?._id) {
      deleteTaskMutation.mutate(task._id);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteDialog(false);
  };

  const task = taskData?.data?.task;
  const canEdit = hasPermission("edit_task") || task?.assignedTo?._id === user?._id;
  const canDelete = hasPermission("delete_task");

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <div className="text-red-600 mb-2">
              <svg
                className="w-12 h-12 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-red-900 mb-2">
              Task Not Found
            </h3>
            <p className="text-red-700 mb-4">
              The task you're looking for doesn't exist or you don't have permission to view it.
            </p>
            <button
              onClick={() => router.push("/tasks")}
              className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
            >
              Back to Tasks
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  const daysRemaining = getDaysRemaining(task?.dueDate);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={() => router.push("/tasks")}
                className="mr-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{task?.title}</h1>
                <p className="text-gray-600 mt-1">Task Details</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {canEdit && (
                <button
                  onClick={() => router.push(`/tasks/${task._id}/edit`)}
                  className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 hover:text-green-600 hover:border-green-300 transition-colors"
                >
                  <PencilIcon className="w-4 h-4 mr-2" />
                  Edit
                </button>
              )}
              {canDelete && (
                <button
                  onClick={handleDelete}
                  disabled={deleteTaskMutation.isLoading}
                  className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 hover:text-red-600 hover:border-red-300 transition-colors disabled:opacity-50"
                >
                  <TrashIcon className="w-4 h-4 mr-2" />
                  {deleteTaskMutation.isLoading ? "Deleting..." : "Delete"}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Status and Priority */}
        <div className="flex items-center gap-3 mb-8">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusColors[task?.status]}`}
          >
            {task?.status?.replace("_", " ").toUpperCase()}
          </span>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${priorityColors[task?.priority]}`}
          >
            <FlagIcon className="w-4 h-4 mr-1" />
            {task?.priority?.toUpperCase()}
          </span>
          {daysRemaining !== null && (
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                daysRemaining < 0
                  ? "bg-red-100 text-red-800"
                  : daysRemaining <= 3
                  ? "bg-orange-100 text-orange-800"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              <CalendarIcon className="w-4 h-4 mr-1" />
              {daysRemaining < 0
                ? `${Math.abs(daysRemaining)} days overdue`
                : daysRemaining === 0
                ? "Due today"
                : `${daysRemaining} days left`}
            </span>
          )}
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <Tab.Group>
            <Tab.List className="flex space-x-8 px-6 border-b border-gray-200">
              <Tab as={Fragment}>
                {({ selected }) => (
                  <button
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      selected
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    Task Details
                  </button>
                )}
              </Tab>
              <Tab as={Fragment}>
                {({ selected }) => (
                  <button
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      selected
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    Task History
                  </button>
                )}
              </Tab>
            </Tab.List>
            
            <Tab.Panels className="p-6">
              <Tab.Panel>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left Column - Main Details */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Description */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Description</h3>
                      <p className="text-gray-700 whitespace-pre-wrap">
                        {task?.description || "No description provided"}
                      </p>
                    </div>

                    {/* Comments Section */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Comments</h3>
                      <div className="text-gray-500 text-center py-8">
                        <p>Comments feature coming soon...</p>
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Task Info */}
                  <div className="space-y-6">
                    {/* Task Information */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Task Information</h3>
                      
                      <div className="space-y-4">
                        {/* Project */}
                        <div className="flex items-start">
                          <FolderIcon className="w-5 h-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Project</p>
                            <p className="text-sm text-gray-600">
                              {task?.project?.name || "No project assigned"}
                            </p>
                          </div>
                        </div>

                        {/* Assigned To */}
                        <div className="flex items-start">
                          <UserIcon className="w-5 h-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Assigned To</p>
                            <p className="text-sm text-gray-600">
                              {task?.assignedTo?.name || "Unassigned"}
                            </p>
                            {task?.assignedTo?.email && (
                              <p className="text-xs text-gray-500">{task.assignedTo.email}</p>
                            )}
                          </div>
                        </div>

                        {/* Due Date */}
                        <div className="flex items-start">
                          <CalendarIcon className="w-5 h-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Due Date</p>
                            <p className="text-sm text-gray-600">
                              {formatDate(task?.dueDate)}
                            </p>
                          </div>
                        </div>

                        {/* Estimated Hours */}
                        <div className="flex items-start">
                          <ClockIcon className="w-5 h-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Estimated Hours</p>
                            <p className="text-sm text-gray-600">
                              {task?.estimatedHours ? `${task.estimatedHours} hours` : "Not estimated"}
                            </p>
                          </div>
                        </div>

                        {/* Tags */}
                        {task?.tags && task.tags.length > 0 && (
                          <div className="flex items-start">
                            <TagIcon className="w-5 h-5 text-gray-400 mt-0.5 mr-3 flex-shrink-0" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">Tags</p>
                              <div className="flex flex-wrap gap-2 mt-1">
                                {task.tags.map((tag, index) => (
                                  <span
                                    key={index}
                                    className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Timestamps */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Timeline</h3>
                      
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium text-gray-900">Created</p>
                          <p className="text-sm text-gray-600">
                            {formatDateTime(task?.createdAt)}
                          </p>
                          {task?.createdBy && (
                            <p className="text-xs text-gray-500">
                              by {task.createdBy.name}
                            </p>
                          )}
                        </div>
                        
                        <div>
                          <p className="text-sm font-medium text-gray-900">Last Updated</p>
                          <p className="text-sm text-gray-600">
                            {formatDateTime(task?.updatedAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Tab.Panel>
              
              <Tab.Panel>
                <TaskHistory task={task} />
              </Tab.Panel>
            </Tab.Panels>
          </Tab.Group>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${task?.title}"? This action cannot be undone.`}
        confirmButtonText="Delete"
        confirmButtonColor="bg-red-600 hover:bg-red-700"
        isConfirming={deleteTaskMutation.isLoading}
      />
    </Layout>
  );
}
