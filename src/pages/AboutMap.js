import React, { useState } from "react";
import "./AboutMap.css";
import Model from "./Model";

const AboutMap = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className={`about-map ${open ? "is-open" : ""}`}>
      <button
        type="button"
        className="map-ctrl-btn about-map-toggle"
        aria-expanded={open}
        aria-controls="about-map-panel"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></svg>
        )}
        <span>{open ? "Close" : "About these lakes"}</span>
      </button>

      {open && (
        <div id="about-map-panel" className="about-map-panel">
          <h2>Ice-dammed glacial lakes</h2>
          <p>
            Ice-dammed lakes form when glacial ice blocks the drainage of rivers or meltwater. These lakes often
            occur along the margins of mountain and icefield glaciers.
          </p>
          <div className="about-map-model">
            <Model />
          </div>
          <p>
            Above, one side of Snow Lake is dammed by Snow Glacier. Roughly every 14 months the lake drains rapidly
            when the ice dam fails, impacting infrastructure in Seward and along the Snow River.
          </p>
        </div>
      )}
    </div>
  );
};

export default AboutMap;
