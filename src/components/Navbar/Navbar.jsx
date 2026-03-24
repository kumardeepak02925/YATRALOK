import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const navigate = useNavigate();
  const registration = () => {
    navigate("/Regpopup");
  };

  const openAuth = () => setAuthModalOpen(true);
  const closeAuth = () => setAuthModalOpen(false);

  const goRegisterTourist = () => {
    closeAuth();
    navigate("/tourist-registration");
  };
  const goRegisterPolice = () => {
    closeAuth();
    navigate("/police-registration");
  };
  const goLoginTourist = () => {
    closeAuth();
    navigate("/tourist-login"); // ✅ route we added
  };
  const goLoginPolice = () => {
    closeAuth();
    navigate("/police-login"); // <-- correct route for Police Login
  };

  const goHome = () => {
    navigate("/");
    setMenuOpen(false);
    setTimeout(() => {
      document.getElementById("home")?.scrollIntoView({ behavior: "smooth" });
    }, 0);
  };

  return (
    <header className="header">
      {/* Logo */}
      <div className="logo-section" onClick={goHome} role="button" tabIndex={0}>
        <div className="logo-icon"></div>
        <h2 className="logo-text">YatraLok</h2>
      </div>

      {/* Nav Links */}
      <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
        <a href="#home" onClick={(e) => { e.preventDefault(); navigate("/"); setMenuOpen(false); setTimeout(() => { document.getElementById("home")?.scrollIntoView({ behavior: "smooth" }); }, 0); }}>Home</a>
        <a href="#core-features" onClick={(e) => { e.preventDefault(); navigate("/"); setMenuOpen(false); setTimeout(() => { document.getElementById("core-features")?.scrollIntoView({ behavior: "smooth" }); }, 0); }}>Features</a>
        <a href="#challenges-solutions" onClick={(e) => { e.preventDefault(); navigate("/"); setMenuOpen(false); setTimeout(() => { document.getElementById("challenges-solutions")?.scrollIntoView({ behavior: "smooth" }); }, 0); }}>Solutions</a>
        <a href="#data-privacy" onClick={(e) => { e.preventDefault(); navigate("/"); setMenuOpen(false); setTimeout(() => { document.getElementById("data-privacy")?.scrollIntoView({ behavior: "smooth" }); }, 0); }}>Privacy</a>
      </nav>

      {/* Buttons */}
      <div className="action-buttons">
        <button className="btn btn-primary">Download App</button>
        <button className="btn btn-secondary" onClick={openAuth}>
          Register/Login
        </button>
      </div>

      {/* Mobile Menu Toggle */}
      <button className="menu-btn" onClick={() => setMenuOpen((prev) => !prev)}>
        <span className="material-symbols-outlined">menu</span>
      </button>

      {authModalOpen && (
        <div className="auth-overlay" onClick={closeAuth}>
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <div className="auth-header">
              <h3>Welcome</h3>
              <button className="auth-close" onClick={closeAuth} aria-label="Close">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <p className="auth-subtitle">Choose an option to continue</p>

            <div className="auth-grid">
              <button className="btn btn-primary" onClick={goRegisterTourist}>Register as Tourist</button>
              <button className="btn btn-primary" onClick={goRegisterPolice}>Register as Police</button>
              <button className="btn btn-secondary" onClick={goLoginTourist}>Login as Tourist</button>
              <button className="btn btn-outline" onClick={goLoginPolice}>Login as Police</button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
