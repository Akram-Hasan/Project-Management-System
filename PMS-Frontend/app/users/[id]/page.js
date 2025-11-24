"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "react-query";
import { useAuth } from "../../../contexts/AuthContext";
import { api } from "../../../utils/api";
import Layout from "../../../components/Layout/Layout";
import LoadingSpinner from "../../../components/UI/LoadingSpinner";
import { useDepartments } from "../../../hooks/useDepartments";
import EditTaskModal from "../../../components/Projects/EditTaskModal";
import {
  EnvelopeIcon,
  PhoneIcon,
  BriefcaseIcon,
  BuildingOfficeIcon,
  UserCircleIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  ListBulletIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { useMutation, useQueryClient } from "react-query";
import toast from "react-hot-toast";

export default function UserProfilePage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;
  const { user: currentUser, hasPermission } = useAuth();
  const { departments } = useDepartments();
  const [activeTab, setActiveTab] = useState("overview");
  const queryClient = useQueryClient();

  // Check if current user is admin or superadmin
  const isAdminOrSuperAdmin = currentUser?.role === "admin" || currentUser?.role === "superAdmin";
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const {
    data: userData,
    isLoading,
    error,
  } = useQuery(["user", id], () => api.getUser(id), {
    enabled: !!id,
    retry: 1,
  });
  const user = userData?.data?.user;

  // Fetch user tasks - only for admin/superadmin
  const {
    data: tasksData,
    isLoading: tasksLoading,
    error: tasksError,
  } = useQuery(["userTasks", id], () => api.getUserTasks(id), {
    enabled: !!id && isAdminOrSuperAdmin,
    retry: 1,
  });
  
  const tasks = tasksData?.data?.tasks || [];
  const taskStats = tasksData?.data?.stats || {};

  // Task mutations
  const deleteTaskMutation = useMutation(api.deleteTask, {
    onSuccess: () => {
      queryClient.invalidateQueries(["userTasks", id]);
      queryClient.invalidateQueries("tasks");
      toast.success("Task deleted successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete task");
    },
  });

  const updateTaskMutation = useMutation(
    ({ taskId, data }) => api.updateTask(taskId, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["userTasks", id]);
        queryClient.invalidateQueries("tasks");
        toast.success("Task updated successfully");
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to update task");
        console.error("Update task error:", error);
      },
    }
  );

  const handleEditTask = (task) => {
    setSelectedTask(task);
    setShowEditModal(true);
  };

  const handleDeleteTask = (task) => {
    if (confirm(`Are you sure you want to delete task "${task.title}"?`)) {
      deleteTaskMutation.mutate(task._id);
    }
  };

  const handleUpdateTask = async (updateData) => {
    if (selectedTask) {
      try {
        await updateTaskMutation.mutateAsync({
          taskId: selectedTask._id,
          data: updateData
        });
        setShowEditModal(false);
        setSelectedTask(null);
      } catch (e) {
        // Error handling is done in mutation
      }
    }
  };

  const getRoleColor = (role) =>
    ({ admin: "bg-red-100 text-red-800", user: "bg-blue-100 text-blue-800" }[
      role
    ] || "bg-gray-100 text-gray-800");
  const getDepartmentColor = (d) =>
    ({
      development: "bg-blue-100 text-blue-800",
      design: "bg-purple-100 text-purple-800",
      marketing: "bg-green-100 text-green-800",
      sales: "bg-yellow-100 text-yellow-800",
      support: "bg-orange-100 text-orange-800",
      hr: "bg-pink-100 text-pink-800",
      finance: "bg-gray-100 text-gray-800",
    }[d] || "bg-gray-100 text-gray-800");

  const getDepartmentDisplayName = (departmentName) => {
    if (!departmentName) return "Not set";
    const department = departments.find(dept => dept.name === departmentName);
    return department ? department.displayName : departmentName;
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-screen">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Error Loading User Profile
            </h2>
            <p className="text-gray-600 mb-4">
              {error.response?.data?.message || "Failed to fetch user details"}
            </p>
            <button
              onClick={() => router.push("/users")}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Back to Users
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  if (!user) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              User Not Found
            </h2>
            <p className="text-gray-600 mb-4">
              The user you're looking for doesn't exist.
            </p>
            <button
              onClick={() => router.push("/users")}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Back to Users
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-6xl mx-auto">
        <button
          onClick={() => router.push("/users")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back to Users
        </button>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 h-32"></div>
          <div className="px-6 pb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-16">
              <div className="relative">
                <div className="w-32 h-32 bg-white rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                  <span className="text-4xl font-bold text-gray-700">
                    {user.name?.charAt(0)?.toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="flex-1 mt-4 sm:mt-0">
                <h1 className="text-3xl font-bold text-gray-900">
                  {user.name}
                </h1>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getRoleColor(
                      user.role
                    )}`}
                  >
                    {user.role?.replace("_", " ").toUpperCase()}
                  </span>
                  {user.department && (
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getDepartmentColor(
                        user.department
                      )}`}
                    >
                      {getDepartmentDisplayName(user.department)}
                    </span>
                  )}
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    user.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                  }`}>
                    {user.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs - Only show for admin/superadmin */}
        {isAdminOrSuperAdmin && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
            <div className="border-b border-gray-200">
              <nav className="flex -mb-px">
                <button
                  onClick={() => setActiveTab("overview")}
                  className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === "overview"
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setActiveTab("tasks")}
                  className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === "tasks"
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  Tasks ({taskStats.total || 0})
                </button>
              </nav>
            </div>
          </div>
        )}

        {/* Tab Content */}
        {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Contact Information
              </h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <EnvelopeIcon className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Email</p>
                    <p className="text-base text-gray-900">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <PhoneIcon className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Phone</p>
                    <p className="text-base text-gray-900">
                      {user.phone || "Not provided"}
                    </p>
                  </div>
                </div>
                {user.designation && (
                  <div className="flex items-start gap-3">
                    <BriefcaseIcon className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Designation
                      </p>
                      <p className="text-base text-gray-900">
                        {user.designation}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <BuildingOfficeIcon className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      Department
                    </p>
                    <p className="text-base text-gray-900">
                      {getDepartmentDisplayName(user.department) || "Not assigned"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <UserCircleIcon className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Role</p>
                    <p className="text-base text-gray-900 capitalize">
                      {user.role?.replace("_", " ")}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {user.skills && user.skills.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                  {user.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {user.projects && user.projects.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Projects
                </h2>
                <div className="space-y-3">
                  {user.projects.map((project) => (
                    <div
                      key={project._id}
                      className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                      onClick={() => router.push(`/projects/${project._id}`)}
                    >
                      <p className="font-medium text-gray-900">
                        {project.name}
                      </p>
                      <p className="text-sm text-gray-500 capitalize">
                        {project.status}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {user.teams && user.teams.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Teams
                </h2>
                <div className="space-y-3">
                  {user.teams.map((team) => (
                    <div
                      key={team._id}
                      className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                      onClick={() => router.push(`/teams/${team._id}`)}
                    >
                      <p className="font-medium text-gray-900">{team.name}</p>
                      {team.department && (
                        <p className="text-sm text-gray-500 capitalize">
                          {team.department}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Account Status
              </h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-500">Status</p>
                  <p className="text-base text-green-600 font-medium">Active</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Member Since
                  </p>
                  <p className="text-base text-gray-900">
                    {new Date(user.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Tasks Tab */}
        {activeTab === "tasks" && isAdminOrSuperAdmin && (
          <div className="space-y-6">
            {/* Task Statistics */}
            {taskStats && Object.keys(taskStats).length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Tasks</p>
                      <p className="text-2xl font-bold text-gray-900">{taskStats.total || 0}</p>
                    </div>
                    <ListBulletIcon className="w-8 h-8 text-blue-500" />
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Overdue</p>
                      <p className="text-2xl font-bold text-red-600">{taskStats.overdue || 0}</p>
                    </div>
                    <ExclamationTriangleIcon className="w-8 h-8 text-red-500" />
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Completed</p>
                      <p className="text-2xl font-bold text-green-600">
                        {taskStats.byStatus?.find(s => s._id === "completed")?.count || 0}
                      </p>
                    </div>
                    <CheckCircleIcon className="w-8 h-8 text-green-500" />
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">In Progress</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {taskStats.byStatus?.find(s => s._id === "in_progress")?.count || 0}
                      </p>
                    </div>
                    <ClockIcon className="w-8 h-8 text-blue-500" />
                  </div>
                </div>
              </div>
            )}

            {/* Tasks List */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Assigned Tasks
                </h3>
              </div>
              {tasksLoading ? (
                <div className="flex justify-center py-12">
                  <LoadingSpinner />
                </div>
              ) : tasksError ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-gray-600">Failed to load tasks</p>
                </div>
              ) : tasks.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-gray-600">No tasks assigned to this user</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {tasks.map((task) => (
                    <div
                      key={task._id}
                      className="px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => router.push(`/tasks/${task._id}`)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="text-base font-medium text-gray-900">
                            {task.title}
                          </h4>
                          {task.description && (
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                              {task.description}
                            </p>
                          )}
                          <div className="flex items-center gap-4 mt-2 flex-wrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              task.status === "completed" ? "bg-green-100 text-green-800" :
                              task.status === "in_progress" ? "bg-blue-100 text-blue-800" :
                              task.status === "todo" ? "bg-gray-100 text-gray-800" :
                              "bg-yellow-100 text-yellow-800"
                            }`}>
                              {task.status?.replace("_", " ").toUpperCase()}
                            </span>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              task.priority === "high" ? "bg-red-100 text-red-800" :
                              task.priority === "medium" ? "bg-yellow-100 text-yellow-800" :
                              "bg-blue-100 text-blue-800"
                            }`}>
                              {task.priority?.toUpperCase()}
                            </span>
                            {task.project && (
                              <span className="text-sm text-gray-600">
                                Project: {task.project.name}
                              </span>
                            )}
                            {task.dueDate && (
                              <span className="text-sm text-gray-600">
                                Due: {new Date(task.dueDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          {/* <button
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/tasks/${task._id}`);
                            }}
                            className="text-blue-600 hover:text-blue-700 font-medium"
                          >
                            View →
                          </button> */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditTask(task);
                            }}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit Task"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTask(task);
                            }}
                            disabled={deleteTaskMutation.isLoading}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                            title="Delete Task"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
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
      </div>
    </Layout>
  );
}
