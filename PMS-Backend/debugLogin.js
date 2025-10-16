const mongoose = require("mongoose");
const User = require("./models/User");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

dotenv.config();

const debugLogin = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/mobiloitte_pms",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    console.log("✅ Connected to MongoDB\n");

    // Check the user from your screenshot
    const email = "akram.hasan.mobi@gmail.com";
    const password = "Anwar4869";

    console.log("🔍 Checking user:", email);
    console.log("🔐 Testing password:", password);
    console.log("=".repeat(60));

    // Find user with password
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      console.log("\n❌ USER NOT FOUND!");
      console.log("\n📋 Available users in database:");
      const allUsers = await User.find({}).select("name email role isActive");
      allUsers.forEach((u, i) => {
        console.log(`${i + 1}. ${u.email} (${u.name}) - Role: ${u.role} - Active: ${u.isActive}`);
      });
    } else {
      console.log("\n✅ User found!");
      console.log("   Name:", user.name);
      console.log("   Email:", user.email);
      console.log("   Role:", user.role);
      console.log("   Active:", user.isActive);
      console.log("   Created:", user.createdAt);
      console.log("   Password Hash:", user.password ? user.password.substring(0, 40) + "..." : "NO PASSWORD!");

      // Test password
      console.log("\n🔐 Testing password comparison...");
      try {
        const isMatch = await user.comparePassword(password);
        console.log("   Result:", isMatch ? "✅ MATCH!" : "❌ NO MATCH");

        if (!isMatch) {
          // Test if password field is valid
          const directBcrypt = await bcrypt.compare(password, user.password);
          console.log("   Direct bcrypt:", directBcrypt ? "✅ MATCH" : "❌ NO MATCH");

          // Check if password was hashed
          console.log("\n🧪 Password analysis:");
          console.log("   Password length:", user.password ? user.password.length : 0);
          console.log("   Is bcrypt hash:", user.password ? user.password.startsWith("$2") : false);
          console.log("   Password starts with:", user.password ? user.password.substring(0, 10) : "N/A");
        }
      } catch (err) {
        console.log("   ❌ Error comparing password:", err.message);
      }

      // Check if user was recently created/updated
      console.log("\n📅 User timeline:");
      console.log("   Created at:", user.createdAt);
      console.log("   Updated at:", user.updatedAt);
      console.log("   Last login:", user.lastLogin || "Never");
    }

    // Also check admin user for comparison
    console.log("\n" + "=".repeat(60));
    console.log("🔍 Checking admin user for comparison...\n");
    const adminEmail = "admin@mobiloitte.com";
    const adminPassword = "Admin@123456";
    
    const admin = await User.findOne({ email: adminEmail }).select("+password");
    if (admin) {
      console.log("✅ Admin found!");
      console.log("   Password hash:", admin.password.substring(0, 40) + "...");
      const adminMatch = await admin.comparePassword(adminPassword);
      console.log("   Password test:", adminMatch ? "✅ WORKS" : "❌ FAILS");
    }

    await mongoose.connection.close();
    console.log("\n✅ Debug complete");
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

console.log("🔧 Starting login debug...\n");
debugLogin();
