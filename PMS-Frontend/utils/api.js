import axios from "axios";
import Cookies from "js-cookie";
import toast from "react-hot-toast";

// Create axios instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const { response } = error;

    if (response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      Cookies.remove("token");
      Cookies.remove("user");

      if (typeof window !== "undefined") {
        window.location.href = "/auth/login";
      }
    } else if (response?.status === 403) {
      toast.error(
        "Access denied. You don't have permission to perform this action."
      );
    } else if (response?.status === 404) {
      toast.error("Resource not found.");
    } else if (response?.status >= 500) {
      toast.error("Server error. Please try again later.");
    } else if (response?.data?.message) {
      toast.error(response.data.message);
    } else if (error.code === "ECONNABORTED") {
      toast.error("Request timeout. Please check your connection.");
    } else if (!response) {
      toast.error("Network error. Please check your connection.");
    }

    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (userData) => api.post("/auth/register", userData),
  getProfile: () => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/profile", data),
  changePassword: (data) => api.put("/auth/change-password", data),
  refreshToken: () => api.post("/auth/refresh-token"),
  logout: () => api.post("/auth/logout"),
};

export const usersAPI = {
  getUsers: (params) => api.get("/users", { params }),
  getUser: (id) => api.get(`/users/${id}`),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  deleteUser: (id) => api.delete(`/users/${id}`),
  searchUsers: (query) => api.get("/users/search", { params: { q: query } }),
  getUserStats: () => api.get("/users/stats/overview"),
};

export const projectsAPI = {
  getProjects: (params) => api.get("/projects", { params }),
  getProject: (id) => api.get(`/projects/${id}`),
  createProject: (data) => api.post("/projects", data),
  updateProject: (id, data) => api.put(`/projects/${id}`, data),
  deleteProject: (id) => api.delete(`/projects/${id}`),
  getProjectStats: (id) => api.get(`/projects/${id}/stats`),
  addProjectMember: (projectId, userId) =>
    api.post(`/projects/${projectId}/members`, { userId }),
  removeProjectMember: (projectId, userId) =>
    api.delete(`/projects/${projectId}/members/${userId}`),
};

export const tasksAPI = {
  getTasks: (params) => api.get("/tasks", { params }),
  getTask: (id) => api.get(`/tasks/${id}`),
  createTask: (data) => api.post("/tasks", data),
  updateTask: (id, data) => api.put(`/tasks/${id}`, data),
  deleteTask: (id) => api.delete(`/tasks/${id}`),
  addComment: (id, data) => api.post(`/tasks/${id}/comments`, data),
  addSubtask: (id, data) => api.post(`/tasks/${id}/subtasks`, data),
  toggleSubtask: (taskId, subtaskId) =>
    api.put(`/tasks/${taskId}/subtasks/${subtaskId}`),
};

export const teamsAPI = {
  getTeams: (params) => api.get("/teams", { params }),
  getTeam: (id) => api.get(`/teams/${id}`),
  createTeam: (data) => api.post("/teams", data),
  updateTeam: (id, data) => api.put(`/teams/${id}`, data),
  deleteTeam: (id) => api.delete(`/teams/${id}`),
  addMember: (id, data) => api.post(`/teams/${id}/members`, data),
  removeMember: (teamId, userId) =>
    api.delete(`/teams/${teamId}/members/${userId}`),
  getTeamStats: () => api.get("/teams/stats/overview"),
};

// Utility functions
export const handleApiError = (error) => {
  if (error.response?.data?.errors) {
    // Validation errors
    return error.response.data.errors.map((err) => err.message).join(", ");
  } else if (error.response?.data?.message) {
    return error.response.data.message;
  } else if (error.message) {
    return error.message;
  } else {
    return "An unexpected error occurred";
  }
};

export const formatApiResponse = (response) => {
  return {
    success: response.data.success,
    data: response.data.data,
    message: response.data.message,
  };
};

// File upload utility
export const uploadFile = async (file, endpoint) => {
  const formData = new FormData();
  formData.append("file", file);

  return api.post(endpoint, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

// Main API object with all methods
const mainAPI = {
  // Auth
  login: authAPI.login,
  register: authAPI.register,
  getProfile: authAPI.getProfile,
  updateProfile: authAPI.updateProfile,
  changePassword: authAPI.changePassword,
  refreshToken: authAPI.refreshToken,
  logout: authAPI.logout,

  // Users
  getUsers: usersAPI.getUsers,
  getUser: usersAPI.getUser,
  updateUser: usersAPI.updateUser,
  deleteUser: usersAPI.deleteUser,
  searchUsers: usersAPI.searchUsers,
  getUserStats: usersAPI.getUserStats,

  // Projects
  getProjects: projectsAPI.getProjects,
  getProject: projectsAPI.getProject,
  createProject: projectsAPI.createProject,
  updateProject: projectsAPI.updateProject,
  deleteProject: projectsAPI.deleteProject,
  getProjectStats: projectsAPI.getProjectStats,
  addProjectMember: projectsAPI.addProjectMember,
  removeProjectMember: projectsAPI.removeProjectMember,

  // Tasks
  getTasks: tasksAPI.getTasks,
  getTask: tasksAPI.getTask,
  createTask: tasksAPI.createTask,
  updateTask: tasksAPI.updateTask,
  deleteTask: tasksAPI.deleteTask,
  addComment: tasksAPI.addComment,
  addSubtask: tasksAPI.addSubtask,
  toggleSubtask: tasksAPI.toggleSubtask,

  // Teams
  getTeams: teamsAPI.getTeams,
  getTeam: teamsAPI.getTeam,
  createTeam: teamsAPI.createTeam,
  updateTeam: teamsAPI.updateTeam,
  deleteTeam: teamsAPI.deleteTeam,
  addMember: teamsAPI.addMember,
  removeMember: teamsAPI.removeMember,
  getTeamStats: teamsAPI.getTeamStats,
};

export { mainAPI as api };
export default mainAPI;
