"use client";
import { createContext, useContext, useReducer, useEffect } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { authAPI } from "../utils/api";
import toast from "react-hot-toast";

// Initial state
const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

// Action types
const AUTH_ACTIONS = {
  LOGIN_START: "LOGIN_START",
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGIN_FAILURE: "LOGIN_FAILURE",
  REGISTER_START: "REGISTER_START",
  REGISTER_SUCCESS: "REGISTER_SUCCESS",
  REGISTER_FAILURE: "REGISTER_FAILURE",
  LOGOUT: "LOGOUT",
  LOAD_USER: "LOAD_USER",
  UPDATE_PROFILE: "UPDATE_PROFILE",
  SET_LOADING: "SET_LOADING",
  CLEAR_ERROR: "CLEAR_ERROR",
};

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.LOGIN_START:
    case AUTH_ACTIONS.REGISTER_START:
      return {
        ...state,
        isLoading: true,
        error: null,
      };

    case AUTH_ACTIONS.LOGIN_SUCCESS:
    case AUTH_ACTIONS.REGISTER_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };

    case AUTH_ACTIONS.LOGIN_FAILURE:
    case AUTH_ACTIONS.REGISTER_FAILURE:
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };

    case AUTH_ACTIONS.LOGOUT:
      return {
        ...initialState,
        isLoading: false,
      };

    case AUTH_ACTIONS.LOAD_USER:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };

    case AUTH_ACTIONS.UPDATE_PROFILE:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };

    case AUTH_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null,
      };

    default:
      return state;
  }
};

// Create context
const AuthContext = createContext();

// Provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const router = useRouter();

  // Load user from cookies on mount
  useEffect(() => {
    const loadUser = async () => {
      const token = Cookies.get("token");
      const userData = Cookies.get("user");

      console.log("🔐 AuthContext Debug:", {
        hasToken: !!token,
        hasUserData: !!userData,
        tokenLength: token?.length
      });

      if (token && userData) {
        try {
          const user = JSON.parse(userData);
          console.log("✅ User loaded from cookies:", user.name);
          dispatch({ type: AUTH_ACTIONS.LOAD_USER, payload: user });
        } catch (error) {
          console.error("Error parsing user data:", error);
          Cookies.remove("token");
          Cookies.remove("user");
          dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
        }
      } else {
        console.log("❌ No token or user data found in cookies");
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
      }
    };

    loadUser();
  }, []);

  // Login function
  const login = async (credentials) => {
    try {
      dispatch({ type: AUTH_ACTIONS.LOGIN_START });

      const response = await authAPI.login(credentials);
      const { token, user } = response.data;

      // Store in cookies
      Cookies.set("token", token, { expires: 7 }); // 7 days
      Cookies.set("user", JSON.stringify(user), { expires: 7 });

      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: { token, user },
      });

      toast.success("Login successful!");
      router.push("/dashboard");
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Login failed";
      dispatch({
        type: AUTH_ACTIONS.LOGIN_FAILURE,
        payload: errorMessage,
      });
      toast.error(errorMessage);
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.REGISTER_START });

      const response = await authAPI.register(userData);
      const { token, user } = response.data;

      // Store in cookies
      Cookies.set("token", token, { expires: 7 });
      Cookies.set("user", JSON.stringify(user), { expires: 7 });

      dispatch({
        type: AUTH_ACTIONS.REGISTER_SUCCESS,
        payload: { token, user },
      });

      toast.success("Registration successful!");
      router.push("/dashboard");
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Registration failed";
      dispatch({
        type: AUTH_ACTIONS.REGISTER_FAILURE,
        payload: errorMessage,
      });
      toast.error(errorMessage);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Clear cookies
      Cookies.remove("token");
      Cookies.remove("user");

      dispatch({ type: AUTH_ACTIONS.LOGOUT });
      toast.success("Logged out successfully");
      router.push("/auth/login");
    }
  };

  // Update profile function
  const updateProfile = async (profileData) => {
    try {
      const response = await authAPI.updateProfile(profileData);
      const updatedUser = response.data.data.user;

      // Update cookies
      Cookies.set("user", JSON.stringify(updatedUser), { expires: 7 });

      dispatch({
        type: AUTH_ACTIONS.UPDATE_PROFILE,
        payload: updatedUser,
      });

      toast.success("Profile updated successfully!");
      return updatedUser;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Profile update failed";
      toast.error(errorMessage);
      throw error;
    }
  };

  // Change password function
  const changePassword = async (passwordData) => {
    try {
      await authAPI.changePassword(passwordData);
      toast.success("Password changed successfully!");
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Password change failed";
      toast.error(errorMessage);
      throw error;
    }
  };

  // Clear error function
  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  // Permission mapping for roles
  const rolePermissions = {
    admin: [
      "create_project",
      "edit_project",
      "delete_project",
      "create_task",
      "edit_task",
      "delete_task",
      "create_team",
      "edit_team",
      "delete_team",
      "manage_users",
      "create_user",
      "edit_user",
      "delete_user",
      "view_analytics",
    ],
    superAdmin: [
      "create_project",
      "edit_project",
      "delete_project",
      "create_task",
      "edit_task",
      "delete_task",
      "create_team",
      "edit_team",
      "delete_team",
      "manage_users",
      "create_user",
      "edit_user",
      "delete_user",
      "view_analytics",
      "promote_to_admin", // Only superAdmin can do this
    ],
    user: [
      "create_project",
      "edit_project",
      "create_task",
      "edit_task",
      "create_team",
      "edit_team",
    ],
  };

  // Check if user has permission
  const hasPermission = (requiredPermission) => {
    if (!state.user) return false;

    const userRole = state.user.role;
    
    // Special handling for admin permission check - superAdmin should also pass
    if (requiredPermission === "admin") {
      return userRole === "admin" || userRole === "superAdmin";
    }
    
    // If requiredPermission is a role name (superAdmin, user, project_manager, team_lead), check role directly
    if (["superAdmin", "user", "project_manager", "team_lead"].includes(requiredPermission)) {
      return userRole === requiredPermission;
    }
    
    // Otherwise, check if user's role has the required permission
    const userPermissions = rolePermissions[userRole] || [];
    return userPermissions.includes(requiredPermission);
  };

  // Check if user is admin or superAdmin
  const isAdmin = () => {
    if (!state.user) return false;
    return state.user.role === "admin" || state.user.role === "superAdmin";
  };

  // Check if user is manager or above
  const isManager = () => {
    if (!state.user) return false;
    return ["admin", "superAdmin", "project_manager"].includes(state.user.role);
  };

  // Check if user is team lead or above
  const isTeamLead = () => {
    if (!state.user) return false;
    return ["admin", "superAdmin", "project_manager", "team_lead"].includes(state.user.role);
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    clearError,
    hasPermission,
    isAdmin,
    isManager,
    isTeamLead,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
