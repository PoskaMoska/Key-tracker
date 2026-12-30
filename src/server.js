const http = require('http');
const fs = require('fs');
const path = require('path');
const database = require('./db/database');
const { initDatabase } = require('./db/init');
const { authenticate, checkRole } = require('./middleware/auth');
const { handleLogin, handleWhoami, handleTryAutoLogin } = require('./routes/auth');
const { handleGetState, handleTakeKeys, handleReturnKeys, handleTransferKeys, handleSetComment, handleGetHistory } = require('./routes/keys');
const { handleGetUsers, handleAddUser, handleUpdateUser, handleDeleteUser, handleChangePassword, handleGetPassword } = require('./routes/users');
const { handleGetZoneAccess, handleGetZoneAccessFull, handleReplaceZoneAccess, handleGeocodeAddress } = require('./routes/zoneAccess');
const { handleParseVoice, handleParseKeyVoice } = require('./routes/voice');
const { handleSubscribe, handleUnsubscribe, handleGetVapidKey, handleTestPush } = require('./routes/push');
const PushService = require('./services/PushService');
const botdataRoutes = require('./routes/botdata');
const zoneAddressRoutes = require('./routes/zoneAddresses');
const KeyService = require('./services/KeyService');
const { getPathname, requireAuth, requireRole, sendCompressed, sendJson, withErrorHandling } = require('./utils/http');

const DEFAULT_PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const APP_VERSION = process.env.RAILWAY_GIT_COMMIT_SHA || process.env.GITHUB_SHA || 'dev';
const COMPRESSIBLE_EXTS = new Set(['.html', '.css', '.js', '.json', '.webmanifest', '.svg']);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const sseClients = new Set();
let sseInterval = null;
let startedServer = null;
let zoneAccessVersion = Date.now();
let cachedDefaultZones = null;
let lastSSEPayload = null;

function bumpZoneAccessVersion() {
  zoneAccessVersion = Date.now();
  return zoneAccessVersion;
}

async function sendSSEUpdate({ onlyIfChanged = false, targetClient = null } = {}) {
  if (!targetClient && sseClients.size === 0) {
    return;
  }

  const state = await KeyService.getState();
  const zones = getDefaultZones();
  const data = JSON.stringify({ zones, state, zoneAccessVersion, appVersion: APP_VERSION });

  if (targetClient) {
    try {
      targetClient.write(`data: ${data}\n\n`);
    } catch (_) {
      sseClients.delete(targetClient);
    }
    return;
  }

  if (onlyIfChanged && data === lastSSEPayload) {
    return;
  }
  lastSSEPayload = data;

  sseClients.forEach((client) => {
    try {
      client.write(`data: ${data}\n\n`);
    } catch (error) {
      sseClients.delete(client);
    }
  });
}

function getDefaultZones() {
  if (Array.isArray(cachedDefaultZones)) {
    return cachedDefaultZones;
  }
  const dataFile = path.join(ROOT, '../data.json');
  if (fs.existsSync(dataFile)) {
    try {
      const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
      if (Array.isArray(data.zones)) {
        cachedDefaultZones = data.zones;
        return cachedDefaultZones;
      }
    } catch (error) {
      console.error('Error loading zones:', error);
    }
  }

  return [];
}

function serveStaticFile(req, res) {
  // Strip query strings
  let urlPath = req.url.split('?')[0];
  let filePath = urlPath === '/' ? 'index.html' : urlPath;
  filePath = path.join(ROOT, '../public', path.normalize(filePath).replace(/^(\.\.(\/|\\|$))+/, ''));

  fs.stat(filePath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      if (!statErr || statErr.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
        return;
      }
      res.writeHead(500);
      res.end('Server Error');
      return;
    }

    const ext = path.extname(filePath);
    const contentType = MIME[ext] || 'application/octet-stream';
    const isVolatile = urlPath === '/sw.js' || ext === '.html';
    const etag = `"${stats.size}-${Math.trunc(stats.mtimeMs)}"`;

    if (!isVolatile && req.headers['if-none-match'] === etag) {
      res.writeHead(304, { 'ETag': etag, 'Cache-Control': 'no-cache, must-revalidate' });
      res.end();
      return;
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end('Server Error');
        return;
      }

      const headers = { 'Content-Type': contentType };
      if (isVolatile) {
        headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
      } else {
        headers['ETag'] = etag;
        if (ext === '.js' || ext === '.css' || ext === '.json') {
          headers['Cache-Control'] = 'no-cache, must-revalidate';
        } else {
          headers['Cache-Control'] = 'public, max-age=86400';
        }
      }

      if (COMPRESSIBLE_EXTS.has(ext)) {
        sendCompressed(res, 200, headers, data);
      } else {
        headers['Content-Length'] = data.length;
        res.writeHead(200, headers);
        res.end(data);
      }
    });
  });
}

