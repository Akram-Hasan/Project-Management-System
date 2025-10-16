const mongoose = require("mongoose");
const User = require("./models/User");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

dotenv.config();

const checkAllUsers = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/mobiloitte_pms",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    console.log("✅ Connected to MongoDB\n");

    const testPassword = "Anwar4869";
    const allUsers = await User.find({}).select("+password");

    console.log("🔐 Testing password 'Anwar4869' against all users:\n");

    for (const user of allUsers) {
      const isMatch = await user.comparePassword(testPassword);
      console.log(`${isMatch ? "✅" : "❌"} ${user.email} (${user.name}) - ${user.role}`);
    }

    // Also test the default admin password
    console.log("\n🔐 Testing default admin password 'Admin@123' against all users:\n");
    const adminPassword = "Admin@123";

    for (const user of allUsers) {
      const isMatch = await user.comparePassword(adminPassword);
      console.log(`${isMatch ? "✅" : "❌"} ${user.email} (${user.name}) - ${user.role}`);
    }

    console.log("\n💡 RECOMMENDATION:");
    console.log("If you want to reset a user's password to 'Anwar4869', you need to:");
    console.log("1. Delete the user and recreate with the new password, OR");
    console.log("2. Use the change password endpoint, OR");
    console.log("3. Use a password reset script");

    await mongoose.connection.close();
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
};

checkAllUsers();
