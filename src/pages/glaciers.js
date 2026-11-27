// src/pages/glaciers.js
// Glacier names on hover: a small name card plus a subtle outline of the glacier.
// Purpose: help people see which glacier a lake sits beside. Lakes stay the focus,
// so nothing is drawn until the pointer is over a glacier.
import { useEffect } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import './glaciers.css';

// Named glaciers from the Randolph Glacier Inventory 7.0 (NSIDC-0770): all of Alaska
// plus named glaciers in western Canada/USA within 100 km of a mapped lake.
// Built by scripts/build-glacier-outlines.py into public/glaciers-named.geojson
const GLACIER_DATA_URL = `${process.env.PUBLIC_URL}/glaciers-named.geojson`;

const glacierTilesets = [
  {
    data: GLACIER_DATA_URL,
    sourceId: 'rgi7-named-glaciers',
    fillLayerId: 'glacier-fill-layer',
    outlineLayerId: 'glacier-outline-layer',
  },
];

const GLACIER_NAME_OVERRIDES = {};

const NULLISH_NAMES = new Set(['', 'none', 'null', 'undefined', 'n/a', 'na']);

// Matches nothing: used to hide the outline
const NO_MATCH = ['==', ['literal', 1], 0];

const escapeHTML = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const readName = (feature) => {
  const props = feature?.properties || {};
  const raw = props.name ?? props.glac_name;
  const normalized = raw != null ? String(raw).trim() : '';
  const display = GLACIER_NAME_OVERRIDES[normalized] || normalized;
  if (!display || NULLISH_NAMES.has(display.toLowerCase()) || /^unnamed/i.test(display)) return null;
  return { raw: normalized, display };
};

// Outline every polygon that shares the glacier's name (large glaciers are often split into parts)
const outlineFilterFor = (rawName) => ['==', ['to-string', ['get', 'name']], rawName];

export function useGlacierLayer({ mapRef }) {
  useEffect(() => {
    const map = mapRef?.current;
    if (!map) return;

    let popup = null;
    let rafId = 0;
    let currentName = null;
    const cleanupFns = [];

    const fillLayerIds = glacierTilesets.map((t) => t.fillLayerId);
    const isTouch = window.matchMedia?.('(hover: none)').matches;

    const ensureLayers = () => {
      glacierTilesets.forEach(({ data, sourceId, fillLayerId, outlineLayerId }) => {
        if (!map.getSource(sourceId)) {
          map.addSource(sourceId, {
            type: 'geojson',
            data,
            tolerance: 0.5,
            attribution: 'Glacier outlines: RGI 7.0 Consortium (NSIDC)',
          });
        }
        // Invisible fill: only used to detect which glacier is under the pointer
        if (!map.getLayer(fillLayerId)) {
          map.addLayer({
            id: fillLayerId,
            type: 'fill',
            source: sourceId,
            paint: { 'fill-color': '#ffffff', 'fill-opacity': 0.001 },
          });
        }
        // Subtle outline, shown only for the hovered glacier
        if (!map.getLayer(outlineLayerId)) {
          map.addLayer({
            id: outlineLayerId,
            type: 'line',
            source: sourceId,
            filter: NO_MATCH,
            paint: {
              'line-color': '#6fd3e8', // --c-accent
              'line-opacity': 0.9,
              'line-width': ['interpolate', ['linear'], ['zoom'], 6, 0.8, 12, 1.6],
              'line-dasharray': [2, 1.5],
            },
          });
        }
      });
    };

    const setOutline = (rawName) => {
      glacierTilesets.forEach(({ outlineLayerId }) => {
        if (map.getLayer(outlineLayerId)) {
          map.setFilter(outlineLayerId, rawName ? outlineFilterFor(rawName) : NO_MATCH);
        }
      });
    };

    const clear = () => {
      if (currentName !== null) setOutline(null);
      currentName = null;
      popup && popup.remove();
    };

    const show = (lngLat, name) => {
      if (currentName !== name.raw) {
        setOutline(name.raw);
        currentName = name.raw;
      }
      popup
        .setLngLat(lngLat)
        .setHTML(
          `<div class="glacier-card"><span class="glacier-card-kicker">Glacier</span><span class="glacier-label">${escapeHTML(
            name.display
          )}</span></div>`
        )
        .addTo(map);
    };

    const glacierAt = (point) => {
      const features = map.queryRenderedFeatures(point, { layers: fillLayerIds });
      for (const f of features) {
        const name = readName(f);
        if (name) return name;
      }
      return null;
    };

    // Ignore the pointer while it's over a lake marker or a lake popup
    const overLakeUI = (e) => {
      const target = e.originalEvent?.target;
      if (!target || typeof target.closest !== 'function') return false;
      if (target.closest('.marker')) return true;
      const anyPopup = target.closest('.mapboxgl-popup');
      return Boolean(anyPopup && !target.closest('.glacier-popup'));
    };

    const onLoad = () => {
      ensureLayers();

      popup = new mapboxgl.Popup({
        closeButton: false,
        closeOnClick: false,
        offset: 14,
        anchor: 'bottom',
        className: 'glacier-popup',
        maxWidth: '260px',
      });

      const onMove = (e) => {
        if (overLakeUI(e)) {
          clear();
          return;
        }
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const name = glacierAt(e.point);
          if (name) show(e.lngLat, name);
          else clear();
        });
      };

      // Phones have no hover: a tap on a glacier shows its name instead
      const onTap = (e) => {
        if (overLakeUI(e)) return;
        const name = glacierAt(e.point);
        if (name) show(e.lngLat, name);
        else clear();
      };

      const onLeaveMap = () => clear();

      if (isTouch) {
        map.on('click', onTap);
        map.on('movestart', clear);
      } else {
        map.on('mousemove', onMove);
        map.on('mouseout', onLeaveMap);
        map.on('dragstart', clear);
      }

      cleanupFns.push(() => {
        if (rafId) cancelAnimationFrame(rafId);
        map.off('click', onTap);
        map.off('movestart', clear);
        map.off('mousemove', onMove);
        map.off('mouseout', onLeaveMap);
        map.off('dragstart', clear);
        popup && popup.remove();
        popup = null;
      });
    };

    if (map.isStyleLoaded()) {
      onLoad();
    } else {
      map.on('load', onLoad);
      cleanupFns.push(() => map.off('load', onLoad));
    }

    return () => {
      cleanupFns.forEach((fn) => fn && fn());
    };
  }, [mapRef]);
}
