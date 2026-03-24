import React from "react";
import "./DataPrivacy.css";

const dataSections = [
  {
    title: "Data Privacy and Security",
    description:
      "We prioritize the privacy and security of tourist data. Our system employs end-to-end encryption, blockchain technology for tamper-proof records, and strict adherence to data protection regulations.",
  },
  {
    title: "Impact: Safer Tourism for All",
    description:
      "By enhancing tourist safety, TravelSafe contributes to a more positive travel experience, fosters trust in tourism destinations, and supports the sustainable growth of the industry.",
  },
];

const DataPrivacy = () => {
  return (
    <section id="data-privacy" className="data-section">
      <div className="box grid">
        {dataSections.map((section, index) => (
          <div className="text-block" key={index}>
            <h2>{section.title}</h2>
            <p>{section.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default DataPrivacy;
