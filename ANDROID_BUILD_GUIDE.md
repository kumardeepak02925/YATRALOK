# 📱 Android App Build Guide - YatraLok

This guide explains how to build and run your web application as an Android app using Capacitor.

## 🎯 Prerequisites

1. **Android Studio** installed with:
   - Android SDK (API level 33+)
   - Android SDK Build Tools
   - Android Emulator (optional, for testing)

2. **Java Development Kit (JDK)** - Version 21 (as configured in your project)

3. **Node.js** and npm installed

## 📋 Step-by-Step Instructions

### Step 1: Build Your Web Application

First, build your React/Vite app for production:

```bash
cd E:\Yatralok
npm run build
```

This creates an optimized production build in the `dist` folder.

### Step 2: Sync Web Assets to Android

Copy the built web app to the Android project:

```bash
npx cap sync android
```

This command:
- Copies files from `dist` to `android/app/src/main/assets`
- Updates native dependencies
- Syncs Capacitor plugins

### Step 3: Open in Android Studio

```bash
npx cap open android
```

This opens the Android project in Android Studio.

**OR** manually:
1. Open Android Studio
2. Click "Open an Existing Project"
3. Navigate to `E:\Yatralok\android` and select it

### Step 4: Configure API URLs for Android

**Important**: Android apps need different API URLs because they can't use `localhost`.

#### Option A: Use Your Computer's IP Address (for testing)

1. Find your computer's local IP address:
   ```powershell
   ipconfig
   ```
   Look for "IPv4 Address" (e.g., `192.168.1.100`)

2. Update `src/utils/apiBase.js` - it already auto-detects Android and uses `10.0.2.2` for emulator, but for real devices, you need your actual IP.

3. Or set it in the app's localStorage:
   ```javascript
   // In browser console or app settings
   localStorage.setItem('yt_api_base', 'http://192.168.1.100:5000');
   ```

#### Option B: Use Production Server URLs

Update your API base URLs to point to your production server instead of localhost.

### Step 5: Build and Run

#### Using Android Studio:

1. **Connect Device or Start Emulator**:
   - Connect Android device via USB (enable USB debugging)
   - OR start an Android emulator from Android Studio

2. **Build and Run**:
   - Click the green "Run" button (▶️) in Android Studio
   - OR press `Shift + F10`
   - Select your device/emulator
   - Wait for the app to build and install

#### Using Command Line:

```bash
cd android
./gradlew assembleDebug
./gradlew installDebug
```

Or for release build:
```bash
./gradlew assembleRelease
```

The APK will be in: `android/app/build/outputs/apk/debug/app-debug.apk`

### Step 6: Install APK on Device

1. Transfer `app-debug.apk` to your Android device
2. Enable "Install from Unknown Sources" in device settings
3. Tap the APK file to install

## 🔧 Important Configuration

### 1. API Base URL Configuration

Your app already has smart API URL detection in `src/utils/apiBase.js`:
- **Web**: Uses `localhost:5000`
- **Android Emulator**: Uses `10.0.2.2:5000` (special IP for emulator to access host machine)
- **Real Android Device**: Needs your computer's actual IP address

**To set custom API URL in Android app:**
```javascript
// In app console or settings screen
localStorage.setItem('yt_api_base', 'http://YOUR_IP:5000');
```

### 2. Google Maps API Key

The Google Maps API key is already configured in your `.env` file:
```
VITE_GOOGLE_MAPS_API_KEY=AIzaSyDqzSE5uKOcHddsr4FYVVZ5hh_TCk358eU
```

Make sure this is included when you build:
```bash
npm run build
```

### 3. Android Permissions

Your app needs these permissions (already in AndroidManifest.xml):
- **Location** (for GPS tracking)
- **Internet** (for API calls)
- **Network State** (to check connectivity)

### 4. Backend Servers Must Be Running

When testing on Android:
- **Database Server** (`node server/index.js`) must be running on port 5000
- **Blockchain/OTP Server** (`node backend/server/index.js`) must be running on port 8000
- Both servers must be accessible from your Android device (same network)

## 🚀 Quick Start Commands

```bash
# 1. Build web app
npm run build

# 2. Sync to Android
npx cap sync android

# 3. Open in Android Studio
npx cap open android

# 4. In Android Studio: Click Run ▶️
```

## 📱 Testing on Real Device

1. **Ensure your phone and computer are on the same Wi-Fi network**

2. **Find your computer's IP**:
   ```powershell
   ipconfig
   # Look for IPv4 Address (e.g., 192.168.1.100)
   ```

3. **Update API URL in app** (first time only):
   - Open the app
   - In browser dev tools (if using remote debugging) or add a settings screen
   - Set: `localStorage.setItem('yt_api_base', 'http://192.168.1.100:5000')`

4. **Make sure backend servers are running**:
   ```bash
   # Terminal 1: Database server
   cd E:\Yatralok
   node server/index.js

   # Terminal 2: Blockchain/OTP server  
   cd E:\Yatralok\backend
   node server/index.js
   ```

5. **Build and install app** on your device

## 🐛 Troubleshooting

### App can't connect to backend
- **Check firewall**: Windows Firewall might be blocking ports 5000 and 8000
- **Check IP address**: Make sure you're using the correct IP
- **Check network**: Device and computer must be on same Wi-Fi

### Google Maps not loading
- Verify API key is in `.env` file
- Rebuild: `npm run build` then `npx cap sync android`
- Check Google Cloud Console: Ensure Maps JavaScript API is enabled

### Build errors in Android Studio
- **Clean build**: `Build → Clean Project` then `Build → Rebuild Project`
- **Invalidate caches**: `File → Invalidate Caches / Restart`
- **Sync Gradle**: Click "Sync Now" if prompted

### Location not working
- Check Android permissions: Settings → Apps → YatraLok → Permissions → Location → Allow
- For Android 10+: Location must be "Allow all the time" for background tracking

## 📦 Building Release APK

For production release:

1. **Generate signing key** (first time only):
   ```bash
   keytool -genkey -v -keystore yatralok-release.keystore -alias yatralok -keyalg RSA -keysize 2048 -validity 10000
   ```

2. **Configure signing** in `android/app/build.gradle`:
   ```gradle
   android {
       signingConfigs {
           release {
               storeFile file('yatralok-release.keystore')
               storePassword 'your-password'
               keyAlias 'yatralok'
               keyPassword 'your-password'
           }
       }
       buildTypes {
           release {
               signingConfig signingConfigs.release
               minifyEnabled true
               proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
           }
       }
   }
   ```

3. **Build release APK**:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

4. **Find APK**: `android/app/build/outputs/apk/release/app-release.apk`

## 🔄 Update Workflow

Every time you make changes to your web app:

```bash
# 1. Build
npm run build

# 2. Sync to Android
npx cap sync android

# 3. Run in Android Studio or rebuild APK
```

## 📚 Additional Resources

- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Android Developer Guide](https://developer.android.com/guide)
- [Vite Build Documentation](https://vitejs.dev/guide/build.html)

---

**Note**: For production, you should deploy your backend servers to a cloud service (AWS, Heroku, etc.) and update API URLs accordingly.

