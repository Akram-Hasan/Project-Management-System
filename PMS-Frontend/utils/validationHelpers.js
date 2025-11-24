/**
 * Shared validation helper functions
 * Used across forms to maintain consistency
 */

// Password validation requirements
export const PASSWORD_REQUIREMENTS = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumber: true,
  requireSpecial: true,
  maxLength: 60,
};

// Validation rules
export const VALIDATION_RULES = {
  name: {
    maxLength: 50,
    minLength: 2,
    pattern: /^[A-Za-z\s.]+$/,
  },
  email: {
    maxLength: 60,
    pattern: /\S+@\S+\.\S+/,
  },
  designation: {
    maxLength: 60,
    minLength: 2,
  },
  phone: {
    maxLength: 15,
    pattern: /^[1-9]\d*$/,
  },
  departmentDisplayName: {
    maxLength: 100,
    minLength: 1,
  },
  departmentDescription: {
    maxLength: 2000,
  },
  projectName: {
    maxLength: 100,
    minLength: 2,
  },
};

/**
 * Validates a name field
 */
export const validateName = (name) => {
  if (!name || !name.trim()) {
    return "Please enter the name.";
  }
  if (name.trim().length < VALIDATION_RULES.name.minLength) {
    return `Name must be at least ${VALIDATION_RULES.name.minLength} characters.`;
  }
  if (name.trim().length > VALIDATION_RULES.name.maxLength) {
    return `Name cannot exceed ${VALIDATION_RULES.name.maxLength} characters.`;
  }
  if (!VALIDATION_RULES.name.pattern.test(name)) {
    return "Name can only contain letters, spaces, and dots.";
  }
  return "";
};

/**
 * Validates an email field
 */
export const validateEmail = (email) => {
  if (!email || !email.trim()) {
    return "Please enter your email.";
  }
  if (email.trim().length > VALIDATION_RULES.email.maxLength) {
    return `Email cannot exceed ${VALIDATION_RULES.email.maxLength} characters.`;
  }
  if (!VALIDATION_RULES.email.pattern.test(email)) {
    return "Please enter a valid email address.";
  }
  return "";
};

/**
 * Validates a designation field
 */
export const validateDesignation = (designation) => {
  if (!designation || !designation.trim()) {
    return "Designation is required.";
  }
  if (designation.trim().length < VALIDATION_RULES.designation.minLength) {
    return `Designation must be at least ${VALIDATION_RULES.designation.minLength} characters.`;
  }
  if (designation.trim().length > VALIDATION_RULES.designation.maxLength) {
    return `Designation cannot exceed ${VALIDATION_RULES.designation.maxLength} characters.`;
  }
  return "";
};

/**
 * Validates a phone field (optional)
 */
export const validatePhone = (phone) => {
  // Phone is optional
  if (!phone || !phone.trim()) {
    return "";
  }
  if (phone.length > VALIDATION_RULES.phone.maxLength) {
    return `Phone number cannot exceed ${VALIDATION_RULES.phone.maxLength} characters.`;
  }
  if (phone && !VALIDATION_RULES.phone.pattern.test(phone)) {
    return "Phone number can only contain digits (cannot start with 0).";
  }
  return "";
};

/**
 * Processes input value based on field type
 */
export const processInputValue = (name, value) => {
  if (name === "name") {
    return value.replace(/[^A-Za-z\s.]/g, "").slice(0, VALIDATION_RULES.name.maxLength);
  }
  if (name === "email") {
    return value.slice(0, VALIDATION_RULES.email.maxLength);
  }
  if (name === "password" || name === "confirmPassword") {
    return value.slice(0, PASSWORD_REQUIREMENTS.maxLength);
  }
  if (name === "designation") {
    return value.slice(0, VALIDATION_RULES.designation.maxLength);
  }
  if (name === "phone") {
    let processed = value.replace(/[^0-9]/g, "");
    if (processed.startsWith("0")) {
      processed = processed.slice(1);
    }
    return processed.slice(0, VALIDATION_RULES.phone.maxLength);
  }
  if (name === "displayName") {
    return value.slice(0, VALIDATION_RULES.departmentDisplayName.maxLength);
  }
  if (name === "description") {
    return value.slice(0, VALIDATION_RULES.departmentDescription.maxLength);
  }
  return value;
};

