const User = require('../db/models/User');
const PushSubscription = require('../db/models/PushSubscription');

class UserService {
  static normalizeOwnerName(name) {
    return String(name || '').trim().toLowerCase().replace(/ё/g, 'е');
  }

  static isProtectedOwner(user) {
    if (!user) return false;
    const configured = process.env.OWNER_USERNAME || 'Артём';
    const allowedNames = configured
      .split(',')
      .map((n) => this.normalizeOwnerName(n))
      .filter(Boolean);
    const userNorm = this.normalizeOwnerName(user.name);
    if (userNorm && allowedNames.includes(userNorm)) return true;
    const digits = String(user.phone || '').replace(/\D/g, '');
    if (digits && (digits === '0664686808' || digits === '380664686808')) return true;
    return false;
  }

  static isSameUser(actor, target) {
    if (!actor || !target) return false;
    if (actor.id != null && target.id != null && Number(actor.id) === Number(target.id)) return true;
    const aName = this.normalizeOwnerName(actor.name || actor.username);
    const tName = this.normalizeOwnerName(target.name);
    return Boolean(aName && tName && aName === tName);
  }

  static async getAll() {
    const list = await User.getAll();
    return list.map((u) => ({
      ...u,
      isProtected: this.isProtectedOwner(u)
    }));
  }

  static async create(name, phone, isAdmin = false, password = null) {
    return await User.create(name, phone, isAdmin, password);
  }

  static async update(id, data) {
    return await User.update(id, data);
  }

  static async delete(id) {
    const deleted = await User.delete(id);
    if (deleted) {
      try {
        await PushSubscription.deleteByUserId(id);
      } catch (err) {
        console.error('Error cleaning up push subscriptions on user delete:', err);
      }
    }
    return deleted;
  }

  static async getPassword(id) {
    const database = require('../db/database');
    if (database.isPostgreSQL()) {
      const result = await database.query('SELECT name, plain_password FROM users WHERE id = $1', [id]);
      if (result.rows.length > 0 && result.rows[0].plain_password) {
        return result.rows[0].plain_password;
      }
      if (await User.tableExists('people')) {
        const userName = result.rows.length > 0 ? result.rows[0].name : null;
        if (userName) {
          const byName = await database.query('SELECT plain_password FROM people WHERE LOWER(name) = LOWER($1) LIMIT 1', [userName]);
          if (byName.rows.length > 0 && byName.rows[0].plain_password) {
            return byName.rows[0].plain_password;
          }
        }
        const byId = await database.query('SELECT plain_password FROM people WHERE id = $1 LIMIT 1', [id]);
        if (byId.rows.length > 0 && byId.rows[0].plain_password) {
          return byId.rows[0].plain_password;
        }
      }
      return null;
    } else {
      const user = User.memoryUsers.get(Number(id));
      return user ? user.plainPassword : null;
    }
  }

  static async changePassword(id, newPassword) {
    return await User.changePassword(id, newPassword);
  }

  static async findByUsername(name) {
    return await User.findByUsername(name);
  }

  static async findById(id) {
    return await User.findById(id);
  }

  static isAdmin(user) {
    return user && user.role === 'ADMIN';
  }

  static canManageUsers(currentUser) {
    return this.isAdmin(currentUser);
  }

  static canTakeKeys(user) {
    return user && user.role !== null;
  }

  static canReturnKeys(user) {
    return user && user.role !== null;
  }

  static canSetComments(user) {
    return this.isAdmin(user);
  }
}

module.exports = UserService;
