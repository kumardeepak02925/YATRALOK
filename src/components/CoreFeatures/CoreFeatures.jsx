import React from "react";
import "./CoreFeatures.css"; // Import the CSS file

const features = [
  {
    icon: "badge",
    title: "Digital Tourist ID",
    description:
      "Secure digital identification for tourists, accessible via a mobile app.",
  },
  {
    icon: "phone_iphone",
    title: "Mobile App",
    description:
      "User-friendly mobile app for tourists to access safety features and information.",
  },
  {
    icon: "security",
    title: "AI Anomaly Detection",
    description:
      "AI-powered system that detects unusual patterns and potential threats in real-time.",
  },
  {
    icon: "monitoring",
    title: "Police & Tourism Dashboards",
    description:
      "Comprehensive dashboards for law enforcement and tourism authorities to monitor and respond to incidents.",
  },
  {
    icon: "watch",
    title: "IoT Wearables",
    description:
      "Smart wearables with SOS functionality and location tracking for tourists.",
  },
  {
    icon: "language",
    title: "Multilingual & Inclusive Support",
    description:
      "Support for multiple languages and accessibility features to cater to diverse tourist needs.",
  },
];

const CoreFeatures = () => {
  return (
    <section id="core-features" className="core-features">
      <div className="container">
        <div className="text-center">
          <h2>Core Features</h2>
          <p>
            TravelSafe integrates multiple features to provide a holistic safety
            solution for tourists.
          </p>
        </div>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div className="feature-card" key={index}>
              <div className="icon">
                <span className="material-symbols-outlined">
                  {feature.icon}
                </span>
              </div>
              <div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CoreFeatures;
