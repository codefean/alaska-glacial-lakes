import React from "react";
import "./zoom.css";

const ZoomControls = ({ mapRef, isMobile }) => {
  // Phones use pinch to zoom
  if (isMobile) return null;

  const zoom = (dir) => {
    const map = mapRef.current;
    if (!map) return;
    map.stop();
    if (dir > 0) map.zoomIn({ duration: 350 });
    else map.zoomOut({ duration: 350 });
  };

  return (
    <div className="zoom-controls" role="group" aria-label="Zoom">
      <button type="button" className="zoom-button" onClick={() => zoom(1)} aria-label="Zoom in" title="Zoom in">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
      </button>
      <button type="button" className="zoom-button" onClick={() => zoom(-1)} aria-label="Zoom out" title="Zoom out">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14" /></svg>
      </button>
    </div>
  );
};

export default ZoomControls;
