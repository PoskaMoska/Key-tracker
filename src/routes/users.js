const UserService = require('../services/UserService');
const { parseJsonBody, sendJson } = require('../utils/http');

async function handleGetUsers(req, res) {
  const users = await UserService.getAll();
  sendJson(res, 200, users);
}

async function handleAddUser(req, res) {
  const { name, phone, isAdmin, password } = await parseJsonBody(req);
  const trimmedName = String(name || '').trim();
  const trimmedPhone = String(phone || '').trim();
  const isAdminValue = isAdmin === true;
  const passwordValue = password || null;

  if (!trimmedName) {
    sendJson(res, 400, { error: 'Name is required' });
    return;
  }

  const result = await UserService.create(trimmedName, trimmedPhone, isAdminValue, passwordValue);
  sendJson(res, 200, {
    ok: true,
    message: `Сотрудник создан. Роль: ${isAdminValue ? 'ADMIN' : 'USER'}`,
    user: result
  });
}

async function handleUpdateUser(req, res, actor) {
  const { id, name, phone, isAdmin } = await parseJsonBody(req);
  const trimmedName = String(name || '').trim();
  const trimmedPhone = String(phone || '').trim();

  if (!trimmedName) {
    sendJson(res, 400, { error: 'Name is required' });
    return;
  }

  const targetUser = await UserService.findById(id);
  if (UserService.isProtectedOwner(targetUser)) {
    if (!UserService.isSameUser(actor, targetUser)) {
      sendJson(res, 403, { error: 'Нельзя изменять профиль главного администратора' });
      return;
    }
    // Главный администратор не может снять с себя права ADMIN
    const result = await UserService.update(id, {
      name: trimmedName,
      phone: trimmedPhone,
      isAdmin: true
    });
    sendJson(res, 200, { ok: true, user: { ...result, isProtected: true } });
    return;
  }

  const updateData = { name: trimmedName, phone: trimmedPhone };
  if (typeof isAdmin === 'boolean') {
    updateData.isAdmin = isAdmin;
  }
  const result = await UserService.update(id, updateData);
  sendJson(res, 200, { ok: true, user: result });
}

async function handleDeleteUser(req, res, actor) {
  const { id } = await parseJsonBody(req);
  const targetUser = await UserService.findById(id);
  if (UserService.isProtectedOwner(targetUser)) {
    sendJson(res, 403, { error: 'Нельзя удалить главного администратора' });
    return;
  }
  await UserService.delete(id);
  sendJson(res, 200, { ok: true });
}

async function handleGetPassword(req, res, actor) {
  const urlParts = req.url.split('/');
  const id = parseInt(urlParts[urlParts.length - 2], 10);
  if (isNaN(id)) return sendJson(res, 400, { error: 'Invalid ID' });
  const targetUser = await UserService.findById(id);
  if (UserService.isProtectedOwner(targetUser) && !UserService.isSameUser(actor, targetUser)) {
    sendJson(res, 403, { error: 'Доступ к паролю главного администратора запрещён' });
    return;
  }
  const pwd = await UserService.getPassword(id);
  sendJson(res, 200, { password: pwd });
}

async function handleChangePassword(req, res, actor) {
  const { id, newPassword } = await parseJsonBody(req);
  const targetUser = await UserService.findById(id);
  if (UserService.isProtectedOwner(targetUser) && !UserService.isSameUser(actor, targetUser)) {
    sendJson(res, 403, { error: 'Нельзя изменить пароль главного администратора' });
    return;
  }
  await UserService.changePassword(id, newPassword);
  sendJson(res, 200, { ok: true, message: 'Пароль изменен' });
}

module.exports = {
  handleGetUsers,
  handleAddUser,
  handleUpdateUser,
  handleDeleteUser,
  handleChangePassword,
  handleGetPassword
};
