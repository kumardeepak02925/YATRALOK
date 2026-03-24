import React, { useState, useEffect } from "react";

const EmergencyContactDetail = () => {
  const [contacts, setContacts] = useState([]);
  const [formData, setFormData] = useState({ name: "", phone: "", relationship: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [editingContact, setEditingContact] = useState(null);

  // Get tourist ID from localStorage
  const getTouristId = () => {
    try {
      const userData = localStorage.getItem("yt_user");
      if (userData) {
        const user = JSON.parse(userData);
        return user.Sno || user.sno;
      }
      return null;
    } catch (error) {
      console.error("Error getting tourist ID:", error);
      return null;
    }
  };

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  // Load emergency contacts from database
  const loadContacts = async () => {
    const touristId = getTouristId();
    if (!touristId) {
      setError("Please log in to view emergency contacts");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/emergency-contacts/tourist/${touristId}`);
      const result = await response.json();
      
      if (result.success) {
        setContacts(result.data);
        setError(null);
      } else {
        setError(result.message || "Failed to load contacts");
      }
    } catch (err) {
      console.error("Error loading contacts:", err);
      setError("Failed to load emergency contacts");
    } finally {
      setLoading(false);
    }
  };

  // Load contacts on component mount
  useEffect(() => {
    loadContacts();
  }, []);

  const handleAddContact = async (e) => {
    e.preventDefault();
    const touristId = getTouristId();
    
    if (!touristId) {
      setError("Please log in to add emergency contacts");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch("http://localhost:5000/api/emergency-contacts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tourist_id: touristId,
          phone_number: formData.phone,
          contact_name: formData.name,
          relationship: formData.relationship,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        setSuccess("Emergency contact added successfully!");
        setFormData({ name: "", phone: "", relationship: "" });
        loadContacts(); // Reload contacts
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(result.message || "Failed to add contact");
      }
    } catch (err) {
      console.error("Error adding contact:", err);
      setError("Failed to add emergency contact");
    } finally {
      setLoading(false);
    }
  };

  const handleEditContact = (contact) => {
    setEditingContact(contact);
    setFormData({
      name: contact.contact_name,
      phone: contact.phone_number,
      relationship: contact.relationship,
    });
  };

  const handleUpdateContact = async (e) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`http://localhost:5000/api/emergency-contacts/${editingContact.sid}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone_number: formData.phone,
          contact_name: formData.name,
          relationship: formData.relationship,
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        setSuccess("Emergency contact updated successfully!");
        setFormData({ name: "", phone: "", relationship: "" });
        setEditingContact(null);
        loadContacts(); // Reload contacts
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(result.message || "Failed to update contact");
      }
    } catch (err) {
      console.error("Error updating contact:", err);
      setError("Failed to update emergency contact");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteContact = async (contactId) => {
    if (!window.confirm("Are you sure you want to delete this emergency contact?")) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`http://localhost:5000/api/emergency-contacts/${contactId}`, {
        method: "DELETE",
      });

      const result = await response.json();
      
      if (result.success) {
        setSuccess("Emergency contact deleted successfully!");
        loadContacts(); // Reload contacts
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(result.message || "Failed to delete contact");
      }
    } catch (err) {
      console.error("Error deleting contact:", err);
      setError("Failed to delete emergency contact");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingContact(null);
    setFormData({ name: "", phone: "", relationship: "" });
  };

  return (
    <div className="tdb-card">
      <h3 className="tdb-card-title">Emergency Contact Details</h3>
      
      {/* Success Message */}
      {success && (
        <div style={{ 
          background: "#f0fdf4", 
          border: "1px solid #bbf7d0", 
          borderRadius: "8px", 
          padding: "12px", 
          marginBottom: "16px",
          color: "#166534"
        }}>
          ✅ {success}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div style={{ 
          background: "#fef2f2", 
          border: "1px solid #fecaca", 
          borderRadius: "8px", 
          padding: "12px", 
          marginBottom: "16px",
          color: "#dc2626"
        }}>
          ❌ {error}
        </div>
      )}

      {/* Add/Edit Form */}
      <form className="tdb-form" onSubmit={editingContact ? handleUpdateContact : handleAddContact}>
        <input 
          type="text" 
          name="name" 
          placeholder="Contact Name" 
          value={formData.name} 
          onChange={handleInputChange} 
          required 
          disabled={loading}
        />
        <input 
          type="tel" 
          name="phone" 
          placeholder="Phone Number" 
          value={formData.phone} 
          onChange={handleInputChange} 
          required 
          disabled={loading}
        />
        <input 
          type="text" 
          name="relationship" 
          placeholder="Relationship (e.g., Father, Friend)" 
          value={formData.relationship} 
          onChange={handleInputChange} 
          required 
          disabled={loading}
        />
        <div style={{ display: "flex", gap: "8px" }}>
          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loading}
            style={{ flex: 1 }}
          >
            {loading ? "Saving..." : editingContact ? "Update Contact" : "Add Emergency Contact"}
          </button>
          {editingContact && (
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={handleCancelEdit}
              disabled={loading}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Loading State */}
      {loading && !editingContact && (
        <div style={{ 
          background: "#f0f9ff", 
          border: "1px solid #bae6fd", 
          borderRadius: "8px", 
          padding: "16px", 
          textAlign: "center",
          marginTop: "16px"
        }}>
          <div style={{ fontSize: "24px", marginBottom: "8px" }}>⏳</div>
          <p style={{ margin: 0, color: "var(--text-secondary)" }}>
            Loading emergency contacts...
          </p>
        </div>
      )}

      {/* Contacts List */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(280px, 1fr))", gap:16, marginTop:16 }}>
        {contacts.length > 0 ? (
          contacts.map((contact) => (
            <div key={contact.sid} className="tdb-card" style={{ padding:16, position: "relative" }}>
              <h4 className="tdb-trip-title" style={{ marginBottom:8 }}>{contact.contact_name}</h4>
              <p><span className="tdb-trip-label">Phone:</span> {contact.phone_number}</p>
              <p><span className="tdb-trip-label">Relationship:</span> {contact.relationship}</p>
              <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "8px" }}>
                Added: {new Date(contact.created_at).toLocaleDateString()}
              </p>
              
              {/* Action Buttons */}
              <div style={{ 
                position: "absolute", 
                top: "12px", 
                right: "12px", 
                display: "flex", 
                gap: "4px" 
              }}>
                <button
                  onClick={() => handleEditContact(contact)}
                  disabled={loading}
                  style={{
                    background: "var(--primary-600)",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    padding: "4px 8px",
                    fontSize: "12px",
                    cursor: loading ? "not-allowed" : "pointer",
                    opacity: loading ? 0.7 : 1
                  }}
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteContact(contact.sid)}
                  disabled={loading}
                  style={{
                    background: "#dc2626",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    padding: "4px 8px",
                    fontSize: "12px",
                    cursor: loading ? "not-allowed" : "pointer",
                    opacity: loading ? 0.7 : 1
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : !loading ? (
          <div style={{ 
            gridColumn: "1 / -1", 
            textAlign: "center", 
            padding: "32px",
            background: "#f9fafb",
            borderRadius: "8px",
            border: "1px solid #e5e7eb"
          }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>📞</div>
            <h4 style={{ margin: "0 0 8px 0", color: "var(--text-primary)" }}>
              No Emergency Contacts
            </h4>
            <p style={{ margin: 0, color: "var(--text-secondary)" }}>
              Add emergency contacts to ensure your safety during travel.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default EmergencyContactDetail;











