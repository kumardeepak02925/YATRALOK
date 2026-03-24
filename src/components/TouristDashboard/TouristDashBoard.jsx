import React, { useState, useMemo, useCallback, useEffect } from "react";
import "./TouristDashboard.css";
import ProfileSection from "./ProfileSection";
import TripsSection from "./TripsSection";
import SafetySection from "./SafetySection";
import PanicSection from "./PanicSection";
import TrackingSection from "./TrackingSection";
import EmergencyContactDetail from "./EmergencyContactDetail";

const DashboardContent = ({
  activeSection,
  safetyScore,
  geofenceStatus,
  locationError,
  panicActive,
  panicLoading,
  panicMessage,
  triggerPanic,
  trips,
  setTrips
}) => {
  return (
    <main className="tdb-content">
      {activeSection === "profile" && <ProfileSection />}
      {activeSection === "trips" && <TripsSection trips={trips} setTrips={setTrips} />}
      {activeSection === "safety" && (
        <SafetySection safetyScore={safetyScore} geofenceStatus={geofenceStatus} locationError={locationError} />
      )}
      {activeSection === "panic" && (
        <PanicSection
          panicActive={panicActive}
          triggerPanic={triggerPanic}
          panicLoading={panicLoading}
          panicMessage={panicMessage}
          geofenceStatus={geofenceStatus}
        />
      )}
      {activeSection === "tracking" && <TrackingSection />}
      {activeSection === "emergency" && <EmergencyContactDetail />}
    </main>
  );
};

