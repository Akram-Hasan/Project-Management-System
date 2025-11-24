const User = require("../models/User");

/**
 * Seed default admin account from environment variables
 * This function is called on server startup to ensure the permanent admin exists
 */
const seedDefaultAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@mobiloitte.com";
    const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123456";
    const adminName = process.env.ADMIN_NAME || "System Administrator";

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log("✅ Default admin account already exists:", adminEmail);
      return;
    }

    // Create the permanent superAdmin account
    const admin = new User({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: "superAdmin",
      department: "management",
      designation: "System Administrator",
      isActive: true,
    });

    await admin.save();

    console.log("🔐 Default super admin account created successfully!");
    console.log("📧 Email:", adminEmail);
    console.log("🔑 Password:", adminPassword);
    console.log("⚠️  Please change the password after first login!");
  } catch (error) {
    console.error("❌ Error creating default admin:", error.message);
    // Don't throw error - just log it and continue
  }
};

module.exports = { seedDefaultAdmin };
