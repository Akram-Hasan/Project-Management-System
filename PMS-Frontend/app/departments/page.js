"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import Layout from "../../components/Layout/Layout";
import { api } from "../../utils/api";
import {
  PlusIcon,
  BuildingOfficeIcon,
  TrashIcon,
  CalendarDaysIcon,
  UsersIcon,
  PencilIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";
import ConfirmationDialog from "../../components/UI/ConfirmationDialog";
import DepartmentModal from "../../components/Departments/DepartmentModal";
import { useAuth } from "../../contexts/AuthContext";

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

const DepartmentCard = ({ department, onDelete, onEdit, isAdmin }) => (
  <div className="group bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300 p-6 hover:-translate-y-1">
    <div className="flex items-start justify-between">
      <div className="flex items-start space-x-4">
        <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 group-hover:scale-110 transition-transform duration-300">
          <BuildingOfficeIcon className="h-6 w-6 text-white" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-900 mb-1">
            {department.displayName}
          </h3>
          {department.description && (
            <p className="text-sm text-gray-600 mb-2">
              {department.description}
            </p>
          )}
          <div className="flex items-center text-xs text-gray-500">
            <UsersIcon className="h-3 w-3 mr-1" />
            <span>Active department</span>
          </div>
        </div>
      </div>
      {isAdmin && (
      <div className="flex items-center space-x-2">
        <button
          onClick={() => onEdit(department)}
          className="p-2 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <PencilIcon className="w-5 h-5" />
        </button>
        <button
          onClick={() => onDelete(department)}
          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
        >
          <TrashIcon className="w-5 h-5" />
        </button>
      </div>
      )}
    </div>
  </div>
);

export default function DepartmentsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [modalMode, setModalMode] = useState(null); // 'create', 'edit', or null
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [departmentToDelete, setDepartmentToDelete] = useState(null);

  // Check if user is admin or superAdmin
  const isAdmin = user?.role === "admin" || user?.role === "superAdmin";

  const { data, isLoading, error } = useQuery("departments", () =>
    api.getDepartments()
  );
  const departments = data?.data?.departments || [];

  const createMutation = useMutation(api.createDepartment, {
    onSuccess: () => {
      queryClient.invalidateQueries("departments");
      setModalMode(null);
      toast.success("Department created");
    },
    onError: (e) =>
      toast.error(e.response?.data?.message || "Failed to create department"),
  });

  const updateMutation = useMutation(
    ({ id, data }) => api.updateDepartment(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries("departments");
        setModalMode(null);
        setEditingDepartment(null);
        toast.success("Department updated");
      },
      onError: (e) =>
        toast.error(e.response?.data?.message || "Failed to update department"),
    }
  );

  const deleteMutation = useMutation(api.deleteDepartment, {
    onSuccess: () => {
      queryClient.invalidateQueries("departments");
      setShowDeleteDialog(false);
      setDepartmentToDelete(null);
      toast.success("Department deleted");
    },
    onError: (e) =>
      toast.error(e.response?.data?.message || "Failed to delete department"),
  });

  const handleOpenCreateModal = () => {
    setEditingDepartment(null);
    setModalMode("create");
  };

  const handleDeleteDepartment = (department) => {
    setDepartmentToDelete(department);
    setShowDeleteDialog(true);
  };

  const handleEditDepartment = (department) => {
    setEditingDepartment(department);
    setModalMode("edit");
  };

  const handleModalSubmit = (payload) => {
    if (modalMode === "edit" && editingDepartment) {
      updateMutation.mutate({ id: editingDepartment._id, data: payload });
      } else {
      payload.name = payload.displayName.toLowerCase().trim().replace(/\s+/g, "_");
      createMutation.mutate(payload);
    }
  };

  const handleModalClose = () => {
    setModalMode(null);
    setEditingDepartment(null);
  };

  const handleConfirmDelete = async () => {
    if (!departmentToDelete) return;
    try {
      await deleteMutation.mutateAsync(departmentToDelete._id);
    } catch (error) {
      console.error("Error deleting department:", error);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteDialog(false);
    setDepartmentToDelete(null);
  };

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {/* Header Section */}
        <div className="mb-8 lg:mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="mb-4 sm:mb-0">
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                Departments
              </h1>
              <p className="text-base lg:text-lg text-gray-600">
                Create and manage organization departments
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
              {isAdmin && (
              <button
                onClick={handleOpenCreateModal}
                className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center gap-2 font-medium shadow-lg hover:shadow-xl"
              >
                <PlusIcon className="w-5 h-5" />
                Add Department
              </button>
              )}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 mb-8 lg:mb-12">
          <StatsCard
            title="Total Departments"
            value={departments.length}
            icon={BuildingOfficeIcon}
            color="bg-gradient-to-r from-blue-500 to-blue-600"
            description="Active departments"
          />
        </div>

        {/* Departments Content */}
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading departments...</p>
            </div>
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <div className="bg-red-50 border border-red-200 rounded-xl p-6">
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
                Failed to load departments
              </h3>
              <p className="text-red-700">Please try again later.</p>
            </div>
          </div>
        ) : departments.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12">
              <div className="text-gray-400 mb-6">
                <BuildingOfficeIcon className="mx-auto h-20 w-20" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                No departments yet
              </h3>
              <p className="text-gray-600 mb-8 text-lg">
                Start organizing your company by creating departments for
                different teams and functions.
              </p>
              {isAdmin && (
              <button
                onClick={handleOpenCreateModal}
                className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-medium shadow-lg hover:shadow-xl"
              >
                Create First Department
              </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
            {departments.map((department) => (
              <DepartmentCard
                key={department._id}
                department={department}
                onDelete={handleDeleteDepartment}
                onEdit={handleEditDepartment}
                isAdmin={isAdmin}
              />
            ))}
          </div>
        )}
      </div>
      {/* Department Modal */}
      <DepartmentModal
        isOpen={modalMode !== null}
        onClose={handleModalClose}
        onSubmit={handleModalSubmit}
        isLoading={createMutation.isLoading || updateMutation.isLoading}
        mode={modalMode}
        department={editingDepartment}
      />

      <ConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Department"
        message={`Are you sure you want to delete "${departmentToDelete?.displayName}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        isLoading={deleteMutation.isLoading}
      />
    </Layout>
  );
}
