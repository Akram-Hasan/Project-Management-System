import { Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import {
  XMarkIcon,
  CalendarIcon,
  ClockIcon,
  UserIcon,
  FlagIcon,
  TagIcon,
  ChatBubbleLeftIcon,
  CheckCircleIcon,
  FolderIcon,
} from "@heroicons/react/24/outline";

export default function ViewTaskModal({ task, isOpen, onClose }) {
  if (!task) return null;

  const priorityColors = {
    low: "bg-blue-100 text-blue-800",
    medium: "bg-yellow-100 text-yellow-800",
    high: "bg-orange-100 text-orange-800",
    critical: "bg-red-100 text-red-800",
  };

  const statusColors = {
    todo: "bg-gray-100 text-gray-800",
    in_progress: "bg-blue-100 text-blue-800",
    review: "bg-yellow-100 text-yellow-800",
    testing: "bg-purple-100 text-purple-800",
    completed: "bg-green-100 text-green-800",
  };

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

  const getCompletionPercentage = () => {
    if (!task.subtasks || task.subtasks.length === 0) return 0;
    const completed = task.subtasks.filter((st) => st.isCompleted).length;
    return Math.round((completed / task.subtasks.length) * 100);
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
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
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-3xl transform overflow-hidden rounded-2xl bg-white shadow-xl transition-all">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
                  <div className="flex items-center justify-between">
                    <Dialog.Title className="text-xl font-semibold text-white">
                      Task Details
                    </Dialog.Title>
                    <button
                      onClick={onClose}
                      className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-2 transition-colors"
                    >
                      <XMarkIcon className="h-6 w-6" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="px-6 py-6 max-h-[calc(100vh-200px)] overflow-y-auto">
                  {/* Title and Status */}
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-3">
                      {task.title}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                          statusColors[task.status]
                        }`}
                      >
                        {task.status?.replace("_", " ").toUpperCase()}
                      </span>
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                          priorityColors[task.priority]
                        }`}
                      >
                        <FlagIcon className="w-4 h-4 mr-1" />
                        {task.priority?.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                      Description
                    </h3>
                    <p className="text-gray-600 whitespace-pre-wrap">
                      {task.description || "No description provided"}
                    </p>
                  </div>

                  {/* Key Information Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {/* Project */}
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FolderIcon className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                          Project
                        </p>
                        <p className="text-sm font-medium text-gray-900 mt-1">
                          {task.project?.name || "No Project"}
                        </p>
                      </div>
                    </div>

                    {/* Assignee */}
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <UserIcon className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                          Assigned To
                        </p>
                        <p className="text-sm font-medium text-gray-900 mt-1">
                          {task.assignedTo?.name || "Unassigned"}
                        </p>
                        {task.assignedTo?.email && (
                          <p className="text-xs text-gray-500 mt-0.5">
                            {task.assignedTo.email}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Due Date */}
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <CalendarIcon className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                          Due Date
                        </p>
                        <p className="text-sm font-medium text-gray-900 mt-1">
                          {formatDate(task.dueDate)}
                        </p>
                      </div>
                    </div>

                    {/* Estimated Hours */}
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                        <ClockIcon className="w-5 h-5 text-orange-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                          Estimated Hours
                        </p>
                        <p className="text-sm font-medium text-gray-900 mt-1">
                          {task.estimatedHours || 0} hours
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Tags */}
                  {task.tags && task.tags.length > 0 && (
                    <div className="mb-6">
                      <div className="flex items-center space-x-2 mb-3">
                        <TagIcon className="w-5 h-5 text-gray-400" />
                        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                          Tags
                        </h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {task.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Subtasks */}
                  {task.subtasks && task.subtasks.length > 0 && (
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <CheckCircleIcon className="w-5 h-5 text-gray-400" />
                          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                            Subtasks
                          </h3>
                        </div>
                        <span className="text-xs font-medium text-gray-500">
                          {getCompletionPercentage()}% Complete
                        </span>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="space-y-3">
                          {task.subtasks.map((subtask, index) => (
                            <div
                              key={index}
                              className="flex items-start space-x-3"
                            >
                              <div className="flex-shrink-0 mt-0.5">
                                {subtask.isCompleted ? (
                                  <CheckCircleIcon className="w-5 h-5 text-green-500" />
                                ) : (
                                  <div className="w-5 h-5 border-2 border-gray-300 rounded-full" />
                                )}
                              </div>
                              <div className="flex-1">
                                <p
                                  className={`text-sm ${
                                    subtask.isCompleted
                                      ? "text-gray-500 line-through"
                                      : "text-gray-900"
                                  }`}
                                >
                                  {subtask.title}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Comments */}
                  {task.comments && task.comments.length > 0 && (
                    <div className="mb-6">
                      <div className="flex items-center space-x-2 mb-3">
                        <ChatBubbleLeftIcon className="w-5 h-5 text-gray-400" />
                        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                          Comments
                        </h3>
                        <span className="text-xs font-medium text-gray-500">
                          ({task.comments.length})
                        </span>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="space-y-4">
                          {task.comments.map((comment, index) => (
                            <div key={index} className="border-b border-gray-200 pb-3 last:border-0 last:pb-0">
                              <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0">
                                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                                    <span className="text-xs font-medium text-white">
                                      {comment.user?.name?.charAt(0).toUpperCase() || "U"}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center space-x-2 mb-1">
                                    <p className="text-sm font-medium text-gray-900">
                                      {comment.user?.name || "Unknown User"}
                                    </p>
                                    <span className="text-xs text-gray-500">
                                      {formatDateTime(comment.createdAt)}
                                    </span>
                                  </div>
                                  <p className="text-sm text-gray-600">
                                    {comment.text}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Timestamps */}
                  <div className="border-t border-gray-200 pt-4 mt-6">
                    <div className="grid grid-cols-2 gap-4 text-xs text-gray-500">
                      <div>
                        <span className="font-medium">Created:</span>{" "}
                        {formatDateTime(task.createdAt)}
                      </div>
                      <div>
                        <span className="font-medium">Last Updated:</span>{" "}
                        {formatDateTime(task.updatedAt)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="bg-gray-50 px-6 py-4 flex justify-end">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium transition-colors"
                  >
                    Close
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
