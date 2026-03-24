// Test Twilio credentials
require("dotenv").config();
const twilio = require("twilio");

console.log("🔍 Testing Twilio Credentials...\n");

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const phoneNumber = process.env.TWILIO_PHONE_NUMBER;

console.log("Account SID:", accountSid ? `${accountSid.substring(0, 10)}...` : "❌ MISSING");
console.log("Auth Token:", authToken ? `${authToken.substring(0, 10)}... (${authToken.length} chars)` : "❌ MISSING");
console.log("Phone Number:", phoneNumber || "❌ MISSING");
console.log("");

if (!accountSid || !authToken) {
  console.error("❌ Missing credentials in .env file!");
  process.exit(1);
}

try {
  const client = twilio(accountSid, authToken);
  
  console.log("✅ Twilio client created successfully");
  console.log("📞 Testing by fetching account info...\n");
  
  // Try to fetch account info - this will verify credentials
  client.api.accounts(accountSid)
    .fetch()
    .then(account => {
      console.log("✅ SUCCESS! Credentials are valid!");
      console.log("   Account Name:", account.friendlyName);
      console.log("   Account Status:", account.status);
      console.log("   Account Type:", account.type);
      console.log("\n✅ Your Twilio credentials are working correctly!");
    })
    .catch(error => {
      console.error("❌ FAILED! Credentials are invalid:");
      console.error("   Error Code:", error.code);
      console.error("   Error Message:", error.message);
      console.error("\n📝 How to fix:");
      console.error("   1. Go to https://console.twilio.com/");
      console.error("   2. Copy your Account SID (starts with AC)");
      console.error("   3. Click the eye icon to reveal Auth Token");
      console.error("   4. Copy the FULL Auth Token");
      console.error("   5. Update E:\\Yatralok\\backend\\.env with correct values");
      process.exit(1);
    });
} catch (error) {
  console.error("❌ Error creating Twilio client:", error.message);
  process.exit(1);
}

