import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import LoadingSpinner from "../UI/LoadingSpinner";
import {
  DocumentIcon,
  PhotoIcon,
  FolderIcon,
  CloudArrowUpIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  TrashIcon,
  PencilIcon,
  EllipsisVerticalIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import { Menu, Transition } from "@headlessui/react";
import { Fragment } from "react";
import toast from "react-hot-toast";

export default function ProjectFiles({ project, canEdit }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [uploading, setUploading] = useState(false);

  // Mock files data (in a real app, these would come from the API)
  const mockFiles = [
    {
      id: 1,
      name: "Project Requirements.pdf",
      type: "pdf",
      size: "2.4 MB",
      uploadedBy: { name: "John Doe", _id: "1" },
      uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      category: "documents",
      url: "#",
    },
    {
      id: 2,
      name: "Design Mockups.zip",
      type: "zip",
      size: "15.2 MB",
      uploadedBy: { name: "Jane Smith", _id: "2" },
      uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      category: "design",
      url: "#",
    },
    {
      id: 3,
      name: "Meeting Notes.docx",
      type: "docx",
      size: "1.1 MB",
      uploadedBy: { name: "Mike Johnson", _id: "3" },
      uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      category: "documents",
      url: "#",
    },
    {
      id: 4,
      name: "Logo Design.png",
      type: "png",
      size: "3.2 MB",
      uploadedBy: { name: "Sarah Wilson", _id: "4" },
      uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      category: "design",
      url: "#",
    },
    {
      id: 5,
      name: "Code Review Notes.txt",
      type: "txt",
      size: "0.5 MB",
      uploadedBy: { name: "Alex Brown", _id: "5" },
      uploadedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      category: "documents",
      url: "#",
    },
  ];

  const [files, setFiles] = useState(mockFiles);

  const categories = [
    { value: "all", label: "All Files", count: files.length },
    {
      value: "documents",
      label: "Documents",
      count: files.filter((f) => f.category === "documents").length,
    },
    {
      value: "design",
      label: "Design",
      count: files.filter((f) => f.category === "design").length,
    },
    {
      value: "code",
      label: "Code",
      count: files.filter((f) => f.category === "code").length,
    },
    {
      value: "images",
      label: "Images",
      count: files.filter((f) => f.category === "images").length,
    },
  ];

  const getFileIcon = (type) => {
    switch (type) {
      case "pdf":
        return <DocumentIcon className="w-8 h-8 text-red-500" />;
      case "docx":
      case "doc":
        return <DocumentIcon className="w-8 h-8 text-blue-500" />;
      case "png":
      case "jpg":
      case "jpeg":
      case "gif":
        return <PhotoIcon className="w-8 h-8 text-green-500" />;
      case "zip":
      case "rar":
        return <FolderIcon className="w-8 h-8 text-purple-500" />;
      case "txt":
        return <DocumentIcon className="w-8 h-8 text-gray-500" />;
      default:
        return <DocumentIcon className="w-8 h-8 text-gray-500" />;
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  const formatFileSize = (size) => {
    return size;
  };

  const filteredFiles = files.filter((file) => {
    const matchesSearch = file.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || file.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleFileUpload = async (event) => {
    const selectedFiles = Array.from(event.target.files);

    if (selectedFiles.length === 0) return;

    setUploading(true);

    try {
      // Simulate file upload
      for (const file of selectedFiles) {
        const newFile = {
          id: Date.now() + Math.random(),
          name: file.name,
          type: file.name.split(".").pop().toLowerCase(),
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          uploadedBy: { name: user.name, _id: user._id },
          uploadedAt: new Date().toISOString(),
          category: "documents", // Default category
          url: "#",
        };

        setFiles((prev) => [newFile, ...prev]);
      }

      toast.success(`${selectedFiles.length} file(s) uploaded successfully!`);
    } catch (error) {
      toast.error("Failed to upload files");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDeleteFile = (fileId) => {
    if (window.confirm("Are you sure you want to delete this file?")) {
      setFiles((prev) => prev.filter((file) => file.id !== fileId));
      toast.success("File deleted successfully");
    }
  };

  const handleDownloadFile = (file) => {
    // In a real app, this would trigger a download
    toast.success(`Downloading ${file.name}...`);
  };

  const handleViewFile = (file) => {
    // In a real app, this would open a file viewer
    toast.success(`Opening ${file.name}...`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Project Files</h3>
          <p className="text-sm text-gray-600 mt-1">
            Manage and organize project files and documents
          </p>
        </div>

        {canEdit && (
          <div className="mt-4 sm:mt-0">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileUpload}
              className="hidden"
              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif,.zip,.rar"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CloudArrowUpIcon className="w-5 h-5" />
              {uploading ? "Uploading..." : "Upload Files"}
            </button>
          </div>
        )}
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search files..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Category Filter */}
          <div className="sm:w-48">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label} ({category.count})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Files Grid */}
      {filteredFiles.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="text-gray-400 mb-4">
            <DocumentIcon className="mx-auto h-12 w-12" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No files found
          </h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || selectedCategory !== "all"
              ? "Try adjusting your search or filter"
              : "No files have been uploaded to this project yet"}
          </p>
          {canEdit && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Upload First File
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredFiles.map((file) => (
            <div
              key={file.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200"
            >
              {/* File Icon and Actions */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-shrink-0">{getFileIcon(file.type)}</div>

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
                            onClick={() => handleViewFile(file)}
                            className={`${
                              active ? "bg-gray-100" : ""
                            } flex w-full items-center px-4 py-2 text-sm text-gray-700`}
                          >
                            <EyeIcon className="w-4 h-4 mr-3" />
                            View File
                          </button>
                        )}
                      </Menu.Item>
                      <Menu.Item>
                        {({ active }) => (
                          <button
                            onClick={() => handleDownloadFile(file)}
                            className={`${
                              active ? "bg-gray-100" : ""
                            } flex w-full items-center px-4 py-2 text-sm text-gray-700`}
                          >
                            <ArrowDownTrayIcon className="w-4 h-4 mr-3" />
                            Download
                          </button>
                        )}
                      </Menu.Item>
                      {canEdit && (
                        <>
                          <Menu.Item>
                            {({ active }) => (
                              <button
                                onClick={() =>
                                  toast.success("Edit file feature coming soon")
                                }
                                className={`${
                                  active ? "bg-gray-100" : ""
                                } flex w-full items-center px-4 py-2 text-sm text-gray-700`}
                              >
                                <PencilIcon className="w-4 h-4 mr-3" />
                                Rename
                              </button>
                            )}
                          </Menu.Item>
                          <Menu.Item>
                            {({ active }) => (
                              <button
                                onClick={() => handleDeleteFile(file.id)}
                                className={`${
                                  active ? "bg-gray-100" : ""
                                } flex w-full items-center px-4 py-2 text-sm text-red-700`}
                              >
                                <TrashIcon className="w-4 h-4 mr-3" />
                                Delete
                              </button>
                            )}
                          </Menu.Item>
                        </>
                      )}
                    </Menu.Items>
                  </Transition>
                </Menu>
              </div>

              {/* File Info */}
              <div className="min-w-0">
                <h4 className="text-sm font-medium text-gray-900 truncate mb-1">
                  {file.name}
                </h4>
                <p className="text-xs text-gray-600 mb-2">
                  {formatFileSize(file.size)} • {file.type.toUpperCase()}
                </p>
                <div className="text-xs text-gray-500">
                  <p>Uploaded by {file.uploadedBy.name}</p>
                  <p>{formatDate(file.uploadedAt)}</p>
                </div>
              </div>

              {/* Category Badge */}
              <div className="mt-3">
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {file.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Storage Usage */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Storage Usage
        </h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Used Storage</span>
            <span className="font-medium">22.4 MB of 1 GB</span>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full"
              style={{ width: "2.24%" }}
            ></div>
          </div>

          <div className="text-xs text-gray-500">
            You have plenty of storage space remaining
          </div>
        </div>
      </div>
    </div>
  );
}
