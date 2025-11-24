import { useState, useEffect } from "react";
import { useMutation, useQueryClient, useQuery } from "react-query";
import { api } from "../../utils/api";
import FilterSelect from "../UI/FilterSelect";
import toast from "react-hot-toast";
import { validateName, validateEmail, validateDesignation, processInputValue } from "../../utils/validationHelpers";

export default function ProfileTab() {
  const queryClient = useQueryClient();
  const [isEditMode, setIsEditMode] = useState(false);
  const [errors, setErrors] = useState({});
  const [fieldMessages, setFieldMessages] = useState({});

  // Fetch user profile data
  const { data: profileData, isLoading: profileLoading } = useQuery(
    "profile",
    () => api.getProfile(),
    {
      staleTime: 5 * 60 * 1000,
      cacheTime: 10 * 60 * 1000,
    }
  );

  // Fetch departments data
  const { data: departmentsData, isLoading: departmentsLoading } = useQuery(
    "departments",
    () => api.getDepartments({ isActive: true }),
    {
      staleTime: 10 * 60 * 1000,
      cacheTime: 30 * 60 * 1000,
    }
  );

  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    phone: "",
    department: "",
    designation: "",
  });

  // Update profile form when profile data is loaded
  useEffect(() => {
    if (profileData?.data?.user) {
      const userData = profileData.data.user;
      setProfileForm({
        name: userData.name || "",
        email: userData.email || "",
        phone: userData.phone || "",
        department: userData.department || "",
        designation: userData.designation || "",
      });
    }
  }, [profileData]);

  const updateProfileMutation = useMutation(api.updateProfile, {
    onSuccess: () => {
      queryClient.invalidateQueries("profile");
      toast.success("Profile updated successfully");
      setIsEditMode(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update profile");
    },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    const processedValue = processInputValue(name, value);
    
    setProfileForm((prev) => ({ ...prev, [name]: processedValue }));
    
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    
    if (!processedValue || processedValue.trim() === "") {
      const messages = {
        name: "Please enter the full name.",
        email: "Please enter the email.",
        designation: "Please enter the designation.",
        phone: "Please enter the phone number.",
      };
      
      if (messages[name]) {
        setFieldMessages((prev) => ({ ...prev, [name]: messages[name] }));
      }
    } else {
      if (fieldMessages[name]) {
        setFieldMessages((prev) => ({ ...prev, [name]: "" }));
      }
    }
  };

  const handleFieldFocus = (fieldName) => {
    if (errors[fieldName]) {
      setErrors((prev) => ({ ...prev, [fieldName]: "" }));
    }
  };

  const handleFieldBlur = (fieldName) => {
    if (fieldName === "name") {
      const error = validateName(profileForm.name);
      if (error) setErrors((prev) => ({ ...prev, name: error }));
    } else if (fieldName === "email") {
      const error = validateEmail(profileForm.email);
      if (error) setErrors((prev) => ({ ...prev, email: error }));
    } else if (fieldName === "designation") {
      const error = validateDesignation(profileForm.designation);
      if (error) setErrors((prev) => ({ ...prev, designation: error }));
    }
  };

  const validateProfileForm = () => {
    const newErrors = {};
    
    const nameError = validateName(profileForm.name);
    if (nameError) newErrors.name = nameError;

    const emailError = validateEmail(profileForm.email);
    if (emailError) newErrors.email = emailError;

    if (!profileForm.department.trim()) {
      newErrors.department = "Department is required.";
    }

    const designationError = validateDesignation(profileForm.designation);
    if (designationError) newErrors.designation = designationError;
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateProfileForm()) return;
    
    try {
      await updateProfileMutation.mutateAsync(profileForm);
    } catch (e) {
      // Error handled by mutation
    }
  };

  const handleEditProfile = () => {
    setIsEditMode(true);
    setErrors({});
    setFieldMessages({});
  };

  const handleCancelEdit = () => {
    if (profileData?.data?.user) {
      const userData = profileData.data.user;
      setProfileForm({
        name: userData.name || "",
        email: userData.email || "",
        phone: userData.phone || "",
        department: userData.department || "",
        designation: userData.designation || "",
      });
    }
    setIsEditMode(false);
    setErrors({});
    setFieldMessages({});
  };

  if (profileLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading profile...</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-medium text-gray-900">Profile Information</h2>
        {!isEditMode && (
          <button
            type="button"
            onClick={handleEditProfile}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Edit Profile
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input
              type="text"
              name="name"
              value={profileForm.name}
              onChange={handleChange}
              onFocus={() => handleFieldFocus("name")}
              onBlur={() => handleFieldBlur("name")}
              maxLength={50}
              disabled={!isEditMode}
              className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.name ? "border-red-300" : "border-gray-300"
              } ${!isEditMode ? "bg-gray-50 cursor-not-allowed" : ""}`}
              placeholder="Enter your full name"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            {fieldMessages.name && <p className="text-red-500 text-xs mt-1">{fieldMessages.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
            <input
              type="email"
              name="email"
              value={profileForm.email}
              onChange={handleChange}
              onFocus={() => handleFieldFocus("email")}
              onBlur={() => handleFieldBlur("email")}
              maxLength={60}
              disabled={true}
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 cursor-not-allowed"
              placeholder="Enter your email"
              readOnly
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            {fieldMessages.email && <p className="text-red-500 text-xs mt-1">{fieldMessages.email}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={profileForm.phone}
              onChange={handleChange}
              onFocus={() => handleFieldFocus("phone")}
              onBlur={() => handleFieldBlur("phone")}
              maxLength={15}
              disabled={!isEditMode}
              className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                !isEditMode ? "bg-gray-50 cursor-not-allowed" : ""
              }`}
              placeholder="Enter your phone number"
            />
            {fieldMessages.phone && <p className="text-red-500 text-xs mt-1">{fieldMessages.phone}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
            <FilterSelect
              name="department"
              value={profileForm.department}
              onChange={handleChange}
              options={[
                { value: "", label: "Select Department" },
                ...(departmentsData?.data?.departments?.map((dept) => ({
                  value: dept.name,
                  label: dept.displayName,
                })) || []),
              ]}
              placeholder="Select Department"
              disabled={departmentsLoading || !isEditMode}
              error={!!errors.department}
            />
            {errors.department && <p className="text-red-500 text-xs mt-1">{errors.department}</p>}
            {departmentsLoading && <p className="text-gray-500 text-xs mt-1">Loading departments...</p>}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
            <input
              type="text"
              name="designation"
              value={profileForm.designation}
              onChange={handleChange}
              onFocus={() => handleFieldFocus("designation")}
              onBlur={() => handleFieldBlur("designation")}
              maxLength={60}
              disabled={!isEditMode}
              className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.designation ? "border-red-300" : "border-gray-300"
              } ${!isEditMode ? "bg-gray-50 cursor-not-allowed" : ""}`}
              placeholder="Enter your job title"
            />
            {errors.designation && <p className="text-red-500 text-xs mt-1">{errors.designation}</p>}
            {fieldMessages.designation && <p className="text-red-500 text-xs mt-1">{fieldMessages.designation}</p>}
          </div>
        </div>

        {isEditMode && (
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={updateProfileMutation.isLoading}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateProfileMutation.isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {updateProfileMutation.isLoading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

