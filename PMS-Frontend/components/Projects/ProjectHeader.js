import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import {
  CalendarIcon,
  UserGroupIcon,
  ClockIcon,
  CurrencyDollarIcon,
  PencilIcon,
  TrashIcon,
  EllipsisVerticalIcon,
} from "@heroicons/react/24/outline";
import { Menu, Transition } from "@headlessui/react";
import { Fragment } from "react";

const statusColors = {
  planning: "bg-yellow-100 text-yellow-800",
  active: "bg-green-100 text-green-800",
  on_hold: "bg-orange-100 text-orange-800",
  completed: "bg-gray-100 text-gray-800",
  cancelled: "bg-red-100 text-red-800",
};

const priorityColors = {
  low: "bg-blue-100 text-blue-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-orange-100 text-orange-800",
  urgent: "bg-red-100 text-red-800",
};

export default function ProjectHeader({
  project,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  isDeleting,
}) {
  const { user } = useAuth();

  const formatDate = (date) => {
    if (!date) return "Not set";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    if (!amount) return "Not set";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const calculateProgress = () => {
    if (!project.tasks || project.tasks.length === 0) return 0;
    const completedTasks = project.tasks.filter(
      (task) => task.status === "completed"
    ).length;
    return Math.round((completedTasks / project.tasks.length) * 100);
  };

  const progress = calculateProgress();

  const getDaysRemaining = () => {
    if (!project.endDate) return null;
    const today = new Date();
    const endDate = new Date(project.endDate);
    const diffTime = endDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysRemaining = getDaysRemaining();

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-6">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {project.name}
            </h1>
            <p className="text-lg text-gray-600 mb-4">{project.description}</p>

            {/* Status and Priority */}
            <div className="flex items-center gap-3 mb-4">
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  statusColors[project.status]
                }`}
              >
                {project.status?.replace("_", " ").toUpperCase()}
              </span>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  priorityColors[project.priority]
                }`}
              >
                {project.priority?.toUpperCase()} PRIORITY
              </span>
              {daysRemaining !== null && (
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    daysRemaining < 0
                      ? "bg-red-100 text-red-800"
                      : daysRemaining < 7
                      ? "bg-orange-100 text-orange-800"
                      : "bg-green-100 text-green-800"
                  }`}
                >
                  {daysRemaining < 0
                    ? `${Math.abs(daysRemaining)} days overdue`
                    : daysRemaining === 0
                    ? "Due today"
                    : `${daysRemaining} days remaining`}
                </span>
              )}
            </div>

            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                <span>Project Progress</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Actions Menu */}
          <Menu as="div" className="relative ml-4">
            <Menu.Button className="flex items-center p-2 rounded-full hover:bg-gray-100">
              <EllipsisVerticalIcon className="w-6 h-6 text-gray-400" />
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
                {canEdit && (
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={onEdit}
                        className={`${
                          active ? "bg-gray-100" : ""
                        } flex w-full items-center px-4 py-2 text-sm text-gray-700`}
                      >
                        <PencilIcon className="w-4 h-4 mr-3" />
                        Edit Project
                      </button>
                    )}
                  </Menu.Item>
                )}
                {canDelete && (
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={onDelete}
                        disabled={isDeleting}
                        className={`${
                          active ? "bg-gray-100" : ""
                        } flex w-full items-center px-4 py-2 text-sm text-red-700 disabled:opacity-50`}
                      >
                        <TrashIcon className="w-4 h-4 mr-3" />
                        {isDeleting ? "Deleting..." : "Delete Project"}
                      </button>
                    )}
                  </Menu.Item>
                )}
              </Menu.Items>
            </Transition>
          </Menu>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-blue-100 rounded-lg">
              <CalendarIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-sm font-medium text-gray-900">Start Date</div>
            <div className="text-sm text-gray-600">
              {formatDate(project.startDate)}
            </div>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-green-100 rounded-lg">
              <CalendarIcon className="w-6 h-6 text-green-600" />
            </div>
            <div className="text-sm font-medium text-gray-900">End Date</div>
            <div className="text-sm text-gray-600">
              {formatDate(project.endDate)}
            </div>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-purple-100 rounded-lg">
              <UserGroupIcon className="w-6 h-6 text-purple-600" />
            </div>
            <div className="text-sm font-medium text-gray-900">
              Team Members
            </div>
            <div className="text-sm text-gray-600">
              {project.teamMembers?.length || 0}
            </div>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 bg-yellow-100 rounded-lg">
              <CurrencyDollarIcon className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="text-sm font-medium text-gray-900">Budget</div>
            <div className="text-sm text-gray-600">
              {formatCurrency(project.budget)}
            </div>
          </div>
        </div>
      </div>

      {/* Project Manager and Client Info */}
      {(project.projectManager || project.client?.name) && (
        <div className="px-6 py-4 bg-white border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {project.projectManager && (
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-2">
                  Project Manager
                </h3>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center mr-3">
                    <span className="text-sm font-medium text-gray-700">
                      {project.projectManager.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {project.projectManager.name}
                    </div>
                    <div className="text-sm text-gray-600">
                      {project.projectManager.email}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {project.client?.name && (
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-2">
                  Client
                </h3>
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {project.client.name}
                  </div>
                  {project.client.email && (
                    <div className="text-sm text-gray-600">
                      {project.client.email}
                    </div>
                  )}
                  {project.client.company && (
                    <div className="text-sm text-gray-600">
                      {project.client.company}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
