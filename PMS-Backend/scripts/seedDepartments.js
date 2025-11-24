const Department = require("../models/Department");

const DEFAULT_DEPARTMENTS = [
  { name: "development", displayName: "Development", description: "Engineering and development" },
  { name: "design", displayName: "Design", description: "UI/UX and product design" },
  { name: "testing", displayName: "Testing", description: "QA and testing" },
  { name: "management", displayName: "Management", description: "Project and people management" },
  { name: "hr", displayName: "Human Resources", description: "HR and recruitment" },
  { name: "marketing", displayName: "Marketing", description: "Marketing and growth" },
];

async function seedDefaultDepartments() {
  const count = await Department.countDocuments();
  if (count > 0) {
    console.log(`📚 Departments already exist (${count}), skipping seeding.`);
    return;
  }

  await Department.insertMany(DEFAULT_DEPARTMENTS);
  console.log(`✅ Seeded ${DEFAULT_DEPARTMENTS.length} default departments.`);
}

module.exports = { seedDefaultDepartments };




