const mongoose = require("mongoose");
const User = require("./PMS-Backend/models/User");
const dotenv = require("dotenv");
dotenv.config({ path: "./PMS-Backend/.env" });

async function testAccess() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/mobiloitte_pms");
    console.log("✅ Connected to MongoDB\n");
    
    const users = await User.find({}).select("name email role");
    console.log("👥 All Users:");
    users.forEach(u => console.log(`   - ${u.name} (${u.email}) - Role: ${u.role}`));
    
    await mongoose.connection.close();
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

testAccess();
