import React from "react";
import { NavLink } from "react-router-dom";
import "./Navigation.css";

const LINKS = [
  { to: "/home", label: "Home" },
  { to: "/map", label: "Glacial Lake Map" },
  { to: "/data", label: "Explore Data" },
  { to: "/about-glacial-lakes", label: "Glacial Lake Hazards" },
  { to: "/research-team", label: "Research Team" },
];

const Navigation = ({ open = false }) => (
  <nav id="main-nav" className={`main-nav ${open ? "is-open" : ""}`} aria-label="Main">
    <ul className="container main-nav-list">
      {LINKS.map((l) => (
        <li key={l.to}>
          <NavLink to={l.to} className={({ isActive }) => `nav-link ${isActive ? "is-active" : ""}`}>
            {l.label}
          </NavLink>
        </li>
      ))}
    </ul>
  </nav>
);

export default Navigation;
