const mongoose = require("mongoose");
const Task = require("../models/Task");
const Project = require("../models/Project");
const User = require("../models/User");
require("dotenv").config();

const sampleTasks = [
  {
    title: "Fix authentication bug in login page",
    description: "Users are experiencing issues when trying to log in with their credentials. Need to investigate and fix the authentication flow.",
    priority: "high",
    status: "in_progress",
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    estimatedHours: 4,
    tags: ["bug", "authentication", "urgent"],
  },
  {
    title: "Design new dashboard UI",
    description: "Create a modern and intuitive dashboard interface with improved user experience and data visualization.",
    priority: "medium",
    status: "todo",
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    estimatedHours: 12,
    tags: ["design", "ui", "dashboard"],
  },
  {
    title: "Implement user profile page",
    description: "Build a comprehensive user profile page where users can view and edit their personal information, preferences, and settings.",
    priority: "medium",
    status: "todo",
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
    estimatedHours: 8,
    tags: ["feature", "frontend", "profile"],
  },
  {
    title: "Optimize database queries",
    description: "Improve performance by optimizing slow database queries and adding proper indexes.",
    priority: "high",
    status: "review",
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    estimatedHours: 6,
    tags: ["performance", "backend", "database"],
  },
  {
    title: "Add task export functionality",
    description: "Implement feature to export tasks to CSV and PDF formats for reporting purposes.",
    priority: "low",
    status: "todo",
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
    estimatedHours: 5,
    tags: ["feature", "export", "reporting"],
  },
  {
    title: "Write API documentation",
    description: "Create comprehensive API documentation for all endpoints with examples and best practices.",
    priority: "medium",
    status: "in_progress",
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
    estimatedHours: 10,
    tags: ["documentation", "api"],
  },
  {
    title: "Set up automated testing",
    description: "Configure and implement automated testing pipeline with unit tests and integration tests.",
    priority: "critical",
    status: "todo",
    dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
    estimatedHours: 16,
    tags: ["testing", "ci/cd", "quality"],
  },
  {
    title: "Update dependencies",
    description: "Update all project dependencies to their latest stable versions and fix any breaking changes.",
    priority: "low",
    status: "completed",
    dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago (completed)
    estimatedHours: 3,
    tags: ["maintenance", "dependencies"],
  },
];

async function seedTasks() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/project-management", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log("Connected to MongoDB");

    // Get first user and project (if they exist)
    const firstUser = await User.findOne();
    const firstProject = await Project.findOne();

    // Delete existing tasks (optional - comment out if you want to keep existing tasks)
    await Task.deleteMany({});
    console.log("Cleared existing tasks");

    // Create tasks
    const tasks = sampleTasks.map((task) => ({
      ...task,
      project: firstProject ? firstProject._id : null,
      createdBy: firstUser ? firstUser._id : null,
      assignedTo: firstUser ? firstUser._id : null,
    }));

    const createdTasks = await Task.insertMany(tasks);
    console.log(`✅ Successfully created ${createdTasks.length} sample tasks`);

    // Display created tasks
    console.log("\nCreated Tasks:");
    createdTasks.forEach((task, index) => {
      console.log(`${index + 1}. ${task.title} [${task.status.toUpperCase()}] - Priority: ${task.priority}`);
    });

    console.log("\n✨ Database seeding completed successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    await mongoose.connection.close();
    console.log("Database connection closed");
  }
}

// Run the seed function
seedTasks();
