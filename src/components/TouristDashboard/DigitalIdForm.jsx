import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./TouristDashboard.css";

const DigitalIdForm = () => {
  const navigate = useNavigate();
  const [aadhaar, setAadhaar] = useState("");
  const [mobile, setMobile] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState("");
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [toast, setToast] = useState("");
  const otpInputRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [digitalId, setDigitalId] = useState(null);

  // Send OTP (calls backend)
  const handleSendOtp = async () => {
    if (mobile.trim() === "") {
      alert("Mobile number cannot be empty!");
      return;
    }
    if (!/^\d{12}$/.test(aadhaar)) {
      alert("Aadhaar number must be 12 digits!");
      return;
    }

    try {
      setIsLoading(true);
      const res = await fetch("http://localhost:8000/api/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: mobile }),
      });

      const data = await res.json();
      setIsLoading(false);

      if (data.success) {
        setShowOtp(true);
        // In DEV mode, show the OTP directly to user
        if (data.devMode && data.otp) {
          setToast(`OTP: ${data.otp} (DEV mode - use this OTP to verify)`);
          // Auto-fill OTP in DEV mode for convenience
          setOtp(data.otp);
        } else {
          setToast("OTP sent to your mobile number");
        }
        setTimeout(() => setToast(""), 5000);
      } else {
        // Even if there's an error, check if OTP is returned (e.g., same number issue)
        if (data.otp) {
          setShowOtp(true);
          setToast(`OTP: ${data.otp} (${data.warning || 'Use this OTP to verify'})`);
          setOtp(data.otp);
          setTimeout(() => setToast(""), 5000);
        } else {
          alert(data.message || "Failed to send OTP");
        }
      }
    } catch (err) {
      setIsLoading(false);
      alert("Error sending OTP: " + err.message);
    }
  };

  // Verify OTP & Create Digital ID
  const handleVerifyOtp = async () => {
    if (!otp || otp.length < 6) {
      alert("Please enter the 6-digit OTP.");
      return;
    }

    try {
      setIsLoading(true);
      
      // First verify OTP with backend
      const verifyResponse = await fetch("http://localhost:8000/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          phone: mobile, 
          otp: otp, 
          aadhaar: aadhaar 
        }),
      });

      const verifyData = await verifyResponse.json();
      
      if (!verifyData.success) {
        alert(verifyData.message || "Invalid OTP. Please try again.");
        setIsLoading(false);
        return;
      }

      // OTP verified! Use the digital ID from backend (or generate one if in mock mode)
      const generatedDigitalId = verifyData.digitalID || `DID_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      setIsOtpVerified(true);
      setDigitalId(generatedDigitalId);

      // Save locally
      try {
        localStorage.setItem("yt_did", generatedDigitalId);
        localStorage.setItem("yt_tokenId", "1");
        if (aadhaar) localStorage.setItem("yt_aadhaar", aadhaar);
        if (mobile) localStorage.setItem("yt_mobile", mobile);
      } catch (_) {}

      // Store in database
      try {
        const userData = JSON.parse(localStorage.getItem('yt_user') || '{}');
        const touristId = userData.Sno;
        
        if (!touristId) {
          setToast("Digital ID created but failed to store in database - user not logged in");
          return;
        }

        console.log("🔄 Storing digital ID in database...");
        console.log("   Digital ID:", generatedDigitalId);
        console.log("   Tourist ID:", touristId);
        console.log("   Phone:", mobile);
        console.log("   Aadhaar:", aadhaar);

        const dbResponse = await fetch("http://localhost:5000/api/digital-id/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            digital_id: generatedDigitalId,
            aadhaar: aadhaar,
            phone: mobile,
            tourist_id: touristId
          }),
        });
        
        const dbResult = await dbResponse.json();
        console.log("Database response:", dbResult);
        
        if (dbResult.success) {
          setToast("Digital ID created and stored successfully!");
        } else {
          setToast("Digital ID created but failed to store in database: " + dbResult.message);
        }
      } catch (dbError) {
        console.error("Database storage error:", dbError);
        setToast("Digital ID created but failed to store in database");
      }
      
      setIsLoading(false);
      setTimeout(() => setToast(""), 2000);
      
    } catch (err) {
      setIsLoading(false);
      alert("Error creating Digital ID: " + err.message);
    }
  };

  const handleFinish = () => {
    alert("Digital ID created successfully!");
    navigate("/tourist-dashboard");
  };

  // Auto-navigate back to dashboard after successful creation
  useEffect(() => {
    if (isOtpVerified && digitalId) {
      const timer = setTimeout(() => {
        navigate("/tourist-dashboard");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isOtpVerified, digitalId, navigate]);

  useEffect(() => {
    if (showOtp && otpInputRef.current) {
      otpInputRef.current.focus();
    }
  }, [showOtp]);

  return (
    <div className="tdb-did-wrap">
      <div className="tdb-did-card">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <button
            type="button"
            className="btn"
            onClick={() => navigate(-1)}
            aria-label="Go back"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h2 className="tdb-card-title" style={{ margin: 0 }}>
            Create Your Digital ID
          </h2>
          <span className="tdb-badge tdb-badge-secure" aria-label="Secure badge">
            Secure
          </span>
        </div>

        <p className="tdb-did-sub" style={{ textAlign: "center" }}>
          Use a valid Aadhaar and your mobile number. We will send an OTP for
          verification.
        </p>

        <div className="tdb-form">
          <label>
            <span>Aadhaar Number</span>
            <input
              type="text"
              value={aadhaar}
              onChange={(e) =>
                setAadhaar(e.target.value.replace(/\D/g, "").slice(0, 12))
              }
              placeholder="Enter 12-digit Aadhaar"
              maxLength={12}
            />
          </label>

          <label>
            <span>Mobile Number</span>
            <input
              type="tel"
              value={mobile}
              onChange={(e) =>
                setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              placeholder="Enter mobile number"
            />
          </label>

          {!showOtp && (
            <button
              onClick={handleSendOtp}
              className="btn btn-primary"
              type="button"
              disabled={isLoading}
            >
              {isLoading ? "Sending..." : "Send OTP"}
            </button>
          )}

          {showOtp && (
            <div className="tdb-inline-row" style={{ marginTop: 4 }}>
              <label style={{ flex: 1 }}>
                <span>Enter OTP</span>
                <input
                  ref={otpInputRef}
                  type="text"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="Enter OTP"
                />
              </label>
              <button
                onClick={handleVerifyOtp}
                className="btn btn-primary tdb-verify-btn"
                type="button"
                disabled={isLoading || isOtpVerified}
              >
                {isOtpVerified ? "Verified" : "Verify"}
              </button>
            </div>
          )}

          {isOtpVerified && digitalId && (
            <div style={{ marginTop: "20px", padding: "15px", backgroundColor: "#f0f9ff", border: "1px solid #0ea5e9", borderRadius: "8px" }}>
              <h4 style={{ color: "#0369a1", margin: "0 0 10px 0" }}>🎉 Digital ID Created Successfully!</h4>
              <div style={{ marginBottom: "10px" }}>
                <strong>Your Digital ID:</strong>
                <div style={{ 
                  fontFamily: "monospace", 
                  backgroundColor: "#1e293b", 
                  color: "#f1f5f9", 
                  padding: "8px 12px", 
                  borderRadius: "4px", 
                  marginTop: "5px",
                  wordBreak: "break-all"
                }}>
                  {digitalId}
                </div>
              </div>
              <button
                onClick={handleFinish}
                className="btn btn-primary"
                type="button"
                style={{ width: "100%" }}
              >
                Finish & Go to Dashboard
              </button>
            </div>
          )}

          {toast && (
            <div
              className="tdb-toast success"
              role="status"
              aria-live="polite"
              style={{ marginTop: 8 }}
            >
              {toast}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DigitalIdForm;
