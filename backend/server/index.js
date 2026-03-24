require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { ethers } = require("ethers");
const twilio = require("twilio");
const DigitalIDJson = require("../build/contracts/DigitalID.json");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = 8000;

// ----------------------------
// Environment / configuration
// ----------------------------

// Twilio configuration (optional in dev)
const twilioEnabled =
  !!process.env.TWILIO_ACCOUNT_SID &&
  !!process.env.TWILIO_AUTH_TOKEN &&
  !!process.env.TWILIO_PHONE_NUMBER;

let client;
if (twilioEnabled) {
  client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  console.log("✅ Twilio configured - OTPs will be sent via SMS");
} else {
  console.warn("⚠️  Twilio env vars missing - running in DEV mode, OTPs will be logged to console only");
  // Simple mock client so the rest of the code can run without real Twilio credentials
  client = {
    messages: {
      create: async ({ body, from, to }) => {
        console.log("📩 [DEV] Mock Twilio SMS:", { body, from, to });
        return { sid: "mock-sid" };
      },
    },
  };
}

// Blockchain configuration (optional in dev)
const blockchainEnabled =
  !!process.env.RPC_URL &&
  !!process.env.PRIVATE_KEY &&
  !!process.env.CONTRACT_ADDRESS;

let provider;
let wallet;
let contract;
let blockchainEnabledFinal = false;

if (blockchainEnabled) {
  try {
    // Create provider with static network to avoid retry spam
    // Use a dummy network config - we'll test connection separately
    const rpcUrl = process.env.RPC_URL;
    console.log(`🔗 Attempting to connect to blockchain at ${rpcUrl}...`);
    
    // Create provider with static network to prevent retry spam
    provider = new ethers.JsonRpcProvider(rpcUrl, {
      name: "ganache",
      chainId: 1337
    }, {
      staticNetwork: true, // Prevent automatic network detection/retries
    });

    // Test connection asynchronously without blocking
    (async () => {
      try {
        // Test with a short timeout
        const network = await Promise.race([
          provider.getNetwork(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 2000))
        ]);
        
        // If we get here, connection works
        wallet = new ethers.Wallet(process.env.PRIVATE_KEY.trim(), provider);
        const contractAddress = process.env.CONTRACT_ADDRESS;
        contract = new ethers.Contract(contractAddress, DigitalIDJson.abi, wallet);
        console.log("✅ Blockchain configured - real Digital IDs will be minted");
        blockchainEnabledFinal = true;
      } catch (err) {
        console.warn("⚠️  Cannot connect to blockchain RPC at", rpcUrl);
        console.warn("   Error:", err.message);
        console.warn("   Make sure Ganache is running on port 8545 (or your configured port)");
        console.warn("   Running in DEV mode - Digital IDs will be mocked");
        blockchainEnabledFinal = false;
      }
    })();

  } catch (err) {
    console.warn("⚠️  Blockchain configuration failed - running in DEV mode");
    console.warn("   Error:", err.message);
    blockchainEnabledFinal = false;
  }
} else {
  console.warn("⚠️  Blockchain env vars missing - running in DEV mode, Digital IDs will be mocked");
}

// OTP store
const otpStore = {};

