# 🔧 Fix Twilio Authentication Error (20003)

## ❌ Current Error
```
Error code: 20003
Error message: Authenticate
```

This means your **Twilio Account SID or Auth Token is incorrect**.

---

## ✅ Step 1: Get Correct Twilio Credentials

1. **Go to Twilio Console**: https://console.twilio.com/

2. **Get Account SID**:
   - On the dashboard, you'll see "Account SID"
   - It starts with `AC` (e.g., `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`)
   - Copy the FULL value

3. **Get Auth Token**:
   - Click the "Auth Token" eye icon to reveal it
   - Copy the FULL value (it's long, make sure you get all of it)

4. **Get Phone Number**:
   - Go to "Phone Numbers" → "Manage" → "Active numbers"
   - Click on your Twilio phone number
   - Copy the full number in E.164 format (e.g., `+15551234567` or `+911234567890`)
   - **IMPORTANT**: Must include the `+` prefix!

---

## ✅ Step 2: Update .env File

Edit `E:\Yatralok\backend\.env`:

```env
# Replace with your ACTUAL credentials from Twilio Console
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_full_auth_token_here
TWILIO_PHONE_NUMBER=+15551234567
```

**Important:**
- Account SID starts with `AC`
- Auth Token is long (32+ characters)
- Phone Number MUST start with `+` (e.g., `+15551234567`)

---

## ✅ Step 3: Restart Backend Server

**Stop the current server** (Ctrl+C in the terminal), then:

```bash
cd E:\Yatralok\backend
node server/index.js
```

**Look for:**
- ✅ `Twilio configured - OTPs will be sent via SMS` = Success!
- ❌ `Twilio env vars missing` = Credentials not loaded

---

## ✅ Step 4: Test Again

Try sending OTP again. You should see:
```
✅ Twilio SMS sent successfully!
   Message SID: SMxxxxxxxxxxxxx
   Status: queued
```

---

## 🐛 Common Issues

### Issue 1: Wrong Account SID
- **Symptom**: Error 20003
- **Fix**: Copy Account SID from Twilio Console (starts with `AC`)

### Issue 2: Wrong Auth Token
- **Symptom**: Error 20003
- **Fix**: Make sure you copied the FULL auth token (it's long!)

### Issue 3: Phone Number Missing `+`
- **Symptom**: Error 21211 (Invalid phone number)
- **Fix**: Add `+` prefix: `+15551234567` not `15551234567`

### Issue 4: Credentials Not Loading
- **Symptom**: Still shows "DEV mode"
- **Fix**: Restart server after updating `.env`

---

## 📝 Current Configuration (Needs Fixing)

Your current `.env` has:
```
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+15551234567  ← Example format
```

**Issues:**
1. Auth Token might be wrong (starts with `VA` which is unusual - usually it's a long random string)
2. Phone number missing `+` prefix

**Fix:**
1. Go to Twilio Console and get the REAL credentials
2. Update `.env` with correct values
3. Make sure phone number has `+` prefix
4. Restart server

---

## 🔍 Verify Credentials Are Correct

After updating, the backend will log:
```
📤 Sending SMS via Twilio:
   From: +15551234567
   To: +919905709638
   Account SID: ACxxxxxxxx...
```

If you see this and still get error 20003, the credentials are definitely wrong - double-check them in Twilio Console.

