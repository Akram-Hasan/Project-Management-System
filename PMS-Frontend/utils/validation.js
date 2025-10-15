export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) return "Email is required";
  if (!emailRegex.test(email)) return "Please enter a valid email address";
  return "";
};

export const validatePassword = (password) => {
  if (!password) return "Password is required";
  if (password.length < 6) return "Password must be at least 6 characters";
  if (!/(?=.*[a-z])/.test(password)) return "Password must include at least one lowercase letter";
  if (!/(?=.*[A-Z])/.test(password)) return "Password must include at least one uppercase letter";
  if (!/(?=.*\d)/.test(password)) return "Password must include at least one number";
  return "";
};

export const validateName = (name) => {
  if (!name) return "Name is required";
  if (name.length < 2) return "Name must be at least 2 characters";
  if (name.length > 50) return "Name must be less than 50 characters";
  return "";
};

export const validatePhone = (phone) => {
  if (!phone) return ""; // Phone is optional
  const phoneRegex = /^\+?[0-9]{10,15}$/;
  if (!phoneRegex.test(phone)) return "Please enter a valid phone number";
  return "";
};

export const validateDesignation = (designation) => {
  if (!designation) return ""; // Designation is optional
  if (designation.length < 2) return "Designation must be at least 2 characters";
  if (designation.length > 50) return "Designation must be less than 50 characters";
  return "";
};

export const validateRole = (role) => {
  const validRoles = ["admin", "project_manager", "team_lead", "developer", "designer", "tester"];
  if (!role) return "Role is required";
  if (!validRoles.includes(role)) return "Please select a valid role";
  return "";
};

export const validateDepartment = (department) => {
  const validDepartments = ["development", "design", "testing", "management", "hr", "marketing"];
  if (!department) return "Department is required";
  if (!validDepartments.includes(department)) return "Please select a valid department";
  return "";
};

export const validateField = (fieldName, value, formData = {}) => {
  switch (fieldName) {
    case 'email':
      return validateEmail(value);
    case 'password':
      return validatePassword(value);
    case 'confirmPassword':
      if (!value) return "Please confirm your password";
      if (value !== formData.password) return "Passwords do not match";
      return "";
    case 'name':
      return validateName(value);
    case 'phone':
      return validatePhone(value);
    case 'designation':
      return validateDesignation(value);
    case 'role':
      return validateRole(value);
    case 'department':
      return validateDepartment(value);
    default:
      return '';
  }
};