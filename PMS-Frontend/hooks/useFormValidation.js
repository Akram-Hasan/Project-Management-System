import { useState } from 'react';
import { validateField } from '../utils/validationHelpers';

/**
 * Custom hook for form validation with improved UX
 * - Clears errors when fields are focused
 * - Only shows errors after user interaction (onBlur) or form submission
 * - Provides handlers for common form events
 * 
 * @param {Object} initialData - Initial form data
 * @param {Object} initialErrors - Initial error state
 * @returns {Object} Form validation state and handlers
 */
export const useFormValidation = (initialData = {}, initialErrors = {}) => {
  const [formData, setFormData] = useState(initialData);
  const [formErrors, setFormErrors] = useState(initialErrors);
  const [touchedFields, setTouchedFields] = useState({});

  /**
   * Handle input change - clears error when user starts typing
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  /**
   * Handle field focus - clears error message when field is focused
   */
  const handleFocus = (fieldName) => {
    if (formErrors[fieldName]) {
      setFormErrors(prev => ({ ...prev, [fieldName]: "" }));
    }
  };

  /**
   * Handle field blur - validates field and marks as touched
   */
  const handleBlur = (fieldName) => {
    setTouchedFields(prev => ({ ...prev, [fieldName]: true }));
    const error = validateField(fieldName, formData[fieldName], formData);
    setFormErrors(prev => ({ ...prev, [fieldName]: error }));
  };

  /**
   * Validate all fields and mark as touched
   * @param {Array} fieldNames - Array of field names to validate
   * @returns {boolean} - True if all fields are valid
   */
  const validateAllFields = (fieldNames) => {
    const newTouchedFields = {};
    const newErrors = {};
    let isValid = true;

    fieldNames.forEach(fieldName => {
      newTouchedFields[fieldName] = true;
      const error = validateField(fieldName, formData[fieldName], formData);
      newErrors[fieldName] = error;
      if (error) isValid = false;
    });

    setTouchedFields(prev => ({ ...prev, ...newTouchedFields }));
    setFormErrors(prev => ({ ...prev, ...newErrors }));
    
    return isValid;
  };

  /**
   * Check if a specific field is valid
   */
  const isFieldValid = (fieldName) => {
    return !validateField(fieldName, formData[fieldName], formData);
  };

  /**
   * Check if form is valid (all fields have values and no errors)
   */
  const isFormValid = (requiredFields = []) => {
    // Check if all required fields have values
    const hasAllValues = requiredFields.every(field => formData[field]);
    
    // Check if all fields are valid
    const allFieldsValid = Object.keys(formData).every(field => isFieldValid(field));
    
    return hasAllValues && allFieldsValid;
  };

  /**
   * Reset form to initial state
   */
  const resetForm = () => {
    setFormData(initialData);
    setFormErrors(initialErrors);
    setTouchedFields({});
  };

  /**
   * Update form data manually
   */
  const updateFormData = (newData) => {
    setFormData(prev => ({ ...prev, ...newData }));
  };

  /**
   * Set specific error for a field
   */
  const setFieldError = (fieldName, error) => {
    setFormErrors(prev => ({ ...prev, [fieldName]: error }));
  };

  /**
   * Clear specific error for a field
   */
  const clearFieldError = (fieldName) => {
    setFormErrors(prev => ({ ...prev, [fieldName]: "" }));
  };

  return {
    formData,
    formErrors,
    touchedFields,
    handleChange,
    handleFocus,
    handleBlur,
    validateAllFields,
    isFieldValid,
    isFormValid,
    resetForm,
    updateFormData,
    setFieldError,
    clearFieldError
  };
};
