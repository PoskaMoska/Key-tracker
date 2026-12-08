const database = require('./database');
const User = require('./models/User');
const KeyState = require('./models/KeyState');
const History = require('./models/History');
const ZoneAccess = require('./models/ZoneAccess');
const PushSubscription = require('./models/PushSubscription');

async function initDatabase() {
  await database.connect();

  if (!database.isPostgreSQL()) {
    await User.initializeDefaults();
    return { storage: 'memory' };
  }

  await User.createTable();
  await KeyState.createTable();
  await History.createTable();
  await ZoneAccess.createTable();
  await PushSubscription.createTable();
  await User.addRoleColumn();
  await User.migrateRoles();

  // Performance indexes (safe no-op if already present or optional table absent)
  await database.query('CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_id ON push_subscriptions (user_id)');
  for (const sql of [
    'CREATE INDEX IF NOT EXISTS idx_equipments_house_id ON equipments (house_id)',
    'CREATE INDEX IF NOT EXISTS idx_houses_zone ON houses (zone)',
    'CREATE INDEX IF NOT EXISTS idx_keys_backup_zone ON keys_backup (zone)'
  ]) {
    try {
      await database.query(sql);
    } catch (_) {
      // Optional botdata tables may not exist yet before import
    }
  }

  return { storage: 'postgres' };
}

module.exports = {
  initDatabase,
};
