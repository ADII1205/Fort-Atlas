# Fort Atlas

**[Open the live demo on Vercel ↗](https://fort-atlas.vercel.app/)**

An independent field guide to the eleven Maharashtra components of the **Maratha Military Landscapes of India** World Heritage property. The atlas explores the difference between hill and maritime settings without pretending to be a hiking or navigation tool.

![Fort Atlas mark](assets/mark.svg)

1. Search an English or Marathi fort name, or filter by terrain.
2. Select a fort in the index or on the coordinate plot. Copy the resulting deep link to share that entry.
3. Pin one fort, select another, and compare straight-line separation and inscribed property area.
   While a fort is pinned, the index orders matches by straight-line distance from the pin. Clear the pin to restore catalog order.
4. Copy the address bar link to share the selected fort and any comparison pin. Search terms stay local.
5. Download all eleven points as GeoJSON, or use the numbered download button to save just the matching forts after filtering.

## Run locally

```sh
npm start       # Python 3 static server: http://localhost:8044
npm test        # Node 20+; no dependency installation
```

No keys, database, build step or tile provider. To deploy, serve this repository's root on a static host. All asset references are relative, so the same tree works at a domain root or a repository subpath.

## Interpret a comparison

Use the component name and UNESCO source links to confirm which fort is selected. The property area describes the inscribed component in hectares, not the surrounding buffer zone or the full historic settlement. For scale, one hectare is 10,000 square metres. The point dataset contains geographic reference locations; it does not contain legal boundaries, access routes or terrain elevation. Use the exported GeoJSON for cataloguing or point visualization, not for determining whether a location is inside a protected site. Straight-line separation is useful for comparison but cannot be converted directly into driving or walking time.

## How it works

- `src/catalog.js` contains the curated entries, DMS conversion, geographic projection, geodesic distance estimate and GeoJSON export.
- `src/app.js` renders the coordinate plot with SVG, keeps selection in the URL fragment and links each field note to source material.
- `styles.css` is the responsive design system. The map styling and landform sections are original illustrations, not extracted terrain data.

## Sources and boundaries

- [UNESCO's World Heritage List record](https://whc.unesco.org/en/list/1739/): World Heritage inscription and regional historical synthesis.
- [UNESCO's inscribed-property maps](https://whc.unesco.org/en/list/1739/maps/): published names, component IDs, reference coordinates and property hectares. Hectares **exclude** buffer zones.
- [UNESCO property gallery](https://whc.unesco.org/en/list/1739/gallery/) and [ICOMOS advisory evaluation](https://whc.unesco.org/document/222061): supporting context for field notes and the hill/maritime split.

This project covers the Maharashtra subset of one serial inscription, not all forts in the state. Gingee is in Tamil Nadu. Marker positions are UNESCO reference points, not entrances or trailheads. Distances use a spherical Earth approximation and are not travel distances. The coastline, contour-like artwork and cross sections are schematic, with no measured elevations or trail geometry. The project is not affiliated with UNESCO; no UNESCO map tiles, photos or logos are reproduced.
