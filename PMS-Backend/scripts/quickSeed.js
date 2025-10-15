// Quick seed script - Run this to create sample tasks
// Usage: node scripts/quickSeed.js

const mongoose = require('mongoose');
require('dotenv').config();

const taskSchema = new mongoose.Schema({
  title: String,
  description: String,
  status: String,
  priority: String,
  project: mongoose.Schema.Types.ObjectId,
  assignedTo: mongoose.Schema.Types.ObjectId,
  createdBy: mongoose.Schema.Types.ObjectId,
  dueDate: Date,
  estimatedHours: Number,
  tags: [String],
}, { timestamps: true });

const Task = mongoose.model('Task', taskSchema);

const sampleTasks = [
  {
    title: "Fix authentication bug in login page",
    description: "Users are experiencing issues when trying to log in. Need to investigate and fix the authentication flow.",
    priority: "high",
    status: "in_progress",
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    estimatedHours: 4,
    tags: ["bug", "authentication", "urgent"],
  },
  {
    title: "Design new dashboard UI",
    description: "Create a modern and intuitive dashboard interface with improved user experience.",
    priority: "medium",
    status: "todo",
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    estimatedHours: 12,
    tags: ["design", "ui", "dashboard"],
  },
  {
    title: "Implement user profile page",
    description: "Build a comprehensive user profile page where users can view and edit their information.",
    priority: "medium",
    status: "todo",
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    estimatedHours: 8,
    tags: ["feature", "frontend", "profile"],
  },
  {
    title: "Optimize database queries",
    description: "Improve performance by optimizing slow database queries and adding proper indexes.",
    priority: "high",
    status: "review",
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    estimatedHours: 6,
    tags: ["performance", "backend", "database"],
  },
  {
    title: "Set up automated testing",
    description: "Configure and implement automated testing pipeline with unit tests and integration tests.",
    priority: "critical",
    status: "todo",
    dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    estimatedHours: 16,
    tags: ["testing", "ci/cd", "quality"],
  },
  {
    title: "Update dependencies",
    description: "Update all project dependencies to their latest stable versions.",
    priority: "low",
    status: "completed",
    dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    estimatedHours: 3,
    tags: ["maintenance", "dependencies"],
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing tasks
    const deleted = await Task.deleteMany({});
    console.log(`🗑️  Deleted ${deleted.deletedCount} existing tasks`);

    // Insert new tasks
    const result = await Task.insertMany(sampleTasks);
    console.log(`✅ Created ${result.length} sample tasks`);

    console.log('\n📝 Sample Tasks:');
    result.forEach((task, i) => {
      console.log(`${i + 1}. ${task.title} [${task.status}] - ${task.priority}`);
    });

    console.log('\n🎉 Seeding complete! Refresh your browser to see tasks.');
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.connection.close();
  }
}

seed();
