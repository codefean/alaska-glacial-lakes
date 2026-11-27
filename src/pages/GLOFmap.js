import React, { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import Papa from 'papaparse';
import './GLOFmap.css';
import AboutMap from './AboutMap';
import PitchControl from "./PitchControl";
import "./loc.css";
import LayersToggle from "./LayersToggle";
import { buildLakePopupHTML, createPopupController } from "./popups";
import ResetButton from './Reset';
import ZoomControls from "./Zoom";
import { useGlacierLayer } from './glaciers';
import { MAPBOX_TOKEN } from "./constants";


const S3_CSV_URL =
  "https://agfd-data.s3.us-west-2.amazonaws.com/AK_GL.csv";

mapboxgl.accessToken = MAPBOX_TOKEN;

const AlaskaMap = () => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const [lakeData, setLakeData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searchMessage, setSearchMessage] = useState('');
  const markersRef = useRef([]);
  const hoverPopupRef = useRef(null);
  const lockedPopupRef = useRef(null);
  const isPopupLocked = useRef(false);
  const popupControllerRef = useRef(null);
  const [showLakes, setShowLakes] = useState(true);
  const [showImpacts, setShowImpacts] = useState(true);
  const [showPredicted, setShowPredicted] = useState(true);
  const [showGlaciers] = useState(false);
  const [glacierData, setGlacierData] = useState([]);
  const DEFAULT_PITCH = 15;
  const DEFAULT_BEARING = 0;
  const [pitch, setPitch] = useState(DEFAULT_PITCH);
  const [bearing, setBearing] = useState(DEFAULT_BEARING);
  const [cursorInfo, setCursorInfo] = useState({ lng: null, lat: null, elevM: null });


const clearLakeFromURL = useCallback(() => {
  const base = '#/';
  if (window.location.hash !== base) {
    window.history.replaceState({}, '', base);
  }
}, []);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 900);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const sync = () => {
      setPitch(map.getPitch());
      setBearing(map.getBearing());
    };

    map.on('move', sync);
    map.on('moveend', sync);

    return () => {
      map.off('move', sync);
      map.off('moveend', sync);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const scrollToTop = () => {
      if (window.location.hash.startsWith('#/map')) {
        setTimeout(() => {
          window.scrollTo(0, 0);
        }, 100);
      }
    };

    scrollToTop();
    window.addEventListener('hashchange', scrollToTop);
    return () => window.removeEventListener('hashchange', scrollToTop);
  }, []);

