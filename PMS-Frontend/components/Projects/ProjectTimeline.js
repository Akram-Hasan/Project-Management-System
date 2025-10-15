import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import LoadingSpinner from "../UI/LoadingSpinner";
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

  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState(null);
  const [milestoneForm, setMilestoneForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    status: "pending",
  });

  // Fetch project tasks for timeline
  const { data: tasksData, isLoading: tasksLoading } = useQuery(
    ["project-tasks", project._id],
    () => api.getTasks({ projectId: project._id }),
    {
      enabled: !!project._id,
      staleTime: 30000,
    }
  );

  const tasks = tasksData?.data?.tasks || [];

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

  // Mock milestones (in a real app, these would come from the API)
  const milestones = [
    {
      id: 1,
      title: "Project Kickoff",
      description: "Initial project setup and team alignment",
      dueDate: project.startDate,
      status: "completed",
      completedDate: project.startDate,
    },
    {
      id: 2,
      title: "Design Phase Complete",
      description: "All design mockups and prototypes ready",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      status: "in_progress",
    },
    {
      id: 3,
      title: "Development Phase Complete",
      description: "Core functionality development finished",
      dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      status: "pending",
    },
    {
      id: 4,
      title: "Testing & QA Complete",
      description: "All testing phases completed",
      dueDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      status: "pending",
    },
    {
      id: 5,
      title: "Project Delivery",
      description: "Final project delivery to client",
      dueDate: project.endDate,
      status: "pending",
    },
  ];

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
      case "overdue":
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
      case "overdue":
        return <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />;
      default:
        return <CalendarIcon className="w-5 h-5 text-gray-600" />;
    }
  };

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

      {/* Milestones */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            Project Milestones
          </h3>
          {canEdit && (
            <button
              onClick={() => setShowAddMilestone(true)}
              className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
            >
              <PlusIcon className="w-4 h-4" />
              Add Milestone
            </button>
          )}
        </div>

        <div className="space-y-4">
          {milestones.map((milestone, index) => (
            <div
              key={milestone.id}
              className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <div className="flex-shrink-0 mr-4">
                {getStatusIcon(milestone.status)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-gray-900">
                    {milestone.title}
                  </h4>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                      milestone.status
                    )}`}
                  >
                    {milestone.status.replace("_", " ").toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {milestone.description}
                </p>
                <div className="flex items-center text-xs text-gray-500 mt-2">
                  <CalendarIcon className="w-3 h-3 mr-1" />
                  <span>Due: {formatDate(milestone.dueDate)}</span>
                  {milestone.completedDate && (
                    <>
                      <span className="mx-2">•</span>
                      <span>
                        Completed: {formatDate(milestone.completedDate)}
                      </span>
                    </>
                  )}
                </div>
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
                            onClick={() => setEditingMilestone(milestone)}
                            className={`${
                              active ? "bg-gray-100" : ""
                            } flex w-full items-center px-4 py-2 text-sm text-gray-700`}
                          >
                            <PencilIcon className="w-4 h-4 mr-3" />
                            Edit Milestone
                          </button>
                        )}
                      </Menu.Item>
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={() => {
                              if (
                                window.confirm(
                                  "Are you sure you want to delete this milestone?"
                                )
                              ) {
                                toast.success("Milestone deleted");
                              }
                            }}
                            className={`${
                              active ? "bg-gray-100" : ""
                            } flex w-full items-center px-4 py-2 text-sm text-red-700`}
                          >
                            <TrashIcon className="w-4 h-4 mr-3" />
                            Delete Milestone
                          </button>
                        )}
                      </Menu.Item>
                    </Menu.Items>
                  </Transition>
                </Menu>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Timeline Visualization */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Project Timeline
        </h3>

        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-300"></div>

          <div className="space-y-6">
            {milestones.map((milestone, index) => (
              <div key={milestone.id} className="relative flex items-start">
                <div className="flex-shrink-0 w-16 h-16 bg-white border-2 border-gray-300 rounded-full flex items-center justify-center z-10">
                  {getStatusIcon(milestone.status)}
                </div>
                <div className="ml-6 flex-1">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-900">
                      {milestone.title}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {milestone.description}
                    </p>
                    <div className="flex items-center text-xs text-gray-500 mt-2">
                      <CalendarIcon className="w-3 h-3 mr-1" />
                      <span>{formatDate(milestone.dueDate)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
