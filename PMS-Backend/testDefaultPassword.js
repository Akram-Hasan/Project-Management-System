const mongoose = require("mongoose");
const User = require("./models/User");
const dotenv = require("dotenv");

dotenv.config();

const testDefaultPassword = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/mobiloitte_pms",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    console.log("✅ Connected to MongoDB\n");

    const passwords = ["Admin@123456", "Admin@123", "admin123", "Anwar4869"];
    const allUsers = await User.find({}).select("+password");

    console.log("🔐 Testing various passwords against all users:\n");

    for (const password of passwords) {
      console.log(`\n📝 Testing password: "${password}"`);
      for (const user of allUsers) {
        const isMatch = await user.comparePassword(password);
        if (isMatch) {
          console.log(`  ✅✅✅ MATCH! ${user.email} (${user.name})`);
        }
      }
    }

    console.log("\n" + "=".repeat(60));
    console.log("📋 VALID LOGIN CREDENTIALS:\n");
    
    for (const password of passwords) {
      for (const user of allUsers) {
        const isMatch = await user.comparePassword(password);
        if (isMatch) {
          console.log(`✅ Email: ${user.email}`);
          console.log(`   Password: ${password}`);
          console.log(`   Role: ${user.role}\n`);
        }
      }
    }

    await mongoose.connection.close();
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
};

testDefaultPassword();