const resetZoom = useCallback(() => {
  const map = mapRef.current;
  if (!map) return;

  map.stop();

  map.flyTo({
    center: [-142.5, 60],
    zoom: 4.3,
    speed: 2.2,
    pitch: DEFAULT_PITCH,
    bearing: DEFAULT_BEARING,
    essential: true,
  });

  clearLakeFromURL();
  popupControllerRef.current?.clearLocked();
}, [clearLakeFromURL, DEFAULT_PITCH, DEFAULT_BEARING]);

  useEffect(() => {
    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      center: [-142.5, 60],
      zoom: 4.3,
      antialias: true,
      accessToken: MAPBOX_TOKEN,
      pitch: DEFAULT_PITCH,
      bearing: DEFAULT_BEARING,
    });

    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(mapContainerRef.current);

      const sync = () => {
    setPitch(map.getPitch());
    setBearing(map.getBearing());
  };

  map.on('move', sync);
  map.on('moveend', sync);
  map.on('load', sync); 




    popupControllerRef.current = createPopupController({
      map,
      hoverPopupRef,
      lockedPopupRef,
      isPopupLockedRef: isPopupLocked,
      hoverAutoCloseMs: 20000,
    });


    map.on('load', () => {
      if (!map.getSource('mapbox-dem')) {
        map.addSource('mapbox-dem', {
          type: 'raster-dem',
          url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
          tileSize: 512,
          maxzoom: 14,
        });
      }
      map.setTerrain({ source: 'mapbox-dem', exaggeration: 1.0 });

      map.getStyle().layers.forEach((layer) => {
        if (
          layer.type === 'symbol' &&
          layer.layout?.['text-field'] &&
          /\bglacier\b/i.test(layer.layout['text-field'])
        ) {
          map.setLayoutProperty(layer.id, 'visibility', 'none');
        }
      });
    });

    const fetchLakeData = async () => {
  try {
    const response = await fetch(S3_CSV_URL);
    const csvText = await response.text();

    Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      transformHeader: h => h.trim().replace(/^\uFEFF/, ''), 
      complete: (result) => {
        const parsed = result.data
          .map(row => {
            const lat = parseFloat(row.lat);
            const lon = parseFloat(row.lon);

            if (isNaN(lat) || isNaN(lon)) return null;

            return {
              LakeID: row.LakeID?.trim(),
              km2: parseFloat(row.km2) || 0,
              lat,
              lon,

              LakeName:
                row.LakeName && row.LakeName !== "NA"
                  ? row.LakeName.trim()
                  : null,

              GlacierName:
                row.GlacierName && row.GlacierName !== "NA"
                  ? row.GlacierName.trim()
                  : null,

              isHazard:
                String(row.isHazard).toLowerCase() === "true",

              futureHazard:
                String(row.futureHazard).toLowerCase() === "true",

              futureHazardETA: row.futureHazardETA?.trim() || null,
              hazardURL: row.hazardURL?.trim() || null,

              waterFlow:
                row.waterFlow && row.waterFlow !== "NA"
                  ? row.waterFlow.trim()
                  : null,

              downstream:
                row.downstream && row.downstream !== "NA"
                  ? row.downstream.trim()
                  : null,

              numberEvents: parseInt(row.numberEvents) || 0,
            };
          })
          .filter(Boolean); 

        console.log("Loaded lake rows:", parsed.length);
        setLakeData(parsed);
      },
      error: (err) => {
        console.error("PapaParse error:", err);
      }
    });
  } catch (error) {
    console.error("Error fetching lake CSV:", error);
  }
};


    const fetchGlacierData = async () => {
      try {
        const response = await fetch('https://flood-events.s3.us-east-2.amazonaws.com/alaska_glaciers.csv');
        const csvText = await response.text();
        Papa.parse(csvText, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
          transformHeader: header => header.trim().replace(/^\uFEFF/, ''),
          complete: (result) => {
            const parsed = result.data
              .map(row => ({
                name: row.name?.trim(),
                lat: parseFloat(row.lat),
                lon: parseFloat(row.lon),
              }))
              .filter(gl => !isNaN(gl.lat) && !isNaN(gl.lon));
            setGlacierData(parsed);
          },
        });
      } catch (error) {
        console.error('Error fetching glacier data:', error);
      }
    };
    fetchGlacierData();
    fetchLakeData();


    const clearLock = () => {
      popupControllerRef.current?.clearLocked();
    };
    map.on('click', clearLock);

    return () => {
      resizeObserver.disconnect();
      map.off('click', clearLock);

      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];

      popupControllerRef.current?.clearHover();
      popupControllerRef.current?.clearLocked();
      popupControllerRef.current = null;

      map.remove();
    };
  }, []);

