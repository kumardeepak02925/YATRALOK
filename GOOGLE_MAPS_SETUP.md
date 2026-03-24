# Google Maps API Setup Guide

## Error: ERR_BLOCKED_BY_CLIENT

This error occurs when Google Maps API requests are blocked. Here's how to fix it:

## Solutions

### 1. Disable Ad Blocker
- **uBlock Origin**: Click the extension icon → Click the power button to disable for this site
- **AdBlock Plus**: Click the extension icon → Disable on this site
- **Other ad blockers**: Look for similar "disable on this site" options

### 2. Configure Google Maps API Key

#### Step 1: Get API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the following APIs:
   - **Maps JavaScript API**
   - **Places API** (optional)
   - **Geocoding API** (optional)

#### Step 2: Create API Key
1. Go to "Credentials" → "Create Credentials" → "API Key"
2. Copy the generated API key
3. (Optional) Restrict the API key to your domain for security

#### Step 3: Configure Environment
1. Create a `.env` file in your project root (`E:\Yatralok\.env`)
2. Add the following line:
   ```
   VITE_GOOGLE_MAPS_API_KEY=AIzaSyDqzSE5uKOcHddsr4FYVVZ5hh_TCk358eU
   ```
3. **Note**: The API key is already configured. Just create the `.env` file with the key above.

#### Step 4: Restart Development Server
```bash
npm run dev
```

### 3. Browser Settings
- **Chrome**: Go to Settings → Privacy and security → Site Settings → Ads → Allow
- **Firefox**: Go to Settings → Privacy & Security → Enhanced Tracking Protection → Exceptions
- **Safari**: Go to Safari → Preferences → Privacy → Manage Website Data

### 4. Network Issues
- Check if your network/firewall blocks Google services
- Try using a different network (mobile hotspot)
- Check if corporate firewall is blocking the requests

## Troubleshooting

### Common Error Messages:
- `ERR_BLOCKED_BY_CLIENT`: Ad blocker or browser extension blocking requests
- `API key not valid`: Invalid or missing API key
- `This API project is not authorized`: API not enabled in Google Cloud Console
- `Quota exceeded`: API usage limits exceeded

### Testing API Key
You can test your API key by visiting:
```
https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY&libraries=places
```

If it loads without errors, your API key is working.

## Security Best Practices

1. **Restrict API Key**: In Google Cloud Console, restrict your API key to:
   - Specific domains (for production)
   - Specific APIs (only Maps JavaScript API)
   - Specific IP addresses (if possible)

2. **Environment Variables**: Never commit your API key to version control
3. **Monitor Usage**: Set up billing alerts in Google Cloud Console

## Fallback Behavior

The tracking section now includes fallback behavior:
- If Google Maps fails to load, it will show your coordinates in text format
- Location tracking will still work even without the map
- Clear error messages will guide you through the setup process

