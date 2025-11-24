"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      // Initialize socket connection
      const newSocket = io(
        process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000",
        {
          transports: ["websocket"],
          upgrade: false,
        }
      );

      newSocket.on("connect", () => {
        console.log("Socket connected:", newSocket.id);
        setIsConnected(true);
      });

      newSocket.on("disconnect", () => {
        console.log("Socket disconnected");
        setIsConnected(false);
      });

      newSocket.on("connect_error", (error) => {
        console.error("Socket connection error:", error);
        setIsConnected(false);
      });

      // Real-time event listeners
      newSocket.on("project-created", (data) => {
        toast.success(`New project created: ${data.project.name}`);
      });

      newSocket.on("project-updated", (data) => {
        toast.success(`Project updated: ${data.project.name}`);
      });

      newSocket.on("task-created", (data) => {
        toast.success(`New task created: ${data.task.title}`);
      });

      newSocket.on("task-updated", (data) => {
        toast.success(`Task updated: ${data.task.title}`);
      });

      newSocket.on("task-comment-added", (data) => {
        toast.success(`New comment added to task`);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
        setSocket(null);
        setIsConnected(false);
      };
    }
  }, [isAuthenticated, user]);

  // Join project room
  const joinProject = (projectId) => {
    if (socket && projectId) {
      socket.emit("join-project", projectId);
    }
  };

  // Leave project room
  const leaveProject = (projectId) => {
    if (socket && projectId) {
      socket.emit("leave-project", projectId);
    }
  };

  // Emit task update
  const emitTaskUpdate = (taskData) => {
    if (socket) {
      socket.emit("task-updated", taskData);
    }
  };

  // Emit project update
  const emitProjectUpdate = (projectData) => {
    if (socket) {
      socket.emit("project-updated", projectData);
    }
  };

  const value = {
    socket,
    isConnected,
    joinProject,
    leaveProject,
    emitTaskUpdate,
    emitProjectUpdate,
  };

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
};

export default SocketContext;
