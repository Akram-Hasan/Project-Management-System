import { useState } from "react";
import { useRouter } from "next/router";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import Layout from "../../components/Layout/Layout";
import LoadingSpinner from "../../components/UI/LoadingSpinner";
import ProjectHeader from "../../components/Projects/ProjectHeader";
import ProjectTabs from "../../components/Projects/ProjectTabs";
import EditProjectModal from "../../components/Projects/EditProjectModal";
import {
  PencilIcon,
  TrashIcon,
  ArrowLeftIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

export default function ProjectDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState("overview");
  const [showEditModal, setShowEditModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch project details
  const {
    data: projectData,
    isLoading,
    error,
  } = useQuery(["project", id], () => api.getProject(id), {
    enabled: !!id,
    staleTime: 30000, // 30 seconds
  });

  // Delete project mutation
  const deleteProjectMutation = useMutation(api.deleteProject, {
    onSuccess: () => {
      queryClient.invalidateQueries("projects");
      toast.success("Project deleted successfully");
      router.push("/projects");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete project");
      setIsDeleting(false);
    },
  });

  // Update project mutation
  const updateProjectMutation = useMutation(
    (data) => api.updateProject(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["project", id]);
        queryClient.invalidateQueries("projects");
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

  const canEdit =
    hasPermission("edit_project") ||
    (project?.projectManager && project.projectManager._id === user?._id) ||
    project?.teamMembers?.some((member) => {
      const memberUser = member.user || member;
      return memberUser._id === user?._id;
    });

  const canDelete = hasPermission("delete_project");

  const handleDelete = async () => {
    if (
      !window.confirm(
        "Are you sure you want to delete this project? This action cannot be undone."
      )
    ) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteProjectMutation.mutateAsync(id);
    } catch (error) {
      console.error("Error deleting project:", error);
    }
  };

  const handleUpdate = async (updateData) => {
    try {
      await updateProjectMutation.mutateAsync(updateData);
    } catch (error) {
      console.error("Error updating project:", error);
    }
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
      <div className="p-6">
        {/* Back Button */}
        <button
          onClick={() => router.push("/projects")}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeftIcon className="w-5 h-5 mr-2" />
          Back to Projects
        </button>

        {/* Project Header */}
        <ProjectHeader
          project={project}
          canEdit={canEdit}
          canDelete={canDelete}
          onEdit={() => setShowEditModal(true)}
          onDelete={handleDelete}
          isDeleting={isDeleting}
        />

        {/* Project Tabs */}
        <div className="mt-8">
          <ProjectTabs
            project={project}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            canEdit={canEdit}
          />
        </div>

        {/* Edit Project Modal */}
        {showEditModal && (
          <EditProjectModal
            project={project}
            isOpen={showEditModal}
            onClose={() => setShowEditModal(false)}
            onSubmit={handleUpdate}
            isLoading={updateProjectMutation.isLoading}
          />
        )}
      </div>
    </Layout>
  );
}
