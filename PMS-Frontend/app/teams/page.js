"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { useRouter } from "next/navigation";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import Layout from "../../components/Layout/Layout";
import TeamCard from "../../components/Teams/TeamCard";
import CreateTeamModal from "../../components/Teams/CreateTeamModal";
import LoadingSpinner from "../../components/UI/LoadingSpinner";
import ConfirmationDialog from "../../components/UI/ConfirmationDialog";
import {
  PlusIcon,
  MagnifyingGlassIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

export default function TeamsPage() {
  const router = useRouter();
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [teamToDelete, setTeamToDelete] = useState(null);

  const {
    data: teamsData,
    isLoading,
    error,
  } = useQuery(
    ["teams", searchTerm],
    () => api.getTeams({ search: searchTerm }),
    { keepPreviousData: true, staleTime: 30000 }
  );

  const createTeamMutation = useMutation(api.createTeam, {
    onSuccess: () => {
      queryClient.invalidateQueries("teams");
      setShowCreateModal(false);
      toast.success("Team created successfully!");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create team");
    },
  });

  const deleteTeamMutation = useMutation(api.deleteTeam, {
    onSuccess: () => {
      queryClient.invalidateQueries("teams");
      setShowDeleteDialog(false);
      setTeamToDelete(null);
      toast.success("Team deleted successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete team");
    },
  });

  const handleCreateTeam = async (teamData) => {
    try {
      await createTeamMutation.mutateAsync(teamData);
    } catch (e) {}
  };

  const handleDeleteTeam = (team) => {
    setTeamToDelete(team);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!teamToDelete) return;
    try {
      await deleteTeamMutation.mutateAsync(teamToDelete._id);
    } catch (error) {
      console.error("Error deleting team:", error);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteDialog(false);
    setTeamToDelete(null);
  };
  const handleSearch = (e) => setSearchTerm(e.target.value);

  const teams = teamsData?.data?.teams || [];
  const totalTeams = teamsData?.data?.total || 0;

  if (error) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Error Loading Teams
            </h2>
            <p className="text-gray-600 mb-4">{error.message}</p>
            <button
              onClick={() => window.location.reload()}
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
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Teams</h1>
            <p className="text-gray-600 mt-1">Manage and organize your teams</p>
          </div>
          {hasPermission("create_team") && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 sm:mt-0 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              Create Team
            </button>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search teams..."
              value={searchTerm}
              onChange={handleSearch}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-blue-600">{totalTeams}</div>
            <div className="text-sm text-gray-600">Total Teams</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-green-600">
              {teams.reduce((sum, t) => sum + (t.members?.length || 0), 0)}
            </div>
            <div className="text-sm text-gray-600">Total Members</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-purple-600">
              {teams.filter((t) => t.department === "development").length}
            </div>
            <div className="text-sm text-gray-600">Dev Teams</div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : teams.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <UserGroupIcon className="mx-auto h-12 w-12" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No teams found
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm
                ? "Try adjusting your search terms"
                : "Get started by creating your first team"}
            </p>
            {hasPermission("create_team") && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Create Team
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {teams.map((team) => (
              <TeamCard
                key={team._id}
                team={team}
                onEdit={() => router.push(`/teams/${team._id}/edit`)}
                onView={() => router.push(`/teams/${team._id}`)}
                onDelete={() => handleDeleteTeam(team)}
              />
            ))}
          </div>
        )}

        {showCreateModal && (
          <CreateTeamModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            onSubmit={handleCreateTeam}
            isLoading={createTeamMutation.isLoading}
          />
        )}

        <ConfirmationDialog
          isOpen={showDeleteDialog}
          onClose={handleCancelDelete}
          onConfirm={handleConfirmDelete}
          title="Delete Team"
          message={`Are you sure you want to delete "${teamToDelete?.name}"? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          type="danger"
          isLoading={deleteTeamMutation.isLoading}
        />
      </div>
    </Layout>
  );
}