function createServer() {
  return http.createServer(async (req, res) => {
    res.__req = req;
    const pathname = getPathname(req);

    if (!pathname.startsWith('/api/')) {
      if (pathname === '/health') {
        sendJson(res, 200, {
          ok: true,
          status: 'healthy',
          version: APP_VERSION,
          zoneAccessVersion,
          database: database.isPostgreSQL() ? (database.isConnected ? 'connected' : 'disconnected') : 'memory',
        });
        return;
      }

      serveStaticFile(req, res);
      return;
    }

    const method = req.method || 'GET';
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');

    if (method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const route = matchRoute(pathname, method);
    if (!route) {
      sendJson(res, 404, { error: 'Not found' });
      return;
    }

    return route(req, res);
  });
}

function matchRoute(pathname, method) {
  if (method === 'GET' && pathname.startsWith('/api/people/') && pathname.endsWith('/password')) {
    const { handleGetPassword } = require('./routes/users');
    const { withErrorHandling } = require('./utils/http');
    const { checkRole } = require('./middleware/auth');
    const { requireRole } = require('./utils/http');
    return withErrorHandling(requireRole(checkRole, ['ADMIN'], handleGetPassword));
  }
  const withSSEBroadcast = (handler) => async (req, res, ...args) => {
    const result = await handler(req, res, ...args);
    if (res.statusCode >= 200 && res.statusCode < 300) {
      sendSSEUpdate().catch((error) => {
        console.error('Immediate SSE update error:', error);
      });
    }
    return result;
  };

  const routes = {
    'POST /api/login': withErrorHandling(handleLogin),
    'POST /api/try-auto-login': withErrorHandling(handleTryAutoLogin),
    'GET /api/whoami': withErrorHandling(requireAuth(authenticate, handleWhoami)),
    'GET /api/state': withErrorHandling(requireAuth(authenticate, handleGetState)),
    'POST /api/take': withErrorHandling(requireAuth(authenticate, withSSEBroadcast(handleTakeKeys))),
    'POST /api/return': withErrorHandling(requireAuth(authenticate, withSSEBroadcast(handleReturnKeys))),
    'POST /api/transfer': withErrorHandling(requireAuth(authenticate, withSSEBroadcast(handleTransferKeys))),
    'POST /api/comment': withErrorHandling(requireAuth(authenticate, withSSEBroadcast(handleSetComment))),
    'GET /api/history': withErrorHandling(requireAuth(authenticate, handleGetHistory)),
    'GET /api/people': withErrorHandling(requireAuth(authenticate, handleGetUsers)),
    'POST /api/people/add': withErrorHandling(requireRole(checkRole, ['ADMIN'], handleAddUser)),
    'POST /api/people/update': withErrorHandling(requireRole(checkRole, ['ADMIN'], handleUpdateUser)),
    'POST /api/people/delete': withErrorHandling(requireRole(checkRole, ['ADMIN'], handleDeleteUser)),
    'POST /api/change-password': withErrorHandling(requireRole(checkRole, ['ADMIN'], handleChangePassword)),
      // Dynamic route for getting password, matched below
    'GET /api/zone-access': withErrorHandling(requireAuth(authenticate, handleGetZoneAccess)),
    'GET /api/zone-access/full': withErrorHandling(requireAuth(authenticate, handleGetZoneAccessFull)),
    'PUT /api/zone-access': withErrorHandling(requireAuth(authenticate, withSSEBroadcast(async (req, res, user) => {
      await handleReplaceZoneAccess(req, res, user);
      bumpZoneAccessVersion();
    }))),
    'POST /api/zone-access/geocode': withErrorHandling(requireAuth(authenticate, async (req, res, user) => {
      await handleGeocodeAddress(req, res, user);
      bumpZoneAccessVersion();
      sendSSEUpdate().catch(() => {});
    })),
    'POST /api/voice/parse': withErrorHandling(requireAuth(authenticate, handleParseVoice)),
    'POST /api/voice/keys-parse': withErrorHandling(requireAuth(authenticate, handleParseKeyVoice)),
    'GET /api/botdata/stats': withErrorHandling(requireAuth(authenticate, botdataRoutes)),
    'GET /api/botdata/keys': withErrorHandling(requireAuth(authenticate, botdataRoutes)),
    'GET /api/botdata/keys/zone/:zone': withErrorHandling(requireAuth(authenticate, botdataRoutes)),
    'GET /api/botdata/houses': withErrorHandling(requireAuth(authenticate, botdataRoutes)),
    'GET /api/botdata/houses/zone/:zone': withErrorHandling(requireAuth(authenticate, botdataRoutes)),
    'GET /api/botdata/houses/search': withErrorHandling(requireAuth(authenticate, botdataRoutes)),
    'GET /api/botdata/equipments': withErrorHandling(requireAuth(authenticate, botdataRoutes)),
    'GET /api/botdata/equipments/house/:houseId': withErrorHandling(requireAuth(authenticate, botdataRoutes)),
    'POST /api/botdata/import': withErrorHandling(requireRole(checkRole, ['ADMIN'], botdataRoutes)),
    'GET /api/push/vapid-key': withErrorHandling(handleGetVapidKey),
    'POST /api/push/subscribe': withErrorHandling(requireAuth(authenticate, handleSubscribe)),
    'POST /api/push/unsubscribe': withErrorHandling(requireAuth(authenticate, handleUnsubscribe)),
    'POST /api/push/test': withErrorHandling(requireAuth(authenticate, handleTestPush)),
  };

  const routeKey = `${method} ${pathname}`;
  if (routes[routeKey]) {
    return routes[routeKey];
  }

  // Handle botdata routes with query parameters
  if (pathname.startsWith('/api/botdata/') && method === 'GET') {
    return withErrorHandling(requireAuth(authenticate, botdataRoutes));
  }
  if (pathname.startsWith('/api/botdata/') && method === 'POST') {
    return withErrorHandling(requireRole(checkRole, ['ADMIN'], botdataRoutes));
  }

  if (pathname.startsWith('/api/zone-access') && method === 'GET') {
    return withErrorHandling(requireAuth(authenticate, pathname === '/api/zone-access/full' ? handleGetZoneAccessFull : handleGetZoneAccess));
  }

  // Handle zone address routes
  if (pathname.startsWith('/api/zones/') && method === 'GET') {
    return withErrorHandling(zoneAddressRoutes);
  }
  if (pathname.startsWith('/api/search/') && method === 'GET') {
    return withErrorHandling(zoneAddressRoutes);
  }

  if (pathname === '/api/events' && method === 'GET') {
    return withErrorHandling(handleEvents);
  }

  return null;
}

async function handleEvents(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*',
  });

  res.write(': connected\n\n');
  sseClients.add(res);
  try {
    await sendSSEUpdate({ targetClient: res });
  } catch (error) {
    console.error('Initial SSE update error:', error);
  }

  const pingInterval = setInterval(() => {
    res.write(': ping\n\n');
  }, 30000);

  req.on('close', () => {
    clearInterval(pingInterval);
    sseClients.delete(res);
  });
}

