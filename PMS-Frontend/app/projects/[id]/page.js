"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "../../../contexts/AuthContext";
import { api } from "../../../utils/api";
import Layout from "../../../components/Layout/Layout";
import LoadingSpinner from "../../../components/UI/LoadingSpinner";
import ConfirmationDialog from "../../../components/UI/ConfirmationDialog";
import ProjectHeader from "../../../components/Projects/ProjectHeader";
import ProjectTabs from "../../../components/Projects/ProjectTabs";
import EditProjectModal from "../../../components/Projects/EditProjectModal";
import {
  ArrowLeftIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

export default function ProjectDetailPage() {
  const params = useParams();
  const id = params?.id;
  const router = useRouter();
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState("overview");
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const {
    data: projectData,
    isLoading,
    error,
  } = useQuery(["project", id], () => api.getProject(id), {
    enabled: !!id,
    staleTime: 30000,
  });

  const deleteProjectMutation = useMutation(api.deleteProject, {
    onSuccess: () => {
      queryClient.invalidateQueries("projects");
      queryClient.invalidateQueries(["project-history", id]);
      queryClient.invalidateQueries(["project-history-stats", id]);
      toast.success("Project deleted successfully");
      router.push("/projects");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete project");
    },
  });

  const updateProjectMutation = useMutation(
    (data) => api.updateProject(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["project", id]);
        queryClient.invalidateQueries("projects");
        queryClient.invalidateQueries(["project-history", id]);
        queryClient.invalidateQueries(["project-history-stats", id]);
        setShowEditModal(false);
        toast.success("Project updated successfully");
      },
      onError: (error) => {
        toast.error(
          error.response?.data?.message || "Failed to update project"
        );
      },
    }
  );

  const project = projectData?.data?.project;
  // All authenticated users can edit and delete any project
  const canEdit = true;
  const canDelete = true;

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const handleCancelDelete = () => {
    setShowDeleteDialog(false);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteProjectMutation.mutateAsync(id);
    } catch (e) {}
  };

  const handleUpdate = async (updateData) => {
    try {
      await updateProjectMutation.mutateAsync(updateData);
    } catch (e) {}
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

  if (error) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-400" />
            <h2 className="text-2xl font-bold text-gray-900 mt-4">
              Error Loading Project
            </h2>
            <p className="text-gray-600 mt-2">{error.message}</p>
            <button
              onClick={() => router.push("/projects")}
              className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Back to Projects
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  if (!project) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900">
              Project Not Found
            </h2>
            <p className="text-gray-600 mt-2">
              The project you're looking for doesn't exist.
            </p>
            <button
              onClick={() => router.push("/projects")}
              className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Back to Projects
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <button
          onClick={() => router.push("/projects")}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Back to Projects
        </button>

        <ProjectHeader
          project={project}
          canEdit={canEdit}
          canDelete={canDelete}
          onEdit={() => setShowEditModal(true)}
          onDelete={handleDelete}
        />

        <div className="mt-8">
          <ProjectTabs
            project={project}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            canEdit={canEdit}
          />
        </div>

        {showEditModal && (
          <EditProjectModal
            project={project}
            isOpen={showEditModal}
            onClose={() => setShowEditModal(false)}
            onSubmit={handleUpdate}
            isLoading={updateProjectMutation.isLoading}
          />
        )}

        <ConfirmationDialog
          isOpen={showDeleteDialog}
          onClose={handleCancelDelete}
          onConfirm={handleConfirmDelete}
          title="Delete Project"
          message={`Are you sure you want to delete "${project?.name}"? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          type="danger"
          isLoading={deleteProjectMutation.isLoading}
        />
      </div>
    </Layout>
  );
}
