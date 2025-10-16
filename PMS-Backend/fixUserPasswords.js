const mongoose = require("mongoose");
const User = require("./models/User");
const dotenv = require("dotenv");

dotenv.config();

const fixUserPasswords = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/mobiloitte_pms",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    console.log("✅ Connected to MongoDB\n");

    // Define users that need password reset
    const usersToFix = [
      {
        email: "akram.hasan.mobi@gmail.com",
        password: "Anwar4869",
        name: "Akram Hasan"
      },
      {
        email: "rajan.hasan.mobi@gmail.com",
        password: "Anwar4869",
        name: "Rajan Kumar"
      },
      {
        email: "akram.hasan.mobi2@gmail.com",
        password: "Anwar4869",
        name: "Akram Hasan 2"
      }
    ];

    console.log("🔧 Resetting passwords for non-admin users...\n");

    for (const userData of usersToFix) {
      const user = await User.findOne({ email: userData.email });
      
      if (!user) {
        console.log(`⏭️  Skipping ${userData.email} - user not found`);
        continue;
      }

      console.log(`📝 Processing: ${userData.name} (${userData.email})`);
      
      // Update password
      user.password = userData.password;
      await user.save();
      
      // Verify it works
      const verifyUser = await User.findOne({ email: userData.email }).select("+password");
      const isMatch = await verifyUser.comparePassword(userData.password);
      
      if (isMatch) {
        console.log(`   ✅ Password set successfully!`);
      } else {
        console.log(`   ❌ Password verification failed!`);
      }
    }

    console.log("\n" + "=".repeat(60));
    console.log("📋 ALL WORKING LOGIN CREDENTIALS:\n");
    console.log("1. Admin Account:");
    console.log("   Email: admin@mobiloitte.com");
    console.log("   Password: Admin@123456");
    console.log("");
    console.log("2. Akram Hasan (Admin):");
    console.log("   Email: akram.hasan.mobi@gmail.com");
    console.log("   Password: Anwar4869");
    console.log("");
    console.log("3. Rajan Kumar (User):");
    console.log("   Email: rajan.hasan.mobi@gmail.com");
    console.log("   Password: Anwar4869");
    console.log("");
    console.log("4. Akram Hasan 2 (User):");
    console.log("   Email: akram.hasan.mobi2@gmail.com");
    console.log("   Password: Anwar4869");
    console.log("\n" + "=".repeat(60));

    await mongoose.connection.close();
    console.log("\n✅ Password reset complete! Try logging in now.");
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

fixUserPasswords();
