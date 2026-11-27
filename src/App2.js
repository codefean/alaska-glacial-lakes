import React from "react";
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";

import "./styles/App2.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import GLOFmap from "./pages/GLOFmap";
import GLOFData from "./pages/GLOFData";
import AboutGlacialLakes from "./pages/AboutGlacialLakes";
import ResearchTeam from "./pages/ResearchTeam";
import SubmitData from "./pages/feedback";

// Each route sets the browser tab title
const Page = ({ title, children }) => {
  React.useEffect(() => {
    document.title = title;
  }, [title]);
  return children;
};

const Layout = () => {
  const { pathname } = useLocation();
  const isMapRoute = pathname === "/map";

  // Start each page at the top
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={`app-container ${isMapRoute ? "is-map-route" : ""}`}>
      <Header />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/home" />} />
          <Route path="/home" element={<Page title="Alaska Glacial Lake Dashboard"><Home /></Page>} />
          <Route path="/map" element={<Page title="Glacial Lake Map"><GLOFmap /></Page>} />
          <Route path="/data" element={<Page title="Glacial Lake Data"><GLOFData /></Page>} />
          <Route path="/about-glacial-lakes" element={<Page title="Glacial Lake Hazards"><AboutGlacialLakes /></Page>} />
          <Route path="/research-team" element={<Page title="Research Team"><ResearchTeam /></Page>} />
          <Route path="/submit-data" element={<Page title="Submit Data"><SubmitData /></Page>} />
          <Route path="*" element={<Navigate to="/home" />} />
        </Routes>
      </main>

      {!isMapRoute && <Footer />}
    </div>
  );
};

const App2 = () => (
  <Router>
    <Layout />
  </Router>
);

export default App2;
