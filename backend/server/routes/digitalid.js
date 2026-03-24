const express = require("express");
const router = express.Router();
const generateOtp = require("../utils/otpGenerator");
const sendOtpSms = require("../services/smsService");
const { mintDigitalID } = require("../services/blockchainService");

let otpStore = {}; // In-memory, for production use Redis or DB

// Step 1: Request OTP
router.post("/request-otp", async (req, res) => {
  const { phone } = req.body;
  const otp = generateOtp();
  otpStore[phone] = otp; // save OTP temporarily

  try {
    await sendOtpSms(phone, otp);
    res.json({ success: true, message: "OTP sent successfully" });
  } catch (error) {
    console.error("OTP send error:", error);
    res.status(500).json({ success: false, message: "Failed to send OTP" });
  }
});

// Step 2: Verify OTP & mint Digital ID
router.post("/verify-otp", async (req, res) => {
  const { phone, otp, aadhaar } = req.body;

  if (otpStore[phone] && otpStore[phone] === otp) {
    delete otpStore[phone];

    try {
      // Call blockchain service to mint Digital ID
      const result = await mintDigitalID(phone, aadhaar);

      if (result.success) {
        return res.json({
          success: true,
          message: "OTP verified, Digital ID minted!",
          txHash: result.txHash,
          tokenId: result.tokenId,
        });
      } else {
        return res
          .status(500)
          .json({ success: false, message: "Minting failed", error: result.error });
      }
    } catch (error) {
      console.error("Minting error:", error);
      return res
        .status(500)
        .json({ success: false, message: "Error minting Digital ID" });
    }
  } else {
    return res.status(400).json({ success: false, message: "Invalid OTP" });
  }
});

module.exports = router;

