import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import {
  UserGroupIcon,
  EllipsisVerticalIcon,
  PencilIcon,
  EyeIcon,
  TrashIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { Menu, Transition } from "@headlessui/react";
import { Fragment } from "react";

const departmentColors = {
  development: "bg-blue-100 text-blue-800",
  design: "bg-purple-100 text-purple-800",
  marketing: "bg-green-100 text-green-800",
  sales: "bg-yellow-100 text-yellow-800",
  support: "bg-orange-100 text-orange-800",
  hr: "bg-pink-100 text-pink-800",
  finance: "bg-gray-100 text-gray-800",
};

export default function TeamCard({ team, onEdit, onView, onDelete }) {
  const { user, hasPermission } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);

  const canEdit =
    hasPermission("edit_team") ||
    (team.teamLead && team.teamLead._id === user?._id);

  const canDelete = hasPermission("delete_team");

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {team.name}
            </h3>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
              {team.description}
            </p>
          </div>

          <Menu as="div" className="relative ml-3">
            <Menu.Button className="flex items-center p-1 rounded-full hover:bg-gray-100">
              <EllipsisVerticalIcon className="w-5 h-5 text-gray-400" />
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
                      onClick={(e) => {
                        e.stopPropagation();
                        onView();
                      }}
                      className={`${
                        active ? "bg-gray-100" : ""
                      } flex w-full items-center px-4 py-2 text-sm text-gray-700`}
                    >
                      <EyeIcon className="w-4 h-4 mr-3" />
                      View Details
                    </button>
                  )}
                </Menu.Item>
                {canEdit && (
                  <Menu.Item>
                    {({ active }) => (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit();
                      }}
                      className={`${
                        active ? "bg-gray-100" : ""
                      } flex w-full items-center px-4 py-2 text-sm text-gray-700`}
                    >
                        <PencilIcon className="w-4 h-4 mr-3" />
                        Edit Team
                      </button>
                    )}
                  </Menu.Item>
                )}
                {canDelete && (
                  <Menu.Item>
                    {({ active }) => (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete();
                      }}
                      disabled={isDeleting}
                      className={`${
                        active ? "bg-gray-100" : ""
                      } flex w-full items-center px-4 py-2 text-sm text-red-700 disabled:opacity-50`}
                    >
                        <TrashIcon className="w-4 h-4 mr-3" />
                        {isDeleting ? "Deleting..." : "Delete Team"}
                      </button>
                    )}
                  </Menu.Item>
                )}
              </Menu.Items>
            </Transition>
          </Menu>
        </div>

        {/* Department */}
        {team.department && (
          <div className="flex items-center gap-2 mb-3">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                departmentColors[team.department]
              }`}
            >
              {team.department?.toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {/* Team Lead */}
      {team.teamLead && (
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center mr-3">
              <span className="text-white font-medium text-sm">
                {team.teamLead.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-gray-900 truncate">
                {team.teamLead.name}
              </div>
              <div className="text-xs text-gray-600">Team Lead</div>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="px-6 py-3 bg-white rounded-b-lg">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center text-gray-600">
            <UserGroupIcon className="w-4 h-4 mr-2" />
            <span>{team.members?.length || 0} members</span>
          </div>
          <div className="flex items-center text-gray-600">
            <UserIcon className="w-4 h-4 mr-2" />
            <span>{team.projects?.length || 0} projects</span>
          </div>
        </div>

        {/* Member Avatars */}
        {team.members && team.members.length > 0 && (
          <div className="mt-3 flex items-center">
            <div className="flex -space-x-2">
              {team.members.slice(0, 4).map((member, index) => (
                <div
                  key={member._id}
                  className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center border-2 border-white"
                >
                  <span className="text-xs font-medium text-gray-700">
                    {member.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              ))}
              {team.members.length > 4 && (
                <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center border-2 border-white">
                  <span className="text-xs font-medium text-gray-600">
                    +{team.members.length - 4}
                  </span>
                </div>
              )}
            </div>
            <span className="ml-2 text-xs text-gray-500">
              {team.members.length} members
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
