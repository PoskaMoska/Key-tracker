const ZoneAccessService = require('../services/ZoneAccessService');
const AuthService = require('../services/AuthService');
const { parseJsonBody, sendJson } = require('../utils/http');

function isAdminUser(user) {
  return Boolean(user && user.role === 'ADMIN');
}

async function handleGetZoneAccess(req, res, user) {
  const data = await ZoneAccessService.getAll();
  sendJson(res, 200, isAdminUser(user) ? data : ZoneAccessService.stripAuditData(data));
}

async function handleGetZoneAccessFull(req, res, user) {
  const data = await ZoneAccessService.getAllMerged();
  sendJson(res, 200, isAdminUser(user) ? data : ZoneAccessService.stripAuditData(data));
}

async function handleReplaceZoneAccess(req, res, user) {
  const body = await parseJsonBody(req);
  const currentUser = await AuthService.getCurrentUser(req);
  const actor = currentUser || user;
  const data = await ZoneAccessService.replaceAll(body, actor);
  sendJson(res, 200, { ok: true, data: isAdminUser(actor) ? data : ZoneAccessService.stripAuditData(data) });
}

function extractBuildingPolygon(geojson) {
  if (!geojson || typeof geojson !== 'object') return null;
  let ring = null;
  if (geojson.type === 'Polygon' && Array.isArray(geojson.coordinates) && Array.isArray(geojson.coordinates[0])) {
    ring = geojson.coordinates[0];
  } else if (geojson.type === 'MultiPolygon' && Array.isArray(geojson.coordinates)) {
    let best = null;
    for (const poly of geojson.coordinates) {
      if (Array.isArray(poly) && Array.isArray(poly[0]) && (!best || poly[0].length > best.length)) {
        best = poly[0];
      }
    }
    ring = best;
  }
  if (!ring || ring.length < 3 || ring.length > 200) return null;

  let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
  const pts = [];
  for (const pair of ring) {
    if (!Array.isArray(pair) || pair.length < 2) return null;
    const lng = Number(pair[0]);
    const lat = Number(pair[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
    pts.push([Math.round(lat * 1e6) / 1e6, Math.round(lng * 1e6) / 1e6]);
  }
  // Ignore district/city-sized polygons; keep only building footprints (< ~800m)
  if ((maxLat - minLat) > 0.008 || (maxLng - minLng) > 0.012) {
    return null;
  }
  return pts;
}

function pickBestNominatimResult(items) {
  if (!Array.isArray(items) || !items.length) return null;
  const inCherkasy = (item) => {
    const lat = Number(item && item.lat);
    const lng = Number(item && item.lon);
    return Number.isFinite(lat) && Number.isFinite(lng) && lat >= 49.34 && lat <= 49.53 && lng >= 31.92 && lng <= 32.25;
  };
  const valid = items.filter(inCherkasy);
  if (!valid.length) return null;

  // 1. Best: a real building/house polygon
  for (const item of valid) {
    const poly = extractBuildingPolygon(item.geojson);
    if (poly && item.class !== 'highway') {
      return { lat: Number(item.lat), lng: Number(item.lon), polygon: poly };
    }
  }
  // 2. Next best: a non-highway point (address node / building / amenity)
  for (const item of valid) {
    const isRoad = item.class === 'highway' || (item.geojson && item.geojson.type === 'LineString');
    if (!isRoad) {
      return { lat: Number(item.lat), lng: Number(item.lon), polygon: null };
    }
  }
  // 3. Do NOT place pins on random road centerlines when house number wasn't found
  return null;
}

async function handleGeocodeAddress(req, res) {
  const body = await parseJsonBody(req);
  const zoneNum = String((body && (body.zoneNum || body.zone)) || '').trim();
  const rawAddress = String((body && body.address) || '').trim();
  const shouldPersist = body && body.persist === false ? false : true;
  if (!rawAddress) {
    sendJson(res, 400, { ok: false, error: 'Address is required' });
    return;
  }

  const cleanQuery = rawAddress
    .replace(/^(вул\.?|ул\.?|бул\.?|б-р|просп\.?|пр-т|пров\.?|пер\.?)\s*/i, '')
    .replace(/\s*,\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const url = 'https://nominatim.openstreetmap.org/search?' + new URLSearchParams({
    q: `${cleanQuery}, Черкаси, Україна`,
    format: 'json',
    limit: '5',
    polygon_geojson: '1',
    viewbox: '31.95,49.51,32.22,49.35',
    bounded: '1',
  }).toString();

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'KyivstarKeyTracker/1.0 (internal-field-ops)',
        'Accept-Language': 'uk,ru;q=0.9',
      },
    });
    if (!response.ok) {
      sendJson(res, 200, { ok: false, lat: null, lng: null, polygon: null });
      return;
    }
    const items = await response.json();
    const best = pickBestNominatimResult(items);
    if (best) {
      if (zoneNum && shouldPersist) {
        await ZoneAccessService.saveCoordinate(zoneNum, rawAddress, best.lat, best.lng, best.polygon);
      }
      sendJson(res, 200, { ok: true, lat: best.lat, lng: best.lng, polygon: best.polygon });
      return;
    }
    sendJson(res, 200, { ok: false, lat: null, lng: null, polygon: null });
  } catch (err) {
    console.error('Geocode error:', err.message);
    sendJson(res, 200, { ok: false, lat: null, lng: null, polygon: null });
  }
}

module.exports = {
  handleGetZoneAccess,
  handleGetZoneAccessFull,
  handleReplaceZoneAccess,
  handleGeocodeAddress
};
