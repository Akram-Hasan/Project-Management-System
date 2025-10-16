const mongoose = require("mongoose");
const Project = require("./models/Project");
const User = require("./models/User");
const dotenv = require("dotenv");

dotenv.config();

const checkProjects = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/mobiloitte_pms",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    console.log("✅ Connected to MongoDB\n");

    // Get all projects
    const projects = await Project.find({})
      .populate("projectManager", "name email")
      .populate("teamMembers.user", "name email");

    console.log(`📊 Total Projects in Database: ${projects.length}\n`);

    if (projects.length === 0) {
      console.log("❌ No projects found in database!");
      console.log("\n💡 You need to create some projects first.");
    } else {
      console.log("📋 Projects:\n");
      projects.forEach((project, i) => {
        console.log(`${i + 1}. ${project.name}`);
        console.log(`   Status: ${project.status}`);
        console.log(`   Priority: ${project.priority}`);
        console.log(`   Manager: ${project.projectManager?.name || "None"}`);
        console.log(`   Team Members: ${project.teamMembers?.length || 0}`);
        if (project.teamMembers && project.teamMembers.length > 0) {
          project.teamMembers.forEach(member => {
            console.log(`     - ${member.user?.name || "Unknown"}`);
          });
        }
        console.log("");
      });
    }

    // Check current user
    const currentUser = await User.findOne({ email: "akram.hasan.mobi@gmail.com" });
    if (currentUser) {
      console.log(`\n👤 Current User: ${currentUser.name}`);
      console.log(`   Email: ${currentUser.email}`);
      console.log(`   Role: ${currentUser.role}`);
      console.log(`   User ID: ${currentUser._id}`);

      // Check which projects this user can see
      const userProjects = await Project.find({
        $or: [
          { projectManager: currentUser._id },
          { "teamMembers.user": currentUser._id },
        ],
      });

      console.log(`\n📂 Projects visible to ${currentUser.name}: ${userProjects.length}`);
      if (userProjects.length > 0) {
        userProjects.forEach(p => {
          console.log(`   ✅ ${p.name}`);
        });
      } else {
        console.log(`   ❌ User is not assigned to any projects!`);
        console.log(`\n💡 Solution: Either:`);
        console.log(`   1. Add user as project manager to existing projects`);
        console.log(`   2. Add user as team member to existing projects`);
        console.log(`   3. Create new projects with this user`);
        console.log(`   4. Make the user an admin to see all projects`);
      }
    }

    await mongoose.connection.close();
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

checkProjects();
