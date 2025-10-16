const mongoose = require("mongoose");
const User = require("./models/User");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

dotenv.config();

const testAuth = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/mobiloitte_pms",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    console.log("✅ Connected to MongoDB");

    // Test email from screenshot
    const testEmail = "akram.hasan.mobi20@gmail.com";
    const testPassword = "Anwar4869";

    console.log("\n🔍 Searching for user with email:", testEmail);

    // Find user with password field
    const user = await User.findOne({ email: testEmail }).select("+password");

    if (!user) {
      console.log("❌ User not found!");
      console.log("\n📋 All users in database:");
      const allUsers = await User.find({}).select("name email role isActive");
      console.table(allUsers.map(u => ({
        Name: u.name,
        Email: u.email,
        Role: u.role,
        Active: u.isActive
      })));
    } else {
      console.log("✅ User found:");
      console.log("   Name:", user.name);
      console.log("   Email:", user.email);
      console.log("   Role:", user.role);
      console.log("   Active:", user.isActive);
      console.log("   Password Hash:", user.password.substring(0, 30) + "...");

      // Test password comparison
      console.log("\n🔐 Testing password comparison...");
      const isMatch = await user.comparePassword(testPassword);
      console.log("   Password match:", isMatch ? "✅ YES" : "❌ NO");

      if (!isMatch) {
        // Test manual bcrypt comparison
        console.log("\n🧪 Manual bcrypt test...");
        const manualMatch = await bcrypt.compare(testPassword, user.password);
        console.log("   Manual bcrypt match:", manualMatch ? "✅ YES" : "❌ NO");

        // Try to hash the password and compare
        console.log("\n🔧 Creating new hash for comparison...");
        const salt = await bcrypt.genSalt(12);
        const newHash = await bcrypt.hash(testPassword, salt);
        console.log("   New hash:", newHash.substring(0, 30) + "...");
        const newMatch = await bcrypt.compare(testPassword, newHash);
        console.log("   New hash works:", newMatch ? "✅ YES" : "❌ NO");
      }
    }

    await mongoose.connection.close();
    console.log("\n✅ Test completed");
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
};

testAuth();
