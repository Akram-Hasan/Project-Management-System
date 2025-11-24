import { useQuery } from "react-query";
import { api } from "../utils/api";

export const useDepartments = () => {
  const { data, isLoading, error } = useQuery("departments", () =>
    api.getDepartments()
  );
  
  const departments = data?.data?.departments || [];
  
  // Transform departments into options format for select components
  const departmentOptions = [
    { value: "", label: "All Departments" },
    ...departments.map((dept) => ({
      value: dept.name,
      label: dept.displayName,
    })),
  ];

  // Department options for user forms (without "All Departments")
  const userDepartmentOptions = departments.map((dept) => ({
    value: dept.name,
    label: dept.displayName,
  }));

  return {
    departments,
    departmentOptions,
    userDepartmentOptions,
    isLoading,
    error,
  };
};
