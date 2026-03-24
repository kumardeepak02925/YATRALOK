import React, { useEffect, useState } from "react";
import { getApiBaseUrl } from "../../utils/apiBase";

const ProfileSection = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [isAvatarEditing, setIsAvatarEditing] = useState(false);

  const [userProfile, setUserProfile] = useState({
    name: "",
    dob: "",
    phone: "",
    address: "",
    email: "",
    gender: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [avatar, setAvatar] = useState("");

  const sampleAvatars = [
    "https://i.pravatar.cc/150?img=1",
    "https://i.pravatar.cc/150?img=2",
    "https://i.pravatar.cc/150?img=3",
    "https://i.pravatar.cc/150?img=4",
    "https://i.pravatar.cc/150?img=5",
    "https://i.pravatar.cc/150?img=6",
  ];

  const handleEditSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setUserProfile((prev) => ({
      ...prev,
      email: formData.get("email") || prev.email,
      address: formData.get("address") || prev.address,
      dob: formData.get("dob") || prev.dob,
    }));
    setIsEditing(false);
  };

  useEffect(() => {
    setLoading(true);
    setError("");
    try {
      const raw = localStorage.getItem("yt_user");
      const user = raw ? JSON.parse(raw) : null;
      const sno = user && (user.Sno || user.sno);
      if (!sno) {
        // Fallback to name only if user object missing
        const name = localStorage.getItem("yt_name") || "Traveler";
        setUserProfile((prev) => ({ ...prev, name }));
        setLoading(false);
        return;
      }
      fetch(`${getApiBaseUrl()}/api/tourist/${sno}`)
        .then(async (r) => {
          const data = await r.json().catch(() => ({}));
          if (!r.ok || !data.success) throw new Error(data.message || "Failed to load profile");
          const u = data.user || {};
          setUserProfile({
            name: u.TouristName || "",
            dob: u.DOB || u.Dob || "",
            phone: u.PhoneNo || "",
            address: u.Address || "",
            email: u.EmailId || "",
            gender: u.Gender || "",
          });
          setLoading(false);
        })
        .catch((err) => { setError(err.message || "Failed to load profile"); setLoading(false); });
    } catch (e) {
      setError("Failed to read local user");
      setLoading(false);
    }
  }, []);

  return (
    <div className="tdb-card">
      <div className="tdb-profile-header">
        <div className="tdb-avatar-wrap">
          <div className="tdb-avatar">
            {avatar ? (
              <img src={avatar} alt="Avatar" />
            ) : (
              <span className="material-symbols-outlined">account_circle</span>
            )}
          </div>
          <button
            type="button"
            className="tdb-avatar-edit"
            onClick={() => setIsAvatarEditing(true)}
            aria-label="Change avatar"
          >
            <span className="material-symbols-outlined">photo_camera</span>
          </button>
        </div>
        <h3 className="tdb-profile-name">{userProfile.name}</h3>
        <p className="tdb-profile-email">{userProfile.email}</p>
        <button
          type="button"
          className="btn btn-primary tdb-edit-btn"
          onClick={() => setIsEditing(true)}
        >
          <span className="material-symbols-outlined">edit</span>
          <span>Edit</span>
        </button>
      </div>

      {error && (<div className="form-error" role="alert" style={{ marginTop: 12 }}>{error}</div>)}
      {loading ? (
        <div style={{ textAlign: "center", color: "var(--text-secondary)", marginTop: 12 }}>Loading profile...</div>
      ) : (
      <div className="tdb-profile-grid">
        <div className="tdb-info-tile">
          <span className="tdb-info-label">Date of Birth</span>
          <span className="tdb-info-value">
  {userProfile.dob ? new Date(userProfile.dob).toLocaleDateString("en-GB") : ""}
</span>

        </div>
        <div className="tdb-info-tile">
          <span className="tdb-info-label">Phone</span>
          <span className="tdb-info-value">{userProfile.phone}</span>
        </div>
        <div className="tdb-info-tile">
          <span className="tdb-info-label">Gender</span>
          <span className="tdb-info-value">{userProfile.gender}</span>
        </div>
        <div className="tdb-info-tile tdb-span-2">
          <span className="tdb-info-label">Address</span>
          <span className="tdb-info-value">{userProfile.address}</span>
        </div>
      </div>
      )}

      {isEditing && (
        <div className="tdb-modal" role="dialog" aria-modal="true">
          <div className="tdb-modal-body">
            <div className="tdb-modal-header">
              <h2>Edit Profile</h2>
              <button className="tdb-modal-close" onClick={() => setIsEditing(false)} aria-label="Close">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form className="tdb-form" onSubmit={handleEditSubmit}>
              <label>
                <span>Email</span>
                <input type="email" name="email" defaultValue={userProfile.email} />
              </label>
              <label>
                <span>Address</span>
                <input type="text" name="address" defaultValue={userProfile.address} />
              </label>
              <label>
                <span>Date of Birth</span>
                <input type="date" name="dob" defaultValue={userProfile.dob} />
              </label>
              <div className="tdb-modal-actions">
                <button type="button" className="btn" onClick={() => setIsEditing(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAvatarEditing && (
        <div className="tdb-modal" role="dialog" aria-modal="true">
          <div className="tdb-modal-body">
            <div className="tdb-modal-header">
              <h2>Choose Avatar</h2>
              <button className="tdb-modal-close" onClick={() => setIsAvatarEditing(false)} aria-label="Close">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="tdb-avatar-grid">
              {sampleAvatars.map((img, i) => (
                <button key={i} type="button" className="tdb-avatar-option" onClick={() => { setAvatar(img); setIsAvatarEditing(false); }}>
                  <img src={img} alt="Sample Avatar" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileSection;




