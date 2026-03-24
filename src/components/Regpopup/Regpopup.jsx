import { useState } from "react";
import "./Regpopup.css";

const Regpopup = () => {
  const [role, setRole] = useState(""); // empty by default
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    policeId: "",
    designation: "",
    dutyArea: "",
  });

  // handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form Data:", { role, ...formData });
    alert(`Registered successfully as ${role}`);
  };

  return (
    <div className="register">
      <div className="register-container">
        <h2 className="register-title">Register {role ? `as ${role}` : ""}</h2>

        {/* Registration Form */}
        <form className="register-form" onSubmit={handleSubmit}>
          {/* Common Fields */}
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          {/* Gender Dropdown */}
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            required
          >
            <option value="" disabled hidden>
              Select Gender
            </option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>

          {/* Role Selection */}
          <div className="role-select">
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            >
              <option value="" disabled hidden>
                Select Role
              </option>
              <option value="Tourist">Tourist</option>
              <option value="Police">Police</option>
            </select>
          </div>

          {/* Role Specific Fields */}
          {role === "Police" && (
            <>
              <input
                type="text"
                name="policeId"
                placeholder="Police ID"
                value={formData.policeId}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="designation"
                placeholder="Designation"
                value={formData.designation}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="dutyArea"
                placeholder="Area of Duty"
                value={formData.dutyArea}
                onChange={handleChange}
                required
              />
            </>
          )}

          <button type="submit" className="btn-submit">
            Register
          </button>
        </form>
      </div>
    </div>
  );
};

export default Regpopup;
