const mongoose = require("mongoose");
const User = require("./models/User");
const dotenv = require("dotenv");

dotenv.config();

const resetUserPassword = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/mobiloitte_pms",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    console.log("✅ Connected to MongoDB\n");

    const email = "akram.hasan.mobi@gmail.com";
    const newPassword = "Anwar4869";

    const user = await User.findOne({ email });

    if (!user) {
      console.log(`❌ User with email ${email} not found!`);
      await mongoose.connection.close();
      return;
    }

    console.log("🔍 Found user:", user.name);
    console.log("📧 Email:", user.email);
    console.log("👤 Role:", user.role);

    // Update password
    user.password = newPassword;
    await user.save();

    console.log("\n✅ Password updated successfully!");
    console.log("\n🔐 NEW LOGIN CREDENTIALS:");
    console.log("   Email:", email);
    console.log("   Password:", newPassword);

    // Verify the password works
    const userCheck = await User.findOne({ email }).select("+password");
    const isMatch = await userCheck.comparePassword(newPassword);

    if (isMatch) {
      console.log("\n✅✅✅ Password verified! You can now login!");
    } else {
      console.log("\n❌ Password verification failed!");
    }

    await mongoose.connection.close();
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
};

console.log("🔧 Resetting password for akram.hasan.mobi@gmail.com...\n");
resetUserPassword();
