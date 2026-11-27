import React, { useEffect, useMemo, useState } from "react";
import "./LayersToggle.css";

/**
 * Combined legend + layer switches for the lake map.
 * Counts come from the same lake data the map draws, so they always match.
 */
const LayersToggle = ({
  lakeData = [],
  isMobile = false,
  showLakes,
  setShowLakes,
  showImpacts,
  setShowImpacts,
  showPredicted,
  setShowPredicted,
}) => {
  // Open by default on desktop, closed on phones; either can be toggled
  const [open, setOpen] = useState(!isMobile);
  useEffect(() => {
    setOpen(!isMobile);
  }, [isMobile]);

  const counts = useMemo(() => {
    let lakes = 0;
    let impacts = 0;
    let predicted = 0;
    lakeData.forEach((l) => {
      if (l.isHazard) impacts += 1;
      else if (l.futureHazard) predicted += 1;
      else lakes += 1;
    });
    return { lakes, impacts, predicted };
  }, [lakeData]);

  const loaded = lakeData.length > 0;

  const layers = [
    {
      key: "lakes",
      label: "Glacier-dammed lake",
      description: "Lake blocked by a glacier, with potential to flood.",
      swatch: "swatch-lake",
      count: counts.lakes,
      on: showLakes,
      toggle: () => setShowLakes(!showLakes),
    },
    {
      key: "impacts",
      label: "Lake with known impacts",
      description: "Confirmed outburst flooding and historical impacts.",
      swatch: "swatch-hazard",
      count: counts.impacts,
      on: showImpacts,
      toggle: () => setShowImpacts(!showImpacts),
    },
    {
      key: "predicted",
      label: "Predicted glacier-dammed lake",
      description: "Forecast to become an ice-dammed lake in the future.",
      swatch: "swatch-predicted",
      count: counts.predicted,
      on: showPredicted,
      toggle: () => setShowPredicted(!showPredicted),
    },
  ];

  const expanded = open;

  return (
    <div className={`layers-panel ${expanded ? "is-open" : ""}`}>
      <button
        type="button"
        className="layers-heading layers-heading-button"
        aria-expanded={open}
        aria-controls="layers-list"
        onClick={() => setOpen((o) => !o)}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 3l9 5-9 5-9-5 9-5z" />
          <path d="M3 13l9 5 9-5" />
        </svg>
        <span className="layers-heading-text">Layers</span>
        <svg className="layers-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
        <span className="sr-only">{open ? "(hide)" : "(show)"}</span>
      </button>

      {expanded && (
        <ul id="layers-list" className="layers-list">
          {layers.map((l) => (
            <li key={l.key}>
              <button
                type="button"
                className={`layer-row ${l.on ? "is-on" : ""}`}
                aria-pressed={l.on}
                onClick={l.toggle}
              >
                <span className={`swatch ${l.swatch}`} aria-hidden="true" />
                <span className="layer-text">
                  <span className="layer-label">{l.label}</span>
                  {!isMobile && <span className="layer-desc">{l.description}</span>}
                </span>
                <span className="layer-count">{loaded ? l.count : "–"}</span>
                <span className="layer-switch" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LayersToggle;
