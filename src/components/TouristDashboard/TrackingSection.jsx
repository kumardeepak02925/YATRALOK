import React, { useState, useEffect, useCallback } from "react";
import { GoogleMap, Marker, Circle, useJsApiLoader } from "@react-google-maps/api";

const TrackingSection = () => {
  const [location, setLocation] = useState({ lat: null, lng: null, accuracy: null });
  const [error, setError] = useState(null);
  const [follow, setFollow] = useState(true); // auto-follow like Google Maps
  const [mapError, setMapError] = useState(null);
  const [permissionStatus, setPermissionStatus] = useState("unknown"); // unknown, granted, denied, prompt
  const [isRequestingLocation, setIsRequestingLocation] = useState(false);

  console.log("TrackingSection rendering...", { location, error, mapError, permissionStatus });

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
    libraries: ["places"],
  });

  // Check geolocation permission status
  const checkPermissionStatus = useCallback(() => {
    if (!navigator.permissions) {
      setPermissionStatus("unknown");
      return;
    }

    navigator.permissions.query({ name: "geolocation" }).then((result) => {
      setPermissionStatus(result.state);
    }).catch(() => {
      setPermissionStatus("unknown");
    });
  }, []);

  // Request location permission and start tracking
  const requestLocationPermission = useCallback(async () => {
    if (!("geolocation" in navigator)) {
      setError("Geolocation is not supported by your browser.");
      setPermissionStatus("denied");
      return;
    }

    setIsRequestingLocation(true);
    setError(null);

    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 10000,
        });
      });

      setLocation({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
      });
      setPermissionStatus("granted");
      setError(null);
    } catch (err) {
      console.error("Geolocation error:", err);
      if (err.code === 1) {
        setError("Location access denied. Please allow location access to use tracking.");
        setPermissionStatus("denied");
      } else if (err.code === 2) {
        setError("Location unavailable. Please check your GPS settings.");
        setPermissionStatus("denied");
      } else if (err.code === 3) {
        setError("Location request timed out. Please try again.");
        setPermissionStatus("denied");
      } else {
        setError("Unable to fetch location. Please try again.");
        setPermissionStatus("denied");
      }
    } finally {
      setIsRequestingLocation(false);
    }
  }, []);

  // Start continuous location tracking
  const startLocationTracking = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
        setError(null);
      },
      (err) => {
        console.error("Geolocation tracking error:", err);
        if (err.code === 1) {
          setError("Location access denied. Please allow location access to use tracking.");
          setPermissionStatus("denied");
        } else if (err.code === 2) {
          setError("Location unavailable. Please check your GPS settings.");
        } else {
          setError("Unable to track location. Please try again.");
        }
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  // Handle map loading errors
  useEffect(() => {
    if (loadError) {
      console.error("Google Maps API Error:", loadError);
      if (loadError.message?.includes("ERR_BLOCKED_BY_CLIENT")) {
        setMapError("Google Maps is blocked by your browser or ad blocker. Please disable ad blocking for this site or check your browser settings.");
      } else if (loadError.message?.includes("API key")) {
        setMapError("Google Maps API key is missing or invalid. Please check your environment configuration.");
      } else {
        setMapError("Failed to load Google Maps. Please check your internet connection and try again.");
      }
    }
  }, [loadError]);

  // Check for API key
  useEffect(() => {
    if (!import.meta.env.VITE_GOOGLE_MAPS_API_KEY) {
      setMapError("Google Maps API key is not configured. Please add VITE_GOOGLE_MAPS_API_KEY to your .env file.");
    }
  }, []);

  // Check permission status on component mount
  useEffect(() => {
    checkPermissionStatus();
  }, [checkPermissionStatus]);

  // Auto-request location permission when component mounts
  useEffect(() => {
    if (permissionStatus === "prompt" || permissionStatus === "unknown") {
      requestLocationPermission();
    } else if (permissionStatus === "granted" && !location.lat) {
      requestLocationPermission();
    }
  }, [permissionStatus, requestLocationPermission, location.lat]);

  // Start continuous tracking when location is available
  useEffect(() => {
    if (location.lat && location.lng && permissionStatus === "granted") {
      const cleanup = startLocationTracking();
      return cleanup;
    }
  }, [location.lat, location.lng, permissionStatus, startLocationTracking]);

  const handleDrag = useCallback(() => {
    // Stop following if user drags/zooms the map
    setFollow(false);
  }, []);

  const recenter = () => {
    // Enable follow mode again
    setFollow(true);
  };

  return (
    <div className="tdb-card" style={{ maxWidth: 720, margin: "0 auto" }}>
      <h3 className="tdb-card-title" style={{ color: "var(--primary-700)" }}>
        Live Tracking
      </h3>

      {error && (
        <div style={{ 
          background: "#fef2f2", 
          border: "1px solid #fecaca", 
          borderRadius: "8px", 
          padding: "12px", 
          marginBottom: "16px",
          color: "#dc2626"
        }}>
          <strong>Location Error:</strong> {error}
        </div>
      )}

      {mapError && (
        <div style={{ 
          background: "#fef3c7", 
          border: "1px solid #fde68a", 
          borderRadius: "8px", 
          padding: "12px", 
          marginBottom: "16px",
          color: "#d97706"
        }}>
          <strong>Map Error:</strong> {mapError}
          <div style={{ marginTop: "8px", fontSize: "14px" }}>
            <p><strong>Solutions:</strong></p>
            <ul style={{ margin: "4px 0", paddingLeft: "20px" }}>
              <li>Disable ad blocker for this site</li>
              <li>Check if Google Maps API key is configured in .env file</li>
              <li>Ensure Maps JavaScript API is enabled in Google Cloud Console</li>
              <li>Try refreshing the page</li>
            </ul>
          </div>
        </div>
      )}

      {/* Permission denied state */}
      {permissionStatus === "denied" && !location.lat ? (
        <div style={{ 
          background: "#fef2f2", 
          border: "1px solid #fecaca", 
          borderRadius: "8px", 
          padding: "20px", 
          textAlign: "center"
        }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>🚫</div>
          <h4 style={{ margin: "0 0 8px 0", color: "#dc2626" }}>
            Location Access Denied
          </h4>
          <p style={{ margin: "0 0 16px 0", color: "var(--text-secondary)" }}>
            To use live tracking, please allow location access in your browser.
          </p>
          <button
            onClick={requestLocationPermission}
            disabled={isRequestingLocation}
            style={{
              background: "var(--primary-600)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              padding: "12px 24px",
              fontSize: "16px",
              fontWeight: "600",
              cursor: isRequestingLocation ? "not-allowed" : "pointer",
              opacity: isRequestingLocation ? 0.7 : 1,
              transition: "all 0.2s ease"
            }}
          >
            {isRequestingLocation ? "Requesting..." : "Allow Location Access"}
          </button>
        </div>
      ) : !location.lat || !location.lng ? (
        <div style={{ 
          background: "#f0f9ff", 
          border: "1px solid #bae6fd", 
          borderRadius: "8px", 
          padding: "20px", 
          textAlign: "center"
        }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>📍</div>
          <h4 style={{ margin: "0 0 8px 0", color: "var(--text-primary)" }}>
            {isRequestingLocation ? "Requesting Location..." : "Getting Your Location..."}
          </h4>
          <p style={{ margin: 0, color: "var(--text-secondary)" }}>
            {isRequestingLocation 
              ? "Please allow location access when prompted by your browser."
              : "This may take a few moments..."
            }
          </p>
          {!isRequestingLocation && (
            <button
              onClick={requestLocationPermission}
              style={{
                background: "var(--primary-600)",
                color: "white",
                border: "none",
                borderRadius: "8px",
                padding: "12px 24px",
                fontSize: "16px",
                fontWeight: "600",
                cursor: "pointer",
                marginTop: "16px",
                transition: "all 0.2s ease"
              }}
            >
              Request Location Now
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Location status indicator */}
          <div style={{ 
            background: "#f0fdf4", 
            border: "1px solid #bbf7d0", 
            borderRadius: "8px", 
            padding: "12px", 
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            gap: "8px"
          }}>
            <div style={{ 
              width: "8px", 
              height: "8px", 
              borderRadius: "50%", 
              background: "#22c55e",
              animation: "pulse 2s infinite"
            }}></div>
            <span style={{ color: "#166534", fontWeight: "600" }}>
              Live tracking active
            </span>
            <span style={{ color: "#166534", fontSize: "14px", marginLeft: "auto" }}>
              Accuracy: ±{Math.round(location.accuracy || 0)}m
            </span>
          </div>

          {isLoaded && !mapError ? (
            <div style={{ position: "relative" }}>
              <GoogleMap
                center={follow ? { lat: location.lat, lng: location.lng } : undefined}
                zoom={17}
                onDragStart={handleDrag}
                onZoomChanged={handleDrag}
                mapContainerStyle={{
                  width: "100%",
                  height: "400px",
                  borderRadius: "12px",
                }}
              >
                {/* Blue dot like Google Maps */}
                <Marker
                  position={{ lat: location.lat, lng: location.lng }}
                  icon={isLoaded ? {
                    path: window.google.maps.SymbolPath.CIRCLE,
                    scale: 8,
                    fillColor: "#4285F4", // Google Maps blue
                    fillOpacity: 1,
                    strokeWeight: 2,
                    strokeColor: "white",
                  } : undefined}
                />

                {/* Accuracy circle */}
                <Circle
                  center={{ lat: location.lat, lng: location.lng }}
                  radius={location.accuracy || 20}
                  options={{
                    fillColor: "#4285F4",
                    fillOpacity: 0.2,
                    strokeColor: "#4285F4",
                    strokeOpacity: 0.4,
                    strokeWeight: 1,
                  }}
                />
              </GoogleMap>

              {/* Recenter button */}
              {!follow && (
                <button
                  onClick={recenter}
                  style={{
                    position: "absolute",
                    bottom: "10px",
                    right: "10px",
                    background: "#fff",
                    color: "#4285F4",
                    border: "1px solid #ccc",
                    borderRadius: "50%",
                    width: "40px",
                    height: "40px",
                    cursor: "pointer",
                    fontSize: "18px",
                    boxShadow: "0px 2px 6px rgba(0,0,0,0.2)",
                  }}
                >
                  ⟳
                </button>
              )}
            </div>
          ) : mapError ? (
            <div style={{ 
              background: "#f9fafb", 
              border: "1px solid #e5e7eb", 
              borderRadius: "8px", 
              padding: "20px", 
              textAlign: "center"
            }}>
              <div style={{ fontSize: "48px", marginBottom: "16px" }}>🗺️</div>
              <h4 style={{ margin: "0 0 8px 0", color: "var(--text-primary)" }}>
                Map Unavailable
              </h4>
              <p style={{ margin: 0, color: "var(--text-secondary)" }}>
                Location tracking is working, but the map cannot be displayed.
              </p>
              {location.lat && location.lng && (
                <div style={{ 
                  marginTop: "16px", 
                  padding: "12px", 
                  background: "#f3f4f6", 
                  borderRadius: "6px",
                  fontFamily: "monospace",
                  fontSize: "14px"
                }}>
                  <strong>Your Location:</strong><br />
                  Latitude: {location.lat.toFixed(6)}<br />
                  Longitude: {location.lng.toFixed(6)}<br />
                  Accuracy: ±{Math.round(location.accuracy || 0)} meters
                </div>
              )}
            </div>
          ) : (
            <div style={{ 
              background: "#f0f9ff", 
              border: "1px solid #bae6fd", 
              borderRadius: "8px", 
              padding: "16px", 
              textAlign: "center"
            }}>
              <div style={{ fontSize: "24px", marginBottom: "8px" }}>⏳</div>
              <p style={{ margin: 0, color: "var(--text-secondary)" }}>
                Loading map...
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TrackingSection;

// Add CSS for pulse animation
const style = document.createElement("style");
style.textContent = `
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
`;
document.head.appendChild(style);
