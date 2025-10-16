import axios from "axios";
import Cookies from "js-cookie";
import toast from "react-hot-toast";

// Create axios instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  timeout: 10000,
  withCredentials: true,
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

// Project APIs
export const getProjects = async (filters = {}) => {
  try {
    const response = await api.get("/projects", { params: filters });
    return response.data;
  } catch (error) {
    throw error;
  }
};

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
  login: (credentials) => api.post("/auth/login", credentials).then(res => res.data),
  register: (userData) => api.post("/auth/register", userData).then(res => res.data),
  getProfile: () => api.get("/auth/me").then(res => res.data),
  updateProfile: (data) => api.put("/auth/profile", data).then(res => res.data),
  changePassword: (data) => api.put("/auth/change-password", data).then(res => res.data),
  refreshToken: () => api.post("/auth/refresh-token").then(res => res.data),
  logout: () => api.post("/auth/logout").then(res => res.data),
};

export const usersAPI = {
  getUsers: (params) => api.get("/users", { params }).then(res => res.data),
  getUser: (id) => api.get(`/users/${id}`).then(res => res.data),
  createUser: (data) => api.post("/users", data).then(res => res.data),
  updateUser: (id, data) => api.put(`/users/${id}`, data).then(res => res.data),
  deleteUser: (id) => api.delete(`/users/${id}`).then(res => res.data),
  searchUsers: (query) => api.get("/users/search", { params: { q: query } }).then(res => res.data),
  getUserStats: () => api.get("/users/stats/overview").then(res => res.data),
  getAvailableUsers: (params) => api.get("/users/available", { params }).then(res => res.data),
};

export const projectsAPI = {
  getProjects: (params) => api.get("/projects", { params }).then(res => res.data),
  getProjectsList: () => api.get("/projects/list").then(res => res.data),
  getProject: (id) => api.get(`/projects/${id}`).then(res => res.data),
  createProject: (data) => api.post("/projects", data).then(res => res.data),
  updateProject: (id, data) => api.put(`/projects/${id}`, data).then(res => res.data),
  deleteProject: (id) => api.delete(`/projects/${id}`).then(res => res.data),
  addProjectMember: (projectId, userId) =>
    api.post(`/projects/${projectId}/members`, { userId }).then(res => res.data),
  removeProjectMember: (projectId, userId) =>
    api.delete(`/projects/${projectId}/members/${userId}`).then(res => res.data),
};

export const tasksAPI = {
  getTasks: (params) => api.get("/tasks", { params }).then(res => res.data),
  getTask: (id) => api.get(`/tasks/${id}`).then(res => res.data),
  createTask: (data) => api.post("/tasks", data).then(res => res.data),
  updateTask: (id, data) => api.put(`/tasks/${id}`, data).then(res => res.data),
  deleteTask: (id) => api.delete(`/tasks/${id}`).then(res => res.data),
  addComment: (id, data) => api.post(`/tasks/${id}/comments`, data).then(res => res.data),
  addSubtask: (id, data) => api.post(`/tasks/${id}/subtasks`, data).then(res => res.data),
  toggleSubtask: (taskId, subtaskId) =>
    api.put(`/tasks/${taskId}/subtasks/${subtaskId}`).then(res => res.data),
};

export const teamsAPI = {
  getTeams: (params) => api.get("/teams", { params }).then(res => res.data),
  getTeam: (id) => api.get(`/teams/${id}`).then(res => res.data),
  createTeam: (data) => api.post("/teams", data).then(res => res.data),
  updateTeam: (id, data) => api.put(`/teams/${id}`, data).then(res => res.data),
  deleteTeam: (id) => api.delete(`/teams/${id}`).then(res => res.data),
  addMember: (id, data) => api.post(`/teams/${id}/members`, data).then(res => res.data),
  removeMember: (teamId, userId) =>
    api.delete(`/teams/${teamId}/members/${userId}`).then(res => res.data),
  getTeamStats: () => api.get("/teams/stats/overview").then(res => res.data),
};

export const dashboardAPI = {
  getDashboardStats: () => api.get("/dashboard/stats").then(res => res.data),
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
  createUser: usersAPI.createUser,
  updateUser: usersAPI.updateUser,
  deleteUser: usersAPI.deleteUser,
  searchUsers: usersAPI.searchUsers,
  getUserStats: usersAPI.getUserStats,
  getAvailableUsers: usersAPI.getAvailableUsers,

  // Projects
  getProjects: projectsAPI.getProjects,
  getProjectsList: projectsAPI.getProjectsList,
  getProject: projectsAPI.getProject,
  createProject: projectsAPI.createProject,
  updateProject: projectsAPI.updateProject,
  deleteProject: projectsAPI.deleteProject,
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

  // Dashboard
  getDashboardStats: dashboardAPI.getDashboardStats,
};

export { mainAPI as api };
export default mainAPI;