useEffect(() => {
  const handleKeydown = (e) => {
    // Don't reset while someone is typing (e.g. "Bear Lake" in the search box)
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.toLowerCase() === 'r') resetZoom();
  };
  window.addEventListener('keydown', handleKeydown);
  return () => window.removeEventListener('keydown', handleKeydown);
}, [resetZoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || lakeData.length === 0) return;

    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    lakeData.forEach((lake) => {
      const { lat, lon, LakeID, isHazard, futureHazard } = lake;
      if (isNaN(lat) || isNaN(lon)) return;

      if (!showLakes && !isHazard && !futureHazard) return;
      if (!showImpacts && isHazard) return;
      if (!showPredicted && futureHazard) return;

      const el = document.createElement('div');
      el.className = isHazard ? 'marker square' : futureHazard ? 'marker diamond' : 'marker circle';

      const marker = new mapboxgl.Marker(el, { anchor: 'center' })
        .setLngLat([lon, lat])
        .addTo(map);

      markersRef.current.push(marker);

      const popupHTML = buildLakePopupHTML(lake);

      popupControllerRef.current?.attachToMarkerEl({
        el,
        lon,
        lat,
        html: popupHTML,
        onLock: () => {
          map.flyTo({ center: [lon, lat], zoom: 13.5, speed: 2, pitch: 50 });
          window.history.pushState({}, '', `#/map?lake=${encodeURIComponent(LakeID)}`);
        },
      });
    });
  }, [lakeData, showLakes, showImpacts, showPredicted]);

  useEffect(() => {
    if (!window.location.hash.startsWith('#/map')) return;

    const params = new URLSearchParams(window.location.hash.split('?')[1]);
    const lakeIdFromURL = params.get('lake');
    if (!lakeIdFromURL) return;

    const targetLake = lakeData.find(l => l.LakeID === lakeIdFromURL);
    if (!targetLake || !mapRef.current) return;

    const { lat, lon } = targetLake;
    if (isNaN(lat) || isNaN(lon)) return;

    const popupHTML = buildLakePopupHTML(targetLake);

    mapRef.current.flyTo({ center: [lon, lat], zoom: 13.5, speed: 2, pitch: 50 });

    popupControllerRef.current?.showLocked({
      lngLat: [lon, lat],
      html: popupHTML,
    });

    setTimeout(() => {
      window.scrollTo(0, 0);
    }, 100);
  }, [lakeData]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    let rafId = null;
    const onMove = (e) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const { lng, lat } = e.lngLat;
        let elevM = null;
        try {
          elevM = map.queryTerrainElevation(e.lngLat, { exaggerated: false });
        } catch { }
        if (typeof elevM !== 'number' || Number.isNaN(elevM)) elevM = null;
        setCursorInfo({ lng, lat, elevM });
      });
    };

    map.on('mousemove', onMove);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      map.off('mousemove', onMove);
    };
  }, []);

  useGlacierLayer({
    mapRef,
    showGlaciers,
    glacierData,
    hoverPopupRef,
    lockedPopupRef,
    isPopupLockedRef: isPopupLocked,
  });

const flyToSuggestion = (s) => {
  setSearchQuery(s.label);
  setSuggestions([]);
  setSearchMessage('');
  if (!mapRef.current) return;

  if (s.type === 'lake') {
    const lake = s.data;
    mapRef.current.flyTo({ center: [lake.lon, lake.lat], zoom: 12, speed: 2, pitch: 50 });
  } else {
    const gl = s.data;
    mapRef.current.flyTo({ center: [gl.lon, gl.lat], zoom: 11.5, speed: 2, pitch: 50 });
    lockedPopupRef.current
      ?.setLngLat([gl.lon, gl.lat])
      .setHTML(`<div class="glacier-label">${gl.name}</div>`)
      .addTo(mapRef.current);
  }
};

