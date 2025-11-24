import { useState, useRef } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { XMarkIcon, ArrowDownTrayIcon, DocumentArrowUpIcon } from "@heroicons/react/24/outline";
import axios from "axios";
import toast from "react-hot-toast";

export default function BulkUploadModal({ isOpen, onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file type
      const validTypes = [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel",
        "text/csv",
      ];
      
      if (validTypes.includes(selectedFile.type) || selectedFile.name.endsWith('.csv')) {
        setFile(selectedFile);
        setUploadResult(null);
      } else {
        toast.error("Please upload a valid Excel or CSV file");
        setFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a file");
      return;
    }

    setIsUploading(true);
    setUploadResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/tasks/bulk-upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.success) {
        setUploadResult(response.data.data);
        toast.success(response.data.message);
        
        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (error) {
      console.error("Bulk upload error:", error);
      toast.error(error.response?.data?.message || "Failed to upload tasks");
      
      if (error.response?.data?.error) {
        setUploadResult({
          imported: 0,
          failed: 1,
          errors: [error.response.data.error],
        });
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    setFile(null);
    setUploadResult(null);
    onClose();
  };

  const handleDownloadTemplate = () => {
    // Create a CSV template
    const csvContent = `Title,Description,Status,Priority,Due Date,Estimated Hours,Project,Assigned To,Tags
Task 1,This is task 1 description,todo,medium,2024-12-31,8,Project 1,John Doe,urgent,important
Task 2,This is task 2 description,in_progress,high,2024-12-25,16,Project 2,Jane Smith,bug,frontend
Task 3,This is task 3 description,completed,low,2024-12-20,4,Project 1,Bob Johnson,feature`;

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tasks_template.csv";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white shadow-xl transition-all">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900"
                  >
                    Bulk Upload Tasks
                  </Dialog.Title>
                  <button
                    onClick={handleClose}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </button>
                </div>

                <div className="p-6">
                  <div className="space-y-6">
                    {/* File Selection */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select File
                      </label>
                      <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-gray-400 transition-colors">
                        <div className="space-y-1 text-center">
                          <DocumentArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
                          <div className="flex text-sm text-gray-600">
                            <label
                              htmlFor="file-upload"
                              className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                            >
                              <span>Upload a file</span>
                              <input
                                id="file-upload"
                                name="file-upload"
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept=".csv,.xlsx,.xls"
                                className="sr-only"
                              />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                          </div>
                          <p className="text-xs text-gray-500">
                            CSV, XLS, XLSX up to 10MB
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Selected File */}
                    {file && (
                      <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <ArrowDownTrayIcon className="h-5 w-5 text-blue-500 mr-2" />
                            <span className="text-sm text-gray-700">{file.name}</span>
                          </div>
                          <button
                            onClick={() => {
                              setFile(null);
                              if (fileInputRef.current) {
                                fileInputRef.current.value = "";
                              }
                            }}
                            className="text-red-600 hover:text-red-700 text-sm"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Upload Result */}
                    {uploadResult && (
                      <div className={`border rounded-md p-4 ${
                        uploadResult.failed > 0 
                          ? "bg-yellow-50 border-yellow-200" 
                          : "bg-green-50 border-green-200"
                      }`}>
                        <h4 className="text-sm font-medium mb-2">
                          Upload Result
                        </h4>
                        <div className="space-y-1 text-sm">
                          <p className="text-green-700">
                            ✓ {uploadResult.imported} tasks imported successfully
                          </p>
                          {uploadResult.failed > 0 && (
                            <p className="text-red-700">
                              ✗ {uploadResult.failed} tasks failed
                            </p>
                          )}
                          {uploadResult.errors && uploadResult.errors.length > 0 && (
                            <div className="mt-2">
                              <p className="text-xs font-medium mb-1">Errors:</p>
                              <ul className="text-xs list-disc list-inside space-y-1 max-h-32 overflow-y-auto">
                                {uploadResult.errors.map((error, index) => (
                                  <li key={index} className="text-red-600">{error}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Instructions */}
                    <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">
                        Instructions
                      </h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        <li>• Required columns: Title, Description</li>
                        <li>• Optional columns: Status, Priority, Due Date, Estimated Hours, Project, Assigned To, Tags</li>
                        <li>• Status values: todo, in_progress, review, testing, completed</li>
                        <li>• Priority values: low, medium, high</li>
                        <li>• Date format: YYYY-MM-DD (e.g., 2024-12-31)</li>
                        <li>• Tags should be comma-separated</li>
                      </ul>
                      <button
                        onClick={handleDownloadTemplate}
                        className="mt-3 text-sm text-blue-600 hover:text-blue-700 underline"
                      >
                        Download CSV template
                      </button>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                      <button
                        onClick={handleClose}
                        disabled={isUploading}
                        className="px-6 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleUpload}
                        disabled={!file || isUploading}
                        className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                      >
                        {isUploading ? (
                          <>
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Uploading...
                          </>
                        ) : (
                          "Upload Tasks"
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}


