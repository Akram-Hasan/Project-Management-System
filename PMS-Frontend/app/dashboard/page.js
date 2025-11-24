"use client";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Cookies from "js-cookie";
import { useQuery } from "react-query";
import Layout from "../../components/Layout/Layout";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import LoadingSpinner from "../../components/UI/LoadingSpinner";
import {
  FolderIcon,
  CheckIcon,
  UsersIcon,
  BuildingOfficeIcon,
  ClockIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/outline";

const StatsCard = ({ title, value, icon: Icon, color, change, href }) => (
  <div className="group bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300 p-6 hover:-translate-y-1">
    <div className="flex items-center justify-between mb-4">
      <div
        className={`p-3 rounded-xl ${color} group-hover:scale-110 transition-transform duration-300`}
      >
        <Icon className="h-6 w-6 text-white" />
      </div>
    </div>
    <div className="space-y-1">
      <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
      <p className="text-sm font-medium text-gray-600">{title}</p>
    </div>
    {href && (
      <Link
        href={href}
        className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700 font-medium mt-4 group-hover:translate-x-1 transition-transform duration-200"
      >
        View all
        <svg
          className="w-4 h-4 ml-1"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </Link>
    )}
  </div>
);

const TaskItem = ({ task }) => {
  const router = useRouter();

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "critical":
        return "bg-red-500";
      case "high":
        return "bg-orange-500";
      case "medium":
        return "bg-yellow-500";
      case "low":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };

  const getPriorityText = (priority) => {
    switch (priority) {
      case "critical":
        return "Critical";
      case "high":
        return "High";
      case "medium":
        return "Medium";
      case "low":
        return "Low";
      default:
        return "Normal";
    }
  };

  return (
    <li
      className="group bg-gray-50 hover:bg-blue-50 rounded-xl p-4 cursor-pointer transition-all duration-200 hover:shadow-sm border border-transparent hover:border-blue-200"
      onClick={() => router.push(`/tasks/${task._id}`)}
    >
      <div className="flex items-start space-x-3">
        <div
          className={`w-3 h-3 mt-1.5 rounded-full ${getPriorityColor(
            task.priority
          )} flex-shrink-0`}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-900 transition-colors truncate">
              {task.title}
            </p>
            <span
              className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(
                task.priority
              )} text-white`}
            >
              {getPriorityText(task.priority)}
            </span>
          </div>
          <div className="flex items-center text-xs text-gray-500">
            <ClockIcon className="h-3 w-3 mr-1" />
            <span>Due {task.dueDate}</span>
          </div>
        </div>
      </div>
    </li>
  );
};

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const {
    data: dashboardData,
    isLoading,
    error,
    isFetching,
    isError,
    refetch
  } = useQuery(["dashboardStats", user?._id], () => api.getDashboardStats(), {
    staleTime: 10000,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    // Enable as soon as we have a token to avoid missing early auth state
    enabled: !!Cookies.get("token"),
    retry: 3,
    retryDelay: 1000
  });

  // Ensure we refetch when auth transitions to authenticated or user becomes available
  useEffect(() => {
    if (user?._id && isAuthenticated) {
      refetch();
    }
  }, [user?._id, isAuthenticated, refetch]);


  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const stats = dashboardData?.data?.stats || {
    totalProjects: 0,
    totalTasks: 0,
    totalUsers: 0,
    totalDepartments: 0,
  };

  const upcomingTasks = dashboardData?.data?.upcomingTasks || [];
  
  // Debug logging
  console.log("Dashboard Debug:", {
    user: user?.name,
    userId: user?._id,
    upcomingTasksCount: upcomingTasks.length,
    upcomingTasks: upcomingTasks.map(task => ({
      title: task.title,
      assignedTo: task.assignedTo?.name,
      createdBy: task.createdBy?.name,
      assignedToId: task.assignedTo?._id,
      createdById: task.createdBy?._id
    }))
  });

  // While auth is initializing, show a loader to prevent rendering zeros
  if (authLoading || isLoading) {
    return (
      <Layout>
        <Head>
          <title>Dashboard | Project Management System</title>
        </Head>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <LoadingSpinner />
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <Head>
          <title>Dashboard | Project Management System</title>
        </Head>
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
            <h3 className="text-lg font-semibold text-red-800 mb-2">
              Failed to load dashboard
            </h3>
            <p className="text-red-700 mb-4">
              Unable to fetch dashboard data. Please try again.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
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
      <Head>
        <title>Dashboard | Project Management System</title>
      </Head>

      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {/* Header Section */}
        <div className="mb-8 lg:mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="mb-4 sm:mb-0">
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                {getGreeting()}, {user?.name}! 👋
              </h1>
              <p className="text-base lg:text-lg text-gray-600">
                Here's what's happening with your projects today.
              </p>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <CalendarDaysIcon className="h-4 w-4" />
              <span>
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8 lg:mb-12">
          <StatsCard
            title="Total Projects"
            value={stats.totalProjects}
            icon={FolderIcon}
            color="bg-gradient-to-r from-blue-500 to-blue-600"
            href="/projects"
          />
          <StatsCard
            title="Total Tasks"
            value={stats.totalTasks}
            icon={CheckIcon}
            color="bg-gradient-to-r from-green-500 to-green-600"
            href="/tasks"
          />
          <StatsCard
            title="Departments"
            value={stats.totalDepartments}
            icon={BuildingOfficeIcon}
            color="bg-gradient-to-r from-orange-500 to-orange-600"
            href="/departments"
          />
          <StatsCard
            title="Users"
            value={stats.totalUsers}
            icon={UsersIcon}
            color="bg-gradient-to-r from-purple-500 to-purple-600"
            href="/users"
          />
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 gap-6 lg:gap-8">
          {/* Upcoming Tasks - Full width */}
          <div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-500 rounded-lg">
                      <ClockIcon className="h-5 w-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">
                      Upcoming Tasks
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      const target = user?._id ? `/tasks?assignedTo=${user._id}` : "/tasks";
                      window.location.href = target;
                    }}
                    className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
                  >
                    View all
                    <svg
                      className="w-4 h-4 ml-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="p-6">
                {upcomingTasks.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                      <svg
                        className="w-16 h-16 mx-auto"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1}
                          d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                        />
                      </svg>
                    </div>
                    <h4 className="text-lg font-medium text-gray-900 mb-2">
                      No upcoming tasks
                    </h4>
                    <p className="text-gray-500 mb-4">
                      You're all caught up! Great job.
                    </p>
                    <Link
                      href="/tasks"
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Create Task
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                    {upcomingTasks.map((task) => (
                      <TaskItem key={task._id} task={task} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
