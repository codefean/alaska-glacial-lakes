import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import "./Header.css";
import Navigation from "./Navigation";

const PUBLIC = process.env.PUBLIC_URL;

const PARTNERS = [
  { href: "https://cmu.edu/", src: "CMU.png", alt: "Carnegie Mellon University", cls: "logo-cmu" },
  { href: "https://nsf.gov/", src: "NSF.png", alt: "National Science Foundation", cls: "logo-nsf" },
  { href: "https://akcasc.gov/", src: "ACASC2.png", alt: "Alaska Climate Adaptation Science Center", cls: "logo-casc" },
];

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Close the mobile menu whenever the page changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className="site-header">
      <div className="header-top">
        <div className="container header-top-inner">
          <NavLink to="/home" className="brand" aria-label="Alaska Glacial Lake Flood Dashboard, home">
            <img className="brand-logo" src={`${PUBLIC}/UAS.png`} alt="University of Alaska Southeast" />
            <span className="brand-text">
              <span className="brand-title">
                <span className="brand-title-full">Alaska Glacial Lake Flood Dashboard</span>
                <span className="brand-title-short">AK Glacial Lake Floods</span>
              </span>
              <span className="brand-sub">Alaska · British Columbia · Yukon</span>
            </span>
          </NavLink>

          <div className="partner-logos" aria-label="Project partners">
            {PARTNERS.map((p) => (
              <a key={p.href} href={p.href} target="_blank" rel="noopener noreferrer" className={`partner-logo ${p.cls}`}>
                <img src={`${PUBLIC}/${p.src}`} alt={p.alt} />
              </a>
            ))}
          </div>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
            {menuOpen ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <Navigation open={menuOpen} />
    </header>
  );
};

export default Header;
