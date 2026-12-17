# Darby Desk — Geographic Atlas

Open `index.html` directly in a current desktop browser. No installation, server, tiles, account, remote services or other desks are needed. Select **Play** to replay the synthetic survey or choose an observation to inspect its history.

## Bring a survey

Open a UTF-8 GeoJSON file up to 2 MiB with 1–1,500 points. Each label can contain up to 140 UTF-16 code units. Dates sort chronologically with stable ties. Put longitude first and latitude second. One file represents one ordered series. A failed import leaves the current survey intact.

```json
{"type":"FeatureCollection","features":[
  {"type":"Feature","geometry":{"type":"Point","coordinates":[175,12]},"properties":{"date":"2025-03-01","label":"Synthetic A"}},
  {"type":"Feature","geometry":{"type":"Point","coordinates":[-170,20]},"properties":{"date":"2025-03-02","label":"Synthetic B"}}
]}
```

**Save visible points** exports only the visible prefix, including coordinates, labels and dates. Other attributes are omitted. Keep your source file. The page holds entries in memory until reset or closed. Downloads remain on your device.

## Design and limits

`track.js` validates points and projects longitude and latitude onto an equirectangular grid. `survey.js` owns playback and the SVG trail. Hand-drawn land shapes are schematic. The segments indicate order only. They do not establish actual travel or elapsed time. Use the coordinate list for numeric values. Offline playback advances one record per second. No movie encoding or basemap downloads are included.

Run `node --test` with Node 20 or later for ordering, validation, projection and antimeridian checks. Node is only needed for tests.

Apache-2.0
