import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./PoliceRegistration.css";
import { sanitizePhoneDigits, COUNTRY_CODES } from "../../utils/phoneUtils";
import { getApiBaseUrl } from "../../utils/apiBase";

const PoliceRegistration = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    policeId: "",
    mobile: "",
    designation: "",
    areaOfDuty: "",
    gender: "",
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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMessage("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }
    fetch(`${getApiBaseUrl()}/api/police/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        policeId: formData.policeId,
        policeName: formData.name,
        email: formData.email,
        contactNo: `${countryCode}${formData.mobile}`,
        designation: formData.designation,
        areaOfDuty: formData.areaOfDuty,
        gender: formData.gender,
        password: formData.password,
      }),
    })
      .then(async (r) => { const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.message || 'Registration failed'); return d; })
      .then(() => { setSuccessMessage("Registration successful! Redirecting to login..."); setTimeout(() => navigate("/police-login"), 1500); })
      .catch((err) => setErrorMessage(err.message || "Registration failed"));
  };

  return (
    <div className="police-registration-container">
      <div className="accent-illustration" aria-hidden="true"></div>
      <div className="police-registration-card">
        <div className="police-registration-header">
          <h2>Police Registration</h2>
          <p>Create your account to access the dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="police-registration-form">
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} placeholder="Enter your name" required />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} placeholder="Enter your email" required />
          </div>

          <div className="form-group">
            <label htmlFor="policeId">Police ID</label>
            <input type="text" id="policeId" name="policeId" value={formData.policeId} onChange={handleChange} placeholder="Enter police ID" required />
          </div>

          <div className="form-group">
            <label htmlFor="mobile">Mobile Number</label>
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
                id="mobile"
                name="mobile"
                value={formData.mobile}
                onChange={(e) => {
                  const onlyDigits = sanitizePhoneDigits(e.target.value);
                  setFormData({ ...formData, mobile: onlyDigits });
                }}
                placeholder="Enter mobile number"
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
            <label htmlFor="designation">Designation</label>
            <select id="designation" name="designation" value={formData.designation} onChange={handleChange} required>
              <option value="" disabled hidden>Select designation</option>
              <option value="Constable">Constable</option>
              <option value="Head Constable">Head Constable</option>
              <option value="Assistant Sub-Inspector (ASI)">Assistant Sub-Inspector (ASI)</option>
              <option value="Sub-Inspector (SI)">Sub-Inspector (SI)</option>
              <option value="Inspector">Inspector</option>
              <option value="Deputy Superintendent of Police (DSP)">Deputy Superintendent of Police (DSP)</option>
              <option value="Additional SP">Additional Superintendent of Police</option>
              <option value="Superintendent of Police (SP)">Superintendent of Police (SP)</option>
              <option value="Senior SP">Senior Superintendent of Police (SSP)</option>
              <option value="Deputy Inspector General (DIG)">Deputy Inspector General (DIG)</option>
              <option value="Inspector General (IG)">Inspector General (IG)</option>
              <option value="Additional DGP">Additional Director General of Police</option>
              <option value="DGP">Director General of Police (DGP)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="areaOfDuty">Area of Duty</label>
            <input type="text" id="areaOfDuty" name="areaOfDuty" value={formData.areaOfDuty} onChange={handleChange} placeholder="Enter area of duty" required />
          </div>

          <div className="form-group">
            <label>Gender</label>
            <div className="gender-options">
              <label className="radio-option"><input type="radio" name="gender" value="Male" checked={formData.gender === "Male"} onChange={handleChange} required /><span className="radio-label">Male</span></label>
              <label className="radio-option"><input type="radio" name="gender" value="Female" checked={formData.gender === "Female"} onChange={handleChange} required /><span className="radio-label">Female</span></label>
              <label className="radio-option"><input type="radio" name="gender" value="Other" checked={formData.gender === "Other"} onChange={handleChange} required /><span className="radio-label">Other</span></label>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-group">
              <input type={showPassword ? "text" : "password"} id="password" name="password" value={formData.password} onChange={handleChange} placeholder="Create a strong password" required />
              <button type="button" className="toggle-visibility" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>
                <span className="material-symbols-outlined">{showPassword ? "visibility_off" : "visibility"}</span>
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="input-group">
              <input type={showConfirm ? "text" : "password"} id="confirmPassword" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Re-enter your password" required />
              <button type="button" className="toggle-visibility" onClick={() => setShowConfirm((v) => !v)} aria-label={showConfirm ? "Hide password" : "Show password"}>
                <span className="material-symbols-outlined">{showConfirm ? "visibility_off" : "visibility"}</span>
              </button>
            </div>
          </div>

          {errorMessage && (<div className="form-error" role="alert">{errorMessage}</div>)}
          {successMessage && (<div className="form-success" role="status">{successMessage}</div>)}

          <button type="submit" className="btn btn-primary" onMouseDown={(e) => { const rect = e.currentTarget.getBoundingClientRect(); const x = e.clientX - rect.left; const y = e.clientY - rect.top; e.currentTarget.style.setProperty('--x', x + 'px'); e.currentTarget.style.setProperty('--y', y + 'px'); }}>Register</button>
        </form>
      </div>
    </div>
  );
};

export default PoliceRegistration;


