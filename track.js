'use strict';

/** A single ordered survey, with coordinates in longitude, latitude order. */
const Track = (() => {
  const limit = 1500;
  function build(points) {
    return {
      type: 'FeatureCollection',
      features: points.map(p => ({
        type: 'Feature', geometry: {type: 'Point', coordinates: [p.lon, p.lat]},
        properties: {date: p.date, label: p.label}
      }))
    };
  }
  function parse(doc) {
    const rows = doc?.features;
    if (doc?.type !== 'FeatureCollection' || !Array.isArray(rows) || !rows.length || rows.length > limit)
      throw Error('Choose a GeoJSON FeatureCollection of 1 to 1,500 points.');
    return rows.map((f, i) => {
      function bad(reason) { throw Error('Feature ' + (i+1) + ' needs ' + reason + '.'); }
      const xy = f?.geometry?.coordinates;
      if (f?.type !== 'Feature' || f?.geometry?.type !== 'Point' || !Array.isArray(xy) || xy.length !== 2)
        bad('a two-dimensional Point');
      const [lon, lat] = xy;
      if (!Number.isFinite(lon) || Math.abs(lon)>180 || !Number.isFinite(lat) || Math.abs(lat)>90)
        bad('longitude from −180 to 180 and latitude from −90 to 90');
      const {date,label} = f.properties || {};
      if (typeof date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(date) ||
          !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date)
        bad('a real date in YYYY-MM-DD form');
      if (typeof label !== 'string' || !label.trim() || label.length>140) bad('a label of 1–140 characters');
      return Object.freeze({lon,lat,date,label});
    }).sort((a,b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  }
  const project = ({lon,lat}) => [2*(lon+180),2*(90-lat)];
  // Clip the shorter longitudinal arc to the two borders of a 720 × 360 map.
  function segments(p,q) {
    const [x,y] = project(p), [u,v] = project(q);
    if (Math.abs(x-u)<=360) return [[x,y,u,v]];
    const edge = x>u ? 720 : 0;
    const dx = u-x+(edge ? 720 : -720);
    const mid = dx === 0 ? (y+v)/2 : y+(v-y)*(edge-x)/dx;
    return [[x,y,edge,mid],[720-edge,mid,u,v]];
  }
  return {parse,build,project,segments};
})();
if (typeof module !== 'undefined') module.exports = Track;
