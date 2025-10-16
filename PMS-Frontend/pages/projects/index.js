import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { useRouter } from "next/router";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import Layout from "../../components/Layout/Layout";
import ProjectCard from "../../components/Projects/ProjectCard";
import ProjectFilters from "../../components/Projects/ProjectFilters";
import CreateProjectModal from "../../components/Projects/CreateProjectModal";
import EditProjectModal from "../../components/Projects/EditProjectModal";
import LoadingSpinner from "../../components/UI/LoadingSpinner";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

export default function ProjectsPage() {
  const router = useRouter();
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    department: "",
    projectManager: "",
    page: 1,
    limit: 10
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState(null);
  const [hasMore, setHasMore] = useState(true);

  // Fetch projects with filters
  const {
    data: projectsData,
    isLoading,
    error,
  } = useQuery(
    ["projects", filters, searchTerm],
    () => api.getProjects({ ...filters, search: searchTerm }),
    {
      keepPreviousData: true,
      staleTime: 30000, // 30 seconds
    }
  );

  const projects = projectsData?.data?.projects || [];
  const totalProjects = projectsData?.data?.pagination?.total || 0;
  
  // Create project mutation
  const createProjectMutation = useMutation(api.createProject, {
    onSuccess: () => {
      queryClient.invalidateQueries("projects");
      setShowCreateModal(false);
      toast.success("Project created successfully!");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create project");
    },
  });

  // Update project mutation
  const updateProjectMutation = useMutation(
    ({ id, data }) => api.updateProject(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries("projects");
        setShowEditModal(false);
        setProjectToEdit(null);
        toast.success("Project updated successfully!");
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to update project");
      },
    }
  );

  const getProjectStats = () => {
    const activeProjects = projects.filter(p => p.status === "active").length;
    const planningProjects = projects.filter(p => p.status === "planning").length;
    const completedProjects = projects.filter(p => p.status === "completed").length;
    
    return {
      total: totalProjects,
      active: activeProjects,
      planning: planningProjects,
      completed: completedProjects,
    };
  };

  const stats = getProjectStats();

  const handleCreateProject = async (projectData) => {
    try {
      await createProjectMutation.mutateAsync(projectData);
    } catch (error) {
      console.error("Error creating project:", error);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters,
      page: 1 // Reset to first page when filters change
    }));
  };

  const clearFilters = () => {
    setFilters({
      status: "",
      priority: "",
      department: "",
      projectManager: "",
      page: 1,
      limit: 10
    });
    setSearchTerm("");
  };

  const handleEditProject = (project) => {
    setProjectToEdit(project);
    setShowEditModal(true);
  };

  const handleUpdateProject = async (projectData) => {
    if (!projectToEdit) return;
    try {
      await updateProjectMutation.mutateAsync({
        id: projectToEdit._id,
        data: projectData,
      });
    } catch (error) {
      console.error("Error updating project:", error);
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (window.confirm("Are you sure you want to delete this project?")) {
      try {
        await api.deleteProject(projectId);
        toast.success("Project deleted successfully");
        queryClient.invalidateQueries("projects");
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to delete project");
      }
    }
  };

  if (error) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Error Loading Projects
            </h2>
            <p className="text-gray-600 mb-4">
              {error.response?.data?.message || error.message}
            </p>
            <button
              onClick={() => queryClient.invalidateQueries("projects")}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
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
      <div className="p-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
            <p className="text-gray-600 mt-1">
              Manage and track all your projects
            </p>
          </div>

          {hasPermission("create_project") && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 sm:mt-0 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              Create Project
            </button>
          )}
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
            >
              <FunnelIcon className="w-5 h-5" />
              <span>Filters</span>
            </button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <ProjectFilters
                filters={filters}
                onFilterChange={handleFilterChange}
                onClearFilters={clearFilters}
              />
            </div>
          )}
        </div>

        {/* Projects Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-blue-600">
              {stats.total}
            </div>
            <div className="text-sm text-gray-600">Total Projects</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-green-600">
              {stats.active}
            </div>
            <div className="text-sm text-gray-600">Active</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-yellow-600">
              {stats.planning}
            </div>
            <div className="text-sm text-gray-600">Planning</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-600">
              {stats.completed}
            </div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
        </div>

        {/* Projects Grid */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg
                className="mx-auto h-12 w-12"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No projects found
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm || Object.values(filters).some((f) => f)
                ? "Try adjusting your search or filters"
                : "Get started by creating your first project"}
            </p>
            {hasPermission("create_project") && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Create Project
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onEdit={() => handleEditProject(project)}
                onView={() => router.push(`/projects/${project._id}`)}
                onDelete={() => handleDeleteProject(project._id)}
              />
            ))}
          </div>
        )}

        {/* Modals */}
        <CreateProjectModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSubmit={async (data) => {
            try {
              await createProjectMutation.mutateAsync(data);
              setShowCreateModal(false);
              toast.success("Project created successfully!");
            } catch (error) {
              toast.error(error.message || "Failed to create project");
            }
          }}
          isLoading={createProjectMutation.isLoading}
        />

        <EditProjectModal
          project={projectToEdit}
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setProjectToEdit(null);
          }}
          onSubmit={handleUpdateProject}
          isLoading={updateProjectMutation.isLoading}
        />
      </div>
    </Layout>
  );
}
