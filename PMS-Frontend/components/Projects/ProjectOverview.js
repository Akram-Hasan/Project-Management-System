import {
  ChartBarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  UserGroupIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";

export default function ProjectOverview({ project, canEdit }) {

  const calculateProgress = () => {
    if (!project.tasks || project.tasks.length === 0) return 0;
    const completedTasks = project.tasks.filter(
      (task) => task.status === "completed"
    ).length;
    return Math.round((completedTasks / project.tasks.length) * 100);
  };

  const getTaskStatusCounts = () => {
    if (!project.tasks)
      return { todo: 0, inProgress: 0, completed: 0, overdue: 0 };

    const today = new Date();
    return project.tasks.reduce(
      (acc, task) => {
        switch (task.status) {
          case "todo":
            acc.todo++;
            break;
          case "in_progress":
            acc.inProgress++;
            break;
          case "completed":
            acc.completed++;
            break;
          default:
            if (
              task.dueDate &&
              new Date(task.dueDate) < today &&
              task.status !== "completed"
            ) {
              acc.overdue++;
            }
        }
        return acc;
      },
      { todo: 0, inProgress: 0, completed: 0, overdue: 0 }
    );
  };

  const taskCounts = getTaskStatusCounts();
  const progress = calculateProgress();

  const getDaysRemaining = () => {
    if (!project.endDate) return null;
    const today = new Date();
    const endDate = new Date(project.endDate);
    const diffTime = endDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysRemaining = getDaysRemaining();

  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return "Not set";
    const currency = project.currency || "USD";
    const locale = currency === "INR" ? "en-IN" : "en-US";
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
      }).format(Number(amount));
    } catch (_) {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(Number(amount));
    }
  };

  return (
    <div className="space-y-6">
      {/* Project Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Progress Overview */}
        <div className="lg:col-span-2">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Project Progress
          </h3>
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-700">
                Overall Progress
              </span>
              <span className="text-2xl font-bold text-blue-600">
                {progress}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Completed Tasks:</span>
                <span className="ml-2 font-medium">{taskCounts.completed}</span>
              </div>
              <div>
                <span className="text-gray-600">Total Tasks:</span>
                <span className="ml-2 font-medium">
                  {project.tasks?.length || 0}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Timeline</h3>
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="space-y-4">
              <div className="flex items-center">
                <CalendarIcon className="w-5 h-5 text-blue-600 mr-3" />
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    Start Date
                  </div>
                  <div className="text-sm text-gray-600">
                    {project.startDate
                      ? new Date(project.startDate).toLocaleDateString()
                      : "Not set"}
                  </div>
                </div>
              </div>
              <div className="flex items-center">
                <CalendarIcon className="w-5 h-5 text-green-600 mr-3" />
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    End Date
                  </div>
                  <div className="text-sm text-gray-600">
                    {project.endDate
                      ? new Date(project.endDate).toLocaleDateString()
                      : "Not set"}
                  </div>
                </div>
              </div>
              {daysRemaining !== null && (
                <div className="flex items-center">
                  <ClockIcon
                    className={`w-5 h-5 mr-3 ${
                      daysRemaining < 0
                        ? "text-red-600"
                        : daysRemaining < 7
                        ? "text-orange-600"
                        : "text-green-600"
                    }`}
                  />
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      Days Remaining
                    </div>
                    <div
                      className={`text-sm ${
                        daysRemaining < 0
                          ? "text-red-600"
                          : daysRemaining < 7
                          ? "text-orange-600"
                          : "text-green-600"
                      }`}
                    >
                      {daysRemaining < 0
                        ? `${Math.abs(daysRemaining)} days overdue`
                        : daysRemaining === 0
                        ? "Due today"
                        : `${daysRemaining} days remaining`}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Task Status Overview */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Task Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                <ClockIcon className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {taskCounts.todo}
                </div>
                <div className="text-sm text-gray-600">To Do</div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                <ClockIcon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {taskCounts.inProgress}
                </div>
                <div className="text-sm text-gray-600">In Progress</div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                <CheckCircleIcon className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {taskCounts.completed}
                </div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center mr-3">
                <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">
                  {taskCounts.overdue}
                </div>
                <div className="text-sm text-gray-600">Overdue</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Team Overview */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Team Overview
        </h3>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <UserGroupIcon className="w-6 h-6 text-gray-600 mr-2" />
              <span className="text-sm font-medium text-gray-700">
                Team Members
              </span>
            </div>
            <span className="text-lg font-bold text-gray-900">
              {project.teamMembers?.length || 0}
            </span>
          </div>

          {project.teamMembers && project.teamMembers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {project.teamMembers.slice(0, 6).map((member) => {
                // Handle both data structures: { user: {...}, role: ... } and direct user object
                const userObj = member.user || member;
                const memberRole = member.role || userObj.role;
                
                return (
                  <div
                    key={userObj._id}
                    className="flex items-center p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center mr-3">
                      <span className="text-sm font-medium text-gray-700">
                        {userObj.name?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {userObj.name}
                      </div>
                      <div className="text-sm text-gray-600 truncate capitalize">
                        {userObj.role} • {userObj.department}
                      </div>
                    </div>
                  </div>
                );
              })}
              {project.teamMembers.length > 6 && (
                <div className="flex items-center justify-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-600">
                    +{project.teamMembers.length - 6} more
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <UserGroupIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No team members assigned yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Recent Activity
        </h3>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="text-center py-8">
            <ChartBarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No recent activity to display</p>
            <p className="text-sm text-gray-500 mt-2">
              Activity will appear here as team members work on tasks
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
