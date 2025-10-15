import { useState, useEffect } from "react";
import Head from "next/head";
import Layout from "../components/Layout/Layout";
import { useAuth } from "../contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { projectsAPI, tasksAPI, usersAPI, teamsAPI } from "../utils/api";
import CreateProjectModal from "../components/Projects/CreateProjectModal";
import CreateTaskModal from "../components/Projects/CreateTaskModal";
import {
  FolderIcon,
  CheckIcon,
  UsersIcon,
  UserGroupIcon,
  ClockIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import toast from "react-hot-toast";

// Stats Card Component
const StatsCard = ({ title, value, icon: Icon, color, change, href }) => (
  <div className="card hover:shadow-medium transition-shadow duration-200">
    <div className="card-body">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <div className={`p-3 rounded-lg ${color}`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
        <div className="ml-4 flex-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-secondary-600">{title}</p>
              <p className="text-2xl font-semibold text-secondary-900">
                {value}
              </p>
            </div>
            {change && (
              <div
                className={`text-sm ${
                  change > 0 ? "text-success-600" : "text-danger-600"
                }`}
              >
                {change > 0 ? "+" : ""}
                {change}%
              </div>
            )}
          </div>
          {href && (
            <Link
              href={href}
              className="text-sm text-primary-600 hover:text-primary-500 mt-2 inline-block"
            >
              View all →
            </Link>
          )}
        </div>
      </div>
    </div>
  </div>
);

// Recent Activity Component
const RecentActivity = ({ activities }) => (
  <div className="card">
    <div className="card-header">
      <h3 className="text-lg font-medium text-secondary-900">
        Recent Activity
      </h3>
    </div>
    <div className="card-body">
      <div className="flow-root">
        <ul className="-mb-8">
          {activities.map((activity, activityIdx) => (
            <li key={activity.id}>
              <div className="relative pb-8">
                {activityIdx !== activities.length - 1 ? (
                  <span
                    className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-secondary-200"
                    aria-hidden="true"
                  />
                ) : null}
                <div className="relative flex space-x-3">
                  <div>
                    <span
                      className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${activity.iconBackground}`}
                    >
                      <activity.icon
                        className="h-5 w-5 text-white"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                    <div>
                      <p className="text-sm text-secondary-500">
                        {activity.content}{" "}
                        <span className="font-medium text-secondary-900">
                          {activity.target}
                        </span>
                      </p>
                    </div>
                    <div className="text-right text-sm whitespace-nowrap text-secondary-500">
                      <time dateTime={activity.datetime}>{activity.date}</time>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </div>
);

// Task Priority Badge
const PriorityBadge = ({ priority }) => {
  const colors = {
    low: "badge-secondary",
    medium: "badge-warning",
    high: "badge-danger",
    critical: "bg-red-100 text-red-900 font-semibold",
  };

  return <span className={`badge ${colors[priority]}`}>{priority}</span>;
};

// Upcoming Tasks Component
const UpcomingTasks = ({ tasks }) => (
  <div className="card">
    <div className="card-header">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-secondary-900">
          Upcoming Tasks
        </h3>
        <Link
          href="/tasks"
          className="text-sm text-primary-600 hover:text-primary-500"
        >
          View all
        </Link>
      </div>
    </div>
    <div className="card-body">
      <div className="space-y-4">
        {tasks.map((task) => (
          <div
            key={task._id}
            className="flex items-center space-x-4 p-3 bg-secondary-50 rounded-lg"
          >
            <div className="flex-shrink-0">
              <div
                className={`h-3 w-3 rounded-full ${
                  task.status === "completed"
                    ? "bg-success-400"
                    : task.status === "in_progress"
                    ? "bg-primary-400"
                    : "bg-secondary-300"
                }`}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-secondary-900 truncate">
                {task.title}
              </p>
              <p className="text-sm text-secondary-500">{task.project?.name}</p>
            </div>
            <div className="flex items-center space-x-2">
              <PriorityBadge priority={task.priority} />
              {task.dueDate && (
                <span className="text-xs text-secondary-500">
                  {new Date(task.dueDate).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        ))}
        {tasks.length === 0 && (
          <p className="text-sm text-secondary-500 text-center py-4">
            No upcoming tasks
          </p>
        )}
      </div>
    </div>
  </div>
);

export default function Dashboard() {
  const { user, isManager, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [greeting, setGreeting] = useState("");
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [showRoleUpdate, setShowRoleUpdate] = useState(false);

  // Set greeting based on time of day
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good morning");
    else if (hour < 18) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  // Fetch dashboard data
  const { data: projectStats } = useQuery(
    "projectStats",
    projectsAPI.getProjectStats,
    { enabled: isManager() }
  );

  const { data: userStats } = useQuery("userStats", usersAPI.getUserStats, {
    enabled: isManager(),
  });

  const { data: teamStats } = useQuery("teamStats", teamsAPI.getTeamStats, {
    enabled: isManager(),
  });

  const { data: myTasks } = useQuery("myTasks", () =>
    tasksAPI.getTasks({ assignedTo: user._id, limit: 5 })
  );

  const { data: myProjects } = useQuery("myProjects", () =>
    projectsAPI.getProjects({ limit: 5 })
  );

  // Create project mutation
  const createProjectMutation = useMutation(projectsAPI.createProject, {
    onSuccess: () => {
      queryClient.invalidateQueries("projectStats");
      queryClient.invalidateQueries("myProjects");
      setShowCreateProjectModal(false);
      toast.success("Project created successfully!");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create project");
    },
  });

  // Create task mutation
  const createTaskMutation = useMutation(tasksAPI.createTask, {
    onSuccess: () => {
      queryClient.invalidateQueries("myTasks");
      setShowCreateTaskModal(false);
      toast.success("Task created successfully!");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create task");
    },
  });

  // Update role mutation
  const updateRoleMutation = useMutation(
    (role) => api.post("/auth/update-role", { role }),
    {
      onSuccess: (response) => {
        toast.success("Role updated successfully!");
        setShowRoleUpdate(false);
        // Refresh user data
        window.location.reload();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to update role");
      },
    }
  );

  // Mock recent activity data
  const recentActivities = [
    {
      id: 1,
      content: "Created new task",
      target: "Update user interface",
      date: "2h ago",
      datetime: "2023-01-23T10:32",
      icon: CheckIcon,
      iconBackground: "bg-success-500",
    },
    {
      id: 2,
      content: "Updated project",
      target: "Mobile App Redesign",
      date: "4h ago",
      datetime: "2023-01-23T08:32",
      icon: FolderIcon,
      iconBackground: "bg-primary-500",
    },
    {
      id: 3,
      content: "Added team member",
      target: "Development Team",
      date: "1d ago",
      datetime: "2023-01-22T10:32",
      icon: UsersIcon,
      iconBackground: "bg-warning-500",
    },
  ];

  return (
    <>
      <Head>
        <title>Dashboard - Mobiloitte PMS</title>
        <meta
          name="description"
          content="Project Management System Dashboard"
        />
      </Head>

      <Layout>
        <div className="space-y-6">
          {/* Welcome Header */}
          <div>
            <h1 className="text-2xl font-bold text-secondary-900">
              {greeting}, {user?.name}! 👋
            </h1>
            <p className="mt-1 text-sm text-secondary-600">
              Here's what's happening with your projects today.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatsCard
              title="Total Projects"
              value={
                projectStats?.data?.totalProjects ||
                myProjects?.data?.pagination?.total ||
                0
              }
              icon={FolderIcon}
              color="bg-primary-500"
              href="/projects"
            />
            <StatsCard
              title="Active Tasks"
              value={myTasks?.data?.pagination?.total || 0}
              icon={CheckIcon}
              color="bg-success-500"
              href="/tasks"
            />
            {isManager() && (
              <>
                <StatsCard
                  title="Team Members"
                  value={userStats?.data?.totalUsers || 0}
                  icon={UsersIcon}
                  color="bg-warning-500"
                  href="/users"
                />
                <StatsCard
                  title="Teams"
                  value={teamStats?.data?.totalTeams || 0}
                  icon={UserGroupIcon}
                  color="bg-purple-500"
                  href="/teams"
                />
              </>
            )}
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Upcoming Tasks */}
            <UpcomingTasks tasks={myTasks?.data?.tasks || []} />

            {/* Recent Activity */}
            <RecentActivity activities={recentActivities} />
          </div>

          {/* Quick Actions */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-secondary-900">
                  Quick Actions
                </h3>
                {user?.role !== "project_manager" && user?.role !== "admin" && (
                  <button
                    onClick={() => setShowRoleUpdate(true)}
                    className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded"
                  >
                    Update Role
                  </button>
                )}
              </div>
            </div>
            <div className="card-body">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  onClick={() => setShowCreateProjectModal(true)}
                  className="btn btn-outline flex items-center justify-center"
                >
                  <FolderIcon className="h-5 w-5 mr-2" />
                  New Project
                </button>
                <button
                  onClick={() => setShowCreateTaskModal(true)}
                  className="btn btn-outline flex items-center justify-center"
                >
                  <CheckIcon className="h-5 w-5 mr-2" />
                  New Task
                </button>
                {isManager() && (
                  <>
                    <Link
                      href="/teams/new"
                      className="btn btn-outline flex items-center justify-center"
                    >
                      <UserGroupIcon className="h-5 w-5 mr-2" />
                      New Team
                    </Link>
                    <Link
                      href="/users"
                      className="btn btn-outline flex items-center justify-center"
                    >
                      <UsersIcon className="h-5 w-5 mr-2" />
                      Manage Users
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Create Project Modal */}
        {showCreateProjectModal && (
          <CreateProjectModal
            isOpen={showCreateProjectModal}
            onClose={() => setShowCreateProjectModal(false)}
            onSubmit={createProjectMutation.mutate}
            isLoading={createProjectMutation.isLoading}
          />
        )}

        {/* Create Task Modal */}
        {showCreateTaskModal && (
          <CreateTaskModal
            isOpen={showCreateTaskModal}
            onClose={() => setShowCreateTaskModal(false)}
            onSubmit={createTaskMutation.mutate}
            isLoading={createTaskMutation.isLoading}
          />
        )}

        {/* Role Update Modal */}
        {showRoleUpdate && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96">
              <h3 className="text-lg font-semibold mb-4">Update Your Role</h3>
              <p className="text-gray-600 mb-4">
                Current role: <span className="font-medium">{user?.role}</span>
              </p>
              <p className="text-sm text-gray-500 mb-4">
                To create projects, you need project_manager or admin role.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => updateRoleMutation.mutate("project_manager")}
                  disabled={updateRoleMutation.isLoading}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  {updateRoleMutation.isLoading
                    ? "Updating..."
                    : "Make Project Manager"}
                </button>
                <button
                  onClick={() => setShowRoleUpdate(false)}
                  className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </Layout>
    </>
  );
}
