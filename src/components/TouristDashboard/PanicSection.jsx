import React from "react";

const PanicSection = ({ panicActive, triggerPanic, panicLoading, panicMessage, geofenceStatus }) => (
  <div className="tdb-card" style={{ maxWidth: 560, margin: "24px auto", textAlign: "center" }}>
    <h3 className="tdb-card-title" style={{ color: "#dc2626" }}>Panic</h3>
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:14 }}>
      <button
        onClick={triggerPanic}
        disabled={panicLoading}
        className={`tdb-sos-button${panicActive ? " active" : ""}`}
        aria-label="Emergency SOS"
      >
        <span>{panicLoading ? "..." : "SOS"}</span>
      </button>
      <div className="tdb-sos-note">PRESS THIS BUTTON ONLY IN EMERGENCY</div>
      <div className={`tdb-zone-badge ${geofenceStatus === "unsafe" ? "unsafe" : "safe"}`}>
        Current Area: {geofenceStatus === "unsafe" ? "Unsafe Zone" : "Safe Zone"}
      </div>
      {panicMessage && (
        <p style={{ color: panicActive ? "#dc2626" : "#166534", fontWeight: 700, marginTop: 6 }}>{panicMessage}</p>
      )}
    </div>
  </div>
);

export default PanicSection;



