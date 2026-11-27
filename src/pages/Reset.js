import React from 'react';
import './Reset.css';

const ResetButton = ({ onReset, isMobile }) => (
  <button
    type="button"
    onClick={onReset}
    aria-label="Reset view (R)"
    title="Reset view (R)"
    className="map-ctrl-btn reset-button"
  >
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </svg>
    {!isMobile && <span>Reset view</span>}
  </button>
);

export default ResetButton;
