import { useState, useEffect } from "react";
import { useMutation, useQueryClient, useQuery } from "react-query";
import { api } from "../../utils/api";
import { BellIcon } from "@heroicons/react/24/outline";
import toast from "react-hot-toast";

export default function NotificationsTab() {
  const queryClient = useQueryClient();
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    projectAllotment: true,
    taskAssignments: true,
  });

  // Fetch notification preferences
  const { data: notificationPrefs, isLoading: notificationPrefsLoading } = useQuery(
    "notificationPreferences",
    () => api.getNotificationPreferences(),
    {
      staleTime: 5 * 60 * 1000,
      cacheTime: 10 * 60 * 1000,
    }
  );

  // Update notification preferences when data is loaded
  useEffect(() => {
    if (notificationPrefs?.data?.preferences) {
      setNotifications({
        emailNotifications: notificationPrefs.data.preferences.emailNotifications ?? true,
        projectAllotment: notificationPrefs.data.preferences.projectAllotment ?? true,
        taskAssignments: notificationPrefs.data.preferences.taskAssignments ?? true,
      });
    }
  }, [notificationPrefs]);

  const updateNotificationMutation = useMutation(api.updateNotificationPreferences, {
    onSuccess: () => {
      queryClient.invalidateQueries("notificationPreferences");
      toast.success("Notification preferences updated successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update preferences");
    },
  });

  const handleNotificationChange = async (key) => {
    if (key === "emailNotifications") {
      const newValue = !notifications.emailNotifications;
      const updatedNotifications = {
        emailNotifications: newValue,
        projectAllotment: newValue,
        taskAssignments: newValue,
      };
      setNotifications(updatedNotifications);
      
      try {
        await updateNotificationMutation.mutateAsync(updatedNotifications);
      } catch (e) {
        setNotifications(notifications);
      }
    } else {
      if (!notifications.emailNotifications) {
        toast.error("Please enable Email Notifications first");
        return;
      }
      
      const updatedNotifications = { ...notifications, [key]: !notifications[key] };
      setNotifications(updatedNotifications);
      
      try {
        await updateNotificationMutation.mutateAsync(updatedNotifications);
      } catch (e) {
        setNotifications(notifications);
      }
    }
  };

  if (notificationPrefsLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading preferences...</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-6">Notification Preferences</h2>

      <div className="space-y-6">
        {/* Email Notifications - Master Switch */}
        <div className="flex items-center justify-between p-4 bg-white border-2 border-blue-300 rounded-lg">
          <div>
            <div className="text-base font-semibold text-gray-900 flex items-center">
              <BellIcon className="w-5 h-5 mr-2 text-blue-600" />
              Email Notifications
            </div>
            <div className="text-sm text-gray-600 mt-1">
              Master switch for all email notifications. Turn this off to disable all notifications.
            </div>
          </div>
          <button
            onClick={() => handleNotificationChange("emailNotifications")}
            disabled={updateNotificationMutation.isLoading}
            className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors ${
              notifications.emailNotifications ? "bg-blue-600" : "bg-gray-200"
            } ${updateNotificationMutation.isLoading ? "opacity-50" : ""}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                notifications.emailNotifications ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {/* Sub-notifications */}
        <div className={`space-y-4 ${!notifications.emailNotifications ? "opacity-50" : ""}`}>
          {/* Project Allotment */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div>
              <div className="text-sm font-medium text-gray-900">Project Allotment</div>
              <div className="text-sm text-gray-500">Get notified when you're assigned to a new project</div>
            </div>
            <button
              onClick={() => handleNotificationChange("projectAllotment")}
              disabled={!notifications.emailNotifications || updateNotificationMutation.isLoading}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                notifications.projectAllotment ? "bg-blue-600" : "bg-gray-300"
              } ${!notifications.emailNotifications ? "cursor-not-allowed" : ""}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  notifications.projectAllotment ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* Task Assignments */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div>
              <div className="text-sm font-medium text-gray-900">Task Assignments</div>
              <div className="text-sm text-gray-500">Get notified when assigned to tasks</div>
            </div>
            <button
              onClick={() => handleNotificationChange("taskAssignments")}
              disabled={!notifications.emailNotifications || updateNotificationMutation.isLoading}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                notifications.taskAssignments ? "bg-blue-600" : "bg-gray-300"
              } ${!notifications.emailNotifications ? "cursor-not-allowed" : ""}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  notifications.taskAssignments ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {updateNotificationMutation.isLoading && (
          <div className="text-center text-gray-500 text-sm">Updating preferences...</div>
        )}
      </div>
    </div>
  );
}

