import { useState } from "react";
import { useRouter } from "next/router";
import { useQuery } from "react-query";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import Layout from "../../components/Layout/Layout";
import LoadingSpinner from "../../components/UI/LoadingSpinner";
import {
  EnvelopeIcon,
  PhoneIcon,
  BriefcaseIcon,
  BuildingOfficeIcon,
  UserCircleIcon,
  ArrowLeftIcon,
} from "@heroicons/react/24/outline";

export default function UserProfilePage() {
  const router = useRouter();
  const { id } = router.query;
  const { user: currentUser, hasPermission } = useAuth();

  // Fetch user details
  const {
    data: userData,
    isLoading,
    error,
  } = useQuery(["user", id], () => api.getUser(id), {
    enabled: !!id,
    retry: 1,
  });

  const user = userData?.data?.user;

  const getRoleColor = (role) => {
    const colors = {
      admin: "bg-red-100 text-red-800",
      user: "bg-blue-100 text-blue-800",
    };
    return colors[role] || "bg-gray-100 text-gray-800";
  };

  const getDepartmentColor = (department) => {
    const colors = {
      development: "bg-blue-100 text-blue-800",
      design: "bg-purple-100 text-purple-800",
      marketing: "bg-green-100 text-green-800",
      sales: "bg-yellow-100 text-yellow-800",
      support: "bg-orange-100 text-orange-800",
      hr: "bg-pink-100 text-pink-800",
      finance: "bg-gray-100 text-gray-800",
    };
    return colors[department] || "bg-gray-100 text-gray-800";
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
      <div className="p-6 max-w-6xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => router.push("/users")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back to Users
        </button>

        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 h-32"></div>
          <div className="px-6 pb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-16">
              {/* Avatar */}
              <div className="relative">
                <div className="w-32 h-32 bg-white rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                  <span className="text-4xl font-bold text-gray-700">
                    {user.name?.charAt(0)?.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* User Info */}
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
                      {user.department?.toUpperCase()}
                    </span>
                  )}
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    Active
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Contact Information */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Contact Information
              </h2>
              <div className="space-y-4">
                {/* Email */}
                <div className="flex items-start gap-3">
                  <EnvelopeIcon className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Email</p>
                    <p className="text-base text-gray-900">{user.email}</p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-3">
                  <PhoneIcon className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">Phone</p>
                    <p className="text-base text-gray-900">
                      {user.phone || "Not provided"}
                    </p>
                  </div>
                </div>

                {/* Designation */}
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

                {/* Department */}
                <div className="flex items-start gap-3">
                  <BuildingOfficeIcon className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      Department
                    </p>
                    <p className="text-base text-gray-900 capitalize">
                      {user.department || "Not assigned"}
                    </p>
                  </div>
                </div>

                {/* Role */}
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

            {/* Skills */}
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

          {/* Quick Stats & Additional Info */}
          <div className="space-y-6">
            {/* Projects */}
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

            {/* Teams */}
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

            {/* Account Status */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Account Status
              </h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-500">Status</p>
                  <p className="text-base text-green-600 font-medium">
                    Active
                  </p>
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
      </div>
    </Layout>
  );
}
