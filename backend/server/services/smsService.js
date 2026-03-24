const twilio = require('twilio');
const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER } = process.env;

const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

const sendOtpSms = async (phone, otp) => {
  try {
    const message = await client.messages.create({
      body: `Your Digital ID verification OTP is: ${otp}`,
      from: TWILIO_PHONE_NUMBER,
      to: phone,
    });
    return message;
  } catch (error) {
    console.error("Error sending OTP:", error);
    throw error;
  }
};

module.exports = sendOtpSms;
