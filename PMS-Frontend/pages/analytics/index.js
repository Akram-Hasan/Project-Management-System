import { useState } from "react";
import { useQuery } from "react-query";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import Layout from "../../components/Layout/Layout";
import LoadingSpinner from "../../components/UI/LoadingSpinner";
import {
  ChartBarIcon,
  FolderIcon,
  CheckIcon,
  UserGroupIcon,
  UsersIcon,
  ArrowTrendingUpIcon,
} from "@heroicons/react/24/outline";

export default function AnalyticsPage() {
  const { hasPermission } = useAuth();
  const [timeRange, setTimeRange] = useState("30d"); // 7d, 30d, 90d, 1y

  // Fetch analytics data
  const { data: projectStats, isLoading: projectsLoading } = useQuery(
    "project-stats",
    () => api.getProjects({ limit: 1000 }),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const { data: taskStats, isLoading: tasksLoading } = useQuery(
    "task-stats",
    () => api.getTasks({ limit: 1000 }),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const { data: userStats, isLoading: usersLoading } = useQuery(
    "user-stats",
    () => api.getUsers({ limit: 1000 }),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  const { data: teamStats, isLoading: teamsLoading } = useQuery(
    "team-stats",
    () => api.getTeams({ limit: 1000 }),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  // Check if user has permission to access this page
  if (!hasPermission("view_analytics")) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Access Denied
            </h2>
            <p className="text-gray-600 mb-4">
              You don't have permission to access analytics.
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  const isLoading =
    projectsLoading || tasksLoading || usersLoading || teamsLoading;

  const projects = projectStats?.data?.projects || [];
  const tasks = taskStats?.data?.tasks || [];
  const users = userStats?.data?.users || [];
  const teams = teamStats?.data?.teams || [];

  // Calculate analytics
  const calculateProjectAnalytics = () => {
    const totalProjects = projects.length;
    const activeProjects = projects.filter((p) => p.status === "active").length;
    const completedProjects = projects.filter(
      (p) => p.status === "completed"
    ).length;
    const onHoldProjects = projects.filter(
      (p) => p.status === "on_hold"
    ).length;

    const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
    const avgBudget = totalProjects > 0 ? totalBudget / totalProjects : 0;

    return {
      total: totalProjects,
      active: activeProjects,
      completed: completedProjects,
      onHold: onHoldProjects,
      totalBudget,
      avgBudget,
    };
  };

  const calculateTaskAnalytics = () => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === "completed").length;
    const inProgressTasks = tasks.filter(
      (t) => t.status === "in_progress"
    ).length;
    const todoTasks = tasks.filter((t) => t.status === "todo").length;
    const overdueTasks = tasks.filter((t) => {
      if (!t.dueDate || t.status === "completed") return false;
      return new Date(t.dueDate) < new Date();
    }).length;

    const completionRate =
      totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    return {
      total: totalTasks,
      completed: completedTasks,
      inProgress: inProgressTasks,
      todo: todoTasks,
      overdue: overdueTasks,
      completionRate,
    };
  };

  const calculateUserAnalytics = () => {
    const totalUsers = users.length;
    const activeUsers = users.filter((u) => u.status !== "inactive").length;
    const usersByRole = users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {});

    return {
      total: totalUsers,
      active: activeUsers,
      byRole: usersByRole,
    };
  };

  const calculateTeamAnalytics = () => {
    const totalTeams = teams.length;
    const avgTeamSize =
      totalTeams > 0
        ? teams.reduce((sum, team) => sum + (team.members?.length || 0), 0) /
          totalTeams
        : 0;

    return {
      total: totalTeams,
      avgSize: Math.round(avgTeamSize),
    };
  };

  const projectAnalytics = calculateProjectAnalytics();
  const taskAnalytics = calculateTaskAnalytics();
  const userAnalytics = calculateUserAnalytics();
  const teamAnalytics = calculateTeamAnalytics();

  // Mock data for charts (in a real app, this would come from the API)
  const projectStatusData = [
    { status: "Active", count: projectAnalytics.active, color: "bg-green-500" },
    {
      status: "Completed",
      count: projectAnalytics.completed,
      color: "bg-blue-500",
    },
    {
      status: "On Hold",
      count: projectAnalytics.onHold,
      color: "bg-yellow-500",
    },
    {
      status: "Planning",
      count: projects.filter((p) => p.status === "planning").length,
      color: "bg-gray-500",
    },
  ];

  const taskStatusData = [
    {
      status: "Completed",
      count: taskAnalytics.completed,
      color: "bg-green-500",
    },
    {
      status: "In Progress",
      count: taskAnalytics.inProgress,
      color: "bg-blue-500",
    },
    { status: "To Do", count: taskAnalytics.todo, color: "bg-gray-500" },
    {
      status: "Review",
      count: tasks.filter((t) => t.status === "review").length,
      color: "bg-yellow-500",
    },
  ];

  const getRoleColor = (role) => {
    if (role === "admin") return "bg-red-500";
    if (role === "project_manager") return "bg-blue-500";
    if (role === "developer") return "bg-purple-500";
    if (role === "designer") return "bg-pink-500";
    return "bg-gray-500";
  };

  const userRoleData = Object.entries(userAnalytics.byRole).map(
    ([role, count]) => ({
      role: role.replace("_", " ").toUpperCase(),
      count,
      color: getRoleColor(role),
    })
  );

  const getStatusColor = (status) => {
    if (status === "Active") return "bg-green-500";
    if (status === "Completed") return "bg-blue-500";
    if (status === "On Hold") return "bg-yellow-500";
    return "bg-gray-500";
  };

  const getTaskStatusColor = (status) => {
    if (status === "Completed") return "bg-green-500";
    if (status === "In Progress") return "bg-blue-500";
    if (status === "To Do") return "bg-gray-500";
    return "bg-yellow-500";
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
            <p className="text-gray-600 mt-1">
              Insights and statistics for your project management system
            </p>
          </div>

          <div className="mt-4 sm:mt-0">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FolderIcon className="w-8 h-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {projectAnalytics.total}
                </div>
                <div className="text-sm text-gray-600">Total Projects</div>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <ArrowTrendingUpIcon className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600">+12% from last month</span>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckIcon className="w-8 h-8 text-green-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {taskAnalytics.total}
                </div>
                <div className="text-sm text-gray-600">Total Tasks</div>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <ArrowTrendingUpIcon className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600">+8% from last month</span>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <UsersIcon className="w-8 h-8 text-purple-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {userAnalytics.total}
                </div>
                <div className="text-sm text-gray-600">Total Users</div>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <ArrowTrendingUpIcon className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600">+5% from last month</span>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <UserGroupIcon className="w-8 h-8 text-orange-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">
                  {teamAnalytics.total}
                </div>
                <div className="text-sm text-gray-600">Total Teams</div>
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <ArrowTrendingUpIcon className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600">+3% from last month</span>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Project Status Chart */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Project Status Distribution
            </h3>
            <div className="space-y-4">
              {projectStatusData.map((item) => (
                <div
                  key={item.status}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center">
                    <div
                      className={`w-3 h-3 rounded-full ${getStatusColor(
                        item.status
                      )} mr-3`}
                    ></div>
                    <span className="text-sm text-gray-700">{item.status}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-900 mr-2">
                      {item.count}
                    </span>
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getStatusColor(
                          item.status
                        )}`}
                        style={{
                          width: `${
                            projectAnalytics.total > 0
                              ? (item.count / projectAnalytics.total) * 100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Task Status Chart */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Task Status Distribution
            </h3>
            <div className="space-y-4">
              {taskStatusData.map((item) => (
                <div
                  key={item.status}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center">
                    <div
                      className={`w-3 h-3 rounded-full ${getTaskStatusColor(
                        item.status
                      )} mr-3`}
                    ></div>
                    <span className="text-sm text-gray-700">{item.status}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-gray-900 mr-2">
                      {item.count}
                    </span>
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getTaskStatusColor(
                          item.status
                        )}`}
                        style={{
                          width: `${
                            taskAnalytics.total > 0
                              ? (item.count / taskAnalytics.total) * 100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Additional Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* User Roles */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              User Roles
            </h3>
            <div className="space-y-3">
              {userRoleData.map((item) => (
                <div
                  key={item.role}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm text-gray-700">{item.role}</span>
                  <span className="text-sm font-medium text-gray-900">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Performance Metrics
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">
                  Task Completion Rate
                </span>
                <span className="text-sm font-medium text-green-600">
                  {Math.round(taskAnalytics.completionRate)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Overdue Tasks</span>
                <span className="text-sm font-medium text-red-600">
                  {taskAnalytics.overdue}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Avg Team Size</span>
                <span className="text-sm font-medium text-gray-900">
                  {teamAnalytics.avgSize} members
                </span>
              </div>
            </div>
          </div>

          {/* Budget Overview */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Budget Overview
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Total Budget</span>
                <span className="text-sm font-medium text-gray-900">
                  ${projectAnalytics.totalBudget.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Average Budget</span>
                <span className="text-sm font-medium text-gray-900">
                  ${Math.round(projectAnalytics.avgBudget).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Active Projects</span>
                <span className="text-sm font-medium text-green-600">
                  {projectAnalytics.active}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Recent Activity
          </h3>
          <div className="text-center py-8">
            <ChartBarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No recent activity to display</p>
            <p className="text-sm text-gray-500 mt-2">
              Activity will appear here as team members work on projects and
              tasks
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
