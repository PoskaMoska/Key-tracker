const KeyService = require('../services/KeyService');
const { parseJsonBody, sendJson } = require('../utils/http');

async function handleGetState(req, res) {
  const state = await KeyService.getState();
  const zones = getDefaultZones();
  sendJson(res, 200, { zones, state });
}

async function handleTakeKeys(req, res) {
  const { bundleId, personName } = await parseJsonBody(req);

  if (!bundleId || !personName || !String(personName).trim()) {
    sendJson(res, 400, { error: 'Missing bundleId or personName' });
    return;
  }

  const results = await KeyService.takeKeys([bundleId], String(personName).trim());
  if (results[0].success) {
    sendJson(res, 200, { ok: true });
    return;
  }

  sendJson(res, results[0].statusCode || 500, { error: results[0].error });
}

async function handleReturnKeys(req, res, user) {
  const { bundleId } = await parseJsonBody(req);
  const results = await KeyService.returnKeys([bundleId], user);

  if (results[0].success) {
    sendJson(res, 200, { ok: true });
    return;
  }

  sendJson(res, results[0].statusCode || 500, { error: results[0].error });
}

async function handleTransferKeys(req, res, user) {
  const body = await parseJsonBody(req);
  const bundleIds = Array.isArray(body.bundleIds)
    ? body.bundleIds.filter(Boolean)
    : (body.bundleId ? [body.bundleId] : []);
  const targetPersonName = String(body.targetPersonName || '').trim();

  if (!bundleIds.length || !targetPersonName) {
    sendJson(res, 400, { error: 'Missing bundleIds or targetPersonName' });
    return;
  }

  const results = await KeyService.transferKeys(bundleIds, targetPersonName, user);
  const failed = results.find(r => !r.success);
  if (!failed) {
    sendJson(res, 200, { ok: true, results });
    return;
  }

  sendJson(res, failed.statusCode || 500, { error: failed.error, results });
}

async function handleSetComment(req, res) {
  const { bundleId, comment } = await parseJsonBody(req);
  const result = await KeyService.setComment(bundleId, comment);

  if (result.success) {
    sendJson(res, 200, { ok: true });
    return;
  }

  sendJson(res, 500, { error: result.error });
}

async function handleGetHistory(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const bundle = url.searchParams.get('bundle') || '';
  const person = url.searchParams.get('person') || '';
  const limit = url.searchParams.get('limit') || (bundle || person ? '200' : '100');
  const offset = url.searchParams.get('offset') || '0';
  const paginated = url.searchParams.get('paginated') === '1';

  const result = await KeyService.searchHistory({ bundle, person, limit, offset });
  if (paginated) {
    sendJson(res, 200, result);
    return;
  }
  sendJson(res, 200, result.items);
}

let cachedDefaultZones = null;

function getDefaultZones() {
  if (Array.isArray(cachedDefaultZones)) {
    return cachedDefaultZones;
  }
  const fs = require('fs');
  const path = require('path');
  const dataFile = path.join(__dirname, '../../data.json');

  if (fs.existsSync(dataFile)) {
    try {
      const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
      if (data.zones && Array.isArray(data.zones)) {
        cachedDefaultZones = data.zones;
        return cachedDefaultZones;
      }
    } catch (error) {
      console.error('Error loading zones:', error);
    }
  }

  return [];
}

module.exports = {
  handleGetState,
  handleTakeKeys,
  handleReturnKeys,
  handleTransferKeys,
  handleSetComment,
  handleGetHistory
};