/**
 * Gets password requirements that are missing
 */
export const getPasswordRequirements = (password) => {
  const requirements = [];
  if (!/[A-Z]/.test(password)) requirements.push("1 uppercase letter");
  if (!/[a-z]/.test(password)) requirements.push("1 lowercase letter");
  if (!/[0-9]/.test(password)) requirements.push("1 number");
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password))
    requirements.push("1 special character");
  return requirements;
};

/**
 * Gets all password requirements
 */
export const getAllPasswordRequirements = () => {
  return [
    "Password should be greater than 8 characters",
    "Enter 1 uppercase letter",
    "Enter 1 lowercase letter",
    "Enter 1 number",
    "Enter 1 special character",
  ];
};

/**
 * Gets satisfied password requirements
 */
export const getSatisfiedRequirements = (password) => {
  const satisfied = [];
  if (password && password.length >= PASSWORD_REQUIREMENTS.minLength) {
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
};

/**
 * Validates password field
 */
export const validatePassword = (password) => {
  if (!password || !password.trim()) {
    return "Please enter your password.";
  }
  if (password.length < PASSWORD_REQUIREMENTS.minLength) {
    return `Password should be at least ${PASSWORD_REQUIREMENTS.minLength} characters.`;
  }
  if (password.length > PASSWORD_REQUIREMENTS.maxLength) {
    return `Password cannot exceed ${PASSWORD_REQUIREMENTS.maxLength} characters.`;
  }
  const missingRequirements = getPasswordRequirements(password);
  if (missingRequirements.length > 0) {
    return `Enter ${missingRequirements.join(", ")}`;
  }
  return "";
};

/**
 * Validates confirm password field
 */
export const validateConfirmPassword = (password, confirmPassword) => {
  if (!confirmPassword || !confirmPassword.trim()) {
    return "Please confirm your password.";
  }
  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }
  return "";
};

/**
 * Gets password validation message for display
 */
export const getPasswordMessage = (password) => {
  if (!password) return "";
  if (password.length < PASSWORD_REQUIREMENTS.minLength) {
    return "Password should be greater than 8 characters";
  }
  const requirements = getPasswordRequirements(password);
  if (requirements.length === 0) return "";
  return `Enter ${requirements.join(", ")}`;
};

/**
 * Validates department display name
 */
export const validateDepartmentDisplayName = (displayName) => {
  if (!displayName || !displayName.trim()) {
    return "Please enter the name of the department.";
  }
  if (displayName.trim().length > VALIDATION_RULES.departmentDisplayName.maxLength) {
    return `Department name cannot exceed ${VALIDATION_RULES.departmentDisplayName.maxLength} characters.`;
  }
  return "";
};

/**
 * Validates department description
 */
export const validateDepartmentDescription = (description) => {
  if (description && description.length > VALIDATION_RULES.departmentDescription.maxLength) {
    return `Description cannot exceed ${VALIDATION_RULES.departmentDescription.maxLength} characters.`;
  }
  return "";
};

/**
 * Universal validateField function for compatibility with useFormValidation hook
 * @param {string} fieldName - Name of the field to validate
 * @param {any} value - Value to validate
 * @param {object} formData - Optional form data for cross-field validation
 * @returns {string} - Error message or empty string
 */
export const validateField = (fieldName, value, formData = {}) => {
  switch (fieldName) {
    case 'email':
      return validateEmail(value);
    case 'password':
      return validatePassword(value);
    case 'confirmPassword':
      if (!value) return "Please confirm your password.";
      if (formData.password && value !== formData.password) return "Passwords do not match.";
      return "";
    case 'name':
      return validateName(value);
    case 'phone':
      return validatePhone(value);
    case 'designation':
      return validateDesignation(value);
    case 'role':
      if (!value) return "Role is required.";
      if (!["admin", "user"].includes(value)) return "Please select a valid role.";
      return "";
    case 'department':
      if (!value || !value.trim()) return "Department is required.";
      return "";
    default:
      return '';
  }
};
