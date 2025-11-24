import { useState } from "react";
import { Tab } from "@headlessui/react";
import { Fragment } from "react";
import ProjectOverview from "./ProjectOverview";
import ProjectTasks from "./ProjectTasks";
import ProjectTeam from "./ProjectTeam";
import ProjectTimeline from "./ProjectTimeline";
import ProjectFiles from "./ProjectFiles";
import ProjectHistory from "./ProjectHistory";

export default function ProjectTabs({
  project,
  activeTab,
  onTabChange,
  canEdit,
}) {
  const tabs = [
    { id: "overview", name: "Overview", component: ProjectOverview },
    { id: "tasks", name: "Tasks", component: ProjectTasks },
    { id: "team", name: "Team", component: ProjectTeam },
    { id: "timeline", name: "Timeline", component: ProjectTimeline },
    { id: "files", name: "Files", component: ProjectFiles },
    { id: "history", name: "History", component: ProjectHistory },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <Tab.Group
        selectedIndex={tabs.findIndex((tab) => tab.id === activeTab)}
        onChange={(index) => onTabChange(tabs[index].id)}
      >
        <Tab.List className="flex border-b border-gray-200">
          {tabs.map((tab) => (
            <Tab key={tab.id} as={Fragment}>
              {({ selected }) => (
                <button
                  className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                    selected
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  {tab.name}
                </button>
              )}
            </Tab>
          ))}
        </Tab.List>

        <Tab.Panels>
          {tabs.map((tab) => (
            <Tab.Panel key={tab.id} className="p-6">
              <tab.component project={project} canEdit={canEdit} />
            </Tab.Panel>
          ))}
        </Tab.Panels>
      </Tab.Group>
    </div>
  );
}
