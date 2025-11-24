"use client";
import { useState, useCallback, memo, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { useRouter } from "next/navigation";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import Layout from "../../components/Layout/Layout";
import LoadingSpinner from "../../components/UI/LoadingSpinner";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  UserIcon,
  PencilIcon,
  TrashIcon,
  UsersIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  PhoneIcon,
  EnvelopeIcon,
  StarIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";
import EditUserModal from "../../components/Users/EditUserModal";
import CreateUserModal from "../../components/Users/CreateUserModal";
import FilterSelect from "../../components/UI/FilterSelect";
import ConfirmationDialog from "../../components/UI/ConfirmationDialog";
import { useDepartments } from "../../hooks/useDepartments";

const StatsCard = ({ title, value, icon: Icon, color, description }) => (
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
      {description && <p className="text-xs text-gray-500">{description}</p>}
    </div>
  </div>
);

export default memo(function UsersPage() {
  const router = useRouter();
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  
  // Check if current user is superAdmin
  const isSuperAdmin = user?.role === "superAdmin";
  // Check if user is admin or superAdmin
  const isAdminOrSuperAdmin = user?.role === "admin" || user?.role === "superAdmin";
  const { departmentOptions, departments } = useDepartments();

  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    role: "",
    department: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const {
    data: usersData,
    isLoading,
    error,
  } = useQuery(
    ["users", filters, searchTerm],
    () => api.getUsers({ ...filters, search: searchTerm }),
    { keepPreviousData: true, staleTime: 30000 }
  );

  const deleteUserMutation = useMutation(api.deleteUser, {
    onSuccess: () => {
      queryClient.invalidateQueries("users");
      setShowDeleteDialog(false);
      setUserToDelete(null);
      toast.success("User deleted successfully");
    },
    onError: (error) => {
      console.error("Delete user error:", error);
      console.error("Error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        userId: userToDelete?._id
      });
      toast.error(error.response?.data?.message || "Failed to delete user");
    },
  });

  const createUserMutation = useMutation((data) => api.createUser(data), {
    onSuccess: () => {
      queryClient.invalidateQueries("users");
      setShowCreateModal(false);
      toast.success("User created successfully!");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create user");
    },
  });

  const updateUserMutation = useMutation(
    ({ id, data }) => api.updateUser(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries("users");
        setShowEditModal(false);
        setSelectedUser(null);
        toast.success("User updated successfully!");
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to update user");
      },
    }
  );

  const handleSearch = useCallback((e) => setSearchTerm(e.target.value), []);

  const handleFilterChange = useCallback((newFilters) =>
    setFilters((prev) => ({ ...prev, ...newFilters })), []);

  const clearFilters = useCallback(() => {
    setFilters({ role: "", department: "" });
    setSearchTerm("");
  }, []);

  const handleDeleteUser = useCallback((userToDelete) => {
    if (userToDelete._id === user?._id) {
      toast.error("You cannot delete your own account");
      return;
    }
    setUserToDelete(userToDelete);
    setShowDeleteDialog(true);
  }, [user?._id]);

  const handleConfirmDelete = useCallback(async () => {
    if (!userToDelete) return;
    try {
      console.log(`Attempting to delete user: ${userToDelete._id}`);
      await deleteUserMutation.mutateAsync(userToDelete._id);
    } catch (error) {
      console.error("Error deleting user:", error);
      // Don't close dialog on error, let user try again
    }
  }, [userToDelete, deleteUserMutation]);

  const handleCancelDelete = useCallback(() => {
    setShowDeleteDialog(false);
    setUserToDelete(null);
  }, []);

  const handleEditUser = useCallback((user) => {
    setSelectedUser(user);
    setShowEditModal(true);
  }, []);

  const handleAddUser = useCallback(() => {
    setShowCreateModal(true);
  }, []);

  const handleSubmitUser = useCallback(
    (data) => {
      updateUserMutation.mutate({ id: selectedUser._id, data });
    },
    [selectedUser, updateUserMutation]
  );

  const handleCreateUser = useCallback(
    (data) => {
      createUserMutation.mutate(data);
    },
    [createUserMutation]
  );

  const handleCloseEditModal = useCallback(() => {
    setShowEditModal(false);
    setSelectedUser(null);
  }, []);

  const handleCloseCreateModal = useCallback(() => {
    setShowCreateModal(false);
  }, []);

  const handleToggleStatus = useCallback(async (userItem) => {
    // Prevent users from changing their own status
    if (userItem._id === user?._id) {
      toast.error("Cannot change your own status");
      return;
    }

    // Check permissions before allowing status change
    if (user?.role === "admin" && userItem.role !== "user") {
      toast.error("Only Super Admin can change the status of admins and super admins");
      return;
    }

    try {
      await updateUserMutation.mutateAsync({
        id: userItem._id,
        data: { isActive: !userItem.isActive },
      });
      toast.success(`User ${userItem.isActive ? "deactivated" : "activated"} successfully`);
    } catch (error) {
      // Error message will be shown by the mutation onError handler
    }
  }, [user?.role, user?._id, updateUserMutation]);

  const users = usersData?.data?.users || [];
  const totalUsers = usersData?.data?.total || 0;

  // Memoize static options to prevent unnecessary re-renders
  const roleOptions = useMemo(() => [
    { value: "", label: "All Roles" },
    { value: "admin", label: "Admin" },
    { value: "user", label: "User" },
  ], []);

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

  if (error) {
    return (
      <Layout>
        <div className="px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <div className="text-red-600 mb-4">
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
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-red-800 mb-2">
              Error Loading Users
            </h3>
            <p className="text-red-700 mb-6">{error.message}</p>
            <button
              onClick={() => globalThis.location.reload()}
              className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Try Again
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {/* Header Section */}
        <div className="mb-8 lg:mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="mb-4 sm:mb-0">
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                Users
              </h1>
              <p className="text-base lg:text-lg text-gray-600">
                Manage and organize your team members
              </p>
            </div>
            <div className="flex items-center space-x-3">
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
              {isAdminOrSuperAdmin && (
                <button
                  onClick={handleAddUser}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center gap-2 font-medium shadow-lg hover:shadow-xl"
                >
                  <PlusIcon className="w-5 h-5" />
                  Add User
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 focus:bg-white transition-colors"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-6 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-700 transition-colors font-medium"
            >
              <FunnelIcon className="w-5 h-5" />
              <span>Filters</span>
            </button>
          </div>
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Role
                  </label>
                  <FilterSelect
                    name="role"
                    value={filters.role}
                    onChange={(e) =>
                      handleFilterChange({ role: e.target.value })
                    }
                    options={roleOptions}
                    placeholder="All Roles"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department
                  </label>
                  <FilterSelect
                    name="department"
                    value={filters.department}
                    onChange={(e) =>
                      handleFilterChange({ department: e.target.value })
                    }
                    options={departmentOptions}
                    placeholder="All Departments"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <button
                  onClick={clearFilters}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8 lg:mb-12">
          <StatsCard
            title="Total Users"
            value={
              users.filter((u) => u.role === "superAdmin").length +
              users.filter((u) => u.role === "admin").length +
              users.filter((u) => u.role === "user").length
            }
            icon={UsersIcon}
            color="bg-gradient-to-r from-blue-500 to-blue-600"
            description="All team members"
          />
          <StatsCard
            title="Super Admins"
            value={users.filter((u) => u.role === "superAdmin").length}
            icon={StarIcon}
            color="bg-gradient-to-r from-purple-500 to-purple-600"
            description="Super administrators"
          />
          <StatsCard
            title="Admins"
            value={users.filter((u) => u.role === "admin").length}
            icon={ShieldCheckIcon}
            color="bg-gradient-to-r from-red-500 to-red-600"
            description="Administrators"
          />
          <StatsCard
            title="Regular Users"
            value={users.filter((u) => u.role === "user").length}
            icon={UserGroupIcon}
            color="bg-gradient-to-r from-green-500 to-green-600"
            description="Team members"
          />
        </div>

        {/* Users Content */}
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="text-center">
              <LoadingSpinner />
              <p className="mt-4 text-gray-600">Loading users...</p>
            </div>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12">
              <div className="text-gray-400 mb-6">
                <UserIcon className="mx-auto h-20 w-20" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                No users found
              </h3>
              <p className="text-gray-600 mb-8 text-lg">
                {searchTerm || Object.values(filters).some((f) => f)
                  ? "Try adjusting your search or filters to find what you're looking for"
                  : "No users have been added yet. Start building your team!"}
              </p>
              {isAdminOrSuperAdmin && (
                <button
                  onClick={handleAddUser}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-medium shadow-lg hover:shadow-xl"
                >
                  Add First User
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-3 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-3 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-3 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tasks
                    </th>
                    <th className="px-3 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-3 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Joined
                    </th>
                    <th className="px-3 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    {isAdminOrSuperAdmin && (
                      <th className="px-3 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((userItem) => (
                    <tr
                      key={userItem._id}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => router.push(`/users/${userItem._id}`)}
                    >
                      <td className="px-3 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-3">
                            <span className="text-xs font-bold text-white">
                              {userItem.name?.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-gray-900 truncate">
                              {userItem.name}
                            </div>
                            <div className="text-xs text-gray-500 truncate">
                              {userItem.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(
                            userItem.role
                          )}`}
                        >
                          {userItem.role?.replace("_", " ").toUpperCase()}
                        </span>
                      </td>
                      <td className="px-3 py-4 whitespace-nowrap">
                        {userItem.department ? (
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium truncate ${getDepartmentColor(
                              userItem.department
                            )}`}
                            title={getDepartmentDisplayName(userItem.department)}
                          >
                            {getDepartmentDisplayName(userItem.department)}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-500">Not set</span>
                        )}
                      </td>
                      <td className="px-3 py-4 whitespace-nowrap text-center">
                        <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800">
                          {typeof userItem.taskCount === "number" ? userItem.taskCount : 0}
                        </span>
                      </td>
                      <td className="px-3 py-4 whitespace-nowrap">
                        <div className="text-xs text-gray-900">
                          {userItem.phone ? (
                            <span className="truncate">{userItem.phone}</span>
                          ) : (
                            "Not provided"
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-4 whitespace-nowrap">
                        <div className="text-xs text-gray-900">
                          {userItem.createdAt ? (
                            new Date(userItem.createdAt).toLocaleDateString('en-US', {
                              year: '2-digit',
                              month: 'short',
                              day: 'numeric'
                            })
                          ) : (
                            <span className="text-gray-500">N/A</span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            userItem.isActive 
                              ? "bg-green-100 text-green-800" 
                              : "bg-red-100 text-red-800"
                          }`}>
                            {userItem.isActive ? "Active" : "Inactive"}
                          </span>
                          {isAdminOrSuperAdmin && userItem._id !== user?._id && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleStatus(userItem);
                              }}
                              className={`px-2 py-0.5 text-xs rounded transition-colors ${
                                userItem.isActive
                                  ? "bg-red-50 text-red-600 hover:bg-red-100"
                                  : "bg-green-50 text-green-600 hover:bg-green-100"
                              }`}
                              disabled={updateUserMutation.isLoading}
                            >
                              {userItem.isActive ? "Deactivate" : "Activate"}
                            </button>
                          )}
                        </div>
                      </td>
                      {isAdminOrSuperAdmin && (
                      <td className="px-3 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditUser(userItem);
                              }}
                              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                              title="Edit User"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            {userItem._id !== user._id && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteUser(userItem);
                                }}
                                disabled={deleteUserMutation.isLoading}
                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                                title="Delete User"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showCreateModal && (
        <CreateUserModal
          isOpen={showCreateModal}
          onClose={handleCloseCreateModal}
          onSubmit={handleCreateUser}
          isLoading={createUserMutation.isLoading}
          isSuperAdmin={isSuperAdmin}
        />
      )}

      {showEditModal && (
        <EditUserModal
          isOpen={showEditModal}
          onClose={handleCloseEditModal}
          onSubmit={handleSubmitUser}
          isLoading={updateUserMutation.isLoading}
          user={selectedUser}
          isSuperAdmin={isSuperAdmin}
        />
      )}

      <ConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Delete User"
        message={`Are you sure you want to delete "${userToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        isLoading={deleteUserMutation.isLoading}
      />
    </Layout>
  );
});
