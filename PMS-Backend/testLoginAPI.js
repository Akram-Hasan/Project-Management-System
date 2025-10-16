const axios = require("axios");

const testLogin = async () => {
  console.log("🧪 Testing Login API Endpoint\n");
  console.log("=".repeat(70));

  const credentials = {
    email: "akram.hasan.mobi@gmail.com",
    password: "Anwari@68"
  };

  console.log("📧 Email:", credentials.email);
  console.log("🔐 Password:", credentials.password);
  console.log("\n📡 Making POST request to http://localhost:5000/api/auth/login");
  console.log("=".repeat(70));

  try {
    const response = await axios.post(
      "http://localhost:5000/api/auth/login",
      credentials,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    console.log("\n✅ LOGIN SUCCESSFUL!");
    console.log("Status:", response.status);
    console.log("Response:", JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.log("\n❌ LOGIN FAILED!");
    
    if (error.response) {
      console.log("Status:", error.response.status);
      console.log("Error Data:", JSON.stringify(error.response.data, null, 2));
      console.log("\nHeaders:", error.response.headers);
    } else if (error.request) {
      console.log("No response received");
      console.log("Request:", error.request);
    } else {
      console.log("Error:", error.message);
    }
  }

  console.log("\n" + "=".repeat(70));
  console.log("🔍 Check the backend console for detailed logs");
  console.log("=".repeat(70));
};

testLogin();