const handleSearch = () => {
  const query = searchQuery.trim().toLowerCase();
  if (!query) return;
  setSearchMessage('');

  // Fall back to the first suggestion when there is no exact match
  if (suggestions.length > 0 &&
      !lakeData.some(l => (l.LakeName || '').toLowerCase() === query || (l.LakeID || '').toLowerCase() === query) &&
      !glacierData.some(g => (g.name || '').toLowerCase() === query)) {
    flyToSuggestion(suggestions[0]);
    return;
  }
  setSuggestions([]);

  const foundLake = lakeData.find(lake =>
    (lake.LakeName && lake.LakeName.toLowerCase() === query) ||
    (lake.LakeID && lake.LakeID.toLowerCase() === query)
  );

  if (foundLake && mapRef.current) {
    mapRef.current.flyTo({
      center: [foundLake.lon, foundLake.lat],
      zoom: 12,
      speed: 2,
      pitch: 50,
    });
    return;
  }

  const foundGlacier = glacierData.find(gl =>
    (gl.name && gl.name.toLowerCase() === query)
  );

  if (foundGlacier && mapRef.current) {
    const { lon, lat, name } = foundGlacier;

    mapRef.current.flyTo({
      center: [lon, lat],
      zoom: 11.5,
      speed: 2,
      pitch: 50,
    });

    lockedPopupRef.current
      ?.setLngLat([lon, lat])
      .setHTML(`<div class="glacier-label">${name}</div>`)
      .addTo(mapRef.current);

    return;
  }

  setSearchMessage(`No lake or glacier found for "${searchQuery.trim()}"`);
};


  const updateSuggestions = (value) => {
    setSearchQuery(value);
    setSearchMessage('');

    const q = value.trim().toLowerCase();
    if (!q) {
      setSuggestions([]);
      return;
    }

    const lakeMatches = lakeData
      .filter(lake =>
        (lake.LakeName && lake.LakeName.toLowerCase().includes(q)) ||
        (lake.LakeID && lake.LakeID.toLowerCase().includes(q))
      )
      .slice(0, 4)
      .map(lake => ({
        type: 'lake',
        label: lake.LakeName || `Lake ${lake.LakeID}`,
        data: lake,
      }));

    const glacierMatches = glacierData
      .filter(gl => gl.name && gl.name.toLowerCase().includes(q))
      .slice(0, 4)
      .map(gl => ({
        type: 'glacier',
        label: gl.name,
        data: gl,
      }));

    setSuggestions([...lakeMatches, ...glacierMatches].slice(0, 5));
  };

  return (
    <div className="glofmap-page">
      <div ref={mapContainerRef} className="glofmap-canvas" />

      <AboutMap />

      <form
        className="map-search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          handleSearch();
        }}
      >
        <label htmlFor="map-search-input" className="sr-only">Search lakes and glaciers</label>
        <div className="map-search-field">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            id="map-search-input"
            type="search"
            autoComplete="off"
            placeholder="Search lakes by name or ID"
            value={searchQuery}
            onChange={(e) => updateSuggestions(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setSuggestions([])}
          />
          <button type="submit">Search</button>
        </div>

        {suggestions.length > 0 && (
          <ul className="map-search-suggestions">
            {suggestions.map((s, index) => (
              <li key={`${s.type}-${s.label}-${index}`}>
                <button type="button" onClick={() => flyToSuggestion(s)}>
                  <span>{s.label}</span>
                  <span className="map-search-type">{s.type === 'glacier' ? 'Glacier' : 'Lake'}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {searchMessage && suggestions.length === 0 && (
          <p className="map-search-message" role="status">{searchMessage}</p>
        )}
      </form>

      <LayersToggle
        lakeData={lakeData}
        isMobile={isMobile}
        showLakes={showLakes}
        setShowLakes={setShowLakes}
        showImpacts={showImpacts}
        setShowImpacts={setShowImpacts}
        showPredicted={showPredicted}
        setShowPredicted={setShowPredicted}
      />

      <div className="map-controls-br">
        <ZoomControls mapRef={mapRef} isMobile={isMobile} />
        <ResetButton onReset={resetZoom} isMobile={isMobile} />
      </div>

      {!isMobile && (
        <div className="map-controls-bl">
          <PitchControl
            mapRef={mapRef}
            value={pitch}
            onChange={setPitch}
            bearing={bearing}
            onBearingChange={setBearing}
          />

          <div className="cursor-readout" aria-live="off">
            {cursorInfo.lat !== null && cursorInfo.lng !== null ? (
              <>
                <div>
                  <strong>Lat</strong> {cursorInfo.lat.toFixed(5)} &nbsp;
                  <strong>Lng</strong> {cursorInfo.lng.toFixed(5)}
                </div>
                <div>
                  <strong>Elev</strong>{' '}
                  {cursorInfo.elevM === null
                    ? '—'
                    : `${Math.round(cursorInfo.elevM)} m (${Math.round(cursorInfo.elevM * 3.28084)} ft)`}
                </div>
              </>
            ) : (
              <div>Move over the map for coordinates</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AlaskaMap;
