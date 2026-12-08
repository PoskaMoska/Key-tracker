const KeyState = require('../db/models/KeyState');
const History = require('../db/models/History');

class KeyService {
  static async getState() {
    return await KeyState.getAll();
  }

  static async takeKeys(bundleIds, personName) {
    const results = [];
    const currentState = await KeyState.getAll();
    
    for (const bundleId of bundleIds) {
      try {
        const existingHolder = currentState[bundleId]?.personName;
        if (existingHolder) {
          results.push({
            bundleId,
            success: false,
            statusCode: 409,
            error: `Связка уже у ${existingHolder}`
          });
          continue;
        }

        const existingComment = currentState[bundleId]?.comment || '';
        await KeyState.set(bundleId, {
          personName: personName,
          takenAt: Date.now(),
          comment: existingComment
        });
        
        await History.add(bundleId, personName, 'take');
        results.push({ bundleId, success: true });
      } catch (error) {
        results.push({ bundleId, success: false, error: error.message });
      }
    }
    
    return results;
  }

  static async returnKeys(bundleIds, actorUser = null) {
    const results = [];
    const state = await KeyState.getAll();
    const isActorAdmin = Boolean(actorUser && (actorUser.role === 'ADMIN' || actorUser.isAdmin));
    const actorName = actorUser && actorUser.name ? String(actorUser.name).trim() : '';
    
    for (const bundleId of bundleIds) {
      try {
        const currentHolder = state[bundleId]?.personName;

        if (currentHolder && actorUser && !isActorAdmin && actorName !== currentHolder) {
          results.push({
            bundleId,
            success: false,
            statusCode: 403,
            error: 'Недостаточно прав для возврата чужого ключа'
          });
          continue;
        }
        
        const existingComment = state[bundleId]?.comment ? String(state[bundleId].comment).trim() : '';
        if (existingComment) {
          await KeyState.clearHolder(bundleId);
        } else {
          await KeyState.delete(bundleId);
        }
        
        if (currentHolder) {
          const historyPerson = (isActorAdmin && actorName && actorName !== currentHolder)
            ? `${currentHolder} (${actorName})`
            : currentHolder;
          await History.add(bundleId, historyPerson, 'return');
        }
        
        results.push({ bundleId, success: true });
      } catch (error) {
        results.push({ bundleId, success: false, error: error.message });
      }
    }
    
    return results;
  }

  static async transferKeys(bundleIds, targetPersonName, actorUser = null) {
    const results = [];
    const target = String(targetPersonName || '').trim();
    if (!target) {
      return [{ success: false, statusCode: 400, error: 'Не указан получатель' }];
    }

    const state = await KeyState.getAll();
    const isActorAdmin = Boolean(actorUser && (actorUser.role === 'ADMIN' || actorUser.isAdmin));
    const actorName = actorUser && actorUser.name ? String(actorUser.name).trim() : '';

    for (const bundleId of bundleIds) {
      try {
        const currentHolder = state[bundleId]?.personName;
        if (!currentHolder) {
          results.push({ bundleId, success: false, statusCode: 400, error: 'Связка не выдана' });
          continue;
        }
        if (actorUser && !isActorAdmin && actorName !== currentHolder) {
          results.push({
            bundleId,
            success: false,
            statusCode: 403,
            error: 'Недостаточно прав для передачи чужого ключа'
          });
          continue;
        }

        const existingComment = state[bundleId]?.comment || '';
        await KeyState.set(bundleId, {
          personName: target,
          takenAt: Date.now(),
          comment: existingComment
        });

        const historyPerson = (isActorAdmin && actorName && actorName !== currentHolder)
          ? `${currentHolder} (${actorName})`
          : currentHolder;
        await History.add(bundleId, historyPerson, `transfer:${target}`);

        results.push({ bundleId, success: true });
      } catch (error) {
        results.push({ bundleId, success: false, error: error.message });
      }
    }

    return results;
  }

  static async setComment(bundleId, comment) {
    try {
      await KeyState.updateComment(bundleId, comment);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  static async getHistory(limit = 100) {
    return await History.getAll(limit);
  }

  static async searchHistory(options = {}) {
    return await History.search(options);
  }

  static async addHistory(bundleId, personName, action) {
    try {
      await History.add(bundleId, personName, action);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = KeyService;