# Tourist Safety App - Setup Instructions

## Issues Fixed

### Digital ID Not Showing in Trip Section
The main issue was that the digital ID state wasn't being properly managed in the trip creation form. Here are the fixes implemented:

1. **Added useEffect to check for existing digital ID** when the trip creation modal opens
2. **Added refresh mechanism** to update digital ID status when returning from digital ID creation
3. **Added manual refresh button** for users to manually check digital ID status
4. **Improved digital ID display** to show the actual digital ID value
5. **Added auto-navigation** back to dashboard after successful digital ID creation

## How to Run the Application

### Frontend (React + Vite)
```bash
npm run dev
```
The frontend will be available at: http://localhost:5173

### Backend (Node.js + Express)
```bash
cd backend
node server/index.js
```
The backend will be available at: http://localhost:8000

## Environment Variables Required

Create a `.env` file in the `backend` directory with the following variables:

```env
# Twilio Configuration (for SMS OTP)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Blockchain Configuration (for Digital ID minting)
RPC_URL=http://127.0.0.1:8545
PRIVATE_KEY=your_private_key_here
CONTRACT_ADDRESS=your_contract_address_here
```

## Testing the Digital ID Flow

1. **Start both servers** (frontend and backend)
2. **Navigate to the tourist dashboard** (`/tourist-dashboard`)
3. **Go to the Trips section**
4. **Click "Add New Trip"**
5. **Click "Create Digital ID"** - this will take you to the digital ID creation page
6. **Fill in Aadhaar and mobile number**, then click "Send OTP"
7. **Enter the OTP** and click "Verify"
8. **You'll be automatically redirected back** to the dashboard
9. **Go back to Trips section** and click "Add New Trip" again
10. **The digital ID should now be visible** and you can create a trip

## Key Features

- **Digital ID Creation**: Secure digital ID minting using blockchain
- **Trip Management**: Create and manage tourist trips with digital ID integration
- **Real-time Status Updates**: Digital ID status refreshes automatically
- **Responsive Design**: Works on both desktop and mobile devices
- **Security**: OTP verification and blockchain-based digital IDs

## Troubleshooting

If the digital ID is not showing:
1. Check if the backend server is running on port 8000
2. Verify that the digital ID was successfully created (check browser console)
3. Use the "Refresh Status" button in the trip creation form
4. Check localStorage for the `yt_did` key in browser dev tools

## File Structure

```
src/
├── components/
│   ├── TouristDashboard/
│   │   ├── TripsSection.jsx      # Trip management with digital ID integration
│   │   ├── DigitalIdForm.jsx     # Digital ID creation form
│   │   └── TouristDashBoard.jsx  # Main dashboard component
│   └── ...
└── ...
```


