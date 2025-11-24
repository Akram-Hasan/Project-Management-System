"use client";
import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "react-query";
import { useRouter } from "next/navigation";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import Layout from "../../components/Layout/Layout";
import ProjectCard from "../../components/Projects/ProjectCard";
import ProjectFilters from "../../components/Projects/ProjectFilters";
import CreateProjectModal from "../../components/Projects/CreateProjectModal";
import EditProjectModal from "../../components/Projects/EditProjectModal";
import LoadingSpinner from "../../components/UI/LoadingSpinner";
import ConfirmationDialog from "../../components/UI/ConfirmationDialog";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  FolderIcon,
  PlayIcon,
  ClockIcon,
  CheckCircleIcon,
  CalendarDaysIcon,
  Squares2X2Icon,
  ListBulletIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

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

const ProjectListItem = ({ project, onEdit, onView, onDelete }) => {
  const { user, hasPermission } = useAuth();

  const statusColors = {
    planning: "bg-yellow-100 text-yellow-800",
    active: "bg-green-100 text-green-800",
    on_hold: "bg-orange-100 text-orange-800",
    completed: "bg-gray-100 text-gray-800",
    cancelled: "bg-red-100 text-red-800",
  };

  const priorityColors = {
    low: "bg-blue-100 text-blue-800",
    medium: "bg-yellow-100 text-yellow-800",
    high: "bg-orange-100 text-orange-800",
    critical: "bg-red-100 text-red-800",
  };

  const formatDate = (date) => {
    if (!date) return "Not set";
    return new Date(date).toLocaleDateString();
  };

  const formatCurrency = (amount, currency) => {
    if (!amount) return "Not set";
    const locale = currency === "INR" ? "en-IN" : "en-US";
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency || "USD",
    }).format(amount);
  };

  const calculateProgress = () => {
    if (typeof project.progress === 'number') {
      return project.progress;
    }
    // Fallback calculation if progress not provided
    const totalTasks = project.tasks?.length || 0;
    const completedTasks = project.tasks?.filter(task => task.status === 'completed').length || 0;
    return totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  };

  const handleCardClick = (e) => {
    // Don't navigate if clicking on buttons
    if (e.target.closest('button')) {
      return;
    }
    onView();
  };

  return (
    <div 
      className="bg-white rounded-lg border border-gray-200 hover:shadow-md hover:border-blue-300 transition-all duration-200 cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-3 mb-3">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {project.name}
              </h3>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[project.status]}`}>
                {project.status?.charAt(0).toUpperCase() + project.status?.slice(1)}
              </span>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityColors[project.priority]}`}>
                {project.priority?.charAt(0).toUpperCase() + project.priority?.slice(1)}
              </span>
            </div>
            
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
              {project.description}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-700 font-medium">Start Date:</span>
                <p className="font-semibold text-gray-900">{formatDate(project.startDate)}</p>
              </div>
              <div>
                <span className="text-gray-700 font-medium">End Date:</span>
                <p className="font-semibold text-gray-900">{formatDate(project.endDate)}</p>
              </div>
              <div>
                <span className="text-gray-700 font-medium">Budget:</span>
                <p className="font-semibold text-gray-900">{formatCurrency(project.budget, project.currency)}</p>
              </div>
              <div>
                <span className="text-gray-700 font-medium">Progress:</span>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${calculateProgress()}%` }}
                    ></div>
                  </div>
                  <span className="text-xs font-semibold text-gray-900">
                    {calculateProgress()}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 ml-4">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-gray-200 hover:border-green-300"
              title="Edit Project"
            >
              <PencilIcon className="h-5 w-5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-gray-200 hover:border-red-300"
              title="Delete Project"
            >
              <TrashIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function ProjectsPage() {
  const router = useRouter();
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    department: "",
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const loadMoreRef = useRef(null);

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery(
    ["projects", filters, searchTerm],
    ({ pageParam = 1 }) => 
      api.getProjects({ 
        ...filters, 
        search: searchTerm, 
        page: pageParam, 
        limit: 10 
      }),
    {
      getNextPageParam: (lastPage) => {
        const pagination = lastPage?.data?.pagination;
        if (!pagination) return undefined;
        return pagination.current < pagination.pages ? pagination.current + 1 : undefined;
      },
      keepPreviousData: true,
      staleTime: 30000,
    }
  );

  const projects = useMemo(() => {
    return data?.pages?.flatMap(page => page.data?.projects || []) || [];
  }, [data]);

  const totalProjects = data?.pages?.[0]?.data?.pagination?.total || 0;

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
        toast.error(
          error.response?.data?.message || "Failed to update project"
        );
      },
    }
  );

  const deleteProjectMutation = useMutation(api.deleteProject, {
    onSuccess: () => {
      queryClient.invalidateQueries("projects");
      setShowDeleteDialog(false);
      setProjectToDelete(null);
      toast.success("Project deleted successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete project");
    },
  });

  const stats = useMemo(() => {
    const activeProjects = projects.filter((p) => p.status === "active").length;
    const planningProjects = projects.filter(
      (p) => p.status === "planning"
    ).length;
    const completedProjects = projects.filter(
      (p) => p.status === "completed"
    ).length;
    return {
      total: totalProjects,
      active: activeProjects,
      planning: planningProjects,
      completed: completedProjects,
    };
  }, [projects, totalProjects]);

  const handleSearch = (e) => setSearchTerm(e.target.value);

  const handleFilterChange = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const clearFilters = () => {
    setFilters({
      status: "",
      priority: "",
      department: "",
      projectManager: "",
    });
    setSearchTerm("");
  };

  // Infinite scroll effect
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleEditProject = (project) => {
    setProjectToEdit(project);
    setShowEditModal(true);
  };

  const handleCloseCreateModal = useCallback(() => {
    setShowCreateModal(false);
  }, []);

  const handleCloseEditModal = useCallback(() => {
    setShowEditModal(false);
    setProjectToEdit(null);
  }, []);

  const handleRefreshProjects = () => {
    queryClient.invalidateQueries("projects");
  };

  const handleToggleFilters = () => {
    setShowFilters(prev => !prev);
  };

  const handleCreateProjectClick = useCallback(() => {
    setShowCreateModal(true);
  }, []);

  const handleCreateProject = useCallback(async (data) => {
    try {
      await createProjectMutation.mutateAsync(data);
    } catch (error) {
      console.error("Error creating project:", error);
    }
  }, [createProjectMutation]);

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

  const handleDeleteProject = useCallback((project) => {
    setProjectToDelete(project);
    setShowDeleteDialog(true);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!projectToDelete) return;
    try {
      await deleteProjectMutation.mutateAsync(projectToDelete._id);
    } catch (error) {
      console.error("Error deleting project:", error);
    }
  }, [projectToDelete, deleteProjectMutation]);

  const handleCancelDelete = useCallback(() => {
    setShowDeleteDialog(false);
    setProjectToDelete(null);
  }, []);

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
              Error Loading Projects
            </h3>
            <p className="text-red-700 mb-6">
              {error.response?.data?.message || error.message}
            </p>
            <button
              onClick={handleRefreshProjects}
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
                Projects
              </h1>
              <p className="text-base lg:text-lg text-gray-600">
                Manage and track all your projects ({projects.length} of {totalProjects})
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
              
              {/* View Toggle */}
              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === "grid"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                  title="Grid View"
                >
                  <Squares2X2Icon className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === "list"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                  title="List View"
                >
                  <ListBulletIcon className="h-5 w-5" />
                </button>
              </div>

              {hasPermission("create_project") && (
                <button
                  onClick={handleCreateProjectClick}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center gap-2 font-medium shadow-lg hover:shadow-xl"
                >
                  <PlusIcon className="w-5 h-5" />
                  Create Project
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
                placeholder="Search projects..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 focus:bg-white transition-colors"
              />
            </div>
            <button
              onClick={handleToggleFilters}
              className="flex items-center gap-2 px-6 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-700 transition-colors font-medium"
            >
              <FunnelIcon className="w-5 h-5" />
              <span>Filters</span>
            </button>
          </div>
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <ProjectFilters
                filters={filters}
                onFilterChange={handleFilterChange}
                onClearFilters={clearFilters}
              />
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8 lg:mb-12">
          <StatsCard
            title="Total Projects"
            value={stats.total}
            icon={FolderIcon}
            color="bg-gradient-to-r from-blue-500 to-blue-600"
            description="All projects"
          />
          <StatsCard
            title="Active Projects"
            value={stats.active}
            icon={PlayIcon}
            color="bg-gradient-to-r from-green-500 to-green-600"
            description="Currently running"
          />
          <StatsCard
            title="Planning"
            value={stats.planning}
            icon={ClockIcon}
            color="bg-gradient-to-r from-yellow-500 to-yellow-600"
            description="In planning phase"
          />
          <StatsCard
            title="Completed"
            value={stats.completed}
            icon={CheckCircleIcon}
            color="bg-gradient-to-r from-gray-500 to-gray-600"
            description="Successfully finished"
          />
        </div>

        {/* Projects Content */}
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="text-center">
              <LoadingSpinner />
              <p className="mt-4 text-gray-600">Loading projects...</p>
            </div>
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12">
              <div className="text-gray-400 mb-6">
                <svg
                  className="mx-auto h-20 w-20"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                No projects found
              </h3>
              <p className="text-gray-600 mb-8 text-lg">
                {searchTerm || Object.values(filters).some((f) => f)
                  ? "Try adjusting your search or filters to find what you're looking for"
                  : "Get started by creating your first project to organize your work"}
              </p>
              {hasPermission("create_project") && (
                <button
                  onClick={handleCreateProjectClick}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-medium shadow-lg hover:shadow-xl"
                >
                  Create Your First Project
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8" : "space-y-4"}>
            {projects.map((project) => 
              viewMode === "grid" ? (
                <ProjectCard
                  key={project._id}
                  project={project}
                  onEdit={() => handleEditProject(project)}
                  onView={() => router.push(`/projects/${project._id}`)}
                  onDelete={() => handleDeleteProject(project)}
                />
              ) : (
                <ProjectListItem
                  key={project._id}
                  project={project}
                  onEdit={() => handleEditProject(project)}
                  onView={() => router.push(`/projects/${project._id}`)}
                  onDelete={() => handleDeleteProject(project)}
                />
              )
            )}
            
            {/* Infinite scroll trigger */}
            {hasNextPage && (
              <div ref={loadMoreRef} className="col-span-full flex justify-center py-8">
                {isFetchingNextPage ? (
                  <div className="flex items-center space-x-2">
                    <LoadingSpinner size="sm" />
                    <span className="text-gray-600">Loading more projects...</span>
                  </div>
                ) : (
                  <div className="text-center">
                    <button
                      onClick={() => fetchNextPage()}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Load More Projects
                    </button>
                    <p className="text-sm text-gray-500 mt-2">
                      Showing {projects.length} of {totalProjects} projects
                    </p>
                  </div>
                )}
              </div>
            )}
            
            {/* All projects loaded message */}
            {!hasNextPage && projects.length > 0 && (
              <div className="col-span-full text-center py-8">
                <p className="text-gray-500 text-sm">
                  All {totalProjects} projects loaded
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      {showCreateModal && (
        <CreateProjectModal
          isOpen={showCreateModal}
          onClose={handleCloseCreateModal}
          onSubmit={handleCreateProject}
          isLoading={createProjectMutation.isLoading}
        />
      )}

      {showEditModal && (
        <EditProjectModal
          project={projectToEdit}
          isOpen={showEditModal}
          onClose={handleCloseEditModal}
          onSubmit={handleUpdateProject}
          isLoading={updateProjectMutation.isLoading}
        />
      )}

      <ConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Project"
        message={`Are you sure you want to delete "${projectToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        isLoading={deleteProjectMutation.isLoading}
      />
    </Layout>
  );
}