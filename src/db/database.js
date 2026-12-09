require('../config/loadEnv');

const { Pool } = require('pg');

class Database {
  constructor() {
    this.pool = null;
    this.isConnected = false;
    this.connectingPromise = null;
  }

  hasDatabaseUrl() {
    return Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL);
  }

  isRecoverableConnectionError(error) {
    if (!error) return false;

    const message = String(error.message || '').toLowerCase();
    return [
      'etimedout',
      'econnreset',
      'enotfound',
      'eai_again',
      'connection terminated unexpectedly',
      'not queryable',
      'terminating connection',
      'connection error',
    ].some((token) => message.includes(token)) || [
      'ETIMEDOUT',
      'ECONNRESET',
      'ENOTFOUND',
      'EAI_AGAIN',
      '57P01',
    ].includes(String(error.code || ''));
  }

  async resetPool() {
    if (!this.pool) return;

    const currentPool = this.pool;
    this.pool = null;
    this.isConnected = false;

    try {
      await currentPool.end();
    } catch (error) {
      console.error('Error closing PostgreSQL pool:', error);
    }
  }

  async connect() {
    if (this.pool) {
      return this.pool;
    }

    if (this.connectingPromise) {
      return this.connectingPromise;
    }

    const DATABASE_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;

    if (!DATABASE_URL) {
      console.error('DATABASE_URL not set. Using in-memory storage.');
      return null;
    }

    this.connectingPromise = (async () => {
      try {
        const pool = new Pool({
          connectionString: DATABASE_URL,
          ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
          max: Number(process.env.PG_POOL_MAX) || 10,
          connectionTimeoutMillis: Number(process.env.PG_CONNECTION_TIMEOUT_MS) || 10000,
          idleTimeoutMillis: Number(process.env.PG_IDLE_TIMEOUT_MS) || 20000,
          keepAlive: true,
          keepAliveInitialDelayMillis: 10000,
          statement_timeout: Number(process.env.PG_STATEMENT_TIMEOUT_MS) || 10000,
        });

        pool.on('error', (error) => {
          this.isConnected = false;
          console.error('PostgreSQL pool error:', error);
        });

        // Test connection
        await pool.query('SELECT NOW()');
        this.pool = pool;
        this.isConnected = true;
        console.log('Connected to PostgreSQL database');

        return this.pool;
      } catch (error) {
        console.error('Failed to connect to database:', error);
        this.pool = null;
        this.isConnected = false;
        return null;
      } finally {
        this.connectingPromise = null;
      }
    })();

    return this.connectingPromise;
  }

  async query(text, params = [], attempt = 0) {
    if (!this.pool) {
      await this.connect();
    }

    if (!this.pool) {
      throw new Error('Database not connected');
    }

    try {
      const result = await this.pool.query(text, params);
      this.isConnected = true;
      return result;
    } catch (error) {
      if (!(error.code === '23505' && error.constraint === 'users_name_key')) {
        console.error('Database query error:', error);
      }

      if (this.isRecoverableConnectionError(error)) {
        await this.resetPool();
        const retryDelays = [300, 1000, 2000];
        if (attempt < retryDelays.length) {
          const delayMs = retryDelays[attempt];
          console.warn(`Retrying PostgreSQL query (attempt ${attempt + 1}/${retryDelays.length}) in ${delayMs}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delayMs));
          return this.query(text, params, attempt + 1);
        }
      }

      throw error;
    }
  }

  async end() {
    await this.resetPool();
  }

  isPostgreSQL() {
    // Never silently fall back to RAM when DATABASE_URL/POSTGRES_URL is configured
    return this.pool !== null || this.hasDatabaseUrl();
  }
}

module.exports = new Database();
