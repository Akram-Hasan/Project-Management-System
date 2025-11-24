import { useState, useEffect } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import {
  validateDepartmentDisplayName,
  validateDepartmentDescription,
  processInputValue,
} from "../../utils/validationHelpers";

export default function DepartmentModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  mode = "create", // 'create' or 'edit'
  department = null, // For edit mode
}) {
  const [form, setForm] = useState({
    displayName: "",
    description: "",
  });
  const [errors, setErrors] = useState({});

  // Reset form when modal opens/closes or department changes
  useEffect(() => {
    if (isOpen) {
      if (mode === "edit" && department) {
        setForm({
          displayName: department.displayName || "",
          description: department.description || "",
        });
      } else {
        setForm({
          displayName: "",
          description: "",
        });
      }
      setErrors({});
    }
  }, [isOpen, mode, department]);

  const handleInputChange = (field, value) => {
    const processedValue = processInputValue(field, value);
    setForm((prev) => ({ ...prev, [field]: processedValue }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleFieldFocus = (field) => {
    // Clear error when field is focused
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleFieldBlur = (field) => {
    // Validate on blur
    if (field === "displayName") {
      const error = validateDepartmentDisplayName(form.displayName);
      if (error) {
        setErrors((prev) => ({ ...prev, displayName: error }));
      } else {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.displayName;
          return newErrors;
        });
      }
    } else if (field === "description") {
      const error = validateDepartmentDescription(form.description);
      if (error) {
        setErrors((prev) => ({ ...prev, description: error }));
      } else {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.description;
          return newErrors;
        });
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const displayNameError = validateDepartmentDisplayName(form.displayName);
    const descriptionError = validateDepartmentDescription(form.description);

    if (displayNameError) newErrors.displayName = displayNameError;
    if (descriptionError) newErrors.description = descriptionError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      displayName: form.displayName.trim(),
      description: form.description.trim(),
    };

    if (mode === "edit" && department) {
      onSubmit({ id: department._id, data: payload });
    } else {
      onSubmit(payload);
    }
  };

  const handleClose = () => {
    setForm({ displayName: "", description: "" });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md p-8 shadow-2xl mx-4">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-gray-900">
            {mode === "edit" ? "Edit Department" : "Create Department"}
          </h3>
          <button
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Display Name *
            </label>
            <input
              type="text"
              maxLength={100}
              value={form.displayName}
              onChange={(e) => handleInputChange("displayName", e.target.value)}
              onFocus={() => handleFieldFocus("displayName")}
              onBlur={() => handleFieldBlur("displayName")}
              className={`w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 focus:bg-white transition-colors ${
                errors.displayName ? "border-red-300" : "border-gray-200"
              }`}
              placeholder="Please enter department name"
            />
            {errors.displayName && (
              <p className="mt-1 text-sm text-red-600">{errors.displayName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              rows={3}
              maxLength={2000}
              value={form.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              onFocus={() => handleFieldFocus("description")}
              onBlur={() => handleFieldBlur("description")}
              className={`w-full border rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 focus:bg-white transition-colors resize-none ${
                errors.description ? "border-red-300" : "border-gray-200"
              }`}
              placeholder="Enter department description (optional)"
            />
            <div className="flex justify-between items-center mt-1">
              <div className="text-xs text-gray-500">
                {form.description.length}/2000 characters
              </div>
              {errors.description && (
                <p className="text-sm text-red-600">{errors.description}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-3 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !form.displayName.trim()}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-medium shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading
                ? mode === "edit"
                  ? "Updating..."
                  : "Creating..."
                : mode === "edit"
                ? "Update Department"
                : "Create Department"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

