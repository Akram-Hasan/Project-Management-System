const mongoose = require("mongoose");
const User = require("./models/User");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

dotenv.config();

const completeAuthAnalysis = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/mobiloitte_pms",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    console.log("✅ Connected to MongoDB\n");
    console.log("=" .repeat(70));
    console.log("🔍 COMPLETE AUTHENTICATION ANALYSIS");
    console.log("=".repeat(70));

    // Test credentials from screenshot
    const testEmail = "akram.hasan.mobi@gmail.com";
    const testPassword = "Anwari@68";

    console.log("\n📧 Testing Email:", testEmail);
    console.log("🔐 Testing Password:", testPassword);
    console.log("-".repeat(70));

    // 1. Check if user exists
    console.log("\n1️⃣ CHECKING IF USER EXISTS...");
    const user = await User.findOne({ email: testEmail });
    
    if (!user) {
      console.log("❌ USER NOT FOUND IN DATABASE!");
      console.log("\n📋 All users in database:");
      const allUsers = await User.find({}).select("name email role isActive");
      allUsers.forEach((u, i) => {
        console.log(`   ${i + 1}. ${u.email}`);
        console.log(`      Name: ${u.name}`);
        console.log(`      Role: ${u.role}`);
        console.log(`      Active: ${u.isActive}\n`);
      });
      await mongoose.connection.close();
      return;
    }

    console.log("✅ User found!");
    console.log("   Name:", user.name);
    console.log("   Email:", user.email);
    console.log("   Role:", user.role);
    console.log("   Active:", user.isActive);
    console.log("   Created:", user.createdAt);
    console.log("   Updated:", user.updatedAt);

    // 2. Check password field
    console.log("\n2️⃣ CHECKING PASSWORD FIELD...");
    const userWithPassword = await User.findOne({ email: testEmail }).select("+password");
    
    if (!userWithPassword.password) {
      console.log("❌ NO PASSWORD SET FOR THIS USER!");
      await mongoose.connection.close();
      return;
    }

    console.log("✅ Password field exists");
    console.log("   Password hash:", userWithPassword.password.substring(0, 50) + "...");
    console.log("   Hash length:", userWithPassword.password.length);
    console.log("   Is bcrypt hash:", userWithPassword.password.startsWith("$2"));

    // 3. Test password comparison
    console.log("\n3️⃣ TESTING PASSWORD COMPARISON...");
    console.log("   Testing password:", testPassword);
    
    try {
      const isMatch = await userWithPassword.comparePassword(testPassword);
      console.log("   Using comparePassword():", isMatch ? "✅ MATCH!" : "❌ NO MATCH");

      // Direct bcrypt test
      const directMatch = await bcrypt.compare(testPassword, userWithPassword.password);
      console.log("   Using bcrypt.compare():", directMatch ? "✅ MATCH!" : "❌ NO MATCH");

      if (!isMatch && !directMatch) {
        console.log("\n⚠️ PASSWORD DOES NOT MATCH!");
        console.log("\n🔍 Testing other common passwords...");
        
        const commonPasswords = [
          "Anwar4869",
          "Anwari@68",
          "anwari@68",
          "Admin@123456",
          "Admin@123",
          testPassword,
        ];

        for (const pwd of commonPasswords) {
          const match = await userWithPassword.comparePassword(pwd);
          if (match) {
            console.log(`   ✅ FOUND WORKING PASSWORD: "${pwd}"`);
            break;
          }
        }
      }
    } catch (error) {
      console.log("   ❌ Error during comparison:", error.message);
    }

    // 4. Check authentication route
    console.log("\n4️⃣ CHECKING AUTHENTICATION ROUTE...");
    console.log("   Login endpoint: POST /api/auth/login");
    console.log("   Expected payload: { email, password }");

    // 5. Test creating a new hash for the password
    console.log("\n5️⃣ TESTING PASSWORD HASH GENERATION...");
    const salt = await bcrypt.genSalt(12);
    const newHash = await bcrypt.hash(testPassword, salt);
    console.log("   New hash for 'Anwari@68':", newHash.substring(0, 50) + "...");
    const newHashWorks = await bcrypt.compare(testPassword, newHash);
    console.log("   New hash verification:", newHashWorks ? "✅ WORKS" : "❌ FAILS");

    // 6. Summary
    console.log("\n" + "=".repeat(70));
    console.log("📊 ANALYSIS SUMMARY");
    console.log("=".repeat(70));
    console.log("User exists:", user ? "✅ Yes" : "❌ No");
    console.log("User active:", user?.isActive ? "✅ Yes" : "❌ No");
    console.log("Password set:", userWithPassword?.password ? "✅ Yes" : "❌ No");
    console.log("Password valid:", "❓ Need to test");

    // 7. List all users with their password status
    console.log("\n" + "=".repeat(70));
    console.log("📋 ALL USERS STATUS");
    console.log("=".repeat(70));
    
    const allUsersWithPass = await User.find({}).select("+password");
    for (const u of allUsersWithPass) {
      console.log(`\n👤 ${u.email}`);
      console.log(`   Name: ${u.name}`);
      console.log(`   Role: ${u.role}`);
      console.log(`   Active: ${u.isActive}`);
      console.log(`   Has Password: ${u.password ? "Yes" : "No"}`);
      console.log(`   Password Hash: ${u.password ? u.password.substring(0, 30) + "..." : "N/A"}`);
      
      // Test common passwords
      if (u.password) {
        const passwords = ["Anwari@68", "Anwar4869", "Admin@123456"];
        for (const pwd of passwords) {
          const match = await u.comparePassword(pwd);
          if (match) {
            console.log(`   ✅ Working Password: "${pwd}"`);
            break;
          }
        }
      }
    }

    await mongoose.connection.close();
    console.log("\n✅ Analysis complete");
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

console.log("🔧 Starting complete authentication analysis...\n");
completeAuthAnalysis();
