import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import AddTeamMemberModal from "./AddTeamMemberModal";
import LoadingSpinner from "../UI/LoadingSpinner";
import ConfirmationDialog from "../UI/ConfirmationDialog";
import {
  PlusIcon,
  UserGroupIcon,
  PencilIcon,
  TrashIcon,
  EllipsisVerticalIcon,
  EnvelopeIcon,
  PhoneIcon,
} from "@heroicons/react/24/outline";
import { Menu, Transition } from "@headlessui/react";
import { Fragment } from "react";
import toast from "react-hot-toast";

export default function ProjectTeam({ project, canEdit }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState(null);

  // Fetch all users for adding to team
  const { data: usersData } = useQuery("users", () => api.getUsers(), {
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Add team member mutation
  const addMemberMutation = useMutation(
    ({ projectId, userId }) => api.addProjectMember(projectId, userId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["project", project._id]);
        queryClient.invalidateQueries("projects");
        queryClient.invalidateQueries(["project-history", project._id]);
        queryClient.invalidateQueries(["project-history-stats", project._id]);
        setShowAddMemberModal(false);
        toast.success("Team member added successfully!");
      },
      onError: (error) => {
        toast.error(
          error.response?.data?.message || "Failed to add team member"
        );
      },
    }
  );

  // Remove team member mutation
  const removeMemberMutation = useMutation(
    ({ projectId, userId }) => api.removeProjectMember(projectId, userId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["project", project._id]);
        queryClient.invalidateQueries("projects");
        queryClient.invalidateQueries(["project-history", project._id]);
        queryClient.invalidateQueries(["project-history-stats", project._id]);
        setShowDeleteDialog(false);
        setMemberToDelete(null);
        toast.success("Team member removed successfully!");
      },
      onError: (error) => {
        toast.error(
          error.response?.data?.message || "Failed to remove team member"
        );
      },
    }
  );

  const users = usersData?.data?.users || [];
  const teamMembers = project.teamMembers || [];
  const projectManager = project.projectManager;

  // Get available users (not already in team)
  const availableUsers = users.filter(
    (user) => !teamMembers.some((member) => {
      const memberUser = member.user || member;
      return memberUser._id === user._id;
    })
  );

  const handleAddMember = async (userId) => {
    try {
      await addMemberMutation.mutateAsync({
        projectId: project._id,
        userId,
      });
    } catch (error) {
      console.error("Error adding team member:", error);
    }
  };

  const handleRemoveMember = (userId) => {
    setMemberToDelete(userId);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!memberToDelete) return;

    try {
      await removeMemberMutation.mutateAsync({
        projectId: project._id,
        userId: memberToDelete,
      });
    } catch (error) {
      console.error("Error removing team member:", error);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteDialog(false);
    setMemberToDelete(null);
  };

  const canRemoveMember = (member) => {
    // Extract the actual user object from the member structure
    const memberUser = member.user || member;
    
    // Can't remove project manager
    if (projectManager && projectManager._id === memberUser._id) {
      return false;
    }
    // Can't remove yourself
    if (memberUser._id === user?._id) {
      return false;
    }
    return canEdit;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Team Members</h3>
          <p className="text-sm text-gray-600">
            Manage project team members and their roles
          </p>
        </div>

        {canEdit && (
          <button
            onClick={() => setShowAddMemberModal(true)}
            className="mt-4 sm:mt-0 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <PlusIcon className="w-5 h-5" />
            Add Member
          </button>
        )}
      </div>

      {/* Project Manager */}
      {projectManager && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h4 className="text-sm font-medium text-gray-900 mb-4 flex items-center">
            <UserGroupIcon className="w-4 h-4 mr-2" />
            Project Manager
          </h4>
          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mr-4">
                <span className="text-white font-medium text-lg">
                  {projectManager.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h5 className="font-medium text-gray-900">
                  {projectManager.name}
                </h5>
                <p className="text-sm text-gray-600">{projectManager.role}</p>
                <div className="flex items-center mt-1 space-x-4 text-xs text-gray-500">
                  <div className="flex items-center">
                    <EnvelopeIcon className="w-3 h-3 mr-1" />
                    {projectManager.email}
                  </div>
                  {projectManager.phone && (
                    <div className="flex items-center">
                      <PhoneIcon className="w-3 h-3 mr-1" />
                      {projectManager.phone}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="text-xs text-blue-600 font-medium bg-blue-100 px-2 py-1 rounded">
              PROJECT MANAGER
            </div>
          </div>
        </div>
      )}

      {/* Team Members */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-medium text-gray-900 flex items-center">
            <UserGroupIcon className="w-4 h-4 mr-2" />
            Team Members ({teamMembers.length})
          </h4>
        </div>

        {teamMembers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teamMembers.map((member) => {
              // Handle both data structures: { user: {...}, role: ... } and direct user object
              const memberUser = member.user || member;
              const memberRole = member.role || memberUser.role;
              const joinedDate = member.joinedAt;
              
              return (
                <div
                  key={memberUser._id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center mr-3">
                        <span className="text-gray-700 font-medium">
                          {memberUser.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h5 className="font-medium text-gray-900 truncate">
                          {memberUser.name}
                        </h5>
                        <p className="text-sm text-gray-600 capitalize">
                          {memberUser.role} • {memberUser.department}
                        </p>
                        <div className="flex items-center mt-1 text-xs text-gray-500">
                          <EnvelopeIcon className="w-3 h-3 mr-1" />
                          <span className="truncate">{memberUser.email}</span>
                        </div>
                      </div>
                    </div>

                    {canRemoveMember(member) && (
                      <Menu as="div" className="relative">
                        <Menu.Button className="flex items-center p-1 rounded-full hover:bg-gray-100">
                          <EllipsisVerticalIcon className="w-4 h-4 text-gray-400" />
                        </Menu.Button>
                        <Transition
                          as={Fragment}
                          enter="transition ease-out duration-100"
                          enterFrom="transform opacity-0 scale-95"
                          enterTo="transform opacity-100 scale-100"
                          leave="transition ease-in duration-75"
                          leaveFrom="transform opacity-100 scale-100"
                          leaveTo="transform opacity-0 scale-95"
                        >
                          <Menu.Items className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                            <Menu.Item>
                              {({ active }) => (
                                <button
                                  onClick={() => handleRemoveMember(memberUser._id)}
                                  className={`${
                                    active ? "bg-gray-100" : ""
                                  } flex w-full items-center px-4 py-2 text-sm text-red-700`}
                                >
                                  <TrashIcon className="w-4 h-4 mr-3" />
                                  Remove from Team
                                </button>
                              )}
                            </Menu.Item>
                          </Menu.Items>
                        </Transition>
                      </Menu>
                    )}
                  </div>

                  {/* Member Stats */}
                  {/* <div className="mt-4 pt-3 border-t border-gray-100">
                    <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
                      <div>
                        <span className="font-medium">Tasks:</span>
                        <span className="ml-1">
                          {memberUser.assignedTasks?.length || 0}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">Completed:</span>
                        <span className="ml-1">
                          {memberUser.completedTasks?.length || 0}
                        </span>
                      </div>
                    </div>
                  </div> */}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <UserGroupIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No team members yet
            </h3>
            <p className="text-gray-600 mb-4">
              Add team members to start collaborating on this project
            </p>
            {canEdit && (
              <button
                onClick={() => setShowAddMemberModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Add First Member
              </button>
            )}
          </div>
        )}
      </div>

      {/* Team Statistics */}
      {teamMembers.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h4 className="text-sm font-medium text-gray-900 mb-4">
            Team Statistics
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {teamMembers.length}
              </div>
              <div className="text-sm text-gray-600">Total Members</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {teamMembers.filter((m) => {
                  const memberUser = m.user || m;
                  return memberUser.role === "admin";
                }).length}
              </div>
              <div className="text-sm text-gray-600">Admins</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {teamMembers.filter((m) => {
                  const memberUser = m.user || m;
                  return memberUser.role === "user";
                }).length}
              </div>
              <div className="text-sm text-gray-600">Users</div>
            </div>
          </div>
        </div>
      )}

      {/* Add Team Member Modal */}
      {showAddMemberModal && (
        <AddTeamMemberModal
          project={project}
          availableUsers={availableUsers}
          isOpen={showAddMemberModal}
          onClose={() => setShowAddMemberModal(false)}
          onSubmit={handleAddMember}
          isLoading={addMemberMutation.isLoading}
        />
      )}

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Remove Team Member"
        message="Are you sure you want to remove this team member?"
        confirmText="Remove"
        cancelText="Cancel"
        type="danger"
        isLoading={removeMemberMutation.isLoading}
      />
    </div>
  );
}