const TouristDashboard = () => {
  const [active, setActive] = useState("home");
  const [panicActive, setPanicActive] = useState(false);
  const safetyScore = 86;
  const [trips, setTrips] = useState([]);
  const [recentTrips, setRecentTrips] = useState([]);
  const [userName, setUserName] = useState("Traveler");
  const [geofenceStatus, setGeofenceStatus] = useState("unknown");
  const [locationError, setLocationError] = useState("");
  const [currentLocation, setCurrentLocation] = useState(null);
  const [panicLoading, setPanicLoading] = useState(false);
  const [panicMessage, setPanicMessage] = useState("");

  // Load trips and name from localStorage
  useEffect(() => {
    try {
      const name = localStorage.getItem("yt_name");
      if (name) setUserName(name);
    } catch (_) {}
  }, []);

  // Load trips from database
  const loadTripsFromDatabase = async () => {
    try {
      const phone = localStorage.getItem("yt_mobile");
      if (!phone) return;

      const response = await fetch(`http://localhost:5000/api/trips/${phone}`);
      const result = await response.json();

      if (result.success) {
        // Transform database trips to match frontend format
        const transformedTrips = result.data.map(trip => ({
          name: trip.name,
          from: trip.origin,
          to: trip.destination,
          startDate: trip.start_date,
          endDate: trip.end_date,
          purpose: trip.purpose,
          phone: trip.phone,
          digitalID: trip.digital_id,
          idCard: {
            did: trip.digital_id,
            phone: trip.phone,
            aadhaar: trip.aadhaar || ""
          }
        }));
        setTrips(transformedTrips);
      }
    } catch (error) {
      console.error("Error loading trips:", error);
    }
  };

  // Load trips when component mounts
  useEffect(() => {
    // Clear any localStorage trips first
    localStorage.removeItem("yt_trips");
    loadTripsFromDatabase();
  }, []);

  // Update recent trips whenever trips change
  useEffect(() => {
    setRecentTrips(trips.slice(-5).reverse());
  }, [trips]);

  const getTouristId = useCallback(() => {
    try {
      const userData = localStorage.getItem("yt_user");
      if (!userData) return null;
      const user = JSON.parse(userData);
      return user.Sno || user.sno || null;
    } catch (error) {
      console.error("Error getting tourist ID:", error);
      return null;
    }
  }, []);

  const checkGeofence = useCallback(async (latitude, longitude) => {
    try {
      const response = await fetch("http://localhost:5000/api/geofence/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ latitude, longitude }),
      });
      const result = await response.json();
      if (result.success) {
        setGeofenceStatus(result.areaStatus || "safe");
      } else {
        setGeofenceStatus("unknown");
      }
    } catch (error) {
      console.error("Geofence check error:", error);
      setGeofenceStatus("unknown");
    }
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation not supported by this browser.");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        setCurrentLocation({ latitude, longitude });
        setLocationError("");
        checkGeofence(latitude, longitude);
      },
      (error) => {
        setLocationError(error.message || "Unable to fetch your location.");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 10000,
        timeout: 15000,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [checkGeofence]);

  const items = useMemo(() => [
    { key: "home", label: "Overview", icon: "home" },
    { key: "profile", label: "Profile", icon: "account_circle" },
    { key: "trips", label: "Trips", icon: "map" },
    { key: "safety", label: "Safety", icon: "health_and_safety" },  
    { key: "panic", label: "Panic", icon: "emergency_share" },
    { key: "tracking", label: "Tracking", icon: "my_location" },
    { key: "emergency", label: "Emergency Contacts", icon: "contact_phone" },
  ], []);

  const triggerPanic = useCallback(async () => {
    try {
      setPanicLoading(true);
      setPanicMessage("");
      const touristId = getTouristId();
      if (!touristId) {
        setPanicActive(false);
        setPanicMessage("Please log in before sending SOS.");
        return;
      }
      if (!currentLocation) {
        setPanicActive(false);
        setPanicMessage("Waiting for GPS location. Please allow location access.");
        return;
      }

      const response = await fetch("http://localhost:5000/api/sos/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tourist_id: touristId,
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          zone_status: geofenceStatus,
        }),
      });

      const result = await response.json();
      if (!result.success) {
        setPanicActive(false);
        setPanicMessage(result.message || "SOS sending failed.");
        return;
      }

      setPanicActive(true);
      setPanicMessage(`SOS sent to ${result.notifiedContacts.length} contact(s). Alert ID: ${result.alertId}`);
    } catch (error) {
      console.error("SOS trigger error:", error);
      setPanicActive(false);
      setPanicMessage("Unable to send SOS alert right now.");
    } finally {
      setPanicLoading(false);
    }
  }, [currentLocation, geofenceStatus, getTouristId]);

  return (
    <div className="tdb-container">
      <aside className="tdb-sidebar">
        <div className="tdb-brand">
          <span className="material-symbols-outlined">explore</span>
          <span>YatraLok</span>
        </div>
        <nav className="tdb-nav">
          {items.map((item) => (
            <button
              key={item.key}
              className={`tdb-nav-item${active === item.key ? " active" : ""}`}
              onClick={() => setActive(item.key)}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <section className="tdb-main">
        <header className="tdb-header">
          <h1>{items.find(i => i.key === active)?.label || "Dashboard"}</h1>
          <div className="tdb-header-actions">
            <button className="btn btn-primary tdb-quick-action">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button className="btn btn-primary tdb-quick-action">
              <span className="material-symbols-outlined">settings</span>
            </button>
          </div>
        </header>

        {active === "home" ? (
          <div className="tdb-home">
            <div className="tdb-card" style={{ marginBottom: 16 }}>
              <h2 className="tdb-welcome">Welcome, {userName}</h2>
              <p className="tdb-subtle">Here's a quick overview of your account.</p>
            </div>


            <div className="tdb-card" style={{ marginBottom: 16 }}>
              <div className="tdb-home-row">
                <h3 className="tdb-card-title">Recent Trips</h3>
                <button className="btn" onClick={() => setActive("trips")}>View all</button>
              </div>
              {recentTrips.length > 0 ? (
                <div className="tdb-slider" style={{ padding: 0 }}>
                  {recentTrips.map((trip, idx) => (
                    <div key={idx} className="tdb-trip-card">
                      <h4 className="tdb-trip-title">{trip.name}</h4>
                      <p><span className="tdb-trip-label">From:</span> {trip.from}</p>
                      <p><span className="tdb-trip-label">To:</span> {trip.to}</p>
                      <p><span className="tdb-trip-label">Dates:</span> {trip.startDate} → {trip.endDate}</p>
                      {trip.idCard && (
                        <div className="tdb-idcard" style={{ marginTop:10 }}>
                          <div className="tdb-idcard-head">
                            <h5 className="tdb-idcard-title">Digital ID Card</h5>
                            <span className="tdb-idcard-num">{trip.idCard.did}</span>
                          </div>
                          <div className="tdb-idcard-row"><span className="tdb-idcard-label">Phone:</span><span>{trip.idCard.phone}</span></div>
                          {trip.idCard.aadhaar && (
                            <div className="tdb-idcard-row"><span className="tdb-idcard-label">Aadhaar:</span><span>{trip.idCard.aadhaar}</span></div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="tdb-add-card" onClick={() => setActive("trips")}>
                  <div className="tdb-add-inner">
                    <span className="material-symbols-outlined" style={{ fontSize: 36 }}>add</span>
                    <span className="tdb-add-label">Create your first trip</span>
                  </div>
                </div>
              )}
            </div>

            <div className="tdb-home-grid">
              {items.filter(i => i.key !== "home").map((i) => (
                <button key={i.key} className="tdb-mini-card" onClick={() => setActive(i.key)}>
                  <span className="material-symbols-outlined">{i.icon}</span>
                  <span>{i.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <DashboardContent
            activeSection={active}
            safetyScore={safetyScore}
            geofenceStatus={geofenceStatus}
            locationError={locationError}
            panicActive={panicActive}
            panicLoading={panicLoading}
            panicMessage={panicMessage}
            triggerPanic={triggerPanic}
            trips={trips}
            setTrips={setTrips}
          />
        )}
      </section>
    </div>
  );
};

export default TouristDashboard;
