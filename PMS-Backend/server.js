const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const socketIo = require("socket.io");
const { seedDefaultAdmin } = require("./scripts/seedAdmin");
const { seedDefaultDepartments } = require("./scripts/seedDepartments");

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const projectRoutes = require("./routes/projects");
const projectHistoryRoutes = require("./routes/projectHistory");
const taskRoutes = require("./routes/tasks");
const taskHistoryRoutes = require("./routes/taskHistory");
const teamRoutes = require("./routes/teams");
const dashboardRoutes = require("./routes/dashboard");
const departmentRoutes = require("./routes/departments");
const timelineRoutes = require("./routes/timelines");

const app = express();
const server = http.createServer(app);

// Socket.io setup for real-time features
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Database connection
mongoose
  .connect(
    process.env.MONGODB_URI || "mongodb://localhost:27017/mobiloitte_pms",
    {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  )
  .then(async () => {
    console.log("✅ Connected to MongoDB successfully");
    // Seed defaults
    await seedDefaultAdmin();
    await seedDefaultDepartments();
  })
  .catch((error) => {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  });

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log("👤 User connected:", socket.id);

  // Join project room for real-time updates
  socket.on("join-project", (projectId) => {
    socket.join(`project-${projectId}`);
    console.log(`User ${socket.id} joined project ${projectId}`);
  });

  // Handle task updates
  socket.on("task-updated", (data) => {
    socket.to(`project-${data.projectId}`).emit("task-updated", data);
  });

  // Handle project updates
  socket.on("project-updated", (data) => {
    socket.to(`project-${data.projectId}`).emit("project-updated", data);
  });

  socket.on("disconnect", () => {
    console.log("👤 User disconnected:", socket.id);
  });
});

// Make io accessible to routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/projects", projectHistoryRoutes);
app.use("/api/tasks", taskHistoryRoutes); // Register taskHistory routes first
app.use("/api/tasks", taskRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/timelines", timelineRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Mobiloitte PMS Backend is running!",
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error("❌ Error:", error);
  res.status(error.status || 500).json({
    success: false,
    message: error.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Mobiloitte PMS Backend server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(
    `📊 MongoDB URI: ${
      process.env.MONGODB_URI || "mongodb://localhost:27017/mobiloitte_pms"
    }`
  );
});
