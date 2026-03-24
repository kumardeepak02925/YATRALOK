import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const TripsSection = ({ trips, setTrips }) => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentDigitalId, setCurrentDigitalId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    from: "",
    to: "",
    startDate: "",
    endDate: "",
    purpose: "",
    phone: "",
    digitalID: null,
  });

  // Load trips from database when component mounts
  useEffect(() => {
    // Clear any localStorage trips first
    localStorage.removeItem("yt_trips");
    loadTripsFromDatabase();
    loadCurrentDigitalId();
  }, []);

  // Load current user's digital ID
  const loadCurrentDigitalId = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('yt_user') || '{}');
      const touristId = userData.Sno;
      
      if (!touristId) {
        console.log('❌ No tourist ID found in localStorage');
        setCurrentDigitalId(null);
        return;
      }
      
      console.log('🔍 Loading current digital ID for tourist_id:', touristId);
      
      const response = await fetch(`http://localhost:5000/api/digital-id/tourist/${touristId}`);
      const result = await response.json();

      if (result.success && result.data) {
        setCurrentDigitalId(result.data);
        console.log("✅ Current digital ID loaded:", result.data);
        
        // If no trips exist, create a demo trip with the digital ID for display
        if (trips.length === 0) {
          console.log("🔍 No trips found, creating demo trip with digital ID...");
          const demoTrip = {
            name: "Digital ID Available",
            from: "Ready to Travel",
            to: "Create Your First Trip",
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date().toISOString().split('T')[0],
            purpose: "Your digital ID is ready for travel",
            phone: result.data.phone,
            digitalID: result.data.digital_id,
            idCard: {
              did: result.data.digital_id,
              phone: result.data.phone,
              aadhaar: result.data.aadhaar || "",
              created_at: result.data.created_at || new Date().toISOString()
            }
          };
          setTrips([demoTrip]);
          console.log("✅ Created demo trip with digital ID");
        }
      } else {
        console.log('ℹ️ No digital ID found for current user');
        setCurrentDigitalId(null);
      }
    } catch (error) {
      console.error("❌ Error loading current digital ID:", error);
      setCurrentDigitalId(null);
    }
  };

  // Check for existing digital ID when modal opens
  useEffect(() => {
    if (isModalOpen) {
      console.log("Modal opened, checking for digital ID");
      // Clear any existing digital ID from form data when modal opens
      setFormData(prev => ({ ...prev, digitalID: null }));
      refreshDigitalIdStatus();
    }
  }, [isModalOpen]);

  // Listen for focus events to refresh digital ID when returning from digital ID creation
  useEffect(() => {
    const handleFocus = () => {
      if (isModalOpen) {
        refreshDigitalIdStatus();
      }
    };

    // Also check when the component mounts or when the modal opens
    const handleVisibilityChange = () => {
      if (!document.hidden && isModalOpen) {
        refreshDigitalIdStatus();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isModalOpen]);

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleCreateTrip = async (e) => {
    e.preventDefault();

    if (formData.startDate && formData.endDate) {
      const sd = new Date(formData.startDate);
      const ed = new Date(formData.endDate);
      if (!(ed > sd)) {
        alert("End Date must be greater than Start Date.");
        return;
      }
    }

    const storedDid = localStorage.getItem("yt_did");
    if (!storedDid) {
      alert("Please create your Digital ID before creating a trip.");
      return;
    }

    try {
      const userData = JSON.parse(localStorage.getItem('yt_user') || '{}');
      const touristId = userData.Sno;
      
      if (!touristId) {
        alert("Please log in again to create a trip.");
        return;
      }

      const tripData = {
        name: formData.name,
        origin: formData.from,
        destination: formData.to,
        start_date: formData.startDate,
        end_date: formData.endDate,
        purpose: formData.purpose,
        phone: formData.phone,
        digital_id: storedDid,
        tourist_id: touristId
      };

      console.log("🔄 Creating trip with data:", tripData);
      console.log("📱 Using digital ID:", storedDid);
      console.log("👤 Tourist ID:", touristId);

      const response = await fetch("http://localhost:5000/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tripData),
      });

      console.log("📡 Response status:", response.status);
      const result = await response.json();
      console.log("📋 Response data:", result);

      if (result.success) {
        console.log("✅ Trip created successfully, refreshing data...");
        // Refresh trips from database and digital ID
        await loadTripsFromDatabase();
        await loadCurrentDigitalId();
        
        setFormData({
          name: "",
          from: "",
          to: "",
          startDate: "",
          endDate: "",
          purpose: "",
          phone: "",
          digitalID: null,
        });
        setIsModalOpen(false);
        alert("Trip created successfully!");
        
        // Force a page refresh to show the new trip immediately
        window.location.reload();
      } else {
        console.error("❌ Trip creation failed:", result.message);
        alert("Failed to create trip: " + result.message);
      }
    } catch (error) {
      console.error("❌ Error creating trip:", error);
      alert("Error creating trip: " + error.message);
    }
  };

  const handleCreateDigitalId = (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log("Create Digital ID button clicked");
    console.log("Current formData.digitalID:", formData.digitalID);
    navigate("/digital-id");
  };

  // Function to refresh digital ID status when returning from digital ID creation
  const refreshDigitalIdStatus = () => {
    const storedDid = localStorage.getItem("yt_did");
    console.log("Refreshing digital ID status, storedDid:", storedDid);
    if (storedDid) {
      setFormData(prev => ({ ...prev, digitalID: storedDid }));
      console.log("Digital ID found and set in formData");
    } else {
      console.log("No digital ID found in localStorage");
      // Clear any existing digital ID from form data
      setFormData(prev => ({ ...prev, digitalID: null }));
    }
  };

  // Load trips from database
  const loadTripsFromDatabase = async () => {
    try {
      setIsLoading(true);
      const userData = JSON.parse(localStorage.getItem('yt_user') || '{}');
      const touristId = userData.Sno;
      
      if (!touristId) {
        console.log("❌ No tourist ID found in localStorage");
        setIsLoading(false);
        return;
      }

      console.log("🔍 Loading trips for tourist_id:", touristId);
      console.log("📡 Fetching trips from API...");
      const response = await fetch(`http://localhost:5000/api/trips/tourist/${touristId}`);
      console.log("📡 Response status:", response.status);
      
      const result = await response.json();
      console.log("📋 API response:", result);

      if (result.success) {
        // Transform database trips to match frontend format
        const transformedTrips = result.data.map(trip => ({
          name: trip.name,
          from: trip.origin,
          to: trip.destination,
          startDate: trip.start_date,
          endDate: trip.end_date,
          purpose: trip.purpose,
          phone: trip.phone,
          digitalID: trip.digital_id,
          idCard: {
            did: trip.digital_id,
            phone: trip.phone,
            aadhaar: trip.aadhaar || "",
            created_at: trip.created_at || new Date().toISOString()
          }
        }));
        setTrips(transformedTrips);
        console.log(`✅ Loaded ${transformedTrips.length} trips from database`);
        transformedTrips.forEach((trip, index) => {
          console.log(`   ${index + 1}. ${trip.name}: ${trip.from} → ${trip.to}`);
        });

        // If no trips found, the loadCurrentDigitalId will handle creating a demo trip
        if (transformedTrips.length === 0) {
          console.log("🔍 No trips found, digital ID will be loaded separately...");
        }
      } else {
        console.error("❌ Failed to load trips:", result.message);
      }
    } catch (error) {
      console.error("❌ Error loading trips:", error);
    } finally {
      setIsLoading(false);
    }
  };


  const scrollSlider = (direction) => {
    const slider = document.getElementById("trip-slider");
    if (slider) slider.scrollBy({ left: direction === "left" ? -300 : 300, behavior: "smooth" });
  };

  return (
    <div className="tdb-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h3 className="tdb-card-title">My Trips</h3>
        <button 
          className="btn btn-secondary" 
          onClick={() => {
            loadTripsFromDatabase();
            loadCurrentDigitalId();
          }}
          style={{ padding: "8px 12px", fontSize: "14px" }}
        >
          🔄 Refresh
        </button>
      </div>

      {/* Current Digital ID Display - Matching Website Theme */}
      {currentDigitalId && (
        <div className="tdb-idcard" style={{ 
          marginBottom: "16px", 
          background: 'linear-gradient(180deg, #ffffff, #f4f8ff)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '20px 16px',
          boxShadow: '0 8px 16px rgba(2,6,23,.06), inset 0 1px 0 rgba(255,255,255,.35)',
          position: 'relative',
          overflow: 'hidden',
          maxWidth: '400px',
          margin: '0 auto 16px auto'
        }}>
          {/* Decorative background pattern */}
          <div style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '100px',
            height: '100px',
            background: 'radial-gradient(circle, rgba(14,165,233,.1) 0%, transparent 70%)',
            borderRadius: '50%',
            zIndex: 0
          }}></div>
          <div style={{
            position: 'absolute',
            bottom: '-30px',
            left: '-30px',
            width: '60px',
            height: '60px',
            background: 'radial-gradient(circle, rgba(14,165,233,.08) 0%, transparent 70%)',
            borderRadius: '50%',
            zIndex: 0
          }}></div>
          
          {/* Header */}
          <div className="tdb-idcard-head" style={{ 
            marginBottom: '12px',
            position: 'relative',
            zIndex: 1
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary-500), var(--primary-600))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(14,165,233,.3)'
              }}>
                <span className="material-symbols-outlined" style={{ color: 'white', fontSize: '16px' }}>
                  verified_user
                </span>
              </div>
              <div>
                <h4 className="tdb-idcard-title" style={{ 
                  margin: 0, 
                  fontSize: '1.125rem',
                  color: 'var(--text-primary)',
                  fontWeight: '700'
                }}>
                  Digital Identity Card
                </h4>
                <p style={{ 
                  margin: '1px 0 0 0', 
                  fontSize: '0.75rem', 
                  color: 'var(--text-secondary)',
                  fontWeight: '500'
                }}>
                  Government Verified • Blockchain Secured
                </p>
              </div>
            </div>
            <div className="tdb-badge tdb-badge-secure" style={{ 
              fontSize: '0.625rem',
              padding: '3px 10px',
              height: 'auto'
            }}>
              ACTIVE
            </div>
          </div>
          
          {/* Digital ID Display */}
          <div style={{ 
            marginBottom: '12px',
            position: 'relative',
            zIndex: 1
          }}>
            <div style={{ 
              fontSize: '0.625rem', 
              color: 'var(--text-muted)', 
              marginBottom: '6px',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              Digital ID
            </div>
            <div className="tdb-idcard-num" style={{ 
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
              fontSize: '0.75rem',
              background: 'var(--primary-50)',
              border: '1px solid var(--primary-200)',
              padding: '8px 12px',
              borderRadius: 'var(--radius)',
              wordBreak: 'break-all',
              letterSpacing: '0.5px',
              color: 'var(--primary-800)',
              fontWeight: '600',
              boxShadow: 'inset 0 1px 3px rgba(14,165,233,.1)'
            }}>
              {currentDigitalId.digital_id}
            </div>
          </div>
          
          {/* Personal Information Grid - Vertical Layout */}
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column',
            gap: '10px',
            marginBottom: '16px',
            position: 'relative',
            zIndex: 1
          }}>
            <div className="tdb-info-tile" style={{
              padding: '10px 14px',
              background: 'var(--surface-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              boxShadow: '0 1px 3px rgba(2,6,23,.04)'
            }}>
              <div className="tdb-info-label" style={{ 
                fontSize: '0.625rem',
                color: 'var(--text-muted)',
                marginBottom: '4px',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                📱 Mobile Number
              </div>
              <div className="tdb-info-value" style={{ 
                fontSize: '0.875rem',
                color: 'var(--text-primary)',
                fontWeight: '600',
                letterSpacing: '0.5px'
              }}>
                {currentDigitalId.phone}
              </div>
            </div>
            
            <div className="tdb-info-tile" style={{
              padding: '10px 14px',
              background: 'var(--surface-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              boxShadow: '0 1px 3px rgba(2,6,23,.04)'
            }}>
              <div className="tdb-info-label" style={{ 
                fontSize: '0.625rem',
                color: 'var(--text-muted)',
                marginBottom: '4px',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                🆔 Aadhaar Number
              </div>
              <div className="tdb-info-value" style={{ 
                fontSize: '0.875rem',
                color: 'var(--text-primary)',
                fontWeight: '600',
                letterSpacing: '0.5px'
              }}>
                {currentDigitalId.aadhaar}
              </div>
            </div>
          </div>
          
          {/* Footer */}
          <div style={{ 
            paddingTop: '8px', 
            borderTop: '1px solid var(--border)',
            fontSize: '0.625rem',
            color: 'var(--text-muted)',
            textAlign: 'center',
            position: 'relative',
            zIndex: 1,
            fontWeight: '500'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>
                schedule
              </span>
              Created: {new Date(currentDigitalId.created_at).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </div>
          </div>
        </div>
      )}

      <div onClick={() => setIsModalOpen(true)} className="tdb-add-card">
        <div className="tdb-add-inner">
          <span className="material-symbols-outlined" style={{ fontSize: 36 }}>add</span>
          <span className="tdb-add-label">Add New Trip</span>
        </div>
      </div>

      <div className="tdb-slider-wrap">
        <button onClick={() => scrollSlider("left")} className="tdb-slider-btn left" aria-label="Previous">
          <span className="material-symbols-outlined">chevron_left</span>
        </button>
        <div id="trip-slider" className="tdb-slider">
          {isLoading ? (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "40px" }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "24px", marginBottom: "10px" }}>⏳</div>
                <div>Loading trips...</div>
              </div>
            </div>
          ) : trips.length === 0 ? (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "40px" }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "24px", marginBottom: "10px" }}>🗺️</div>
                <div>No trips found. Create your first trip!</div>
              </div>
            </div>
          ) : (
            trips.map((trip, index) => (
            <div key={index} className="tdb-trip-card">
              <h4 className="tdb-trip-title">{trip.name}</h4>
              <p><span className="tdb-trip-label">From:</span> {trip.from}</p>
              <p><span className="tdb-trip-label">To:</span> {trip.to}</p>
              <p><span className="tdb-trip-label">Dates:</span> {trip.startDate} → {trip.endDate}</p>
              <p><span className="tdb-trip-label">Purpose:</span> {trip.purpose}</p>
              
              {/* Debug Info */}
              <div style={{ 
                fontSize: '0.75rem', 
                color: '#666', 
                background: '#f5f5f5', 
                padding: '8px', 
                borderRadius: '4px', 
                margin: '8px 0',
                fontFamily: 'monospace'
              }}>
                <strong>Debug:</strong> ID Card: {trip.idCard ? 'Present' : 'Missing'} | 
                Digital ID: {trip.idCard?.did || 'None'} | 
                Phone: {trip.idCard?.phone || 'None'} | 
                Aadhaar: {trip.idCard?.aadhaar || 'None'}
              </div>
              
              {/* Digital ID Card - Enhanced Display */}
              {trip.idCard && trip.idCard.did && (
                <div className="tdb-idcard" style={{ 
                  marginTop: '12px',
                  background: 'linear-gradient(180deg, #ffffff, #f4f8ff)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '16px 12px',
                  boxShadow: '0 4px 8px rgba(2,6,23,.06), inset 0 1px 0 rgba(255,255,255,.35)',
                  position: 'relative',
                  overflow: 'hidden',
                  maxWidth: '280px',
                  margin: '12px auto 0 auto'
                }}>
                  {/* Decorative background pattern */}
                  <div style={{
                    position: 'absolute',
                    top: '-30px',
                    right: '-30px',
                    width: '60px',
                    height: '60px',
                    background: 'radial-gradient(circle, rgba(14,165,233,.08) 0%, transparent 70%)',
                    borderRadius: '50%',
                    zIndex: 0
                  }}></div>
                  
                  {/* Header */}
                  <div className="tdb-idcard-head" style={{ 
                    marginBottom: '12px',
                    position: 'relative',
                    zIndex: 1
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--primary-500), var(--primary-600))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 8px rgba(14,165,233,.3)'
                      }}>
                        <span className="material-symbols-outlined" style={{ color: 'white', fontSize: '16px' }}>
                          verified_user
                        </span>
                      </div>
                      <div>
                        <h5 className="tdb-idcard-title" style={{ 
                          margin: 0, 
                          fontSize: '1rem',
                          color: 'var(--text-primary)',
                          fontWeight: '700'
                        }}>
                          Digital ID
                        </h5>
                        <p style={{ 
                          margin: '1px 0 0 0', 
                          fontSize: '0.75rem', 
                          color: 'var(--text-secondary)',
                          fontWeight: '500'
                        }}>
                          Blockchain Verified
                        </p>
                      </div>
                    </div>
                    <div className="tdb-badge tdb-badge-secure" style={{ 
                      fontSize: '0.625rem',
                      padding: '2px 8px',
                      height: 'auto'
                    }}>
                      VERIFIED
                    </div>
                  </div>
                  
                  {/* Digital ID Display */}
                  <div style={{ 
                    marginBottom: '10px',
                    position: 'relative',
                    zIndex: 1
                  }}>
                    <div style={{ 
                      fontSize: '0.5rem', 
                      color: 'var(--text-muted)', 
                      marginBottom: '4px',
                      fontWeight: '600',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      Digital ID
                    </div>
                    <div className="tdb-idcard-num" style={{ 
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                      fontSize: '0.625rem',
                      background: 'var(--primary-50)',
                      border: '1px solid var(--primary-200)',
                      padding: '6px 10px',
                      borderRadius: 'var(--radius)',
                      wordBreak: 'break-all',
                      letterSpacing: '0.5px',
                      color: 'var(--primary-800)',
                      fontWeight: '600',
                      boxShadow: 'inset 0 1px 2px rgba(14,165,233,.1)'
                    }}>
                      {trip.idCard.did}
                    </div>
                  </div>
                  
                  {/* Personal Information Grid - Vertical Layout */}
                  <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column',
                    gap: '6px',
                    marginBottom: '12px',
                    position: 'relative',
                    zIndex: 1
                  }}>
                    <div className="tdb-info-tile" style={{
                      padding: '8px 10px',
                      background: 'var(--surface-elevated)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius)',
                      boxShadow: '0 1px 2px rgba(2,6,23,.04)'
                    }}>
                      <div className="tdb-info-label" style={{ 
                        fontSize: '0.5rem',
                        color: 'var(--text-muted)',
                        marginBottom: '2px',
                        fontWeight: '600',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}>
                        📱 Phone
                      </div>
                      <div className="tdb-info-value" style={{ 
                        fontSize: '0.75rem',
                        color: 'var(--text-primary)',
                        fontWeight: '600',
                        letterSpacing: '0.5px'
                      }}>
                        {trip.idCard.phone}
                      </div>
                    </div>
                    
                    {trip.idCard.aadhaar && (
                      <div className="tdb-info-tile" style={{
                        padding: '8px 10px',
                        background: 'var(--surface-elevated)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius)',
                        boxShadow: '0 1px 2px rgba(2,6,23,.04)'
                      }}>
                        <div className="tdb-info-label" style={{ 
                          fontSize: '0.5rem',
                          color: 'var(--text-muted)',
                          marginBottom: '2px',
                          fontWeight: '600',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          🆔 Aadhaar
                        </div>
                        <div className="tdb-info-value" style={{ 
                          fontSize: '0.75rem',
                          color: 'var(--text-primary)',
                          fontWeight: '600',
                          letterSpacing: '0.5px'
                        }}>
                          {trip.idCard.aadhaar}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Footer */}
                  <div style={{ 
                    paddingTop: '6px', 
                    borderTop: '1px solid var(--border)',
                    fontSize: '0.5rem',
                    color: 'var(--text-muted)',
                    textAlign: 'center',
                    position: 'relative',
                    zIndex: 1,
                    fontWeight: '500'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '10px' }}>
                        schedule
                      </span>
                      Created: {new Date(trip.idCard.created_at).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )))}
        </div>
        <button onClick={() => scrollSlider("right")} className="tdb-slider-btn right" aria-label="Next">
          <span className="material-symbols-outlined">chevron_right</span>
        </button>
      </div>

      {isModalOpen && (
        <div className="tdb-modal" role="dialog" aria-modal="true">
          <div className="tdb-modal-body">
            <button className="tdb-modal-close" onClick={() => setIsModalOpen(false)} aria-label="Close">
              <span className="material-symbols-outlined">close</span>
            </button>
            <h3 className="tdb-modal-title">Create New Trip</h3>
            <form className="tdb-form" onSubmit={handleCreateTrip}>
              <input type="text" name="name" placeholder="Trip Name" value={formData.name} onChange={handleInputChange} required />
              <input type="text" name="from" placeholder="From" value={formData.from} onChange={handleInputChange} required />
              <input type="text" name="to" placeholder="To" value={formData.to} onChange={handleInputChange} required />
              <div className="tdb-date-field">
                <span className="tdb-date-label">Start Date</span>
                <input type="date" name="startDate" value={formData.startDate} onChange={handleInputChange} required />
              </div>
              <div className="tdb-date-field">
                <span className="tdb-date-label">End Date</span>
                <input type="date" name="endDate" value={formData.endDate} onChange={handleInputChange} required />
              </div>
              <input type="text" name="purpose" placeholder="Purpose" value={formData.purpose} onChange={handleInputChange} required />
              <input type="tel" name="phone" placeholder="Mobile Number" value={formData.phone} onChange={handleInputChange} required />

              <div className="tdb-otp-row">
                {/* Working Digital ID Button */}
                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                  <button 
                    type="button" 
                    className="btn btn-primary" 
                    onClick={() => {
                      console.log("Create Digital ID button clicked");
                      navigate("/digital-id");
                    }}
                    style={{ 
                      cursor: 'pointer'
                    }}
                  >
                    Create Digital ID
                  </button>
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={!localStorage.getItem("yt_did")}
                title={!localStorage.getItem("yt_did") ? "Please create a Digital ID first" : "Create your trip"}
              >
                Create Trip
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TripsSection;
