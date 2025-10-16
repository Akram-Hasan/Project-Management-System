const mongoose = require("mongoose");
const User = require("./models/User");
const dotenv = require("dotenv");

dotenv.config();

const testCorrectEmail = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/mobiloitte_pms",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    console.log("✅ Connected to MongoDB\n");

    // Correct email from database
    const correctEmail = "akram.hasan.mobi@gmail.com";
    const testPassword = "Anwar4869";

    console.log("🔍 Testing correct email:", correctEmail);

    const user = await User.findOne({ email: correctEmail }).select("+password");

    if (!user) {
      console.log("❌ User not found!");
    } else {
      console.log("✅ User found:");
      console.log("   Name:", user.name);
      console.log("   Email:", user.email);
      console.log("   Role:", user.role);
      console.log("   Active:", user.isActive);

      console.log("\n🔐 Testing password:", testPassword);
      const isMatch = await user.comparePassword(testPassword);
      
      if (isMatch) {
        console.log("✅✅✅ PASSWORD MATCHES! You can login successfully!");
      } else {
        console.log("❌ Password does not match");
      }
    }

    await mongoose.connection.close();
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
};

testCorrectEmail();
