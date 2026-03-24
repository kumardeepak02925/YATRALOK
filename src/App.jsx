import "./App.css";
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar/Navbar";
import Hero from "./components/Hero/Hero";
import SafetySection from "./components/SafetySection/SafetySection";
import ChallengesSolutions from "./components/ChallengesSolutions/ChallengesSolutions";
import CoreFeatures from "./components/CoreFeatures/CoreFeatures";
import DataPrivacy from "./components/DataPrivacy/DataPrivacy";
import Footer from "./components/Footer/Footer";
import Regpopup from "./components/Regpopup/Regpopup";
import TouristRegistration from "./components/TouristRegistration/TouristRegistration";
import PoliceRegistration from "./components/PoliceRegistration/PoliceRegistration";
import TouristLogin from "./components/TouristLogin/TouristLogin";
import PoliceLogin from "./components/PoliceLogIn/PoliceLogin"
import TouristDashboard from "./components/TouristDashboard/TouristDashBoard";
import DigitalIdForm from "./components/TouristDashboard/DigitalIdForm";

const App = () => {
  return (
    <div>
      <Navbar />
      <main className="main-container">
        <Routes>
          {/* Home Page */}
          <Route
            path="/"
            element={
              <>
                <Hero />
                {/* <SafetySection /> */}
                <ChallengesSolutions />
                <CoreFeatures />
                <DataPrivacy />
              </>
            }
          />

          {/* Register/Login Page */}
          <Route path="/Regpopup" element={<Regpopup />} />
          
          {/* Tourist Registration Page */}
          <Route path="/tourist-registration" element={<TouristRegistration />} />

          {/* Police Registration Page */}
          <Route path="/police-registration" element={<PoliceRegistration />} />
          {/* ✅ Tourist Login Page */}
          <Route path="/tourist-login" element={<TouristLogin />} />
          {/* Tourist Dashboard */}
          <Route path="/tourist-dashboard" element={<TouristDashboard />} />
          {/* Digital ID */}
          <Route path="/digital-id" element={<DigitalIdForm />} />
          {/* Police Login Route */}
        <Route path="/police-login" element={<PoliceLogin />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default App;

// import "./App.css";
// import Navbar from "./components/Navbar/Navbar";
// import Hero from "./components/Hero/Hero";
// import SafetySection from "./components/Safetysection/SafetySection";
// import ChallengesSolutions from "./components/ChallengesSolutions/ChallengesSolutions";
// import CoreFeatures from "./components/CoreFeatures/CoreFeatures";
// import DataPrivacy from "./components/DataPrivacy/DataPrivacy";
// import Footer from "./components/Footer/Footer";
// const App = () => {
//   return (
//     <div>
//       <Navbar />
//       <main className="main-container">
//         <Hero />
//         {/* <SafetySection /> */}
//         <ChallengesSolutions />
//         <CoreFeatures />
//         <DataPrivacy />
//       </main>
//       <Footer />
//     </div>
//   );
// };

// export default App;
