import React from "react";
import "./ChallengesSolutions.css";

const ChallengesSolutions = () => {
  return (
    <section id="challenges-solutions" className="challenges-section">
      <div className="challenges-container">
        <h2 className="section-title">Challenges vs. Solutions</h2>
        <div className="challenges-grid">
          {/* Challenges */}
          <div className="challenges-box challenges">
            <h3 className="box-title">
              <span className="icon">⚠️</span>
              Common Tourist Problems
            </h3>
            <div className="item">
              <span className="material-symbols-outlined red">explore_off</span>
              <div className="item-content">
                <h4>Getting Lost</h4>
                <p>Navigating unfamiliar cities and locations without proper guidance or maps.</p>
              </div>
            </div>
            <div className="item">
              <span className="material-symbols-outlined red">translate</span>
              <div className="item-content">
                <h4>Language Barriers</h4>
                <p>Difficulty communicating with locals and understanding directions or information.</p>
              </div>
            </div>
            <div className="item">
              <span className="material-symbols-outlined red">security</span>
              <div className="item-content">
                <h4>Safety Concerns</h4>
                <p>Feeling vulnerable in unknown environments without proper safety measures.</p>
              </div>
            </div>
          </div>

          {/* Solutions */}
          <div className="challenges-box solutions">
            <h3 className="box-title">
              <span className="icon">💡</span>
              YatraLok&apos;s Solutions
            </h3>
            <div className="item teal">
              <span className="material-symbols-outlined teal-icon">
                location_on
              </span>
              <div className="item-content">
                <h4>Real-time Location Sharing</h4>
                <p>Share your location with trusted contacts for enhanced safety and peace of mind.</p>
              </div>
            </div>
            <div className="item teal">
              <span className="material-symbols-outlined teal-icon">
                g_translate
              </span>
              <div className="item-content">
                <h4>Multi-language Support</h4>
                <p>Break down language barriers with instant translation and local language assistance.</p>
              </div>
            </div>
            <div className="item teal">
              <span className="material-symbols-outlined teal-icon">
                health_and_safety
              </span>
              <div className="item-content">
                <h4>Emergency Assistance</h4>
                <p>Get immediate help with emergency contacts and quick response features.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ChallengesSolutions;