async function startServer(port = DEFAULT_PORT) {
  await initDatabase();

  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '0.0.0.0', resolve);
  });

  sseInterval = setInterval(() => {
    sendSSEUpdate({ onlyIfChanged: true }).catch((error) => {
      console.error('SSE update error:', error);
    });
  }, 30000);

  // Schedule push notification check at 19:00 Europe/Kyiv time every day
  // (avoids Railway's UTC clock firing reminders at midnight Kyiv time)
  const REMINDER_HOUR_KYIV = Number(process.env.REMINDER_HOUR_KYIV) || 19;
  const getMsUntilNextKyivHour = (targetHour) => {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Kyiv',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(now);
    const getPart = (type) => Number((parts.find((p) => p.type === type) || {}).value || 0);
    const currentSeconds = getPart('hour') * 3600 + getPart('minute') * 60 + getPart('second');
    const targetSeconds = targetHour * 3600;
    let diffSeconds = targetSeconds - currentSeconds;
    if (diffSeconds <= 60) {
      diffSeconds += 24 * 3600;
    }
    return diffSeconds * 1000;
  };

  const scheduleEveningReminder = () => {
    const delay = getMsUntilNextKyivHour(REMINDER_HOUR_KYIV);
    const nextRun = new Date(Date.now() + delay);
    console.log(`[Push] Evening reminder scheduled for ${REMINDER_HOUR_KYIV}:00 Europe/Kyiv (in ${Math.round(delay / 60000)} min, ${nextRun.toISOString()})`);

    const t = setTimeout(async () => {
      try {
        console.log('[Push] Evening reminder: checking unreturned keys...');
        const results = await PushService.notifyUsersWithUnreturnedKeys();
        console.log(`[Push] Reminded ${results.length} users`);
      } catch (err) {
        console.error('[Push] Evening reminder error:', err);
      }
      scheduleEveningReminder();
    }, delay);
    if (typeof t.unref === 'function') t.unref();
  };
  scheduleEveningReminder();

  startedServer = server;
  return server;
}

async function stopServer(server = startedServer) {
  if (sseInterval) {
    clearInterval(sseInterval);
    sseInterval = null;
  }

  sseClients.clear();

  if (server && server.listening) {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  }

  await database.end();
  startedServer = null;
}

function registerShutdownSignal(signal) {
  process.on(signal, () => {
    stopServer().then(() => {
      process.exit(0);
    }).catch((error) => {
      console.error('Error during shutdown:', error);
      process.exit(1);
    });
  });
}

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});

registerShutdownSignal('SIGTERM');
registerShutdownSignal('SIGINT');

if (require.main === module) {
  startServer().then((server) => {
    const address = server.address();
    console.log(`Server running on port ${address.port}`);
    console.log(`App version: ${APP_VERSION}`);
  }).catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
}

module.exports = {
  createServer,
  startServer,
  stopServer
};
