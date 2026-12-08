const database = require('../database');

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
        params.push(cleanBundle);
        conditions.push(`STRPOS(LOWER(bundle_id), LOWER($${params.length})) > 0`);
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
      const lower = cleanBundle.toLowerCase();
      items = items.filter(h => h.bundleId && h.bundleId.toLowerCase().includes(lower));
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