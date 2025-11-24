import { useState, useEffect, Fragment, memo, useMemo, useCallback } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { XMarkIcon, EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import SearchableSelect from "../UI/SearchableSelect";
import { useDepartments } from "../../hooks/useDepartments";

export default memo(function CreateUserModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  isSuperAdmin = false,
}) {
  const { userDepartmentOptions } = useDepartments();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user",
    department: "",
    phone: "",
    designation: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldMessages, setFieldMessages] = useState({});
  const [showPasswordRequirements, setShowPasswordRequirements] = useState(false);

  // Memoize role options based on user permissions
  const roleOptions = useMemo(() => {
    if (isSuperAdmin) {
      return [
        { value: "user", label: "User" },
        { value: "admin", label: "Admin" },
      ];
    }
    // Regular admin - role is always "user", don't show selection
    return [
      { value: "user", label: "User" },
    ];
  }, [isSuperAdmin]);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "user",
        department: "",
        phone: "",
        designation: "",
      });
      setErrors({});
      setShowPassword(false);
      setShowConfirmPassword(false);
      setFieldMessages({});
      setShowPasswordRequirements(false);
    }
  }, [isOpen]);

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
    } else if (name === 'password' || name === 'confirmPassword') {
      // Max 60 characters for passwords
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

    // Clear confirm password error when either password field changes
    if (name === 'password' || name === 'confirmPassword') {
      if (errors.confirmPassword) {
        setErrors((prev) => ({
          ...prev,
          confirmPassword: "",
        }));
      }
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

  // Password validation helper functions
  const getPasswordRequirements = useCallback((password) => {
    const requirements = [];
    if (!/[A-Z]/.test(password)) requirements.push("1 uppercase letter");
    if (!/[a-z]/.test(password)) requirements.push("1 lowercase letter");
    if (!/[0-9]/.test(password)) requirements.push("1 number");
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) requirements.push("1 special character");
    return requirements;
  }, []);

  const getPasswordMessage = useCallback((password) => {
    if (!password) return "";
    if (password.length < 8) {
      return "Password should be greater than 8 characters";
    }
    const requirements = getPasswordRequirements(password);
    if (requirements.length === 0) return "";
    return `Enter ${requirements.join(", ")}`;
  }, [getPasswordRequirements]);

  const handlePasswordFocus = useCallback(() => {
    setShowPasswordRequirements(true);
    // Clear error when field is focused
    if (errors.password) {
      setErrors((prev) => ({
        ...prev,
        password: "",
      }));
    }
  }, [errors.password]);

  const handlePasswordBlur = useCallback(() => {
    setShowPasswordRequirements(false);
    // Validate on blur - show error if password is invalid
    if (!formData.password) {
      setErrors((prev) => ({
        ...prev,
        password: "Please enter your password.",
      }));
    } else if (formData.password.length < 8) {
      setErrors((prev) => ({
        ...prev,
        password: "Password should be greater than 8 characters.",
      }));
    } else if (getPasswordRequirements(formData.password).length > 0) {
      setErrors((prev) => ({
        ...prev,
        password: getPasswordMessage(formData.password),
      }));
    }
  }, [formData.password, getPasswordRequirements, getPasswordMessage]);

  const togglePasswordVisibility = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const toggleConfirmPasswordVisibility = useCallback(() => {
    setShowConfirmPassword((prev) => !prev);
  }, []);

  const getAllPasswordRequirements = useCallback(() => {
    return [
      "Password should be greater than 8 characters",
      "Enter 1 uppercase letter",
      "Enter 1 lowercase letter", 
      "Enter 1 number",
      "Enter 1 special character"
    ];
  }, []);

  const getSatisfiedRequirements = useCallback((password) => {
    const satisfied = [];
    if (password && password.length >= 8) {
      satisfied.push("Password should be greater than 8 characters");
    }
    if (/[A-Z]/.test(password)) {
      satisfied.push("Enter 1 uppercase letter");
    }
    if (/[a-z]/.test(password)) {
      satisfied.push("Enter 1 lowercase letter");
    }
    if (/[0-9]/.test(password)) {
      satisfied.push("Enter 1 number");
    }
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      satisfied.push("Enter 1 special character");
    }
    return satisfied;
  }, []);

  const isFormValid = useMemo(() => {
    // Check required fields
    const hasRequiredFields =
      formData.name.trim() &&
      formData.email.trim() &&
      formData.password &&
      formData.confirmPassword;

    // Check for validation errors
    const hasErrors = Object.keys(errors).length > 0;

    // Additional real-time validation for password match
    const passwordMismatch = formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword;
    
    // Check if all required fields are valid
    const isEmailValid = formData.email.trim() && /\S+@\S+\.\S+/.test(formData.email);
    const isNameValid = formData.name.trim() && formData.name.trim().length >= 2;
    const isPasswordValid = formData.password && formData.password.length >= 8 && getPasswordRequirements(formData.password).length === 0;
    const isConfirmPasswordValid = formData.confirmPassword && formData.password === formData.confirmPassword;
    const isRoleValid = isSuperAdmin ? formData.role : true; // Only validate role if superAdmin
    const isDepartmentValid = formData.department.trim();
    const isDesignationValid = formData.designation.trim();

    return !hasErrors && 
           !passwordMismatch && 
           hasRequiredFields && 
           isEmailValid && 
           isNameValid && 
           isPasswordValid && 
           isConfirmPasswordValid && 
           isRoleValid && 
           isDepartmentValid && 
           isDesignationValid;
  }, [formData, errors, isSuperAdmin, getPasswordRequirements]);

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

    if (!formData.password) {
      newErrors.password = "Please enter your password.";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password should be greater than 8 characters.";
    } else if (getPasswordRequirements(formData.password).length > 0) {
      newErrors.password = getPasswordMessage(formData.password);
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    // Only validate role if superAdmin (role field is visible)
    if (isSuperAdmin && !formData.role) {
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
  }, [formData, isSuperAdmin, getPasswordRequirements, getPasswordMessage]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const submitData = { ...formData };
      delete submitData.confirmPassword;

      await onSubmit(submitData);
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  }, [formData, validateForm, onSubmit]);

  const handleClose = useCallback(() => {
    setFormData({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "user",
      department: "",
      phone: "",
      designation: "",
    });
    setErrors({});
    setFieldMessages({});
    setShowPasswordRequirements(false);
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
                    Add New User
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

                    {/* Password */}
                    <div>
                      <label
                        htmlFor="password"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Password *
                      </label>
                      <div className="relative mt-1">
                        <input
                          type={showPassword ? "text" : "password"}
                          id="password"
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          onFocus={handlePasswordFocus}
                          onBlur={handlePasswordBlur}
                          maxLength={60}
                          className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm pr-10 ${
                            errors.password ? "border-red-300" : ""
                          }`}
                          placeholder="Enter password"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          onClick={togglePasswordVisibility}
                        >
                          {showPassword ? (
                            <EyeIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                          ) : (
                            <EyeSlashIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                          )}
                        </button>
                      </div>
                      {errors.password && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.password}
                        </p>
                      )}
                      {showPasswordRequirements && (
                        <div className="mt-2 space-y-1">
                          {getAllPasswordRequirements().map((requirement, index) => {
                            const satisfied = getSatisfiedRequirements(formData.password).includes(requirement);
                            return (
                              <div key={index} className={`text-sm flex items-center ${
                                satisfied ? 'text-green-600' : 'text-gray-500'
                              }`}>
                                <span className={`mr-2 ${satisfied ? 'text-green-500' : 'text-gray-400'}`}>
                                  {satisfied ? '✓' : '○'}
                                </span>
                                {requirement}
                              </div>
                            );
                          })}
                        </div>
                      )}
                      {fieldMessages.password && (
                        <p className="mt-1 text-sm text-red-600">
                          {fieldMessages.password}
                        </p>
                      )}
                    </div>

                    {/* Confirm Password */}
                    <div>
                      <label
                        htmlFor="confirmPassword"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Confirm Password *
                      </label>
                      <div className="relative mt-1">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          id="confirmPassword"
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                        onFocus={() => {
                          // Clear error when field is focused
                          if (errors.confirmPassword) {
                            setErrors((prev) => ({
                              ...prev,
                              confirmPassword: "",
                            }));
                          }
                        }}
                        onBlur={() => {
                          // Validate on blur - show error if passwords don't match
                          if (!formData.confirmPassword) {
                            setErrors((prev) => ({
                              ...prev,
                              confirmPassword: "Please confirm your password.",
                            }));
                          } else if (formData.password !== formData.confirmPassword) {
                            setErrors((prev) => ({
                              ...prev,
                              confirmPassword: "Passwords do not match.",
                            }));
                          }
                        }}
                          maxLength={60}
                          className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm pr-10 ${
                            errors.confirmPassword ? "border-red-300" : 
                            (formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword) ? "border-red-300" : ""
                          }`}
                          placeholder="Confirm password"
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          onClick={toggleConfirmPasswordVisibility}
                        >
                          {showConfirmPassword ? (
                            <EyeIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                          ) : (
                            <EyeSlashIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                          )}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.confirmPassword}
                        </p>
                      )}
                      {!errors.confirmPassword && formData.confirmPassword && getPasswordMessage(formData.confirmPassword) && (
                        <p className="mt-1 text-sm text-blue-600">
                          {getPasswordMessage(formData.confirmPassword)}
                        </p>
                      )}
                      {!errors.confirmPassword && formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword && (
                        <p className="mt-1 text-sm text-red-600">
                          Passwords do not match
                        </p>
                      )}
                      {fieldMessages.confirmPassword && (
                        <p className="mt-1 text-sm text-red-600">
                          {fieldMessages.confirmPassword}
                        </p>
                      )}
                    </div>

                    {/* Role - Only shown for Super Admin */}
                    {isSuperAdmin && (
                      <div>
                        <label
                          htmlFor="role"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Role *
                        </label>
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
                        {errors.role && (
                          <p className="mt-1 text-sm text-red-600">
                            {errors.role}
                          </p>
                        )}
                      </div>
                    )}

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
                        {isLoading ? "Creating..." : "Create User"}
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