// Request OTP
app.post("/api/request-otp", async (req, res) => {
  const { phone } = req.body;
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStore[phone] = otp;

  console.log(`📱 Requesting OTP for phone: ${phone}`);
  console.log(`🔑 Generated OTP: ${otp}`);
  console.log(`🔧 Twilio enabled: ${twilioEnabled}`);

  try {
    if (twilioEnabled) {
      // Real Twilio SMS
      let fromNumber = process.env.TWILIO_PHONE_NUMBER;
      // Ensure From number has + prefix
      if (fromNumber && !fromNumber.startsWith('+')) {
        fromNumber = `+${fromNumber}`;
      }
      // Format phone number: remove +91 if already present, then add it
      const phoneNumber = phone.startsWith('+91') ? phone : `+91${phone}`;
      
      console.log(`📤 Sending SMS via Twilio:`);
      console.log(`   From: ${fromNumber}`);
      console.log(`   To: ${phoneNumber}`);
      console.log(`   Account SID: ${process.env.TWILIO_ACCOUNT_SID?.substring(0, 10)}...`);
      
      // Check if To and From are the same (Twilio doesn't allow this)
      if (fromNumber === phoneNumber) {
        const warningMsg = `Recipient number (${phoneNumber}) is same as Twilio sender (${fromNumber}). Using DEV fallback OTP response.`;
        console.warn(`⚠️  ${warningMsg}`);
        console.log(`📩 OTP generated: ${otp} (returning in response for testing)`);
        // Return success in fallback mode so frontend flow can continue.
        return res.json({
          success: true,
          message: "OTP generated (DEV fallback: same sender/recipient number)",
          warning: warningMsg,
          errorCode: "SAME_NUMBER",
          otp: otp,
          devMode: true,
        });
      }
      
      const message = await client.messages.create({
        body: `Your OTP is ${otp}`,
        from: fromNumber,
        to: phoneNumber,
      });
      
      console.log(`✅ Twilio SMS sent successfully!`);
      console.log(`   Message SID: ${message.sid}`);
      console.log(`   Status: ${message.status}`);
      
      res.json({ 
        success: true, 
        message: "OTP sent successfully to your phone!",
        messageSid: message.sid
      });
    } else {
      // DEV mode - mock SMS
      console.log(`📩 [DEV] Mock Twilio SMS:`);
      console.log(`   To: +91${phone}`);
      console.log(`   OTP: ${otp}`);
      
      res.json({ 
        success: true, 
        message: "OTP sent successfully! (DEV mode - check console for OTP)",
        otp: otp, // Return OTP in DEV mode
        devMode: true
      });
    }
  } catch (err) {
    console.error(`❌ Error sending OTP:`, err);
    console.error(`   Error code: ${err.code}`);
    console.error(`   Error message: ${err.message}`);
    
    // In DEV mode, still return OTP even if mock Twilio fails
    if (!twilioEnabled) {
      console.log(`📩 OTP for ${phone}: ${otp}`);
      res.json({ 
        success: true, 
        message: "OTP generated (DEV mode - check console for OTP)",
        otp: otp,
        devMode: true
      });
    } else {
      // Real Twilio error - return detailed error
      const errorMessage = err.message || "Failed to send OTP";
      const errorCode = err.code || "UNKNOWN";
      
      // Special handling for "same number" error
      let userFriendlyMessage = errorMessage;
      if (errorMessage.includes("'To' and 'From' number cannot be the same")) {
        userFriendlyMessage = `Cannot send OTP: You cannot send SMS to your Twilio phone number (${process.env.TWILIO_PHONE_NUMBER}). Please use a different phone number to receive OTP.`;
      }
      
      console.error(`❌ Twilio Error Details:`);
      console.error(`   Code: ${errorCode}`);
      console.error(`   Message: ${errorMessage}`);
      
      res.status(500).json({ 
        success: false, 
        message: userFriendlyMessage,
        errorCode: errorCode,
        // In development, also return OTP so user can continue
        otp: process.env.NODE_ENV === 'development' ? otp : undefined
      });
    }
  }
});

// Verify OTP and mint Digital ID
app.post("/api/verify-otp", async (req, res) => {
  const { phone, otp, aadhaar } = req.body;

  console.log("📱 Verify OTP request:", { phone, otp: otp ? "***" : undefined, aadhaar });

  if (otpStore[phone] !== otp) {
    return res.status(400).json({ success: false, message: "Invalid OTP" });
  }

  try {
    // If blockchain is not configured, run in dev/mock mode
    if (!blockchainEnabledFinal) {
      console.log("⚠️  [DEV] Blockchain not configured, returning mocked Digital ID");
      delete otpStore[phone];

      return res.json({
        success: true,
        message: "Digital ID minted! (DEV mode, blockchain disabled)",
        tokenId: "0",
        digitalID: `mock-digital-id-${Date.now()}`,
      });
    }

    console.log("🔨 Minting with:", { phone, aadhaar });
    const tx = await contract.mintDigitalID(phone, aadhaar);
    await tx.wait();

    // Convert BigInt to Number
    const tokenCounterBigInt = await contract.tokenCounter();
    const tokenId = Number(tokenCounterBigInt) - 1;

    // Get hashed digital ID
    const digitalID = await contract.getDigitalID(tokenId);

    delete otpStore[phone];

    res.json({
      success: true,
      message: "Digital ID minted!",
      tokenId: tokenId.toString(),
      digitalID: digitalID.toString(), // hashed digital ID
    });
  } catch (err) {
    console.error("Minting error:", err);
    console.error("Error message:", err.message);
    console.error("Error data:", err.data);

    // Graceful fallback for local dev when RPC/Ganache is unavailable.
    const isRpcConnectionError =
      err?.code === "ECONNREFUSED" ||
      err?.code === "SERVER_ERROR" ||
      /ECONNREFUSED|connect|network|socket/i.test(String(err?.message || ""));

    if (isRpcConnectionError) {
      console.warn("⚠️  RPC unavailable during mint, returning mocked Digital ID");
      delete otpStore[phone];
      return res.json({
        success: true,
        message: "Digital ID minted! (DEV fallback: blockchain RPC unavailable)",
        tokenId: "0",
        digitalID: `mock-digital-id-${Date.now()}`,
        devFallback: true,
      });
    }

    res.status(500).json({ success: false, message: "Minting failed", error: err.message });
  }
});

const server = app.listen(PORT, () => {
  console.log(`Blockchain server running on http://localhost:${PORT}`);
});

server.on("close", () => {
  console.log("Server closed");
});

