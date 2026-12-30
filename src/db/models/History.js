const database = require('../database');

function parseBundleRange(range) {
  const [start = '', end = ''] = String(range || '').split('-');
  return {
    start,
    end,
    startNum: Number.parseInt(start, 10),
    endNum: Number.parseInt(end, 10)
  };
}

function bundleContainsKey(range, keyValue) {
  const key = String(keyValue || '').trim();
  if (!/^\d+$/.test(key)) return false;

  const keyVariants = [key];
  if (key.length >= 4 && key[1] === '0') {
    keyVariants.push(key[0] + key.slice(2));
  }

  const { start, end, startNum, endNum } = parseBundleRange(range);
  if (!start) return false;
  if (!end) return keyVariants.includes(start);
  if (!Number.isFinite(startNum) || !Number.isFinite(endNum)) return false;

  return keyVariants.some((candidate) => {
    const candidateNum = Number.parseInt(candidate, 10);

    if (end.length === start.length + 1 && end.startsWith(start)) {
      const basePrefix = start.slice(0, -1);
      const startLastDigit = Number.parseInt(start.slice(-1), 10);
      const endSuffix = Number.parseInt(end.slice(start.length), 10);
      if (!Number.isFinite(startLastDigit) || !Number.isFinite(endSuffix)) return false;

      if (candidate.length === start.length && basePrefix && candidate.startsWith(basePrefix)) {
        const candidateLastDigit = Number.parseInt(candidate.slice(-1), 10);
        return Number.isFinite(candidateLastDigit) && candidateLastDigit >= startLastDigit && candidateLastDigit <= 9;
      }
      if (candidate.length === end.length && candidate.startsWith(start)) {
        const candidateSuffix = Number.parseInt(candidate.slice(start.length), 10);
        return Number.isFinite(candidateSuffix) && candidateSuffix >= 0 && candidateSuffix <= endSuffix;
      }
      return false;
    }

    return Number.isFinite(candidateNum) && candidateNum >= startNum && candidateNum <= endNum;
  });
}

function bundleMatchesHistoryQuery(bundleId, rawQuery) {
  const id = String(bundleId || '').trim();
  const qCompact = String(rawQuery || '').trim().toLowerCase().replace(/\s+/g, '');
  if (!id || !qCompact) return Boolean(id);

  const idMatch = id.match(/^zone_(\d+)_(.+)$/i);
  const zoneNamed = qCompact.match(/^(?:зона|zone)[_-]?(\d+)$/i);
  if (zoneNamed) {
    return Boolean(idMatch && idMatch[1] === zoneNamed[1]);
  }

  const normalizedQuery = qCompact.replace(/^zone_/i, '').replace(/^(\d+[_-]\d+)_\d+$/, '$1');
  if (idMatch) {
    const zoneNum = idMatch[1];
    const tkdRange = idMatch[2].toLowerCase();
    const { start: rangeStart, end: rangeEnd } = parseBundleRange(tkdRange);
    const zPref = normalizedQuery.match(/^(\d+)[_-](.*)$/);
    if (zPref) {
      const qZone = zPref[1];
      const qTerm = zPref[2];
      if (zoneNum !== qZone) return false;
      if (!qTerm) return true;
      if (qTerm.includes('-')) {
        return tkdRange.startsWith(qTerm) || `${zoneNum}_${tkdRange}` === `${qZone}_${qTerm}`;
      }
      if (bundleContainsKey(tkdRange, qTerm)) return true;
      return rangeStart.startsWith(qTerm) || rangeStart === qTerm || rangeEnd === qTerm;
    }
    if (/^\d{3,5}(?:_\d+)?$/.test(normalizedQuery)) {
      const keyOnly = normalizedQuery.replace(/_\d+$/, '');
      if (bundleContainsKey(tkdRange, keyOnly)) return true;
    }
  }

  if (/^\d+[_-]/.test(normalizedQuery)) return false;
  const rawLower = id.toLowerCase();
  const shortId = rawLower.startsWith('zone_') ? rawLower.slice(5) : rawLower;
  return rawLower.includes(normalizedQuery) || shortId.includes(normalizedQuery);
}

class History {
  constructor() {
    // In-memory storage fallback
    this.memoryHistory = [];
  }

  async createTable() {
    if (database.isPostgreSQL()) {
      const query = `
        CREATE TABLE IF NOT EXISTS history (
          id SERIAL PRIMARY KEY,
          bundle_id TEXT NOT NULL,
          person_name TEXT,
          action TEXT NOT NULL,
          timestamp BIGINT NOT NULL
        )
      `;
      await database.query(query);
      await database.query('CREATE INDEX IF NOT EXISTS idx_history_timestamp ON history (timestamp DESC)');
      await database.query('CREATE INDEX IF NOT EXISTS idx_history_bundle_id ON history (bundle_id)');
      await database.query('CREATE INDEX IF NOT EXISTS idx_history_person_name ON history (person_name)');
    }
  }

