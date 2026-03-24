import React from "react";
import "./Footer.css";

const footerLinks = [
  { name: "Home", url: "#" },
  { name: "Features", url: "#" },
  { name: "Privacy", url: "#" },
  { name: "Impact", url: "#" },
];

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* About */}
          <div className="footer-block">
            <h3>TravelSafe</h3>
            <p>
              A smart safety solution for tourists, integrating digital IDs,
              anomaly detection, and IoT wearables to make travel safer
              worldwide.
            </p>
          </div>

          {/* Links */}
          <div className="footer-block">
            <h3>Quick Links</h3>
            <ul>
              {footerLinks.map((link, index) => (
                <li key={index}>
                  <a href={link.url}>{link.name}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="footer-block">
            <h3>Contact</h3>
            <p>Email: support@travelsafe.com</p>
            <p>Phone: +91-9876543210</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2025 TravelSafe. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
