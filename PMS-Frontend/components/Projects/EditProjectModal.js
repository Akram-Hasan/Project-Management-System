import { useState, useEffect, useMemo } from "react";
import { useQuery } from "react-query";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../utils/api";
import { Dialog, Transition } from "@headlessui/react";
import { Fragment } from "react";
import {
  XMarkIcon,
  CalendarIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
} from "@heroicons/react/24/outline";
import FilterSelect from "../UI/FilterSelect";
import SearchableMultiSelect from "../UI/SearchableMultiSelect";
import { useDepartments } from "../../hooks/useDepartments";

export default function EditProjectModal({
  project,
  isOpen,
  onClose,
  onSubmit,
  isLoading,
}) {
  const { user } = useAuth();
  const { userDepartmentOptions } = useDepartments();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "planning",
    priority: "medium",
    startDate: "",
    endDate: "",
    budget: "",
    currency: "USD",
    client: {
      name: "",
      email: "",
      company: "",
    },
    department: "",
    projectManager: "",
    teamMembers: [],
  });

  const [errors, setErrors] = useState({});

  // Fetch users for team member selection
  const { data: usersData } = useQuery("users", () => api.getUsers(), {
    enabled: isOpen,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const users = usersData?.data?.users || [];

  // Prepare team member options for SearchableMultiSelect
  const teamMemberOptions = useMemo(() => {
    return users.map((user) => ({
      value: user._id,
      label: `${user.name} (${user.role})`,
    }));
  }, [users]);

  const statusOptions = [
    { value: "planning", label: "Planning" },
    { value: "active", label: "Active" },
    { value: "on_hold", label: "On Hold" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const priorityOptions = [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
  ];

  useEffect(() => {
    if (project && isOpen) {
      setFormData({
        name: project.name || "",
        description: project.description || "",
        status: project.status || "planning",
        priority: project.priority || "medium",
        startDate: project.startDate
          ? new Date(project.startDate).toISOString().split("T")[0]
          : "",
        endDate: project.endDate
          ? new Date(project.endDate).toISOString().split("T")[0]
          : "",
        budget: project.budget || "",
        currency: project.currency || "USD",
        client: {
          name: project.client?.name || "",
          email: project.client?.email || "",
          company: project.client?.company || "",
        },
        department: project.department || "",
        projectManager: project.projectManager?._id || "",
        // Normalize to an array of user IDs regardless of populate shape
        teamMembers:
          project.teamMembers?.map((member) =>
            member?.user?._id ? member.user._id : member?._id
          ) || [],
      });
    }
  }, [project, isOpen]);

  const isValidEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Handle nested client object
    if (name.startsWith('client.')) {
      const clientField = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        client: {
          ...prev.client,
          [clientField]: value,
        },
      }));
      // live validation for client fields
      if (name === 'client.email') {
        setErrors((prev) => {
          const next = { ...prev };
          if (value) {
            if (value.length > 150) {
              next["client.email"] = "Client email must be 150 characters or less";
            } else if (!isValidEmail(value)) {
              next["client.email"] = "Please enter a valid email address";
            } else {
              delete next["client.email"];
            }
          } else {
            delete next["client.email"];
          }
          return next;
        });
      } else if (name === 'client.name') {
        setErrors((prev) => {
          const next = { ...prev };
          if (value && value.length > 100) {
            next["client.name"] = "Client name must be 100 characters or less";
          } else if (value.trim()) {
            // Clear error if text is entered
            delete next["client.name"];
          }
          return next;
        });
      } else if (name === 'client.company') {
        setErrors((prev) => {
          const next = { ...prev };
          if (value && value.length > 150) {
            next["client.company"] = "Client company must be 150 characters or less";
          } else if (value.trim()) {
            // Clear error if text is entered
            delete next["client.company"];
          }
          return next;
        });
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));

      // Live validation for other fields
      if (name === "name") {
        setErrors((prev) => {
          const nextErrors = { ...prev };
          if (value.length > 100) {
            nextErrors.name = "Project name must be 100 characters or less";
          } else if (value.trim()) {
            // Clear error if text is entered
            delete nextErrors.name;
          }
          return nextErrors;
        });
      } else if (name === "description") {
        setErrors((prev) => {
          const nextErrors = { ...prev };
          if (value.length > 2000) {
            nextErrors.description = "Description must be 2000 characters or less";
          } else if (value.trim()) {
            // Clear error if text is entered
            delete nextErrors.description;
          }
          return nextErrors;
        });
      } else if (name === "budget") {
        setErrors((prev) => {
          const nextErrors = { ...prev };
          if (value.toString().length > 10) {
            nextErrors.budget = "Budget must be 10 digits or less";
          } else if (value) {
            // Clear error if value is entered
            delete nextErrors.budget;
          }
          return nextErrors;
        });
      }
    }

    // Clear error when user starts typing (except fields with live validation)
    if (!['client.email', 'client.name', 'client.company', 'name', 'description', 'budget'].includes(name) && (errors[name])) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }

    // live date ordering validation
    if (name === 'startDate' || name === 'endDate') {
      const nextStart = name === 'startDate' ? value : formData.startDate;
      const nextEnd = name === 'endDate' ? value : formData.endDate;
      setErrors((prev) => {
        const nextErrors = { ...prev };
        if (nextStart && nextEnd && new Date(nextStart) > new Date(nextEnd)) {
          nextErrors.endDate = 'End date must be after start date';
        } else {
          delete nextErrors.endDate;
        }
        return nextErrors;
      });
    }
  };


  const validateForm = () => {
    const newErrors = {};

    // Only Project Name is required
    if (!formData.name.trim()) {
      newErrors.name = "Please enter project name";
    } else if (formData.name.length > 100) {
      newErrors.name = "Project name must be 100 characters or less";
    }

    // Description character limit
    if (formData.description && formData.description.length > 2000) {
      newErrors.description = "Description must be 2000 characters or less";
    }

    // Budget character limit
    if (formData.budget && formData.budget.toString().length > 10) {
      newErrors.budget = "Budget must be 10 digits or less";
    }

    // Client name character limit
    if (formData.client?.name && formData.client.name.length > 100) {
      newErrors["client.name"] = "Client name must be 100 characters or less";
    }

    // Client email character limit
    if (formData.client?.email && formData.client.email.length > 150) {
      newErrors["client.email"] = "Client email must be 150 characters or less";
    }

    // Client company character limit
    if (formData.client?.company && formData.client.company.length > 150) {
      newErrors["client.company"] = "Client company must be 150 characters or less";
    }

    // Optional fields: validate only if provided
    if (formData.startDate && formData.endDate) {
      if (new Date(formData.startDate) > new Date(formData.endDate)) {
        newErrors.endDate = "End date must be after start date";
      }
    }

    if (formData.budget) {
      if (isNaN(parseFloat(formData.budget)) || parseFloat(formData.budget) < 0) {
        newErrors.budget = "Please enter a valid budget amount";
      }
    }

    if (formData.client?.email) {
      if (!/\S+@\S+\.\S+/.test(formData.client.email)) {
        newErrors["client.email"] = "Please enter a valid email address";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isFormValid = useMemo(() => {
    // Only project name is required
    const hasRequiredFields = formData.name.trim();

    // Only block submit on critical errors
    const blockingKeys = new Set(["name", "endDate", "budget"]);
    const hasBlockingErrors = Object.keys(errors).some((k) => blockingKeys.has(k));
    return !!hasRequiredFields && !hasBlockingErrors;
  }, [formData.name, errors]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const submitData = {
      ...formData,
      budget: formData.budget ? parseFloat(formData.budget) : undefined,
      currency: formData.currency || "USD",
      teamMembers: formData.teamMembers,
      client: formData.client,
    };

    onSubmit(submitData);
  };

  const handleNameFocus = () => {
    // Clear error when field is focused
    if (errors.name) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.name;
        return next;
      });
    }
  };

  const handleDescriptionFocus = () => {
    // Clear error when field is focused
    if (errors.description) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.description;
        return next;
      });
    }
  };

  const handleClientNameFocus = () => {
    // Clear error when field is focused
    if (errors["client.name"]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next["client.name"];
        return next;
      });
    }
  };

  const handleClientEmailFocus = () => {
    // Clear error when field is focused
    if (errors["client.email"]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next["client.email"];
        return next;
      });
    }
  };

  const handleClientCompanyFocus = () => {
    // Clear error when field is focused
    if (errors["client.company"]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next["client.company"];
        return next;
      });
    }
  };

  const handleNameBlur = () => {
    // Validate on blur - show error if field is empty
    if (!formData.name.trim()) {
      setErrors((prev) => ({ ...prev, name: "Please enter project name" }));
    } else {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.name;
        return next;
      });
    }
  };

  const handleBudgetBlur = () => {
    if (formData.budget && formData.budget.toString().length <= 10) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.budget;
        return next;
      });
    }
  };

  const handleClientNameBlur = () => {
    // Validate on blur - show error if field is empty
      setErrors((prev) => {
        const next = { ...prev };
        delete next["client.name"];
        return next;
      });
  };

  const handleClientEmailBlur = () => {
    const email = formData.client?.email || "";
    setErrors((prev) => {
      const next = { ...prev };
      // Validate on blur - show error if field is empty or invalid
      if (!email.trim()) {
        next["client.email"] = "Please enter client email";
      } else if (!isValidEmail(email)) {
        next["client.email"] = "Please enter a valid email address";
      } else {
        delete next["client.email"];
      }
      return next;
    });
  };

  const handleClientCompanyBlur = () => {
    // Validate on blur - show error if field is empty
      setErrors((prev) => {
        const next = { ...prev };
        delete next["client.company"];
        return next;
      });
  };

  const handleDescriptionBlur = () => {
    // Validate on blur - show error if field is empty
    
      setErrors((prev) => {
        const next = { ...prev };
        delete next.description;
        return next;
      });
  };

  const handleClose = () => {
    setErrors({});
    onClose();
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
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-2xl max-h-[90vh] transform overflow-hidden rounded-2xl bg-white text-left align-middle shadow-xl transition-all flex flex-col">
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900"
                  >
                    Edit Project
                  </Dialog.Title>
                  <button
                    onClick={handleClose}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Basic Information */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-gray-900 flex items-center">
                      <UserGroupIcon className="w-4 h-4 mr-2" />
                      Basic Information
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Project Name *
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          onFocus={handleNameFocus}
                          onBlur={handleNameBlur}
                          maxLength={100}
                          className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors.name ? "border-red-300" : "border-gray-300"
                          }`}
                          placeholder="Enter project name"
                        />
                        {errors.name && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Department
                        </label>
                        <FilterSelect
                          name="department"
                          value={formData.department}
                          onChange={handleInputChange}
                          options={userDepartmentOptions}
                          placeholder="Select Department"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        onFocus={handleDescriptionFocus}
                        onBlur={handleDescriptionBlur}
                        maxLength={2000}
                        rows={3}
                        className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          errors.description
                            ? "border-red-300"
                            : "border-gray-300"
                        }`}
                        placeholder="Describe the project..."
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {formData.description.length}/2000 characters
                      </p>
                      {errors.description && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.description}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Status
                        </label>
                        <FilterSelect
                          name="status"
                          value={formData.status}
                          onChange={handleInputChange}
                          options={statusOptions}
                          placeholder="Select Status"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Priority
                        </label>
                        <FilterSelect
                          name="priority"
                          value={formData.priority}
                          onChange={handleInputChange}
                          options={priorityOptions}
                          placeholder="Select Priority"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Dates and Budget */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-gray-900 flex items-center">
                      <CalendarIcon className="w-4 h-4 mr-2" />
                      Timeline & Budget
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Start Date *
                        </label>
                        <input
                          type="date"
                          name="startDate"
                          value={formData.startDate}
                          onChange={handleInputChange}
                          className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors.startDate
                              ? "border-red-300"
                              : "border-gray-300"
                          }`}
                        />
                        {errors.startDate && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.startDate}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          End Date *
                        </label>
                        <input
                          type="date"
                          name="endDate"
                          value={formData.endDate}
                          onChange={handleInputChange}
                          min={formData.startDate || undefined}
                          className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors.endDate
                              ? "border-red-300"
                              : "border-gray-300"
                          }`}
                        />
                        {errors.endDate && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.endDate}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Budget
                      </label>
                      <div className="flex gap-2">
                        <div className="w-40">
                          <FilterSelect
                            name="currency"
                            value={formData.currency}
                            onChange={handleInputChange}
                            options={[
                              { value: "USD", label: "USD ($)" },
                              { value: "INR", label: "INR (₹)" },
                            ]}
                            placeholder="Currency"
                          />
                        </div>
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                            {formData.currency === "INR" ? "₹" : "$"}
                          </span>
                        <input
                          type="number"
                          name="budget"
                          value={formData.budget}
                          onChange={(e) => {
                            const value = e.target.value;
                            // Allow only numeric values and limit to 10 digits
                            if (/^\d{0,10}$/.test(value)) {
                              handleInputChange(e);
                            }
                          }}
                          onBlur={handleBudgetBlur}
                          maxLength={10}
                          className={`w-full pl-8 pr-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors.budget ? "border-red-300" : "border-gray-300"
                          }`}
                          placeholder="0"
                          step="1"
                          min="0"
                        />
                        </div>
                      </div>
                      {errors.budget && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors.budget}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Client Information */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-gray-900">
                      Client Information
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Client Name
                        </label>
                        <input
                          type="text"
                          name="client.name"
                          value={formData.client.name}
                          onChange={(e) => {
                            const value = e.target.value;
                            // Allow only letters, spaces, and dots
                            if (/^[A-Za-z\s.]*$/.test(value)) {
                              handleInputChange(e);
                            }
                          }}
                          onFocus={handleClientNameFocus}
                          onBlur={handleClientNameBlur}
                          maxLength={50}
                          className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors["client.name"] ? "border-red-300" : "border-gray-300"
                          }`}
                          placeholder="Client name"
                        />
                        {errors["client.name"] && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors["client.name"]}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Client Email
                        </label>
                        <input
                          type="email"
                          name="client.email"
                          value={formData.client.email}
                          onChange={handleInputChange}
                          onFocus={handleClientEmailFocus}
                          onBlur={handleClientEmailBlur}
                          maxLength={50}
                          className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors["client.email"]
                              ? "border-red-300"
                              : "border-gray-300"
                          }`}
                          placeholder="client@company.com"
                        />
                        {errors["client.email"] && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors["client.email"]}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Client Company
                      </label>
                      <input
                        type="text"
                        name="client.company"
                        value={formData.client.company}
                        onChange={handleInputChange}
                        onFocus={handleClientCompanyFocus}
                        onBlur={handleClientCompanyBlur}
                        maxLength={100}
                        className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          errors["client.company"] ? "border-red-300" : "border-gray-300"
                        }`}
                        placeholder="Client company name"
                      />
                      {errors["client.company"] && (
                        <p className="text-red-500 text-xs mt-1">
                          {errors["client.company"]}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Team Assignment */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-medium text-gray-900">
                      Team Assignment
                    </h4>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Project Manager
                      </label>
                      <FilterSelect
                        name="projectManager"
                        value={formData.projectManager}
                        onChange={handleInputChange}
                        options={[
                          { value: "", label: "Select Project Manager" },
                          ...users
                            .filter((user) =>
                              ["admin", "superAdmin", "project_manager"].includes(user.role)
                            )
                            .map((user) => ({
                              value: user._id,
                              label: `${user.name} (${user.role})`,
                            })),
                        ]}
                        placeholder="Select Project Manager"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Team Members
                      </label>
                      <SearchableMultiSelect
                        name="teamMembers"
                        value={formData.teamMembers}
                        onChange={handleInputChange}
                        options={teamMemberOptions}
                        placeholder="Select team members..."
                        error={!!errors.teamMembers}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {formData.teamMembers.length > 0 
                          ? `Selected: ${formData.teamMembers.length} member${formData.teamMembers.length === 1 ? '' : 's'}`
                          : 'No team members selected'
                        }
                      </p>
                    </div>
                  </div>
                  </form>
                  </div>

                {/* Actions - Fixed at bottom */}
                <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading || !isFormValid}
                    onClick={handleSubmit}
                      className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? "Updating..." : "Update Project"}
                    </button>
                  </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