  async search({ bundle = '', person = '', limit = 100, offset = 0 } = {}) {
    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 100, 1), 1000);
    const safeOffset = Math.max(parseInt(offset, 10) || 0, 0);
    const cleanBundle = String(bundle || '').trim();
    const cleanPerson = String(person || '').trim();

    if (database.isPostgreSQL()) {
      const conditions = [];
      const params = [];

      if (cleanBundle) {
        const zMatch = cleanBundle.replace(/\s+/g, '').replace(/^zone_/i, '').match(/^(\d+)[_-]/);
        const distinctSql = zMatch
          ? 'SELECT DISTINCT bundle_id FROM history WHERE bundle_id LIKE $1'
          : 'SELECT DISTINCT bundle_id FROM history';
        const distinctRes = zMatch
          ? await database.query(distinctSql, [`zone_${zMatch[1]}_%`])
          : await database.query(distinctSql);
        const matchedBundleIds = distinctRes.rows
          .map(r => r.bundle_id)
          .filter(id => bundleMatchesHistoryQuery(id, cleanBundle));
        if (!matchedBundleIds.length) {
          return { items: [], hasMore: false, limit: safeLimit, offset: safeOffset };
        }
        params.push(matchedBundleIds);
        conditions.push(`bundle_id = ANY($${params.length}::text[])`);
      }
      if (cleanPerson) {
        params.push(cleanPerson);
        const p = `$${params.length}`;
        conditions.push(`(person_name = ${p} OR person_name LIKE ${p} || ' (%' OR action = 'transfer:' || ${p})`);
      }

      const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      params.push(safeLimit + 1);
      const limitParam = `$${params.length}`;
      params.push(safeOffset);
      const offsetParam = `$${params.length}`;

      const query = `
        SELECT id, bundle_id, person_name, action, timestamp
        FROM history
        ${whereClause}
        ORDER BY timestamp DESC
        LIMIT ${limitParam} OFFSET ${offsetParam}
      `;
      const result = await database.query(query, params);
      const hasMore = result.rows.length > safeLimit;
      const rows = hasMore ? result.rows.slice(0, safeLimit) : result.rows;

      return {
        items: rows.map(row => ({
          id: row.id,
          bundleId: row.bundle_id,
          personName: row.person_name,
          action: row.action,
          timestamp: Number(row.timestamp)
        })),
        hasMore,
        limit: safeLimit,
        offset: safeOffset
      };
    }

    let items = [...this.memoryHistory];
    if (cleanBundle) {
      items = items.filter(h => bundleMatchesHistoryQuery(h.bundleId, cleanBundle));
    }
    if (cleanPerson) {
      items = items.filter(h =>
        h.personName === cleanPerson ||
        (h.personName && h.personName.startsWith(cleanPerson + ' (')) ||
        h.action === `transfer:${cleanPerson}`
      );
    }
    items.sort((a, b) => b.timestamp - a.timestamp);
    const sliced = items.slice(safeOffset, safeOffset + safeLimit + 1);
    const hasMore = sliced.length > safeLimit;
    return {
      items: hasMore ? sliced.slice(0, safeLimit) : sliced,
      hasMore,
      limit: safeLimit,
      offset: safeOffset
    };
  }

  async getAll(limit = 100) {
    if (database.isPostgreSQL()) {
      const query = `
        SELECT * FROM history 
        ORDER BY timestamp DESC 
        LIMIT $1
      `;
      const result = await database.query(query, [limit]);
      
      return result.rows.map(row => ({
        id: row.id,
        bundleId: row.bundle_id,
        personName: row.person_name,
        action: row.action,
        timestamp: Number(row.timestamp)
      }));
    } else {
      // Return in-memory history
      return [...this.memoryHistory]
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, limit);
    }
  }

  async add(bundleId, personName, action) {
    if (database.isPostgreSQL()) {
      const query = `
        INSERT INTO history (bundle_id, person_name, action, timestamp) 
        VALUES ($1, $2, $3, $4)
      `;
      await database.query(query, [bundleId, personName, action, Date.now()]);
    } else {
      // In-memory storage
      this.memoryHistory.push({
        id: this.memoryHistory.length + 1,
        bundleId,
        personName,
        action,
        timestamp: Date.now()
      });
    }
  }

  async getByBundle(bundleId, limit = 50) {
    if (database.isPostgreSQL()) {
      const query = `
        SELECT * FROM history 
        WHERE bundle_id = $1 
        ORDER BY timestamp DESC 
        LIMIT $2
      `;
      const result = await database.query(query, [bundleId, limit]);
      
      return result.rows.map(row => ({
        id: row.id,
        bundleId: row.bundle_id,
        personName: row.person_name,
        action: row.action,
        timestamp: Number(row.timestamp)
      }));
    } else {
      // In-memory storage
      return this.memoryHistory
        .filter(h => h.bundleId === bundleId)
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, limit);
    }
  }

  async getByPerson(personName, limit = 50) {
    if (database.isPostgreSQL()) {
      const query = `
        SELECT * FROM history 
        WHERE person_name = $1 
        ORDER BY timestamp DESC 
        LIMIT $2
      `;
      const result = await database.query(query, [personName, limit]);
      
      return result.rows.map(row => ({
        id: row.id,
        bundleId: row.bundle_id,
        personName: row.person_name,
        action: row.action,
        timestamp: Number(row.timestamp)
      }));
    } else {
      // In-memory storage
      return this.memoryHistory
        .filter(h => h.personName === personName)
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, limit);
    }
  }
}

// Export singleton instance
module.exports = new History();