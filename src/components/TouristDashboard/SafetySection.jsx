import React from "react";

const SafetySection = ({ safetyScore, geofenceStatus, locationError }) => {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safetyScore / 100) * circumference;
  const strokeColor = safetyScore > 70 ? "#16a34a" : safetyScore > 40 ? "#ea580c" : "#dc2626";
  const isUnsafeZone = geofenceStatus === "unsafe";
  const isSafeZone = geofenceStatus === "safe";
  const zoneText = isUnsafeZone
    ? "Unsafe Zone"
    : isSafeZone
      ? "Safe Zone"
      : "Checking location...";

  return (
    <div className="tdb-card" style={{ maxWidth: 520, margin: "0 auto" }}>
      <h3 className="tdb-card-title" style={{ color: "var(--success-700, #166534)" }}>Safety Score</h3>
      <div className={`tdb-zone-badge ${isUnsafeZone ? "unsafe" : isSafeZone ? "safe" : "pending"}`}>
        {zoneText}
      </div>
      {locationError && <p className="tdb-zone-error">{locationError}</p>}

      <div className="tdb-safety-wrap">
        <svg className="tdb-safety-svg" viewBox="0 0 100 100" aria-label="Safety score chart">
          <circle cx="50" cy="50" r={radius} stroke="#e5e7eb" strokeWidth="10" fill="none" />
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke={strokeColor}
            strokeWidth="10"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
            style={{ transition: "stroke-dashoffset 600ms ease, stroke 600ms ease" }}
          />
        </svg>
        <div className="tdb-safety-center">{safetyScore}%</div>
      </div>

      <p className="tdb-safety-desc">
        {isUnsafeZone
          ? "Warning: You are currently in an unsafe zone. Move to a safer area."
          : safetyScore > 70
            ? "Your safety score looks good!"
            : safetyScore > 40
              ? "Your safety score is moderate."
              : "Warning! Low safety score."}
      </p>
    </div>
  );
};

export default SafetySection;












