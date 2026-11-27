# Alaska Glacial Lake Flood Dashboard (beta)

An interactive dashboard of known glacier-dammed lakes in Alaska, British Columbia and Yukon, and the
downstream communities their outburst floods (GLOFs) can reach.

**Live beta:** https://codefean.github.io/alaska-glacial-lakes/

Built by the University of Alaska Southeast with Carnegie Mellon University, funded by the National Science
Foundation and the Alaska Climate Adaptation Science Center.

## Pages

| Route | What it shows |
| --- | --- |
| `#/home` | Overview, featured lake in 3D, FAQ |
| `#/map` | Glacial lake map: lake markers, layers, search, glacier names on hover |
| `#/data` | Table of lakes with documented flood hazards |
| `#/about-glacial-lakes` | How ice-dammed lakes work (ArcGIS story map) |
| `#/research-team` | Team and funding |
| `#/submit-data` | Form for reporting a new lake or downstream property |

## Run it locally

```bash
npm install
cp .env.example .env   # then put your Mapbox token in .env
npm start              # opens http://localhost:3000
```

The token in `.env.production` only works on the GitHub Pages address, so local development needs your own
token in `.env` (which is git-ignored).

## Deploying

```bash
npm run deploy
```

This builds the site (using the token in `.env.production`) and publishes the `build` folder to the
`gh-pages` branch. One-time setup: in the repo go to **Settings → Pages → Build and deployment**, set
**Source** to *Deploy from a branch* and pick **gh-pages** / **(root)**.

## Data

- **Lakes, references and team:** CSV files loaded at runtime from the project's S3 bucket
  (`agfd-data.s3.us-west-2.amazonaws.com`).
- **Glacier outlines** (`public/glaciers-named.geojson`): named glaciers from the Randolph Glacier Inventory 7.0
  (RGI 7.0 Consortium, NSIDC-0770). Rebuild with `scripts/build-glacier-outlines.py` (instructions at the top of
  the script).
- **Basemap and terrain:** Mapbox.

## Project layout

- `src/styles/theme.css`: colours, fonts and shared styles (design tokens)
- `src/components/`: header, navigation, footer
- `src/pages/`: one file per page, plus the map's parts (layers panel, popups, glacier hover, controls)
