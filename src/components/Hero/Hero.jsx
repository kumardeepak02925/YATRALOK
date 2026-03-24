import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Hero.css";

const Hero = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [step, setStep] = useState("main"); // "main" | "register" | "login"
  const navigate = useNavigate();

  const openModal = () => {
    setIsModalOpen(true);
    setStep("main");
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setStep("main");
  };

  const goToRegister = () => {
    setStep("register");
  };

  const goToLogin = () => {
    setStep("login");
  };

  const downloadApp = () => {
    // TODO: replace with real store link
    window.open("#download", "_blank");
  };

  return (
    <section id="home" className="hero">
      {/* Background image */}
      <div className="hero-bg"></div>

      {/* Gradient overlay */}
      <div className="hero-overlay"></div>

      {/* Content */}
      <div className="hero-content">
        <h1>Smart, Secure &amp; Safe Travel for Every Tourist</h1>
        <div className="hero-buttons">
          <button className="btn btn-primary" onClick={openModal}>
            Get Started
          </button>
        </div>
      </div>

      {isModalOpen && (
        <div className="getstarted-overlay" onClick={closeModal}>
          <div
            className="getstarted-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="getstarted-header">
              <h3>Welcome to YatraLok</h3>
              <button
                className="getstarted-close"
                onClick={closeModal}
                aria-label="Close"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {step === "main" && (
              <>
                <p className="getstarted-subtitle">
                  Choose how you want to continue
                </p>
                <div className="getstarted-actions">
                  <button className="btn btn-primary" onClick={downloadApp}>
                    Download App
                  </button>
                  <button className="btn btn-secondary" onClick={goToRegister}>
                    Register
                  </button>
                  <button className="btn btn-outline" onClick={goToLogin}>
                    Login
                  </button>
                </div>
              </>
            )}

            {step === "register" && (
              <>
                <p className="getstarted-subtitle">
                  Select your registration type
                </p>
                <div className="getstarted-actions">
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      closeModal();
                      navigate("/tourist-registration");
                    }}
                  >
                    Register as Tourist
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => {
                      closeModal();
                      navigate("/police-registration");
                    }}
                  >
                    Register as Police
                  </button>
                </div>
              </>
            )}

            {step === "login" && (
              <>
                <p className="getstarted-subtitle">Select your login type</p>
                <div className="getstarted-actions">
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      closeModal();
                      navigate("/tourist-login");
                    }}
                  >
                    Login as Tourist
                  </button>
                  <button
                    className="btn btn-secondary"
                    onClick={() => {
                      closeModal();
                      navigate("/police-login");
                    }}
                  >
                    Login as Police
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default Hero;
