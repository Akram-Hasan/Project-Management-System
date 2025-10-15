import { Fragment, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { useRouter } from "next/router";
import Link from "next/link";
import { useAuth } from "../../contexts/AuthContext";
import EditUserModal from "../Users/EditUserModal";
import { useMutation, useQueryClient } from "react-query";
import { api } from "../../utils/api";
import toast from "react-hot-toast";
import {
  XMarkIcon,
  HomeIcon,
  FolderIcon,
  CheckIcon,
  UsersIcon,
  CogIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: HomeIcon, roles: ["all"] },
  { name: "Projects", href: "/projects", icon: FolderIcon, roles: ["all"] },
  { name: "Tasks", href: "/tasks", icon: CheckIcon, roles: ["all"] },
  { name: "Users", href: "/users", icon: UsersIcon, roles: ["all"] },
  { name: "Settings", href: "/settings", icon: CogIcon, roles: ["all"] },
];

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function Sidebar({ sidebarOpen, setSidebarOpen }) {
  const router = useRouter();
  const { user, hasPermission } = useAuth();
  const queryClient = useQueryClient();
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);

  // Create user mutation
  const createUserMutation = useMutation((data) => api.createUser(data), {
    onSuccess: () => {
      queryClient.invalidateQueries("users");
      setShowCreateUserModal(false);
      toast.success("User created successfully!");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create user");
    },
  });

  const handleCreateUser = (data) => {
    createUserMutation.mutate(data);
  };

  // Filter navigation based on user role
  const filteredNavigation = navigation.filter((item) => {
    if (item.roles.includes("all")) return true;
    return hasPermission(item.roles);
  });

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center h-16 flex-shrink-0 px-4 bg-primary-600">
        <div className="flex items-center">
          <div className="h-8 w-8 bg-white rounded-lg flex items-center justify-center">
            <span className="text-primary-600 font-bold text-lg">M</span>
          </div>
          <span className="ml-2 text-white font-semibold text-lg">
            Mobiloitte PMS
          </span>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        <nav className="flex-1 px-2 py-4 bg-white space-y-1">
          {filteredNavigation.map((item) => {
            const isActive =
              router.pathname === item.href ||
              (item.href !== "/dashboard" &&
                router.pathname.startsWith(item.href));

            return (
              <Link
                key={item.name}
                href={item.href}
                className={classNames(
                  isActive
                    ? "bg-primary-100 border-r-2 border-primary-600 text-primary-700"
                    : "text-secondary-600 hover:bg-secondary-50 hover:text-secondary-900",
                  "group flex items-center px-3 py-3 text-sm font-medium rounded-md transition-colors duration-150"
                )}
              >
                <item.icon
                  className={classNames(
                    isActive
                      ? "text-primary-500"
                      : "text-secondary-400 group-hover:text-secondary-500",
                    "mr-3 flex-shrink-0 h-5 w-5"
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            );
          })}

          {/* Create User Button (Admin Only) */}
          {user?.role === "admin" && (
            <button
              onClick={() => setShowCreateUserModal(true)}
              className="w-full group flex items-center px-3 py-3 text-sm font-medium rounded-md text-secondary-600 hover:bg-green-50 hover:text-green-700 transition-colors duration-150 border border-dashed border-secondary-300 hover:border-green-400 mt-2"
            >
              <PlusIcon
                className="text-secondary-400 group-hover:text-green-500 mr-3 flex-shrink-0 h-5 w-5"
                aria-hidden="true"
              />
              Create User
            </button>
          )}
        </nav>

        {/* User info */}
        <div className="flex-shrink-0 flex border-t border-secondary-200 p-4 bg-secondary-50">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 rounded-full bg-primary-600 flex items-center justify-center">
                <span className="text-sm font-medium text-white">
                  {user?.name?.charAt(0)?.toUpperCase()}
                </span>
              </div>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-secondary-700 group-hover:text-secondary-900">
                {user?.name}
              </p>
              <p className="text-xs font-medium text-secondary-500 capitalize">
                {user?.role?.replace("_", " ")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile sidebar */}
      <Transition.Root show={sidebarOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-40 md:hidden"
          onClose={setSidebarOpen}
        >
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-secondary-600 bg-opacity-75" />
          </Transition.Child>

          <div className="fixed inset-0 flex z-40">
            <Transition.Child
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-300 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <Dialog.Panel className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
                <Transition.Child
                  as={Fragment}
                  enter="ease-in-out duration-300"
                  enterFrom="opacity-0"
                  enterTo="opacity-100"
                  leave="ease-in-out duration-300"
                  leaveFrom="opacity-100"
                  leaveTo="opacity-0"
                >
                  <div className="absolute top-0 right-0 -mr-12 pt-2">
                    <button
                      type="button"
                      className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                      onClick={() => setSidebarOpen(false)}
                    >
                      <span className="sr-only">Close sidebar</span>
                      <XMarkIcon
                        className="h-6 w-6 text-white"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </Transition.Child>
                <SidebarContent />
              </Dialog.Panel>
            </Transition.Child>
            <div className="flex-shrink-0 w-14">
              {/* Force sidebar to shrink to fit close icon */}
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Static sidebar for desktop */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-20">
        <div className="flex-1 flex flex-col min-h-0 border-r border-gray-200 bg-white shadow-sm">
          <SidebarContent />
        </div>
      </div>

      {/* Create User Modal */}
      {showCreateUserModal && (
        <EditUserModal
          isOpen={showCreateUserModal}
          onClose={() => setShowCreateUserModal(false)}
          onSubmit={handleCreateUser}
          isLoading={createUserMutation.isLoading}
          user={null}
        />
      )}
    </>
  );
}
