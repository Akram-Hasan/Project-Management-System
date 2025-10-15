import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useQuery, useQueryClient, useMutation } from "react-query";
import Layout from "../components/Layout/Layout";
import { useAuth } from "../contexts/AuthContext";
import CreateProjectModal from "../components/Projects/CreateProjectModal";
import CreateTaskModal from "../components/Projects/CreateTaskModal";
import { api } from "../utils/api";
import toast from "react-hot-toast";
import {
  FolderIcon,
  CheckIcon,
  UsersIcon,
  ChartBarIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

// Stats Card Component
const StatsCard = ({ title, value, icon: Icon, color, change, href }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200 p-6">
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="h-7 w-7 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{value}</h3>
          <p className="text-sm font-medium text-gray-600">{title}</p>
        </div>
      </div>
      {change && (
        <div className={`text-sm ${change > 0 ? "text-green-600" : "text-red-600"}`}>
          {change > 0 ? "+" : ""}{change}%
        </div>
      )}
    </div>
    {href && (
      <Link href={href} className="text-sm text-blue-600 hover:text-blue-700 mt-3 inline-block">
        View all →
      </Link>
    )}
  </div>
);

// Activity Item Component
const ActivityItem = ({ activity }) => (
  <li className="flex items-center space-x-4">
    <div className={`p-2 rounded-lg ${activity.iconBackground || 'bg-blue-500'}`}>
      {activity.icon && <activity.icon className="h-5 w-5 text-white" />}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm text-gray-900">
        {activity.content}
        {activity.target && <span className="font-medium"> {activity.target}</span>}
      </p>
      <p className="text-xs text-gray-500">{activity.date}</p>
    </div>
  </li>
);

// Recent Activity Component
const RecentActivity = ({ activities = [] }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100">
    <div className="px-6 py-4 border-b border-gray-100">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
        <Link href="/activities" className="text-sm text-blue-600 hover:text-blue-700">
          View all
        </Link>
      </div>
    </div>
    <div className="p-6">
      {activities.length === 0 ? (
        <p className="text-gray-500 text-center py-4">No recent activity</p>
      ) : (
        <ul className="space-y-6">
          {activities.map((activity) => (
            <ActivityItem key={activity.id} activity={activity} />
          ))}
        </ul>
      )}
    </div>
  </div>
);

// Task Item Component
const TaskItem = ({ task }) => (
  <li className="flex items-start space-x-4">
    <div className={`w-2 h-2 mt-2 rounded-full ${
      task.priority === 'high' ? 'bg-red-500' :
      task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
    }`} />
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-900">{task.title}</p>
      <p className="text-xs text-gray-500">Due {task.dueDate}</p>
    </div>
  </li>
);

// Upcoming Tasks Component
const UpcomingTasks = ({ tasks = [] }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100">
    <div className="px-6 py-4 border-b border-gray-100">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Upcoming Tasks</h3>
        <Link href="/tasks" className="text-sm text-blue-600 hover:text-blue-700">
          View all
        </Link>
      </div>
    </div>
    <div className="p-6">
      {tasks.length === 0 ? (
        <p className="text-gray-500 text-center py-4">No upcoming tasks</p>
      ) : (
        <ul className="space-y-4">
          {tasks.map((task) => (
            <TaskItem key={task._id || task.id} task={task} />
          ))}
        </ul>
      )}
    </div>
  </div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  // Mock data - replace with actual API calls
  const stats = {
    totalProjects: 12,
    activeTasks: 5,
    teamMembers: 8,
    completionRate: 75
  };

  const activities = [
    {
      id: 1,
      content: "Created new task",
      target: "Update user interface",
      date: "2h ago",
      icon: CheckIcon,
      iconBackground: "bg-green-500"
    },
    {
      id: 2,
      content: "Updated project",
      target: "Mobile App Redesign",
      date: "4h ago",
      icon: FolderIcon,
      iconBackground: "bg-blue-500"
    }
  ];

  const tasks = [
    {
      id: 1,
      title: "Update dashboard layout",
      dueDate: "Tomorrow",
      priority: "high"
    },
    {
      id: 2,
      title: "Review pull requests",
      dueDate: "Today",
      priority: "medium"
    }
  ];

  return (
    <Layout>
      <Head>
        <title>Dashboard | Project Management System</title>
      </Head>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-6 md:py-8 space-y-6 md:space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              {getGreeting()}, {user?.name}! 👋
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Here's what's happening with your projects today.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <StatsCard
              title="Total Projects"
              value={stats.totalProjects}
              icon={FolderIcon}
              color="bg-blue-500"
              href="/projects"
            />
            <StatsCard
              title="Active Tasks"
              value={stats.activeTasks}
              icon={CheckIcon}
              color="bg-green-500"
              href="/tasks"
            />
            <StatsCard
              title="Team Members"
              value={stats.teamMembers}
              icon={UsersIcon}
              color="bg-purple-500"
              href="/team"
            />
            <StatsCard
              title="Completion Rate"
              value={`${stats.completionRate}%`}
              icon={ChartBarIcon}
              color="bg-indigo-500"
              change={5}
            />
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <RecentActivity activities={activities} />
            <UpcomingTasks tasks={tasks} />
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
              <div className="flex gap-4">
                <button
                  onClick={() => setShowCreateProjectModal(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  New Project
                </button>
                <button
                  onClick={() => setShowCreateTaskModal(true)}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  New Task
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showCreateProjectModal && (
        <CreateProjectModal
          isOpen={showCreateProjectModal}
          onClose={() => setShowCreateProjectModal(false)}
          onSubmit={async (data) => {
            try {
              await api.createProject(data);
              setShowCreateProjectModal(false);
              queryClient.invalidateQueries('projects');
              toast.success('Project created successfully!');
            } catch (error) {
              toast.error(error.message || 'Failed to create project');
            }
          }}
        />
      )}
      {showCreateTaskModal && (
        <CreateTaskModal
          project={null}
          isOpen={showCreateTaskModal}
          onClose={() => setShowCreateTaskModal(false)}
          onSubmit={async (taskData) => {
            try {
              await api.createTask(taskData);
              setShowCreateTaskModal(false);
              queryClient.invalidateQueries('tasks');
              toast.success('Task created successfully!');
            } catch (error) {
              toast.error(error.response?.data?.message || 'Failed to create task');
            }
          }}
        />
      )}
    </Layout>
  );
}