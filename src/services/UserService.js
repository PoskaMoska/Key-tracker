const User = require('../db/models/User');

class UserService {
  static async getAll() {
    return await User.getAll();
  }

  static async create(name, phone, isAdmin = false, password = null) {
    return await User.create(name, phone, isAdmin, password);
  }

  static async update(id, data) {
    return await User.update(id, data);
  }

  static async delete(id) {
    return await User.delete(id);
  }

  static async getPassword(id) {
    const User = require('../db/models/User');
    const database = require('../db/database');
    if (database.isPostgreSQL()) {
      const result = await database.query('SELECT plain_password FROM users WHERE id = $1', [id]);
      return result.rows.length > 0 ? result.rows[0].plain_password : null;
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
