import React, { useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import "./TouristRegistration.css";
import { sanitizePhoneDigits, COUNTRY_CODES } from "../../utils/phoneUtils";
import { getApiBaseUrl } from "../../utils/apiBase";

const TouristRegistration = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    address: "",
    phone: "",
    gender: "",
    dob: "",
    password: "",
    confirmPassword: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [countryCode, setCountryCode] = useState("+91");
  const [isCodeOpen, setIsCodeOpen] = useState(false);
  const [codeSearch, setCodeSearch] = useState("");

  const countryCodes = useMemo(() => COUNTRY_CODES, []);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    const nextValue = name === "phone" ? sanitizePhoneDigits(value) : value;
    setFormData((prev) => ({ ...prev, [name]: nextValue }));
    setErrorMessage("");
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }
    const { confirmPassword, phone, ...rest } = formData;
    const fullPhone = `${countryCode}${phone}`;
    const payload = { ...rest, phone: fullPhone };
    fetch(`${getApiBaseUrl()}/api/tourist/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        address: formData.address,
        gender: formData.gender,
        dob: formData.dob,
        phone: fullPhone,
        password: formData.password,
      }),
    })
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.message || "Registration failed");
        return data;
      })
      .then(() => {
        setSuccessMessage("Registration successful! Redirecting to login...");
        setTimeout(() => navigate("/tourist-login"), 1500);
      })
      .catch((err) => setErrorMessage(err.message || "Registration failed"));
  };

  return (
    <div className="tourist-registration-container">
      <div className="accent-illustration" aria-hidden="true"></div>
      <div className="tourist-registration-card">
        <div className="tourist-registration-header">
          <h2>Tourist Registration</h2>
          <p>Join YatraLok and travel with confidence</p>
        </div>
        
        <form onSubmit={handleSubmit} className="tourist-registration-form">
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="dob">Date of Birth</label>
            <input
              type="date"
              id="dob"
              name="dob"
              value={formData.dob}
              onChange={handleChange}
              placeholder="Enter your Date of Birth"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter your address"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone Number</label>
            <div className="phone-input-group">
              <button
                type="button"
                className="country-code-button"
                onClick={() => setIsCodeOpen((v) => !v)}
                aria-label="Select country code"
                title="Select country code"
              >
                <span className="code">{countryCode}</span>
                <span className="material-symbols-outlined icon">arrow_drop_down</span>
              </button>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                maxLength={10}
                inputMode="numeric"
                required
              />
              {isCodeOpen && (
                <div className="dropdown-panel" role="listbox">
                  <input
                    type="text"
                    placeholder="Search country or code"
                    value={codeSearch}
                    onChange={(e) => setCodeSearch(e.target.value)}
                    className="dropdown-search"
                  />
                  {countryCodes
                    .filter((c) =>
                      (c.country + " " + c.code).toLowerCase().includes(codeSearch.toLowerCase())
                    )
                    .map((c) => (
                      <button
                        key={c.country + c.code}
                        type="button"
                        onClick={() => { setCountryCode(c.code); setIsCodeOpen(false); }}
                        className="dropdown-item"
                      >
                        <span>{c.country}</span>
                        <span>{c.code}</span>
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>Gender</label>
            <div className="gender-options">
              <label className="radio-option">
                <input
                  type="radio"
                  name="gender"
                  value="Male"
                  checked={formData.gender === "Male"}
                  onChange={handleChange}
                  required
                />
                <span className="radio-label">Male</span>
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name="gender"
                  value="Female"
                  checked={formData.gender === "Female"}
                  onChange={handleChange}
                  required
                />
                <span className="radio-label">Female</span>
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name="gender"
                  value="Other"
                  checked={formData.gender === "Other"}
                  onChange={handleChange}
                  required
                />
                <span className="radio-label">Other</span>
              </label>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">New Password</label>
            <div className="input-group">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a strong password"
                required
              />
              <button type="button" className="toggle-visibility" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>
                <span className="material-symbols-outlined">{showPassword ? "visibility_off" : "visibility"}</span>
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="input-group">
              <input
                type={showConfirm ? "text" : "password"}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                required
              />
              <button type="button" className="toggle-visibility" onClick={() => setShowConfirm((v) => !v)} aria-label={showConfirm ? "Hide password" : "Show password"}>
                <span className="material-symbols-outlined">{showConfirm ? "visibility_off" : "visibility"}</span>
              </button>
            </div>
          </div>

          {errorMessage && (
            <div className="form-error" role="alert">{errorMessage}</div>
          )}
          {successMessage && (
            <div className="form-success" role="status">{successMessage}</div>
          )}

          <button type="submit" className="btn btn-primary" onMouseDown={(e) => { const rect = e.currentTarget.getBoundingClientRect(); const x = e.clientX - rect.left; const y = e.clientY - rect.top; e.currentTarget.style.setProperty('--x', x + 'px'); e.currentTarget.style.setProperty('--y', y + 'px'); }}>
            Register as Tourist
          </button>
        </form>
      </div>
    </div>
  );
};

export default TouristRegistration;
