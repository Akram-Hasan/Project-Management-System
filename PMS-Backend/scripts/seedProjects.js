const mongoose = require("mongoose");
const Project = require("../models/Project");
const User = require("../models/User");
require("dotenv").config();

const sampleProjects = [
  {
    name: "E-Commerce Platform Redesign",
    description: "Modernize the existing e-commerce platform with new UI/UX and improved performance",
    status: "active",
    priority: "high",
    startDate: new Date("2025-01-01"),
    endDate: new Date("2025-06-30"),
    budget: 150000,
    tags: ["web", "redesign", "e-commerce"],
    department: "Engineering",
  },
  {
    name: "Mobile App Development",
    description: "Develop a cross-platform mobile application for iOS and Android",
    status: "active",
    priority: "critical",
    startDate: new Date("2025-02-01"),
    endDate: new Date("2025-08-31"),
    budget: 200000,
    tags: ["mobile", "ios", "android"],
    department: "Engineering",
  },
  {
    name: "Marketing Campaign Q1 2025",
    description: "Plan and execute marketing campaign for the first quarter of 2025",
    status: "planning",
    priority: "medium",
    startDate: new Date("2025-01-15"),
    endDate: new Date("2025-03-31"),
    budget: 50000,
    tags: ["marketing", "campaign", "Q1"],
    department: "Marketing",
  },
  {
    name: "Infrastructure Upgrade",
    description: "Upgrade server infrastructure and migrate to cloud services",
    status: "active",
    priority: "high",
    startDate: new Date("2025-01-10"),
    endDate: new Date("2025-04-30"),
    budget: 100000,
    tags: ["infrastructure", "cloud", "DevOps"],
    department: "IT",
  },
  {
    name: "Customer Portal Enhancement",
    description: "Add new features and improve user experience on customer portal",
    status: "planning",
    priority: "medium",
    startDate: new Date("2025-03-01"),
    endDate: new Date("2025-07-31"),
    budget: 80000,
    tags: ["web", "portal", "enhancement"],
    department: "Engineering",
  },
  {
    name: "AI Chatbot Integration",
    description: "Integrate AI-powered chatbot for customer support",
    status: "active",
    priority: "high",
    startDate: new Date("2025-01-20"),
    endDate: new Date("2025-05-31"),
    budget: 120000,
    tags: ["AI", "chatbot", "customer-support"],
    department: "Engineering",
  },
];

const seedProjects = async () => {
  try {
    console.log("🌱 Starting project seeding...");

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/pms", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB");

    // Clear existing projects
    await Project.deleteMany({});
    console.log("🗑️  Cleared existing projects");

    // Find a user to assign as project manager (optional)
    const users = await User.find().limit(5);
    console.log(`📋 Found ${users.length} users`);

    // Create projects with random project managers
    const projectsToCreate = sampleProjects.map((project, index) => ({
      ...project,
      projectManager: users[index % users.length]?._id || null,
    }));

    const createdProjects = await Project.insertMany(projectsToCreate);
    console.log(`✅ Created ${createdProjects.length} projects`);

    console.log("\n📊 Project Summary:");
    console.log(`   Total: ${createdProjects.length}`);
    console.log(`   Active: ${createdProjects.filter(p => p.status === "active").length}`);
    console.log(`   Planning: ${createdProjects.filter(p => p.status === "planning").length}`);
    console.log(`   Completed: ${createdProjects.filter(p => p.status === "completed").length}`);

    console.log("\n🎉 Project seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding projects:", error);
    process.exit(1);
  }
};

seedProjects();
