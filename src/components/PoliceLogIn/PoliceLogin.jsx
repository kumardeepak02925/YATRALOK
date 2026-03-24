import React, { useState } from "react";
import "./PoliceLogin.css";

const PoliceLogin = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Police Login Data:", formData);
    // TODO: Add API call for police login
  };

  return (
    <div className="police-login-container">
      {/* Floating background accent */}
      <div className="accent-illustration"></div>

      <div className="police-login-card">
        <div className="police-login-header">
          <h2>Police Login</h2>
          <p>Authorized personnel only. Please log in.</p>
        </div>

        <form onSubmit={handleSubmit} className="police-login-form">
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" onMouseDown={(e) => { const rect = e.currentTarget.getBoundingClientRect(); const x = e.clientX - rect.left; const y = e.clientY - rect.top; e.currentTarget.style.setProperty('--x', x + 'px'); e.currentTarget.style.setProperty('--y', y + 'px'); }}>
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default PoliceLogin;
