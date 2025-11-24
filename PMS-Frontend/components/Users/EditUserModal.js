import { useState, useEffect, Fragment, memo, useMemo, useCallback } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import SearchableSelect from "../UI/SearchableSelect";
import { useDepartments } from "../../hooks/useDepartments";

export default memo(function EditUserModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  user, // user object for editing
  isSuperAdmin = false,
}) {
  const { userDepartmentOptions } = useDepartments();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "user",
    department: "",
    phone: "",
    designation: "",
  });

  const [errors, setErrors] = useState({});
  const [fieldMessages, setFieldMessages] = useState({});

  // Memoize role options based on user permissions
  const roleOptions = useMemo(() => {
    if (isSuperAdmin) {
      return [
        { value: "user", label: "User" },
        { value: "admin", label: "Admin" },
      ];
    }
    // Regular admin cannot change role - but we need options for the select to work
    return [
      { value: "user", label: "User" },
      { value: "admin", label: "Admin" },
    ];
  }, [isSuperAdmin]);

  // Reset form when modal opens/closes or user changes
  useEffect(() => {
    if (isOpen && user) {
      // Editing existing user
      setFormData({
        name: user.name || "",
        email: user.email || "",
        role: user.role || "user",
        department: user.department || "",
        phone: user.phone || "",
        designation: user.designation || "",
      });
      setErrors({});
      setFieldMessages({});
    }
  }, [isOpen, user?._id]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    
    // Apply field-specific validation and length limits
    let processedValue = value;
    
    if (name === 'name') {
      // Only allow letters, spaces, and dots, max 50 characters
      processedValue = value.replace(/[^A-Za-z\s.]/g, '').slice(0, 50);
    } else if (name === 'email') {
      // Max 60 characters for email
      processedValue = value.slice(0, 60);
    } else if (name === 'designation') {
      // Max 60 characters for designation
      processedValue = value.slice(0, 60);
    } else if (name === 'phone') {
      // Only allow numbers, cannot start with 0, max 15 characters
      processedValue = value.replace(/[^0-9]/g, '');
      if (processedValue.startsWith('0')) {
        processedValue = processedValue.slice(1);
      }
      processedValue = processedValue.slice(0, 15);
    }
    
    setFormData((prev) => ({
      ...prev,
      [name]: processedValue,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    // Clear field message when user starts typing
    if (fieldMessages[name]) {
      setFieldMessages((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  }, [errors, fieldMessages]);

  const handleFieldFocus = useCallback((fieldName) => {
    // Clear error when field is focused
    if (errors[fieldName]) {
      setErrors((prev) => ({
        ...prev,
        [fieldName]: "",
      }));
    }
  }, [errors]);

  const handleFieldBlur = useCallback((fieldName) => {
    // Validate on blur - show error if field is empty or invalid
    if (fieldName === 'name') {
      if (!formData.name.trim()) {
        setErrors((prev) => ({
          ...prev,
          name: "Please enter your name.",
        }));
      }
    } else if (fieldName === 'email') {
      if (!formData.email.trim()) {
        setErrors((prev) => ({
          ...prev,
          email: "Please enter your email.",
        }));
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        setErrors((prev) => ({
          ...prev,
          email: "Please enter a valid email address.",
        }));
      }
    } else if (fieldName === 'designation') {
      if (!formData.designation.trim()) {
        setErrors((prev) => ({
          ...prev,
          designation: "Please enter designation.",
        }));
      }
    } else if (fieldName === 'phone') {
      // Phone is optional, no validation needed
    }
  }, [formData]);

  const isFormValid = useMemo(() => {
    // Check required fields for editing
    const hasRequiredFields =
      formData.name.trim() &&
      formData.email.trim();

    // Check for validation errors
    const hasErrors = Object.keys(errors).length > 0;
    
    // Check if all required fields are valid
    const isEmailValid = formData.email.trim() && /\S+@\S+\.\S+/.test(formData.email);
    const isNameValid = formData.name.trim() && formData.name.trim().length >= 2;
    const isRoleValid = formData.role;
    const isDepartmentValid = formData.department.trim();
    const isDesignationValid = formData.designation.trim();

    return !hasErrors && 
           hasRequiredFields && 
           isEmailValid && 
           isNameValid && 
           isRoleValid && 
           isDepartmentValid && 
           isDesignationValid;
  }, [formData, errors]);

  const validateForm = useCallback(() => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Please enter your name.";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Please enter your email.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.role) {
      newErrors.role = "Role is required.";
    }

    if (!formData.department.trim()) {
      newErrors.department = "Department is required.";
    }

    if (!formData.designation.trim()) {
      newErrors.designation = "Please enter designation.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const submitData = { ...formData };
      await onSubmit(submitData);
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  }, [formData, validateForm, onSubmit]);

  const handleClose = useCallback(() => {
    setFormData({
      name: "",
      email: "",
      role: "user",
      department: "",
      phone: "",
      designation: "",
    });
    setErrors({});
    setFieldMessages({});
    onClose();
  }, [onClose]);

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
              <Dialog.Panel className="w-full max-w-md max-h-[90vh] transform overflow-hidden rounded-2xl bg-white text-left align-middle shadow-xl transition-all flex flex-col">
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900"
                  >
                    Edit User
                  </Dialog.Title>
                  <button
                    onClick={handleClose}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="w-6 h-6" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Name */}
                    <div>
                      <label
                        htmlFor="name"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Full Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        onFocus={() => handleFieldFocus('name')}
                        onBlur={() => handleFieldBlur('name')}
                        maxLength={50}
                        className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                          errors.name ? "border-red-300" : ""
                        }`}
                        placeholder="Enter full name"
                      />
                      {errors.name && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.name}
                        </p>
                      )}
                      {fieldMessages.name && (
                        <p className="mt-1 text-sm text-red-600">
                          {fieldMessages.name}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Email Address *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        onFocus={() => handleFieldFocus('email')}
                        onBlur={() => handleFieldBlur('email')}
                        maxLength={60}
                        className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                          errors.email ? "border-red-300" : ""
                        }`}
                        placeholder="Enter email address"
                      />
                      {errors.email && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.email}
                        </p>
                      )}
                      {fieldMessages.email && (
                        <p className="mt-1 text-sm text-red-600">
                          {fieldMessages.email}
                        </p>
                      )}
                    </div>

                    {/* Role - Only editable for Super Admin */}
                    <div>
                      <label
                        htmlFor="role"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Role *
                      </label>
                      {isSuperAdmin ? (
                        <SearchableSelect
                          id="role"
                          name="role"
                          value={formData.role}
                          onChange={handleChange}
                          options={roleOptions}
                          placeholder="Select a role"
                          searchPlaceholder="Search roles..."
                          error={!!errors.role}
                        />
                      ) : (
                        <div className="mt-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 cursor-not-allowed text-sm text-gray-600">
                          {formData.role.charAt(0).toUpperCase() + formData.role.slice(1)}
                        </div>
                      )}
                      {errors.role && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.role}
                        </p>
                      )}
                    </div>

                    {/* Department */}
                    <div>
                      <label
                        htmlFor="department"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Department *
                      </label>
                      <SearchableSelect
                        id="department"
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        options={userDepartmentOptions}
                        placeholder="Select department"
                        searchPlaceholder="Search departments..."
                        error={!!errors.department}
                      />
                      {errors.department && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.department}
                        </p>
                      )}
                    </div>

                    {/* Designation */}
                    <div>
                      <label
                        htmlFor="designation"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Designation *
                      </label>
                      <input
                        type="text"
                        id="designation"
                        name="designation"
                        value={formData.designation}
                        onChange={handleChange}
                        onFocus={() => handleFieldFocus('designation')}
                        onBlur={() => handleFieldBlur('designation')}
                        maxLength={60}
                        className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                          errors.designation ? "border-red-300" : ""
                        }`}
                        placeholder="Enter job title"
                      />
                      {errors.designation && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.designation}
                        </p>
                      )}
                      {fieldMessages.designation && (
                        <p className="mt-1 text-sm text-red-600">
                          {fieldMessages.designation}
                        </p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        onFocus={() => handleFieldFocus('phone')}
                        onBlur={() => handleFieldBlur('phone')}
                        maxLength={15}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                        placeholder="Enter phone number"
                      />
                      {fieldMessages.phone && (
                        <p className="mt-1 text-sm text-red-600">
                          {fieldMessages.phone}
                        </p>
                      )}
                    </div>

                    {/* Form Actions */}
                    <div className="flex justify-end space-x-3 pt-4">
                      <button
                        type="button"
                        onClick={handleClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isLoading || !isFormValid}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLoading ? "Updating..." : "Update User"}
                      </button>
                    </div>
                  </form>
                </div>

              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
});
