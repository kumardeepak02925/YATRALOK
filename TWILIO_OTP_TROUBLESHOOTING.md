# 📱 Twilio OTP Troubleshooting Guide

## Why OTP is Not Coming to Your Phone

### ✅ **Step 1: Check Backend Server Status**

Make sure your backend server is running and has been **restarted** after adding Twilio credentials:

```bash
cd E:\Yatralok\backend
node server/index.js
```

**Look for this message:**
- ✅ `Twilio configured - OTPs will be sent via SMS` = Twilio is working
- ⚠️ `Twilio env vars missing - running in DEV mode` = Twilio not configured

**If you see the warning, restart the server** after updating `.env` file.

---

### ✅ **Step 2: Verify Twilio Phone Number Format**

Your Twilio phone number in `.env` should be in **full international format**:

**Current (may be wrong):**
```
TWILIO_PHONE_NUMBER=+9905709638
```

**Should be (examples):**
```
# For US number:
TWILIO_PHONE_NUMBER=+15551234567

# For India number (if you have one):
TWILIO_PHONE_NUMBER=+911234567890

# Format: +[country code][number without leading 0]
```

**To find your Twilio phone number:**
1. Go to [Twilio Console](https://console.twilio.com/)
2. Click "Phone Numbers" → "Manage" → "Active numbers"
3. Copy the full number (e.g., `+15551234567`)

**Update `E:\Yatralok\backend\.env`:**
```env
TWILIO_PHONE_NUMBER=+15551234567  # Replace with your actual Twilio number
```

---

### ✅ **Step 3: Check Twilio Account Status**

1. **Verify Account is Active:**
   - Go to [Twilio Console](https://console.twilio.com/)
   - Check if account shows "Active" status
   - Trial accounts have limitations

2. **Check Account Balance:**
   - Trial accounts have limited credits
   - Go to "Billing" → Check balance
   - If $0, you need to add funds

3. **Verify Phone Number is Verified:**
   - Go to "Phone Numbers" → "Manage"
   - Make sure your number is "Active"

---

### ✅ **Step 4: Check Phone Number Format Being Sent**

The app sends phone numbers as `+91[10-digit-number]`.

**Example:**
- User enters: `9876543210`
- App sends to backend: `9876543210`
- Backend formats to: `+919876543210`

**Make sure:**
- User enters 10-digit Indian mobile number (no +91 prefix)
- Or update code if you want different format

---

### ✅ **Step 5: Check Backend Logs**

When you click "Send OTP", check the backend terminal for:

**Success:**
```
✅ Twilio SMS sent successfully!
   Message SID: SMxxxxxxxxxxxxx
   Status: queued
```

**Error:**
```
❌ Error sending OTP: [error details]
   Error code: [code]
   Error message: [message]
```

**Common Twilio Error Codes:**
- `21211`: Invalid phone number format
- `21608`: Unverified phone number (trial account limitation)
- `21614`: Phone number not reachable
- `20003`: Authentication failed (wrong credentials)

---

### ✅ **Step 6: Trial Account Limitations**

**If you're on a Twilio Trial account:**

1. **Unverified Numbers:**
   - Trial accounts can only send SMS to **verified phone numbers**
   - Go to [Twilio Console](https://console.twilio.com/us1/develop/phone-numbers/manage/verified) → "Phone Numbers" → "Verified Caller IDs"
   - Add your phone number and verify it

2. **Upgrade Account:**
   - To send to any number, upgrade to paid account
   - Go to "Billing" → "Upgrade Account"

---

### ✅ **Step 7: Test Twilio Credentials**

Test if your Twilio credentials work:

```bash
cd E:\Yatralok\backend
node -e "
const twilio = require('twilio');
const client = twilio('ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', 'your_auth_token_here');
client.messages.create({
  body: 'Test OTP: 123456',
  from: '+15551234567',
  to: '+91YOUR_PHONE_NUMBER'
}).then(message => console.log('✅ Success:', message.sid)).catch(err => console.error('❌ Error:', err.message, err.code));
"
```

Replace `YOUR_PHONE_NUMBER` with your actual phone number.

---

### ✅ **Step 8: Quick Fix Checklist**

- [ ] Backend server restarted after updating `.env`
- [ ] `TWILIO_ACCOUNT_SID` is correct (starts with `AC`)
- [ ] `TWILIO_AUTH_TOKEN` is correct (starts with your auth token)
- [ ] `TWILIO_PHONE_NUMBER` is in full international format (e.g., `+15551234567`)
- [ ] Twilio account is active (not suspended)
- [ ] Phone number being sent is correct format
- [ ] For trial accounts: recipient number is verified in Twilio console
- [ ] Check backend terminal logs for error messages

---

### 🔧 **Common Fixes**

**Fix 1: Restart Backend Server**
```bash
# Stop current server (Ctrl+C)
# Then restart:
cd E:\Yatralok\backend
node server/index.js
```

**Fix 2: Update Phone Number Format**
Edit `E:\Yatralok\backend\.env`:
```env
TWILIO_PHONE_NUMBER=+15551234567  # Full international format
```

**Fix 3: Verify Recipient Number (Trial Accounts)**
1. Go to [Twilio Console](https://console.twilio.com/)
2. "Phone Numbers" → "Verified Caller IDs"
3. Add and verify your phone number

**Fix 4: Check Error Logs**
Look at backend terminal when sending OTP - it will show detailed error messages.

---

### 📞 **Still Not Working?**

1. **Check backend terminal** - it now shows detailed error messages
2. **Check Twilio Console** - "Monitor" → "Logs" → "Messaging" to see all SMS attempts
3. **Verify credentials** - Make sure Account SID and Auth Token are correct
4. **Check phone number** - Must be in full international format

---

### 💡 **For Development: Use DEV Mode**

If you just want to test without real SMS, the app now shows OTP in the UI when in DEV mode. But for production, you need real Twilio SMS working.

