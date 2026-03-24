import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getApiBaseUrl } from "../../utils/apiBase";
import "./TouristLogin.css";

const TouristLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetch(`${getApiBaseUrl()}/api/tourist/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    })
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.message || "Invalid credentials");
        return data;
      })
      .then(({ user }) => {
        try {
          localStorage.setItem("yt_name", user.TouristName || "Traveler");
          localStorage.setItem("yt_user", JSON.stringify(user));
        } catch (_) {}
        navigate("/tourist-dashboard");
      })
      .catch((err) => alert(err.message || "Login failed"));
  };

  return (
    <div className="tourist-login-container">
      {/* Floating illustration */}
      <div className="accent-illustration"></div>

      <div className="tourist-login-card">
        <div className="tourist-login-header">
          <h2>Tourist Login</h2>
          <p>Welcome back! Please log in to continue.</p>
        </div>

        <form onSubmit={handleSubmit} className="tourist-login-form">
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

export default TouristLogin;
