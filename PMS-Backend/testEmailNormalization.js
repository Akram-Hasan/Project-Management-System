// Test email normalization
const { normalizeEmail } = require('validator');

console.log("🧪 Testing Email Normalization\n");
console.log("=".repeat(70));

const testEmails = [
  "akram.hasan.mobi@gmail.com",
  "Akram.Hasan.Mobi@Gmail.com",
  "AKRAM.HASAN.MOBI@GMAIL.COM",
];

testEmails.forEach(email => {
  const normalized = normalizeEmail(email);
  console.log(`Original:   ${email}`);
  console.log(`Normalized: ${normalized}`);
  console.log(`Changed:    ${email !== normalized ? "YES ⚠️" : "NO ✅"}`);
  console.log("");
});

console.log("=".repeat(70));
console.log("\n💡 If normalization changes the email, it might not match the DB!");
