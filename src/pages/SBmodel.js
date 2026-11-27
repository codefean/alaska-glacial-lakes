import React, { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "./SBmodel.css";

import { MAPBOX_TOKEN } from "./constants";
import FEATURED_LAKES from "./featuredLakes";

mapboxgl.accessToken = MAPBOX_TOKEN;

const SWITCH_EVERY_MS = 20000; // move to another lake every 20 s
const FRAME_MS = 33; // ~30 fps is plenty for a slow orbit
const ORBIT_RADIUS = 0.01; // degrees
const ORBIT_SPEED = 10000; // larger = slower

const randomOtherIndex = (current) => {
  if (FEATURED_LAKES.length < 2) return current;
  let next = current;
  while (next === current) next = Math.floor(Math.random() * FEATURED_LAKES.length);
  return next;
};

/**
 * Slowly orbiting 3D view of a featured lake (home page).
 * To keep the page light it only creates the map once it scrolls into view,
 * pauses the orbit whenever it is off screen or the tab is hidden, and moves
 * between lakes without rebuilding the map.
 */
export default function Topographic3DTerrainMap() {
  const wrapperRef = useRef(null);
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const centerRef = useRef(FEATURED_LAKES[0].orbitCenter);
  const visibleRef = useRef(false);

  const [inView, setInView] = useState(false);
  const [lakeIndex, setLakeIndex] = useState(() => Math.floor(Math.random() * FEATURED_LAKES.length));
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Track whether the model is on screen
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) setInView(true);
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Create the map once, the first time it comes into view
  useEffect(() => {
    if (!inView || mapRef.current || !containerRef.current || !MAPBOX_TOKEN) return undefined;

    const start = FEATURED_LAKES[lakeIndex].orbitCenter;
    centerRef.current = start;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/satellite-streets-v12",
      center: start,
      zoom: 13,
      pitch: 60,
      bearing: 0,
      interactive: false,
      antialias: true,
    });
    mapRef.current = map;

    let rafId = 0;
    let last = 0;

    map.on("load", () => {
      if (!map.getSource("mapbox-dem")) {
        map.addSource("mapbox-dem", {
          type: "raster-dem",
          url: "mapbox://mapbox.mapbox-terrain-dem-v1",
          tileSize: 512,
          maxzoom: 12,
        });
      }
      map.setTerrain({ source: "mapbox-dem", exaggeration: 0.9 });
      map.setFog({
        color: "rgb(186, 210, 235)",
        "high-color": "rgb(36, 92, 223)",
        "horizon-blend": 0.3,
        range: [0.5, 15],
        "space-color": "rgb(11, 11, 25)",
        "star-intensity": 0.15,
      });

      const tick = (t) => {
        rafId = requestAnimationFrame(tick);
        if (!visibleRef.current || document.hidden || t - last < FRAME_MS) return;
        last = t;
        const angle = t / ORBIT_SPEED;
        const [cx, cy] = centerRef.current;
        map.jumpTo({
          center: [cx + ORBIT_RADIUS * Math.cos(angle), cy + ORBIT_RADIUS * Math.sin(angle)],
          bearing: (angle * 180) / Math.PI,
        });
      };
      rafId = requestAnimationFrame(tick);
    });

    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(containerRef.current);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
    };
    // lakeIndex is only the starting lake; later switches move the same map
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  // Every 20 s, move the orbit to another lake (only while on screen)
  useEffect(() => {
    if (!inView) return undefined;
    const id = setInterval(() => {
      if (!visibleRef.current || document.hidden) return;
      setLakeIndex((i) => randomOtherIndex(i));
    }, SWITCH_EVERY_MS);
    return () => clearInterval(id);
  }, [inView]);

  useEffect(() => {
    centerRef.current = FEATURED_LAKES[lakeIndex].orbitCenter;
  }, [lakeIndex]);

  const toggleFullscreen = () => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    if (!document.fullscreenElement) {
      (wrapper.requestFullscreen || wrapper.webkitRequestFullscreen)?.call(wrapper);
      setIsFullscreen(true);
    } else {
      (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      setTimeout(() => mapRef.current?.resize(), 300);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  return (
    <div className="map-wrapper-2" ref={wrapperRef}>
      <div ref={containerRef} className="map-container-2" />

      <div className="data-box">
        <p>{FEATURED_LAKES[lakeIndex].name}</p>
      </div>

      <button type="button" className="fullscreen-btn" onClick={toggleFullscreen}>
        {isFullscreen ? "Exit fullscreen" : "Fullscreen"}
      </button>
    </div>
  );
}
