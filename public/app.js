function pluralBundleRu(n, one = 'связка', few = 'связки', many = 'связок') {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

window.showToast = function(message, typeOrDuration = 'success', durationMs = 2600) {
  let type = 'success';
  let duration = durationMs;
  if (typeof typeOrDuration === 'number') {
    duration = typeOrDuration;
  } else if (typeof typeOrDuration === 'string') {
    type = typeOrDuration;
  }

  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }

  while (container.children.length >= 3) {
    container.firstElementChild.remove();
  }

  const icons = {
    success: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    error: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
  };

  const toast = document.createElement('div');
  toast.className = `toast-item toast-item--${type}`;
  const iconSpan = document.createElement('span');
  iconSpan.className = 'toast-icon';
  iconSpan.innerHTML = icons[type] || icons.info;
  const textSpan = document.createElement('span');
  textSpan.textContent = String(message || '');
  toast.appendChild(iconSpan);
  toast.appendChild(textSpan);
  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('toast-item--visible');
  });

  const dismiss = () => {
    toast.classList.remove('toast-item--visible');
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 240);
  };
  toast.addEventListener('click', dismiss);
  setTimeout(dismiss, duration);
};

window.showCustomConfirm = function(message, onConfirm) {
  return new Promise((resolve) => {
    const modal = document.getElementById('custom-confirm-modal');
    const msgEl = document.getElementById('custom-confirm-message');
    const okBtn = document.getElementById('custom-confirm-ok-btn');
    const cancelBtn = document.getElementById('custom-confirm-cancel-btn');
    const closeBtn = document.getElementById('close-custom-confirm-modal');
    if (!modal || !msgEl || !okBtn || !cancelBtn) {
      const ok = confirm(message);
      if (ok && typeof onConfirm === 'function') onConfirm();
      resolve(ok);
      return;
    }
    msgEl.innerHTML = message;
    const cleanup = () => { modal.style.display = 'none'; };
    const handleOk = () => {
      cleanup();
      if (typeof onConfirm === 'function') onConfirm();
      resolve(true);
    };
    const handleCancel = () => {
      cleanup();
      resolve(false);
    };
    const newOk = okBtn.cloneNode(true);
    const newCancel = cancelBtn.cloneNode(true);
    okBtn.parentNode.replaceChild(newOk, okBtn);
    cancelBtn.parentNode.replaceChild(newCancel, cancelBtn);
    if (closeBtn) {
      const newClose = closeBtn.cloneNode(true);
      closeBtn.parentNode.replaceChild(newClose, closeBtn);
      newClose.addEventListener('click', handleCancel);
    }
    newOk.addEventListener('click', handleOk);
    newCancel.addEventListener('click', handleCancel);
    modal.style.display = 'flex';
  });
};

window.showCustomAlert = function(message) {
  return new Promise((resolve) => {
    const modal = document.getElementById('custom-alert-modal');
    const msgEl = document.getElementById('custom-alert-message');
    const okBtn = document.getElementById('custom-alert-ok-btn');
    const closeBtn = document.getElementById('close-custom-alert-modal');
    if (!modal || !msgEl || !okBtn) {
      console.warn('Custom alert modal missing:', message);
      resolve();
      return;
    }
    msgEl.textContent = message;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter') cleanup();
    };
    const onOverlayClick = (e) => {
      if (e.target === modal) cleanup();
    };
    const cleanup = () => {
      document.removeEventListener('keydown', onKeyDown);
      modal.removeEventListener('click', onOverlayClick);
      modal.style.display = 'none';
      resolve();
    };
    const newOk = okBtn.cloneNode(true);
    okBtn.parentNode.replaceChild(newOk, okBtn);
    newOk.addEventListener('click', cleanup);
    if (closeBtn) {
      const newClose = closeBtn.cloneNode(true);
      closeBtn.parentNode.replaceChild(newClose, closeBtn);
      newClose.addEventListener('click', cleanup);
    }
    document.addEventListener('keydown', onKeyDown);
    modal.addEventListener('click', onOverlayClick);
    modal.style.display = 'flex';
  });
};

window.showCustomPrompt = function({ title = 'Ввод данных', subtitle = '', label = 'Значение:', value = '', placeholder = '' } = {}) {
  return new Promise((resolve) => {
    const modal = document.getElementById('custom-prompt-modal');
    const titleEl = document.getElementById('custom-prompt-title');
    const subtitleEl = document.getElementById('custom-prompt-subtitle');
    const labelEl = document.getElementById('custom-prompt-label');
    const inputEl = document.getElementById('custom-prompt-input');
    const okBtn = document.getElementById('custom-prompt-ok-btn');
    const cancelBtn = document.getElementById('custom-prompt-cancel-btn');
    const closeBtn = document.getElementById('close-custom-prompt-modal');
    if (!modal || !inputEl || !okBtn || !cancelBtn) {
      resolve(null);
      return;
    }

    if (titleEl) titleEl.textContent = title;
    if (subtitleEl) {
      subtitleEl.textContent = subtitle || '';
      subtitleEl.style.display = subtitle ? '' : 'none';
    }
    if (labelEl) labelEl.textContent = label;
    inputEl.value = value || '';
    inputEl.placeholder = placeholder || '';

    const finish = (result) => {
      document.removeEventListener('keydown', onKeyDown);
      modal.removeEventListener('click', onOverlayClick);
      modal.style.display = 'none';
      resolve(result);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') finish(null);
      if (e.key === 'Enter') {
        e.preventDefault();
        finish(inputEl.value);
      }
    };
    const onOverlayClick = (e) => {
      if (e.target === modal) finish(null);
    };

    const newOk = okBtn.cloneNode(true);
    const newCancel = cancelBtn.cloneNode(true);
    okBtn.parentNode.replaceChild(newOk, okBtn);
    cancelBtn.parentNode.replaceChild(newCancel, cancelBtn);
    newOk.addEventListener('click', () => finish(inputEl.value));
    newCancel.addEventListener('click', () => finish(null));

    if (closeBtn) {
      const newClose = closeBtn.cloneNode(true);
      closeBtn.parentNode.replaceChild(newClose, closeBtn);
      newClose.addEventListener('click', () => finish(null));
    }

    document.addEventListener('keydown', onKeyDown);
    modal.addEventListener('click', onOverlayClick);
    modal.style.display = 'flex';
    setTimeout(() => {
      inputEl.focus();
      inputEl.select();
    }, 30);
  });
};

(function () {
  'use strict';
  const API_BASE = '';

  const btnLogin = document.getElementById('btn-login'); // Кнопка "Войти" в форме
  const btnLogout = document.getElementById('btn-logout'); // Кнопка "Выйти" в шапке (если добавишь)
  const loginScreen = document.getElementById('login-screen'); // Оверлей входа
  const loginNameInput = document.getElementById('login-name');
   const loginPasswordInput = document.getElementById('login-password');

   const addressSearch = document.getElementById('address-search');
   const addressSearchResults = document.getElementById('address-search-results');
   const zoneSelect = document.getElementById('zone-select');
   const bundleList = document.getElementById('bundle-list');
   const personNameSelect = document.getElementById('person-name');
   const btnTake = document.getElementById('btn-take');
   const selectedBundlesList = document.getElementById('selected-bundles');
   const historySection = document.getElementById('history-section');
   const toggleHistoryBtn = document.getElementById('toggle-history-btn');

  // Current logged in user
  let currentUser = null;
  // Не зберігаємо токен в localStorage - потрібно входити при кожному оновленні
  let authToken = null;
  let zones = [];
  let state = {};
  let people = [];
  let history = [];
  let storedIds = [];
  try {
    const rawStoredIds = localStorage.getItem('pendingSelectedBundles');
    if (rawStoredIds) storedIds = JSON.parse(rawStoredIds);
  } catch (e) {
    storedIds = [];
  }
  const selectedBundleIds = new Set(Array.isArray(storedIds) ? storedIds : []);
   let currentActivity = 'keys';
   let currentZoneNum = null;

   const zoneAccessData = {}; // zoneNum -> array of addresses
   const zoneDisplayNames = {
    1: '\uD83E\uDDED1 \u0417\u043E\u043D\u0430 -> \u042E\u0433\u043E-\u0437\u0430\u043F\u0430\u0434',
    2: '\uD83D\uDEE52 \u0417\u043E\u043D\u0430 -> \u041C\u0438\u0442\u043D\u0438\u0446\u044F',
    3: '\uD83D\uDEE53 \u0417\u043E\u043D\u0430 -> \u041C\u0438\u0442\u043D\u0438\u0446\u044F',
    4: '\uD83E\uDDED4 \u0417\u043E\u043D\u0430 -> \u042E\u0433\u043E-\u0437\u0430\u043F\u0430\u0434',
    5: '\uD83E\uDDED5 \u0417\u043E\u043D\u0430 -> \u042E\u0433\u043E-\u0437\u0430\u043F\u0430\u0434',
    6: '\u2708\uFE0F6 \u0417\u043E\u043D\u0430 -> \u0421\u0430\u043C\u043E\u043B\u0451\u0442',
    7: '\uD83C\uDFDB7 \u0417\u043E\u043D\u0430 -> \u0426\u0435\u043D\u0442\u0440',
    8: '\uD83C\uDFDB8 \u0417\u043E\u043D\u0430 -> \u0426\u0435\u043D\u0442\u0440',
    9: '\u2693\uFE0F9 \u0417\u043E\u043D\u0430 -> \u0420\u0438\u0447\u043F\u043E\u0440\u0442-\u0421\u0435\u0434\u043E\u0432\u0430',
    10: '\u2693\uFE0F10 \u0417\u043E\u043D\u0430 -> \u0420\u0438\u0447\u043F\u043E\u0440\u0442-\u0421\u0435\u0434\u043E\u0432\u0430',
    11: '\uD83C\uDFED11 \u0417\u043E\u043D\u0430 -> \u0420\u0430\u0439\u043D\u043E \u0414',
    12: '\uD83C\uDF3212 \u0417\u043E\u043D\u0430 -> \u041A\u0430\u0437\u0431\u0435\u0442',
    15: '\uD83D\uDE8915 \u0417\u043E\u043D\u0430 -> \u0412\u043E\u043A\u0437\u0430\u043B',
    16: '\uD83C\uDF3316 \u0417\u043E\u043D\u0430 -> \u0417\u0435\u043B\u0435\u043D\u0430',
    17: '\uD83D\uDCA717 \u0417\u043E\u043D\u0430 -> \u0412\u043E\u0434\u043E\u043A\u0430\u043D\u0430\u043B',
    18: '\uD83E\uDDEA18 \u0417\u043E\u043D\u0430 -> \u0425\u0438\u043C\u043F\u0430\u0441'
  };

   // Store current form mode for cancel functionality
   let currentFormMode = { addNew: false, editIdx: -1 };

   // Address/TKD search state
   let addressSearchQuery = '';
   let accessAddressSearchQuery = '';

  const NO_DATA_TEXT = 'Пока ничего нет';
  const ACCESS_AUDIT_SCOPE = 'access-admin-log-v2';
  let accessAdminLogOpen = false;

  // ========================================
  // LocalStorage - Сохранение данных зон
  // ========================================
  function loadZoneAccessData() {
    try {
      const saved = localStorage.getItem('zoneAccessData');
      if (saved) {
        const parsed = JSON.parse(saved);
        Object.assign(zoneAccessData, parsed);
        console.log('Zone access data loaded from localStorage:', zoneAccessData);
      }
    } catch (e) {
      console.error('Error loading zone access data:', e);
    }
  }

  function updateZoneButtonCounts() {
    document.querySelectorAll('.zone-btn[data-zone]').forEach((btn) => {
      const zNum = btn.dataset.zone;
      const count = Array.isArray(zoneAccessData[zNum]) ? zoneAccessData[zNum].length : 0;
      const countEl = btn.querySelector('.zone-btn__count');
      if (countEl) {
        countEl.textContent = String(count);
      }
      btn.classList.toggle('zone-btn--empty', count === 0);
    });
  }

  async function loadZoneAccessDataFromServer() {
    if (!authToken) {
      return;
    }

    try {
      const response = await fetch(API_BASE + '/api/zone-access/full', {
        headers: { 'Authorization': 'Bearer ' + authToken },
      });

      if (!response.ok) {
        throw new Error('Failed to load zone access data');
      }

      const data = await response.json();
      Object.keys(zoneAccessData).forEach((key) => delete zoneAccessData[key]);
      Object.assign(zoneAccessData, data || {});
      localStorage.setItem('zoneAccessData', JSON.stringify(zoneAccessData));
      console.log('Zone access data loaded from server:', zoneAccessData);
      updateZoneButtonCounts();
      if (bundleSearchQuery && bundleSearchQuery.trim()) {
        renderBundleSelect();
      }
    } catch (error) {
      console.error('Error loading zone access data from server:', error);
    }
  }

  function saveZoneAccessData() {
    updateZoneButtonCounts();
    try {
      localStorage.setItem('zoneAccessData', JSON.stringify(zoneAccessData));
      console.log('Zone access data saved to localStorage');
    } catch (e) {
      console.error('Error saving zone access data:', e);
    }

    if (authToken) {
      fetch(API_BASE + '/api/zone-access', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + authToken,
        },
        body: JSON.stringify(zoneAccessData),
      }).catch((error) => {
        console.error('Error saving zone access data to server:', error);
      });
    }

    renderAccessAdminLog();
  }

  function exportZoneAccessData() {
    try {
      const snapshot = JSON.parse(JSON.stringify(zoneAccessData || {}));
      const hasAnyEntries = Object.values(snapshot).some((entries) => Array.isArray(entries) && entries.length > 0);

      if (!hasAnyEntries) {
        showToast('Нет данных для экспорта');
        return;
      }

      const now = new Date();
      const pad = (value) => String(value).padStart(2, '0');
      const fileName = `zone-access-export-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}.json`;
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Экспорт доступов начался');
    } catch (error) {
      console.error('Error exporting zone access data:', error);
      showToast('Не удалось экспортировать доступы');
    }
  }

  function buildAuthJsonHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (authToken) {
      headers.Authorization = 'Bearer ' + authToken;
    }
    return headers;
  }

  function getZoneDisplayName(zoneNum) {
    return zoneDisplayNames[zoneNum] || ('\u0417\u043e\u043d\u0430 ' + zoneNum);
  }

  function getShortZoneName(zone) {
    const zoneNumber = zone && zone.name ? getZoneOrderNumber(zone.name) : NaN;
    return Number.isFinite(zoneNumber) ? `Зона ${zoneNumber}` : (zone && zone.name ? zone.name : 'Зона');
  }

  function normalizePeopleResponse(payload) {
    if (Array.isArray(payload)) {
      return payload;
    }

    if (payload && Array.isArray(payload.users)) {
      return payload.users;
    }

    console.error('Unexpected people payload:', payload);
    return [];
  }

  function normalizePersonNameForCompare(value) {
    return String(value || '')
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase();
  }

  function closeEmployeeCreatedModal() {
    const modal = document.getElementById('employee-created-modal');
    const details = document.getElementById('employee-created-details');
    if (details) details.innerHTML = '';
    if (modal) modal.style.display = 'none';
  }

  function showEmployeeCreatedModal(name, role, password) {
    const modal = document.getElementById('employee-created-modal');
    const details = document.getElementById('employee-created-details');
    if (!modal || !details) return;

    details.innerHTML = `
      <p><strong>Логин:</strong> ${escapeHtml(name)}</p>
      <p><strong>Роль:</strong> ${escapeHtml(role)}</p>
      <p><strong>Пароль:</strong> ${escapeHtml(password)}</p>
    `;

    modal.style.display = 'flex';
  }

  function showLoginError(message) {
    const errEl = document.getElementById('login-error');
    if (errEl) {
      errEl.textContent = message;
      errEl.style.display = 'block';
    } else {
      showCustomAlert(message);
    }
  }

  function clearLoginError() {
    const errEl = document.getElementById('login-error');
    if (errEl) {
      errEl.textContent = '';
      errEl.style.display = 'none';
    }
  }

  async function login(name, password) {
    clearLoginError();
    try {
      console.log('Attempting login for:', name);
      const res = await fetch(API_BASE + '/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, password }),
      });
      const data = await res.json();
      console.log('Login response:', res.status, data);
      if (!res.ok) {
        showLoginError(data.error || 'Неверный логин или пароль');
        return false;
      }
      authToken = data.token;
      currentUser = data.user;
      if (window.api) window.api.token = data.token;
      // Save persistent token if returned (after 2+ logins)
      if (data.persistentToken) {
        localStorage.setItem('persistentToken', data.persistentToken);
      }
      clearLoginError();
      updateUI();
      return true;
    } catch (e) {
      console.error('Login error:', e);
      showLoginError('Ошибка соединения с сервером');
      return false;
    }
  }

  async function tryAutoLogin() {
    const persistentToken = localStorage.getItem('persistentToken');
    if (!persistentToken) return false;
    try {
      const res = await fetch(API_BASE + '/api/try-auto-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persistentToken }),
      });
      if (!res.ok) {
        localStorage.removeItem('persistentToken');
        return false;
      }
      const data = await res.json();
      authToken = data.token;
      currentUser = data.user;
      if (window.api) window.api.token = data.token;
      updateUI();
      initPushNotifications();
      return true;
    } catch (e) {
      console.error('Auto-login error:', e);
      localStorage.removeItem('persistentToken');
      return false;
    }
  }

  function logout() {
    authToken = null;
    currentUser = null;
    if (window.api) window.api.token = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('persistentToken');
    updateUI();
    location.reload(); // Перезагрузка для очистки состояния
  }

  // checkAuth теперь вызывается только при необходимости
  async function checkAuth() {
    if (!authToken) {
      updateUI();
      return;
    }
    try {
      const res = await fetch(API_BASE + '/api/whoami', {
        headers: { 'Authorization': 'Bearer ' + authToken },
      });
      if (!res.ok) throw new Error();
      currentUser = await res.json();
      updateUI();
    } catch (e) {
      if (typeof userProfileModal !== 'undefined' && userProfileModal) userProfileModal.style.display = 'none';
      logout();
    }
  }
function updateUI() {
    if (!loginScreen) return;
    
    // Update current user label (for admin modal)
    const userLabel = document.getElementById('current-user-label');
    if (userLabel) {
      userLabel.textContent = currentUser ? currentUser.name || currentUser.login || '' : '';
    }

    // Update modal profile label & hide legacy header profile actions
    const headerProfileActions = document.getElementById('header-profile-actions');
    const modalUserLabel = document.getElementById('modal-current-user-label');
    if (modalUserLabel) {
      modalUserLabel.textContent = currentUser ? currentUser.name || currentUser.login || '' : '';
    }
    if (headerProfileActions) {
      headerProfileActions.style.display = 'none';
    }

    // Update compact header user pill
    const headerUserPill = document.getElementById('header-user-pill');
    const headerUserAvatar = document.getElementById('header-user-avatar');
    const headerUserName = document.getElementById('header-user-name');
    if (headerUserPill) {
      if (currentUser) {
        const displayName = currentUser.name || currentUser.login || '';
        const tone = typeof getPersonAvatarTone === 'function'
          ? getPersonAvatarTone(displayName)
          : { bg: 'rgba(14, 165, 233, 0.22)', border: 'rgba(56, 189, 248, 0.45)', color: '#7dd3fc' };
        const initials = typeof getPersonInitials === 'function'
          ? getPersonInitials(displayName)
          : displayName.slice(0, 2).toUpperCase();
        if (headerUserAvatar) {
          headerUserAvatar.textContent = initials;
          headerUserAvatar.style.background = tone.bg;
          headerUserAvatar.style.borderColor = tone.border;
          headerUserAvatar.style.color = tone.color;
        }
        if (headerUserName) {
          headerUserName.textContent = displayName;
        }
        headerUserPill.style.display = 'inline-flex';
      } else {
        headerUserPill.style.display = 'none';
      }
    }
    
    // Если пользователь вошел - скрываем экран входа
    if (currentUser) {
      if (loginScreen.style.display !== 'none') {
        loginScreen.style.display = 'none';
      }
    } else {
      // Если не вошел — показываем экран логина
      if (loginScreen.style.display !== 'flex') {
        loginScreen.style.display = 'flex';
      }
    }
  }

  async function initPushNotifications() {
    if (!currentUser || !('Notification' in window) || !('serviceWorker' in navigator)) return;

    if (Notification.permission === 'denied') return;

    if (Notification.permission !== 'granted') {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') return;
    }

    try {
      const vapidRes = await fetch(API_BASE + '/api/push/vapid-key');
      if (!vapidRes.ok) return;
      const { publicKey } = await vapidRes.json();

      const registration = await navigator.serviceWorker.register('/sw.js');
      const existing = await registration.pushManager.getSubscription();
      if (existing) {
        await existing.unsubscribe();
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });

      await fetch(API_BASE + '/api/push/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + authToken,
        },
        body: JSON.stringify({ subscription }),
      });
    } catch (e) {
      console.error('Push notification init error:', e);
    }
  }

  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
  }

  const btnLoginTogglePassword = document.getElementById('btn-login-toggle-password');
  if (btnLoginTogglePassword && loginPasswordInput) {
    btnLoginTogglePassword.addEventListener('click', () => {
      const showing = loginPasswordInput.type === 'text';
      loginPasswordInput.type = showing ? 'password' : 'text';
      const eye = btnLoginTogglePassword.querySelector('.icon-eye');
      const eyeOff = btnLoginTogglePassword.querySelector('.icon-eye-off');
      if (eye) eye.style.display = showing ? '' : 'none';
      if (eyeOff) eyeOff.style.display = showing ? 'none' : '';
      btnLoginTogglePassword.title = showing ? 'Показать пароль' : 'Скрыть пароль';
    });
  }

  if (loginNameInput) loginNameInput.addEventListener('input', clearLoginError);
  if (loginPasswordInput) loginPasswordInput.addEventListener('input', clearLoginError);

  if (btnLogin) {
    btnLogin.addEventListener('click', async () => {
      const name = loginNameInput.value.trim();
      const password = loginPasswordInput.value;

      if (!name || !password) {
        showLoginError('Введи имя пользователя и пароль');
        return;
      }

      btnLogin.disabled = true;
      btnLogin.textContent = 'Вход...';
      try {
        const success = await login(name, password);
        if (success) {
          console.log('Авторизация успешна');
          load();
          renderPeopleSelect();
          initPushNotifications();
        }
      } finally {
        btnLogin.disabled = false;
        btnLogin.textContent = 'Войти';
      }
    });
  }

  // Activity switching (dropdown menu)
  document.querySelectorAll('.activity-menu-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const activity = btn.dataset.activity;
      currentActivity = activity;
      
      document.querySelectorAll('.activity-menu-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const searchSection = document.querySelector('.search-section');
      const actionsSection = document.querySelector('.actions-section');
      const historySectionEl = document.getElementById('history-section');
      const accessSection = document.getElementById('access-section');
      const peopleSection = document.getElementById('people-section');
      const zoneAccessModal = document.getElementById('zone-access-modal');
      
      if (activity === 'keys') {
        if (searchSection) searchSection.style.display = 'block';
        if (actionsSection) actionsSection.style.display = 'block';
        if (peopleSection) peopleSection.style.display = (typeof getPeopleWithKeys === 'function' && getPeopleWithKeys().length > 0) ? 'block' : 'none';
        if (historySectionEl && historySectionEl.style.display === 'block') historySectionEl.style.display = 'block';
        if (accessSection) accessSection.style.display = 'none';
        // Close zone modal when switching to keys
        if (zoneAccessModal) zoneAccessModal.style.display = 'none';
        renderOverdueNotification();
        renderMyKeysBar();
        
        // Update legacy header text if present
        const headerMain = document.querySelector('.header-main');
        if (headerMain) {
          const logo = headerMain.querySelector('.logo');
          const tagline = headerMain.querySelector('.tagline');
          if (logo) logo.textContent = 'Учёт ключей';
          if (tagline) tagline.textContent = 'Киевстар — ключи от оборудования';
        }
      } else {
        if (searchSection) searchSection.style.display = 'none';
        if (actionsSection) actionsSection.style.display = 'none';
        if (peopleSection) peopleSection.style.display = 'none';
        if (historySectionEl) historySectionEl.style.display = 'none';
        if (accessSection) accessSection.style.display = 'block';
        renderOverdueNotification();
        renderMyKeysBar();
        
        // Update legacy header text if present
        const headerMain = document.querySelector('.header-main');
        if (headerMain) {
          const logo = headerMain.querySelector('.logo');
          const tagline = headerMain.querySelector('.tagline');
          if (logo) logo.textContent = 'Доступ к зонам';
          if (tagline) tagline.textContent = 'Киевстар — управление доступом';
        }
      }
      
      // Close menu after selection
      closeActivityMenu();
    });
  });

  const headerUserPillBtn = document.getElementById('header-user-pill');
  if (headerUserPillBtn) {
    headerUserPillBtn.addEventListener('click', () => {
      if (isAdmin()) {
        const manageBtn = document.getElementById('btn-manage-people');
        if (manageBtn) manageBtn.click();
      } else {
        const profileBtn = document.getElementById('btn-user-profile-menu');
        if (profileBtn) profileBtn.click();
      }
    });
  }

  // Mobile menu toggle
  function toggleActivityMenu() {
    const menu = document.getElementById('activity-menu');
    menu.classList.toggle('show');
  }

  function closeActivityMenu() {
    const menu = document.getElementById('activity-menu');
    menu.classList.remove('show');
  }

  document.getElementById('mobile-menu-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    toggleActivityMenu();
  });

  // Custom Alert Override
window.originalAlert = window.alert;
window.alert = function(message) {
  const modal = document.getElementById('custom-alert-modal');
  const msgEl = document.getElementById('custom-alert-message');
  if (modal && msgEl) {
    msgEl.textContent = message;
    modal.style.display = 'flex';
  } else {
    window.originalAlert(message);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const closeAlertBtn = document.getElementById('close-custom-alert-modal');
  const okAlertBtn = document.getElementById('custom-alert-ok-btn');
  const modal = document.getElementById('custom-alert-modal');
  const closeAlert = () => { if (modal) modal.style.display = 'none'; };
  if (closeAlertBtn) closeAlertBtn.addEventListener('click', closeAlert);
  if (okAlertBtn) okAlertBtn.addEventListener('click', closeAlert);
});

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    const menu = document.getElementById('activity-menu');
    const btn = document.getElementById('mobile-menu-btn');
    if (!menu.contains(e.target) && !btn.contains(e.target)) {
      closeActivityMenu();
    }
  });

  // Zone buttons in access section
  document.querySelectorAll('.zone-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      currentZoneNum = parseInt(btn.dataset.zone, 10);
      showZoneAccessView();
    });
  });

  // Функция для форматирования адреса с запятой между улицей и номером дома
  function formatAddress(address) {
    if (!address) return '';
    
    // Ищем паттерн: название улицы (буквы) followed by номер дома (цифры)
    // Например: "Парковая 107" -> "Парковая, 107"
    const match = String(address).match(/^(.+?)\s+(\d+.*)$/);
    if (match) {
      const street = match[1].trim();
      const building = match[2].trim();
      return street + ', ' + building;
    }
    return address;
  }

  function entranceToCircled(entrance) {
    const n = parseInt(String(entrance ?? '').trim(), 10);
    if (!Number.isFinite(n) || n < 1 || n > 20) {
      return String(entrance ?? '').trim();
    }
    return String.fromCharCode(0x245f + n);
  }

    function getDisplayTkdEntries(addr) {
      const raw = addr && Array.isArray(addr.tkdEntries) ? addr.tkdEntries : [];
      return raw.filter((entry) => {
        const entrance = String(entry && entry.entrance || '').trim();
        return !!entrance;
      });
    }

   function formatTkdLineHtml(entrance, tkd, place) {
     const entranceNum = parseInt(String(entrance || '').trim(), 10);
     const tkdPart = escapeHtml(String(tkd || '').trim());
     const placePart = escapeHtml(String(place || '').trim());

     // Номер подъезда в стилизованном кружке
     let entranceDisplay = '';
     if (Number.isFinite(entranceNum) && entranceNum >= 1 && entranceNum <= 99) {
       entranceDisplay = `<span class="entrance-circle">${entranceNum}</span>`;
     } else if (entrance) {
       const txt = escapeHtml(String(entrance).trim());
       entranceDisplay = `<span class="entrance-circle">${txt}</span>`;
     }

     const textPart = tkdPart ? `<span class="tkd-code">${tkdPart}</span>` : '';
     const placeText = placePart ? `<span class="tkd-place"> — ${placePart}</span>` : '';
     const pdText = `<span class="tkd-text">пд.</span>`;

     return `${entranceDisplay}${pdText}${textPart ? ' ' + textPart : ''}${placeText}`;
   }

   function getAddressAccessItems(addr) {
     const entries = getDisplayTkdEntries(addr);
     const entryTkdCodes = new Set(
       entries
         .map((entry) => String(entry.tkd || '').trim().toLowerCase())
         .filter(Boolean)
     );
     const items = [];
     const seen = new Set();

     const pushItem = (value) => {
       const text = String(value || '').trim();
       if (!text) return;
       const normalized = text.toLowerCase();
       if (seen.has(normalized)) return;
       seen.add(normalized);
       items.push(text);
     };

     pushItem(addr && addr.code);

     if (addr && Array.isArray(addr.notes)) {
       addr.notes.forEach((note) => {
         const text = String(note || '').trim();
         if (!text) return;

         const normalizedText = text.toLowerCase();
         for (const tkdCode of entryTkdCodes) {
           if (normalizedText.includes(tkdCode)) {
             return;
           }
         }

         pushItem(text);
       });
     }

     return items;
   }

   function findBundleForTkdCode(rawTkd) {
     const text = String(rawTkd || '').trim();
     if (!text || !Array.isArray(zones) || !zones.length) return null;
     const match = text.match(/(\d+)\s*[_-]\s*(\d+)/);
     if (!match) return null;
     const zoneNum = match[1];
     const tkdNum = match[2];
     const zone = zones.find((z) => getZoneNumberFromZoneId(z.id) === zoneNum);
     if (!zone || !Array.isArray(zone.bundles)) return null;
     const range = zone.bundles.find((r) => bundleContainsKey(r, tkdNum));
     if (!range) return null;
     return {
       bundleId: getBundleId(zone.id, range),
       zoneName: getShortZoneName(zone),
       tkdRange: range,
     };
   }

   function buildTkdBundlePillHtml(bundleInfo) {
     if (!bundleInfo || !bundleInfo.bundleId) return '';
     const bundleIdEsc = escapeHtml(bundleInfo.bundleId);
     const bundleLabel = `${bundleInfo.zoneName} · ${bundleInfo.tkdRange}`;
     const st = state && state[bundleInfo.bundleId];
     const holder = st && st.personName ? String(st.personName).trim() : '';

     if (!holder) {
       return `<button type="button" class="tkd-bundle-pill tkd-bundle-pill--free" data-bundle-id="${bundleIdEsc}" data-bundle-label="${escapeHtml(bundleLabel)}" data-bundle-action="take" title="Взять связку ${escapeHtml(bundleLabel)}"><span class="tkd-pill-dot"></span><span>Свободна · Взять</span></button>`;
     }

     if (currentUser && holder === currentUser.name) {
       return `<button type="button" class="tkd-bundle-pill tkd-bundle-pill--mine" data-bundle-id="${bundleIdEsc}" data-bundle-label="${escapeHtml(bundleLabel)}" data-bundle-action="return" title="Вернуть связку ${escapeHtml(bundleLabel)}"><span class="tkd-pill-dot"></span><span>У тебя · Вернуть</span></button>`;
     }

     const person = Array.isArray(people) ? people.find((p) => p.name === holder) : null;
     const phone = person && person.phone ? String(person.phone).trim() : '';
     if (phone) {
       const telHref = phone.replace(/[^\d+]/g, '') || phone;
       const phoneSvg = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
       return `<a class="tkd-bundle-pill tkd-bundle-pill--taken" data-bundle-id="${bundleIdEsc}" data-bundle-label="${escapeHtml(bundleLabel)}" href="tel:${escapeHtml(telHref)}" title="Позвонить: ${escapeHtml(holder)} (${escapeHtml(phone)})">${phoneSvg}<span>${escapeHtml(holder)}</span></a>`;
     }

     return `<span class="tkd-bundle-pill tkd-bundle-pill--taken" data-bundle-id="${bundleIdEsc}" data-bundle-label="${escapeHtml(bundleLabel)}" title="Связка ${escapeHtml(bundleLabel)} у ${escapeHtml(holder)}"><span class="tkd-pill-dot"></span><span>${escapeHtml(holder)}</span></span>`;
   }

   function syncAccessTkdBundlePills() {
     const pills = document.querySelectorAll('.tkd-bundle-pill[data-bundle-id]');
     if (!pills.length) return;
     pills.forEach((pill) => {
       const bundleId = pill.dataset.bundleId;
       const labelText = pill.dataset.bundleLabel || '';
       if (!bundleId) return;
       const parts = labelText.split(' · ');
       const html = buildTkdBundlePillHtml({
         bundleId,
         zoneName: parts[0] || '',
         tkdRange: parts[1] || '',
       });
       if (!html) return;
       const temp = document.createElement('div');
       temp.innerHTML = html;
       const nextEl = temp.firstElementChild;
       if (nextEl) {
         pill.replaceWith(nextEl);
       }
     });
   }

   function classifyTkdPlacement(placeStr) {
      const p = String(placeStr || '').toLowerCase();
      if (/підвал|подвал|цокол|1\s*(?:поверх|этаж|эт\b)/.test(p)) return 'basement';
      if (/(?:[2-8]\s*(?:поверх|этаж|эт\b)|щитов|сходов|лестнич|тамбур|коридор)/.test(p)) return 'mid';
      return 'roof'; // Передліфтова, Техповерх, Горище, Надбудова, Дах, Маш.від
    }

   function buildAddressCardTkdDetails(addr) {
      const entries = getDisplayTkdEntries(addr);
      if (!entries.length) {
        return '<div class="address-card__tkd-empty">Нет данных ТКД — добавь в форме редактирования (✎).</div>';
      }

      // Group entries by entrance (numeric entrances render full house 1..maxEntrance)
      const numericMap = new Map();
      const extraEntrances = [];
      let maxNumeric = 0;

      entries.forEach((e) => {
        const rawEn = String(e.entrance || '').trim();
        const parsed = /^\d+$/.test(rawEn) ? parseInt(rawEn, 10) : NaN;
        if (Number.isFinite(parsed) && parsed > 0 && parsed <= 24) {
          if (parsed > maxNumeric) maxNumeric = parsed;
          if (!numericMap.has(parsed)) numericMap.set(parsed, []);
          numericMap.get(parsed).push(e);
        } else {
          const key = rawEn || '—';
          let group = extraEntrances.find((g) => g.label === key);
          if (!group) {
            group = { label: key, entries: [] };
            extraEntrances.push(group);
          }
          group.entries.push(e);
        }
      });

      const columns = [];
      for (let i = 1; i <= maxNumeric; i++) {
        columns.push({
          label: String(i),
          entries: numericMap.get(i) || [],
        });
      }
      extraEntrances.forEach((g) => columns.push(g));

      const tkdBoxSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="7" y1="8" x2="17" y2="8"/><line x1="7" y1="12" x2="17" y2="12"/><circle cx="8" cy="16.5" r="1" fill="currentColor"/><circle cx="12" cy="16.5" r="1" fill="currentColor"/></svg>';

      const renderTkdBoxes = (list) => list.map((e) => {
        const tkdText = escapeHtml(String(e.tkd || 'ТКД').trim() || 'ТКД');
        const placeText = String(e.place || '').trim();
        return `<div class="house-tkd-box" title="${escapeHtml(placeText || tkdText)}">${tkdBoxSvg}<span>${tkdText}</span></div>`;
      }).join('');

      let maxRoofCount = 1;
      const preparedCols = columns.map((col) => {
        const roofEntries = col.entries.filter((e) => classifyTkdPlacement(e.place) === 'roof');
        const midEntries = col.entries.filter((e) => classifyTkdPlacement(e.place) === 'mid');
        const basementEntries = col.entries.filter((e) => classifyTkdPlacement(e.place) === 'basement');
        if (roofEntries.length > maxRoofCount) maxRoofCount = roofEntries.length;
        return { ...col, roofEntries, midEntries, basementEntries };
      });
      const roofMinHeightPx = maxRoofCount > 1 ? maxRoofCount * 27 + 6 : 30;

      const colsHtml = preparedCols.map((col) => {
        const hasTkd = col.entries.length > 0;
        const { roofEntries, midEntries, basementEntries } = col;

        const uniquePlaces = [];
        const seenBundleIds = new Set();
        const uniquePills = [];
        col.entries.forEach((e) => {
          const place = String(e.place || '').trim();
          if (place && !uniquePlaces.includes(place)) uniquePlaces.push(place);
          const tkdCode = String(e.tkd || '').trim();
          const bundleInfo = findBundleForTkdCode(tkdCode);
          if (bundleInfo && bundleInfo.bundleId && !seenBundleIds.has(bundleInfo.bundleId)) {
            seenBundleIds.add(bundleInfo.bundleId);
            uniquePills.push(buildTkdBundlePillHtml(bundleInfo));
          }
        });

        const footerItems = `
          <div class="house-col__tkd-meta">
            ${uniquePlaces.length ? `<span class="house-col__place" title="${escapeHtml(uniquePlaces.join(' · '))}">${escapeHtml(uniquePlaces.join(' · '))}</span>` : ''}
            ${uniquePills.join('')}
          </div>
        `;

        return `
          <div class="house-col ${hasTkd ? 'house-col--active' : 'house-col--empty'}">
            <div class="house-col__roof">
              ${roofEntries.length ? renderTkdBoxes(roofEntries) : ''}
            </div>
            <div class="house-col__eave"></div>
            <div class="house-col__facade">
              <div class="house-col__windows">
                <span class="house-win"></span><span class="house-win"></span><span class="house-win"></span>
                <span class="house-win"></span><span class="house-win"></span><span class="house-win"></span>
                <span class="house-win"></span><span class="house-win"></span><span class="house-win"></span>
              </div>
              ${midEntries.length ? `<div class="house-col__mid-tkd">${renderTkdBoxes(midEntries)}</div>` : ''}
              <div class="house-col__door-row">
                <span class="house-col__door" title="Під'їзд ${escapeHtml(col.label)}">
                  <span class="house-col__door-num">${escapeHtml(col.label)}</span>
                </span>
              </div>
            </div>
            ${basementEntries.length ? `<div class="house-col__basement">${renderTkdBoxes(basementEntries)}</div>` : ''}
            <div class="house-col__footer">
              <div class="house-col__entr-label">Пд. ${escapeHtml(col.label)}</div>
              ${hasTkd ? footerItems : '<span class="house-col__empty-dash">—</span>'}
            </div>
          </div>
        `;
      }).join('');

      return `
        <div class="house-schema-wrap">
          <div class="house-schema" style="--house-roof-h: ${roofMinHeightPx}px;">${colsHtml}</div>
        </div>
      `;
    }

   function extractAccessPhoneTel(text) {
     const raw = String(text || '');
     const match = raw.match(/(?:\+?38\s*)?(?:\(?0?\d{2}\)?[\s-]*\d{3}[\s-]*\d{2}[\s-]*\d{2})|(?:\+\d[\d\s()-]{8,}\d)|(?:\b\d{9,12}\b)/);
     if (!match) return '';
     const cleaned = match[0].replace(/[^\d+]/g, '');
     const digits = cleaned.replace(/\D/g, '');
     if (digits.length < 9 || digits.length > 13) return '';
     if (cleaned.startsWith('+')) return cleaned;
     if (digits.length === 9) return `+380${digits}`;
     if (digits.length === 10 && digits.startsWith('0')) return `+38${digits}`;
     if (digits.length === 12 && digits.startsWith('380')) return `+${digits}`;
     return digits;
   }

   function buildAddressCardAccessHtml(addr) {
     const accessItems = getAddressAccessItems(addr);
     if (!accessItems.length) return '';

     const phoneSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
     const keySvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>';

     return accessItems.map((item) => {
       const tel = extractAccessPhoneTel(item);
       if (tel) {
         return `
           <a class="address-card__access-item address-card__access-item--phone" href="tel:${escapeHtml(tel)}" title="Позвонить: ${escapeHtml(item)}">
             <span class="address-card__access-icon">${phoneSvg}</span>
             <span class="address-card__access-text">${escapeHtml(item)}</span>
           </a>
         `;
       }
       return `
         <button type="button" class="address-card__access-item address-card__access-item--code" data-code="${escapeHtml(item)}" title="Скопировать">
           <span class="address-card__access-icon">${keySvg}</span>
           <span class="address-card__access-text">${escapeHtml(item)}</span>
         </button>
       `;
     }).join('');
   }

   function getCurrentAuditActor() {
     const name = currentUser && typeof currentUser.name === 'string' ? currentUser.name.trim() : '';
     return name || 'Неизвестно';
   }

   function normalizeAuditInfo(audit) {
     const safeAudit = audit && typeof audit === 'object' ? audit : {};
     const createdAt = Number(safeAudit.createdAt);
     const updatedAt = Number(safeAudit.updatedAt);

     return {
       scope: String(safeAudit.scope || '').trim(),
       createdBy: String(safeAudit.createdBy || '').trim(),
       createdAt: Number.isFinite(createdAt) && createdAt > 0 ? createdAt : null,
       updatedBy: String(safeAudit.updatedBy || '').trim(),
       updatedAt: Number.isFinite(updatedAt) && updatedAt > 0 ? updatedAt : null
     };
   }

   function stampAddressAudit(existingAudit, { isNew = false } = {}) {
     const now = Date.now();
     const actor = getCurrentAuditActor();
     const normalized = normalizeAuditInfo(existingAudit);

     if (isNew || !normalized.createdAt) {
       return {
         scope: ACCESS_AUDIT_SCOPE,
         createdBy: actor,
         createdAt: now,
         updatedBy: actor,
         updatedAt: now
       };
     }

     return {
       scope: normalized.scope || ACCESS_AUDIT_SCOPE,
       createdBy: normalized.createdBy || actor,
       createdAt: normalized.createdAt,
       updatedBy: actor,
       updatedAt: now
     };
   }

   function formatAuditTimestamp(timestamp) {
     const value = Number(timestamp);
     if (!Number.isFinite(value) || value <= 0) return 'Неизвестно';

     try {
       return new Date(value).toLocaleString('ru-RU', {
         day: '2-digit',
         month: '2-digit',
         year: 'numeric',
         hour: '2-digit',
         minute: '2-digit'
       });
     } catch (error) {
       return 'Неизвестно';
     }
   }

   function buildAccessAuditInfoText(zoneNum, addr) {
     const parts = [];
     const addressText = String(addr && addr.address || '').trim();
     const accessItems = getAddressAccessItems(addr);
     const tkdEntries = getDisplayTkdEntries(addr);
     const notes = Array.isArray(addr && addr.notes) ? addr.notes.map((note) => String(note || '').trim()).filter(Boolean) : [];

     parts.push(`Зона ${zoneNum}`);

     if (addressText) {
       parts.push(`Адрес: ${addressText}`);
     }

     if (accessItems.length) {
       parts.push(`Доступ: ${accessItems.join(', ')}`);
     }

     if (tkdEntries.length) {
       const tkdText = tkdEntries
         .map((entry) => {
           const subparts = [];
           if (String(entry.entrance || '').trim()) subparts.push(`пд. ${String(entry.entrance).trim()}`);
           if (String(entry.tkd || '').trim()) subparts.push(String(entry.tkd).trim());
           if (String(entry.place || '').trim()) subparts.push(String(entry.place).trim());
           return subparts.join(' / ');
         })
         .filter(Boolean)
         .join('; ');

       if (tkdText) {
         parts.push(`ТКД: ${tkdText}`);
       }
     }

     if (notes.length) {
       parts.push(`Дополнительно: ${notes.join(', ')}`);
     }

     return parts.join(' | ');
   }

function getAccessAuditLogItems() {
      const items = [];

      Object.keys(zoneAccessData || {}).forEach((zoneNum) => {
        const addresses = Array.isArray(zoneAccessData[zoneNum]) ? zoneAccessData[zoneNum] : [];
        addresses.forEach((addr, addressIdx) => {
          const audit = normalizeAuditInfo(addr && addr.audit);
          const hasAudit = audit.scope === ACCESS_AUDIT_SCOPE && Boolean(
            audit.createdAt ||
            audit.updatedAt ||
            audit.createdBy ||
            audit.updatedBy
          );

          if (!hasAudit) {
            return;
          }

          const timestamp = audit.updatedAt || audit.createdAt || 0;
          const accessItems = getAddressAccessItems(addr);
          const tkdEntries = getDisplayTkdEntries(addr);

          items.push({
            zoneNum: String(zoneNum),
            addressIdx,
            address: String((addr && addr.address) || '').trim(),
            accessItems,
            tkdEntries,
            infoText: buildAccessAuditInfoText(zoneNum, addr),
            createdBy: audit.createdBy || 'Неизвестно',
            createdAt: audit.createdAt,
            updatedBy: audit.updatedBy || '',
            updatedAt: audit.updatedAt,
            sortTimestamp: timestamp
          });
        });
      });

      items.sort((a, b) => b.sortTimestamp - a.sortTimestamp);
      return items;
    }

   function renderAccessAdminLog() {
     const listEl = document.getElementById('access-admin-log-list');
     const wrapperEl = document.getElementById('access-admin-log');
     if (!listEl || !wrapperEl) return;

     if (!isAdmin()) {
       listEl.innerHTML = '';
       return;
     }

     const items = getAccessAuditLogItems();
     if (!items.length) {
       listEl.innerHTML = `
         <div class="access-admin-log__empty">
           Пока нет добавленных записей
         </div>
       `;
       return;
     }

     listEl.innerHTML = items.map((item) => {
       const isUpdated = Boolean(item.updatedAt && item.updatedAt !== item.createdAt);
       const authorName = isUpdated ? (item.updatedBy || item.createdBy) : item.createdBy;
       const timeLabel = formatAuditTimestamp(isUpdated ? item.updatedAt : item.createdAt);
       const actionNote = isUpdated ? `обн. · ${timeLabel}` : timeLabel;

       const formattedStreet = item.address ? formatAddress(item.address) : 'Без адреса';
       const codeText = (item.accessItems || []).join(' · ');
       const codeHtml = codeText
         ? `<span class="access-search-item__code"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg><span>${escapeHtml(codeText)}</span></span>`
         : '';
       const tkds = (item.tkdEntries || []).map((e) => String((e && e.tkd) || '').trim()).filter(Boolean);
       const tkdHtml = tkds.slice(0, 3).map((t) => `<span class="access-search-item__tkd">${escapeHtml(t)}</span>`).join('')
         + (tkds.length > 3 ? `<span class="access-search-item__tkd">+${tkds.length - 3}</span>` : '');

       return `
         <div class="access-admin-log__row access-admin-log__row--clickable" data-zone="${escapeHtml(item.zoneNum)}" data-address-idx="${item.addressIdx}" role="button" tabindex="0" title="Открыть в Зоне ${escapeHtml(item.zoneNum)}">
           <div class="access-admin-log__col access-admin-log__col--info">
             <div class="access-admin-log__title-row">
               <span class="access-search-item__zone">Зона ${escapeHtml(item.zoneNum)}</span>
               <span class="access-admin-log__street">${escapeHtml(formattedStreet)}</span>
             </div>
             ${(codeHtml || tkdHtml) ? `<div class="access-admin-log__chips">${codeHtml}${tkdHtml}</div>` : ''}
           </div>
           <div class="access-admin-log__col access-admin-log__col--user">
             <span class="access-admin-log__author">${escapeHtml(authorName)}</span>
             <span class="access-admin-log__date">${escapeHtml(actionNote)}</span>
           </div>
         </div>
       `;
     }).join('');

     listEl.querySelectorAll('.access-admin-log__row--clickable').forEach((row) => {
       const openRow = () => {
         const zNum = parseInt(row.dataset.zone, 10);
         const aIdx = parseInt(row.dataset.addressIdx, 10);
         if (!Number.isFinite(zNum)) return;
         currentZoneNum = zNum;
         showZoneAccessView();
         if (Number.isFinite(aIdx)) {
           requestAnimationFrame(() => {
             const targetCard = document.querySelector(`#zone-addresses .address-card[data-idx="${aIdx}"]`);
             if (targetCard) {
               targetCard.classList.add('expanded');
               targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
             }
           });
         }
       };
       row.addEventListener('click', openRow);
       row.addEventListener('keydown', (e) => {
         if (e.key === 'Enter' || e.key === ' ') {
           e.preventDefault();
           openRow();
         }
       });
     });
   }

  function updateAccessAdminLogVisibility(forceVisible = null) {
     const wrapperEl = document.getElementById('access-admin-log');
     const toggleBtn = document.getElementById('toggle-access-admin-log');
     if (!wrapperEl || !toggleBtn) return;

     if (!isAdmin()) {
       accessAdminLogOpen = false;
       wrapperEl.hidden = true;
       toggleBtn.classList.remove('active');
       return;
     }

     const shouldShow = forceVisible === null
       ? !accessAdminLogOpen
       : Boolean(forceVisible);

     accessAdminLogOpen = shouldShow;
     wrapperEl.hidden = !shouldShow;
     toggleBtn.classList.toggle('active', shouldShow);
   }

   function createTkdFormRowEl(entry, showLabels = true) {
     const row = document.createElement('div');
     row.className = 'tkd-form-row';
     if (showLabels) row.classList.add('tkd-form-row--labeled');
     const en = escapeHtml(String(entry.entrance ?? ''));
     const tkd = escapeHtml(String(entry.tkd ?? ''));
     const pl = escapeHtml(String(entry.place ?? ''));
     row.innerHTML = `
       <div class="tkd-form-cell">
         <label class="tkd-form-label">Подъезд</label>
         <input type="text" class="zone-input tkd-form-entrance" placeholder="1" value="${en}" />
       </div>
       <div class="tkd-form-cell">
         <label class="tkd-form-label">Номер ТКД</label>
         <input type="text" class="zone-input tkd-form-tkd" placeholder="1_1031" value="${tkd}" />
       </div>
       <div class="tkd-form-cell">
         <label class="tkd-form-label">Расположение</label>
         <input type="text" class="zone-input tkd-form-place" placeholder="Техповерх" value="${pl}" />
       </div>
       <button type="button" class="btn-tkd-row-remove" title="Убрать строку" aria-label="Убрать строку">&times;</button>
     `;
     row.querySelector('.btn-tkd-row-remove').addEventListener('click', (e) => {
       e.stopPropagation();
       const parent = row.parentNode;
       if (!parent) return;
       if (parent.id === 'modal-add-tkd-container' || parent.querySelectorAll('.tkd-form-row').length > 1) {
         row.remove();
       } else {
         row.querySelectorAll('input').forEach((inp) => { inp.value = ''; inp.classList.remove('input-error'); });
       }
     });
     return row;
   }

   function mountTkdFormRows(container, entries) {
     container.innerHTML = '';
     const list = entries && entries.length ? entries : [{}];
     list.forEach((e, idx) => container.appendChild(createTkdFormRowEl(e, idx === 0)));
   }

   function validateTkdForm(containerEl = null) {
     const container = containerEl || document.getElementById('tkd-entries-container');
     if (!container) return { valid: true, errors: [] };

     const rows = container.querySelectorAll('.tkd-form-row');
     const errors = [];

     rows.forEach((row, idx) => {
       const rowNum = idx + 1;
       const entranceInput = row.querySelector('.tkd-form-entrance');
       const tkdInput = row.querySelector('.tkd-form-tkd');
       const placeInput = row.querySelector('.tkd-form-place');

       const entrance = entranceInput?.value.trim() ?? '';
       const tkd = tkdInput?.value.trim() ?? '';
       const place = placeInput?.value.trim() ?? '';

       const hasEntrance = !!entrance;
       const hasTkd = !!tkd;
       const hasPlace = !!place;
       const rowHasData = hasEntrance || hasTkd || hasPlace;

       // Сброс классов ошибки
       if (entranceInput) entranceInput.classList.remove('input-error');
       if (tkdInput) tkdInput.classList.remove('input-error');
       if (placeInput) placeInput.classList.remove('input-error');

       // Если строка заполнена частично — требовать все три поля
       if (rowHasData && !(hasEntrance && hasTkd && hasPlace)) {
         if (!hasEntrance) {
           errors.push(`Строка ${rowNum}: не указан подъезд`);
           if (entranceInput) entranceInput.classList.add('input-error');
         }
         if (!hasTkd) {
           errors.push(`Строка ${rowNum}: не указан номер ТКД`);
           if (tkdInput) tkdInput.classList.add('input-error');
         }
         if (!hasPlace) {
           errors.push(`Строка ${rowNum}: не указано, где стоит`);
           if (placeInput) placeInput.classList.add('input-error');
         }
       }
     });

     return {
       valid: errors.length === 0,
       errors: errors
     };
   }

   function collectTkdEntriesFromForm(containerEl = null) {
     const container = containerEl || document.getElementById('tkd-entries-container');
     if (!container) return [];
     const rows = container.querySelectorAll('.tkd-form-row');
     const out = [];

     rows.forEach((row) => {
       const entrance = row.querySelector('.tkd-form-entrance')?.value.trim() ?? '';
       const tkd = row.querySelector('.tkd-form-tkd')?.value.trim() ?? '';
       const place = row.querySelector('.tkd-form-place')?.value.trim() ?? '';

       // Добавляем только полностью заполненные строки
       if (entrance && tkd && place) {
         out.push({ entrance, tkd, place });
       }
     });

      return out;
    }

    // Валидация TKD-записей
   function validateTkdEntries(tkdEntries, zoneNum, excludeAddressIdx) {
     const errors = [];
     const zoneData = zoneAccessData[zoneNum] || [];
     const seenInForm = new Set();

     // Собираем все существующие TKD из других адресов этой зоны
     const existingMap = new Map(); // tkd -> address string
     zoneData.forEach((addr, idx) => {
       if (idx === excludeAddressIdx) return;
       if (addr.tkdEntries) {
         addr.tkdEntries.forEach(entry => {
           const tkd = String(entry.tkd || '').trim();
           if (tkd) {
             existingMap.set(tkd, addr.address);
           }
         });
       }
     });

     // Проверяем каждую запись
     tkdEntries.forEach((entry, idx) => {
       const tkd = String(entry.tkd || '').trim();
       if (!tkd) return;

       // Проверка префикса зоны
       const expectedPrefix = String(zoneNum) + '_';
       if (!tkd.startsWith(expectedPrefix)) {
         errors.push({
           message: `ТКД "${tkd}" должен начинаться с "${expectedPrefix}" (номер зоны)`,
           type: 'prefix'
         });
       }

       // Дубли в самой форме
       if (seenInForm.has(tkd)) {
         errors.push({
           message: `ТКД "${tkd}" дублируется в этом же адресе`,
           type: 'duplicate-form'
         });
       } else {
         seenInForm.add(tkd);
       }

       // Дубли в других адресах
       if (existingMap.has(tkd)) {
         const existingAddr = existingMap.get(tkd);
         errors.push({
           message: `ТКД "${tkd}" уже используется по адресу: ${existingAddr}`,
           type: 'duplicate-zone',
           address: existingAddr
         });
       }
     });

     return errors;
   }

    // Filter bundles by search query across all zones (for keys activity)
    function filterAddressesBySearch() {
      const results = [];
      const q = addressSearchQuery.trim().toLowerCase();

      if (!q) return results;

      const allBundles = getAllBundles();

      allBundles.forEach(bundle => {
        if (bundleMatchesSearch(bundle, q)) {
          const zoneNumber = getZoneNumberFromZoneId(bundle.zoneId);
          const bundleState = state[bundle.bundleId];
          results.push({
            zoneNumber,
            tkdRange: bundle.tkdRange,
            bundleId: bundle.bundleId,
            bundleState: bundleState || null,
          });
        }
      });

      return results;
    }

    // Render address/TKD search results
    function renderAddressSearchResults() {
      if (!addressSearchResults) return;

      const list = filterAddressesBySearch();
      addressSearchResults.innerHTML = '';

      if (!list.length) {
        addressSearchResults.innerHTML = '<p class="search-no-results">Ничего не найдено</p>';
        addressSearchResults.style.display = '';
        return;
      }

      list.forEach(item => {
        const el = document.createElement('div');
        el.className = 'search-result-item';

        const displayId = `${item.zoneNumber}_${item.tkdRange}`;

        let statusHtml;
        if (item.bundleState?.personName) {
          const holderName = escapeHtml(item.bundleState.personName);
          statusHtml = `<span class="bundle-status taken">занята — ${holderName}</span>`;
        } else {
          statusHtml = `<span class="bundle-status free">Свободна</span>`;
        }

        const commentHtml = (item.bundleState && item.bundleState.comment)
          ? `<span class="bundle-comment">${escapeHtml(item.bundleState.comment)}</span>`
          : '';

        el.innerHTML = `
          <div class="bundle-search-info">
            <span class="bundle-search-id">${escapeHtml(displayId)}</span>
            ${commentHtml}
            ${statusHtml}
          </div>
        `;

        // Click opens holder's card if taken, otherwise filters bundle list
        el.addEventListener('click', () => {
          addressSearchResults.style.display = 'none';
          addressSearch.value = '';
          addressSearchQuery = '';
          addressSearch.dispatchEvent(new Event('input'));

          if (item.bundleState?.personName) {
            selectedPerson = item.bundleState.personName;
            renderPeople();
            renderViewPanel();
            if (viewPanel) {
              viewPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          } else if (bundleSearch) {
            bundleSearch.value = displayId;
            bundleSearchQuery = displayId.toLowerCase();
            bundleSearch.dispatchEvent(new Event('input'));
            renderBundleSelect();
            bundleSearch.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        });

        addressSearchResults.appendChild(el);
      });

      addressSearchResults.style.display = '';
    }

    // Показать модальное окно с ошибками валидации
function showValidationErrors(errors, options = {}) {
     const modal = document.getElementById('validation-modal');
     const listEl = document.getElementById('validation-error-list');
     const titleEl = modal ? modal.querySelector('.validation-error-title') : null;
     const variant = options.variant === 'warning' ? 'warning' : 'error';
     const title = options.title || (variant === 'warning' ? 'Предупреждение' : 'Ошибка');

     if (!modal || !listEl) return;

     modal.classList.toggle('validation-modal--warning', variant === 'warning');
     if (titleEl) titleEl.textContent = title;

     // Очищаем предыдущие ошибки
     listEl.innerHTML = '';

     // Добавляем каждую ошибку
     errors.forEach(err => {
       const message = typeof err === 'string' ? err : err.message;
       const item = document.createElement('div');
       item.className = 'validation-error-item' + (variant === 'warning' ? ' validation-error-item--warning' : '');
       item.innerHTML = `
       <span class="error-icon">⚠️</span>
         <span>${escapeHtml(message)}</span>
       `;
       listEl.appendChild(item);
     });

      // Показываем модальное окно
      modal.style.display = 'flex';
    }

   let pendingDeleteAction = null;

   function closeConfirmDeleteModal() {
     const modal = document.getElementById('confirm-delete-modal');
     const messageEl = document.getElementById('confirm-delete-message');
     pendingDeleteAction = null;
     if (messageEl) {
       messageEl.textContent = '';
     }
     if (modal) {
       modal.style.display = 'none';
     }
   }

   function openAddressDeleteModal(addressIdx) {
     const modal = document.getElementById('confirm-delete-modal');
     const messageEl = document.getElementById('confirm-delete-message');
     const addresses = zoneAccessData[currentZoneNum] || [];
     const address = addresses[addressIdx];

     if (!modal || !messageEl || !address) return;

     pendingDeleteAction = { type: 'address', addressIdx };
     messageEl.textContent = '\u0423\u0434\u0430\u043b\u0438\u0442\u044c \u044d\u0442\u043e\u0442 \u0430\u0434\u0440\u0435\u0441?';
     modal.style.display = 'flex';
   }

   function getHeldBundlesCount(personNameStr) {
     if (!personNameStr || !state || typeof state !== 'object') return 0;
     let count = 0;
     Object.values(state).forEach((entry) => {
       if (entry && entry.personName === personNameStr) count++;
     });
     return count;
   }

   function generateSimplePassword() {
     return String(Math.floor(100000 + Math.random() * 900000));
   }

   function openPersonDeleteModal(person) {
     const modal = document.getElementById('confirm-delete-modal');
     const messageEl = document.getElementById('confirm-delete-message');

     if (!modal || !messageEl || !person) return;
     if (currentUser && person.name === currentUser.name) {
       showCustomAlert('Нельзя удалить свой собственный аккаунт.');
       return;
     }

     pendingDeleteAction = { type: 'person', personId: person.id };
     const heldCount = getHeldBundlesCount(person.name);
     messageEl.innerHTML = '';
     const mainText = document.createElement('div');
     mainText.textContent = `Удалить сотрудника ${person.name}?`;
     messageEl.appendChild(mainText);
     if (heldCount > 0) {
       const warn = document.createElement('div');
       warn.className = 'confirm-delete-warning';
       warn.textContent = `⚠️ У сотрудника сейчас на руках связок: ${heldCount}. Лучше сначала вернуть или передать их другому сотруднику.`;
       messageEl.appendChild(warn);
     }
     modal.style.display = 'flex';
   }

   function isAppleMobileDevice() {
     const ua = String((navigator && navigator.userAgent) || '');
     const platform = String((navigator && navigator.platform) || '');
     const maxTouchPoints = Number((navigator && navigator.maxTouchPoints) || 0);
     return /iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);
   }

   function navigateToMapUrl(url, popupWindow) {
     if (popupWindow && !popupWindow.closed) {
       popupWindow.location.href = url;
       return;
     }

     try {
       window.location.href = url;
     } catch (error) {
       window.open(url, '_blank');
     }
   }

    function openAddressMap(address) {
      if (address && !address.toLowerCase().includes("\u0447\u0435\u0440\u043A\u0430\u0441\u0438")) { address = address + ", \u0427\u0435\u0440\u043A\u0430\u0441\u0438"; }
      if (!address) {
        showCustomAlert('Адрес не найден');
        return;
      }

      const ua = String((navigator && navigator.userAgent) || '');
      const isAppleMobile = /iPhone|iPad|iPod/i.test(ua);

      if (isAppleMobile) {
        const appleMapsUrl = `https://maps.apple.com/?daddr=${encodeURIComponent(address)}&dirflg=d`;
        const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
        let appSwitched = false;
        let fallbackTimer = null;

        const markSwitched = () => { appSwitched = true; };
        const cleanupFallback = () => {
          if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
          window.removeEventListener('pagehide', markSwitched);
          document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
        const handleVisibilityChange = () => {
          if (document.visibilityState === 'hidden') { markSwitched(); cleanupFallback(); }
        };

        window.addEventListener('pagehide', markSwitched, { once: true });
        document.addEventListener('visibilitychange', handleVisibilityChange);

        fallbackTimer = setTimeout(() => {
          if (!appSwitched && document.visibilityState === 'visible') {
            cleanupFallback();
            window.location.href = googleMapsUrl;
            return;
          }
          cleanupFallback();
        }, 1400);

        window.location.href = appleMapsUrl;
        return;
      }

      const isAndroid = /Android/i.test(ua);

      const openSearchUrl = () => {
        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
        window.location.href = mapsUrl;
      };

      const openDirections = (lat, lng) => {
        if (isAndroid) {
          const fallbackUrl = encodeURIComponent(`https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${encodeURIComponent(address)}&dir_action=navigate`);
          window.location.href = `intent://maps.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${encodeURIComponent(address)}&dir_action=navigate#Intent;scheme=https;action=android.intent.action.VIEW;package=com.google.android.apps.maps;S.browser_fallback_url=${fallbackUrl};end`;
        } else {
          window.open(`https://www.google.com/maps/dir/?api=1&origin=${lat},${lng}&destination=${encodeURIComponent(address)}&dir_action=navigate`, '_blank');
        }
      };

      if (!navigator.geolocation) {
        openSearchUrl();
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          openDirections(position.coords.latitude, position.coords.longitude);
        },
        () => {
          console.warn('Геолокация не доступна');
          openSearchUrl();
        },
        { enableHighAccuracy: false, timeout: 5000, maximumAge: 300000 }
      );
    }

    function showZoneAccessView() {
     const addresses = zoneAccessData[currentZoneNum] || [];
    
    const titleEl = document.getElementById('zone-access-title');
    if (titleEl) {
      const cleanZoneTitle = String(getZoneDisplayName(currentZoneNum) || '')
        .replace(/^[^\p{L}\p{N}]+/u, '')
        .replace(/\s*->\s*/g, ' · ')
        .trim();
      titleEl.textContent = cleanZoneTitle || `Зона ${currentZoneNum}`;
    }
    
    const addressesEl = document.getElementById('zone-addresses');
    
    try {
      if (addresses.length === 0) {
        addressesEl.innerHTML = `
          <div class="zone-empty">
            <div class="zone-empty-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></div>
            <div class="zone-empty-text">Пока ничего нет</div>
            <div class="zone-empty-hint">Нажми «+», чтобы добавить первый адрес</div>
          </div>
        `;
      } else {
        const pinSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
        const editSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>';
        const deleteSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
        const mapSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>';
        const chevronSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';

        addressesEl.innerHTML = addresses.map((addr, idx) => {
          const accessHtml = buildAddressCardAccessHtml(addr);

          return `
          <div class="address-card" data-idx="${idx}">
            <div class="address-card__header">
              <div class="address-card__info">
                <span class="address-card__index">${idx + 1}.</span>
                <span class="address-card__pin">${pinSvg}</span>
                <span class="address-card__street">${escapeHtml(formatAddress(addr.address))}</span>
              </div>
              ${accessHtml ? `<div class="address-card__access">${accessHtml}</div>` : ''}
              <div class="address-card__actions">
                <button type="button" class="address-card__edit-btn" data-edit-idx="${idx}" title="Редактировать" aria-label="Редактировать">${editSvg}</button>
                <button type="button" class="address-card__delete-btn" data-delete-idx="${idx}" title="Удалить" aria-label="Удалить">${deleteSvg}</button>
                <button type="button" class="address-card__map-btn-accent" title="Открыть на карте" aria-label="Открыть на карте">${mapSvg}</button>
                <button type="button" class="address-card__expand-btn" data-expand="${idx}" title="Подробнее" aria-label="Подробнее">${chevronSvg}</button>
              </div>
             </div>
             <div class="address-card__details">
               ${buildAddressCardTkdDetails(addr)}
             </div>
          </div>
        `;
        }).join('');
        
        addressesEl.querySelectorAll('.address-card__edit-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            showZoneAccessEdit(false, parseInt(btn.dataset.editIdx, 10));
          });
        });
        
        addressesEl.querySelectorAll('.address-card__delete-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openAddressDeleteModal(parseInt(btn.dataset.deleteIdx, 10));
          });
        });

        addressesEl.querySelectorAll('.address-card__header').forEach(header => {
          header.addEventListener('click', (e) => {
            if (e.target.closest('button, a')) return;
            const card = header.closest('.address-card');
            if (card) card.classList.toggle('expanded');
          });
        });

        addressesEl.querySelectorAll('.address-card__expand-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const idx = parseInt(btn.dataset.expand, 10);
            const card = addressesEl.querySelector(`.address-card[data-idx="${idx}"]`);
            if (card) {
              card.classList.toggle('expanded');
            }
          });
        });

        addressesEl.querySelectorAll('.address-card__access-item--phone').forEach(link => {
          link.addEventListener('click', (e) => {
            e.stopPropagation();
          });
        });

        addressesEl.querySelectorAll('.address-card__access-item--code').forEach(el => {
          el.addEventListener('click', (e) => {
            e.stopPropagation();
            const code = el.dataset.code;
            if (!code) return;

            const fallbackCopy = (text) => {
              const textArea = document.createElement('textarea');
              textArea.value = text;
              textArea.style.position = 'fixed';
              textArea.style.top = '0';
              textArea.style.left = '0';
              textArea.style.opacity = '0';
              document.body.appendChild(textArea);
              textArea.select();
              try {
                document.execCommand('copy');
                showToast(`Скопировано: ${text}`, 'success');
              } catch (err) {
                showToast('Не удалось скопировать', 'info');
              }
              document.body.removeChild(textArea);
            };

            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(code)
                .then(() => showToast(`Скопировано: ${code}`, 'success'))
                .catch(() => fallbackCopy(code));
            } else {
              fallbackCopy(code);
            }
          });
        });

        // Обработчик для кнопки карты
        addressesEl.querySelectorAll('.address-card__map-btn-accent').forEach((btn, btnIdx) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            
            // Найдем адрес этой карточки
            const card = btn.closest('.address-card');
            const streetSpan = card ? card.querySelector('.address-card__street') : null;
            const address = streetSpan ? streetSpan.textContent.trim() : null;
            
            if (!address) {
              showCustomAlert('Адрес не найден');
              return;
            }
            openAddressMap(address);
          });
        });
      }
    } catch (e) {
      console.error('Error showing zone access view:', e);
    }

    const editForm = document.getElementById('zone-edit-form');
    const zoneModal = document.getElementById('zone-access-modal');
    const addressListEl = document.getElementById('zone-addresses');
    const fabBtnInZone = document.getElementById('btn-add-address-in-zone');

     const zoneModalCard = zoneModal ? zoneModal.querySelector('.zone-modal') : null;
     if (zoneModalCard) zoneModalCard.classList.remove('zone-modal--compact');
     if (editForm) editForm.style.display = 'none';
     if (addressListEl) addressListEl.style.display = 'block';
     if (zoneModal) zoneModal.style.display = 'flex';
     // Show FAB button when showing address list
     if (fabBtnInZone) fabBtnInZone.style.display = '';
     // Show footer when showing address list
     const zoneFooter = document.querySelector('.zone-modal-footer');
     if (zoneFooter) zoneFooter.style.display = 'flex';
  }

   function showZoneAccessEdit(addNew = false, editIdx = -1) {
     const zoneModalCard = document.querySelector('#zone-access-modal .zone-modal');
     if (zoneModalCard) zoneModalCard.classList.toggle('zone-modal--compact', Boolean(addNew));
  setTimeout(() => {
    window.autoResizeInput(document.getElementById('access-form-address'));
    window.autoResizeInput(document.getElementById('access-form-code'));
  }, 10);

     // Save current mode for cancel button
     currentFormMode = { addNew, editIdx };

     // Clear error states
     const addressInput = document.getElementById('access-form-address');
     const codeInput = document.getElementById('access-form-code');
     if (addressInput) addressInput.classList.remove('input-error');
     if (codeInput) codeInput.classList.remove('input-error');
     const tkdContainer = document.getElementById('tkd-entries-container');
     if (tkdContainer) {
       tkdContainer.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
     }

const addresses = zoneAccessData[currentZoneNum] || [];
      const addr = editIdx >= 0 ? addresses[editIdx] : null;

      const titleEl = document.getElementById('zone-access-title');
      const addrInputEl = document.getElementById('access-form-address');
      const codeInputEl = document.getElementById('access-form-code');
      const idxInputEl = document.getElementById('edit-address-idx');
      const editFormEl = document.getElementById('zone-edit-form');
      const addressListEl = document.getElementById('zone-addresses');
      const tkdFieldEl = document.getElementById('zone-tkd-field');
      const zoneFormVoiceBtnEl = document.getElementById('voice-input-zone-form');

      if (titleEl) titleEl.textContent = addNew ? 'Добавить адрес' : 'Редактировать';
      if (addrInputEl) addrInputEl.value = addr ? addr.address : '';
      if (codeInputEl) {
        const codeValue = addr ? (addr.code || '') : '';
        const notesValue = (addr && Array.isArray(addr.notes) && addr.notes.length > 0) ? addr.notes[0] : '';
        codeInputEl.value = codeValue || notesValue || '';
      }
     if (idxInputEl) idxInputEl.value = editIdx >= 0 ? editIdx : '';

     // Показываем блок ТКД только при редактировании существующего адреса
     if (tkdFieldEl) {
       tkdFieldEl.style.display = editIdx >= 0 ? 'flex' : 'none';
     }
     if (zoneFormVoiceBtnEl) {
       zoneFormVoiceBtnEl.style.display = editIdx >= 0 ? 'none' : 'inline-flex';
     }

     // Заполняем ТКД-поля только если редактируем существующий адрес
     if (editIdx >= 0 && addr && addr.tkdEntries) {
       if (tkdContainer) {
         mountTkdFormRows(tkdContainer, addr.tkdEntries);
       }
     } else {
       // Очищаем форму ТКД при добавлении нового
       if (tkdContainer) {
         mountTkdFormRows(tkdContainer, []);
       }
     }

if (editFormEl) editFormEl.style.display = 'flex';
      if (addressListEl) addressListEl.style.display = 'none';
      // Hide FAB button when form is shown
      const addBtnInZone = document.getElementById('btn-add-address-in-zone');
      if (addBtnInZone) addBtnInZone.style.display = 'none';
      // Hide footer when form is shown
      const zoneFooter = document.querySelector('.zone-modal-footer');
      if (zoneFooter) zoneFooter.style.display = 'none';
}

   const btnCancelEdit = document.getElementById('btn-cancel-edit');
   if (btnCancelEdit) {
     btnCancelEdit.addEventListener('click', (e) => {
       e.stopPropagation();
       showZoneAccessView();
     });
   }

   const btnAddTkdRow = document.getElementById('btn-add-tkd-row');
   if (btnAddTkdRow) {
     btnAddTkdRow.addEventListener('click', (e) => {
       e.stopPropagation();
       const container = document.getElementById('tkd-entries-container');
       if (container) container.appendChild(createTkdFormRowEl({}, false));
     });
   }

   // Auto-remove error styling on input
   function setupFormErrorListeners() {
     const addressInput = document.getElementById('access-form-address');
     const codeInput = document.getElementById('access-form-code');
     const tkdContainer = document.getElementById('tkd-entries-container');

     if (addressInput) {
       addressInput.addEventListener('input', () => addressInput.classList.remove('input-error'));
     }
     if (codeInput) {
       codeInput.addEventListener('input', () => codeInput.classList.remove('input-error'));
     }
     if (tkdContainer) {
       tkdContainer.addEventListener('input', (e) => {
         if (e.target && (
           e.target.classList.contains('tkd-form-entrance') ||
           e.target.classList.contains('tkd-form-tkd') ||
           e.target.classList.contains('tkd-form-place')
         )) {
           e.target.classList.remove('input-error');
         }
       });
     }
   }

   // Initialize listeners after DOM load
   // Will be called at the end of script


   // Save access
   const btnSaveAccess = document.getElementById('btn-save-access');
   if (btnSaveAccess) {
     btnSaveAccess.addEventListener('click', () => {
     const addressInputEl = document.getElementById('access-form-address');
     const codeInputEl = document.getElementById('access-form-code');
     const editIdxEl = document.getElementById('edit-address-idx');

     if (!addressInputEl || !codeInputEl || !editIdxEl) {
       console.error('Form elements not found');
       return;
     }

      const address = addressInputEl.value.trim();
      const code = codeInputEl.value.trim();
      const editIdx = editIdxEl.value;

      // Нормализация адреса: добавить запятую между названием улицы и номером дома
      let normalizedAddress = address;
      if (editIdx === '' && address) {
        const hasCommaBeforeNumber = /,\s*\d/.test(address);
        if (!hasCommaBeforeNumber) {
          const match = address.match(/^([\p{L}\s]+?)\s+(\d+[\p{L}a-zа-яёіїє'’ʼ]?)\s*$/iu);
          if (match) {
            let street = match[1].trim();
            street = street.replace(/,+$/, '').trim();
            normalizedAddress = street + ', ' + match[2];
          }
        }
      }

      // Сброс ошибок
      addressInputEl.classList.remove('input-error');
      codeInputEl.classList.remove('input-error');

      // Проверка заполнения обязательных полей
      let hasError = false;
      if (!address) {
        addressInputEl.classList.add('input-error');
        hasError = true;
      }

      if (hasError) {
        return;
      }

     // Initialize array if not exists
     if (!zoneAccessData[currentZoneNum]) {
       zoneAccessData[currentZoneNum] = [];
     }

      // Собираем и валидируем TKD-entries только при редактировании
      let tkdEntries = [];
      if (editIdx !== '') {
        // Проверка заполненности всех полей в форме
        const formValidation = validateTkdForm();
        if (!formValidation.valid) {
          // Просто подсвечиваем поля красным, не показываем модальное окно
          return;
        }

        // Сбор данных (только полные строки)
        tkdEntries = collectTkdEntriesFromForm();

        // Проверка уникальности и префиксов (показываем модальное окно)
        const validationErrors = validateTkdEntries(tkdEntries, currentZoneNum, parseInt(editIdx, 10));
        if (validationErrors.length > 0) {
          showValidationErrors(validationErrors);
          return;
        }
      } else {
        tkdEntries = [];
      }

const existingAddress = editIdx !== '' ? zoneAccessData[currentZoneNum][parseInt(editIdx, 10)] : null;
      const addrData = {
        address: normalizedAddress,
        code,
        tkdEntries,
        audit: stampAddressAudit(existingAddress && existingAddress.audit, { isNew: editIdx === '' })
      };

     // Update or add
     if (editIdx !== '') {
       zoneAccessData[currentZoneNum][parseInt(editIdx, 10)] = addrData;
     } else {
       zoneAccessData[currentZoneNum].push(addrData);
     }

     // Save to localStorage
saveZoneAccessData();

        showToast('Сохранено');

      // Return to address list after save
      showZoneAccessView();
        });
      }

   // Validation modal handlers
   const validationModal = document.getElementById('validation-modal');
   const closeValidationModalBtn = document.getElementById('close-validation-modal');
   const closeValidationBtn = document.getElementById('close-validation-btn');
   const employeeCreatedModal = document.getElementById('employee-created-modal');
   const closeEmployeeCreatedModalBtn = document.getElementById('close-employee-created-modal');
   const employeeCreatedOkBtn = document.getElementById('employee-created-ok');
   const confirmDeleteModal = document.getElementById('confirm-delete-modal');
   const closeConfirmDeleteModalBtn = document.getElementById('close-confirm-delete-modal');
   const confirmDeleteCancelBtn = document.getElementById('confirm-delete-cancel');
   const confirmDeleteOkBtn = document.getElementById('confirm-delete-ok');

   if (closeValidationModalBtn) {
     closeValidationModalBtn.addEventListener('click', () => {
       validationModal.style.display = 'none';
     });
   }

   if (closeValidationBtn) {
     closeValidationBtn.addEventListener('click', () => {
       validationModal.style.display = 'none';
     });
   }

   if (closeEmployeeCreatedModalBtn) {
     closeEmployeeCreatedModalBtn.addEventListener('click', closeEmployeeCreatedModal);
   }

   if (employeeCreatedOkBtn) {
     employeeCreatedOkBtn.addEventListener('click', closeEmployeeCreatedModal);
   }

   if (employeeCreatedModal) {
     employeeCreatedModal.addEventListener('click', (e) => {
       if (e.target === employeeCreatedModal) {
         closeEmployeeCreatedModal();
       }
     });
   }

    // Close modal by clicking on overlay
    if (validationModal) {
      validationModal.addEventListener('click', (e) => {
        if (e.target === validationModal) {
          validationModal.style.display = 'none';
        }
      });
    }

   if (closeConfirmDeleteModalBtn) {
     closeConfirmDeleteModalBtn.addEventListener('click', closeConfirmDeleteModal);
   }

   if (confirmDeleteCancelBtn) {
     confirmDeleteCancelBtn.addEventListener('click', closeConfirmDeleteModal);
   }

   if (confirmDeleteOkBtn) {
     confirmDeleteOkBtn.addEventListener('click', async () => {
       if (!pendingDeleteAction) return;

       if (pendingDeleteAction.type === 'address') {
         const addresses = zoneAccessData[currentZoneNum] || [];
         const { addressIdx } = pendingDeleteAction;
         if (addressIdx < 0 || addressIdx >= addresses.length) {
           closeConfirmDeleteModal();
           return;
         }

         addresses.splice(addressIdx, 1);
         saveZoneAccessData();
         closeConfirmDeleteModal();
         showZoneAccessView();
         return;
       }

       if (pendingDeleteAction.type === 'person') {
         const { personId } = pendingDeleteAction;
         closeConfirmDeleteModal();
         await deletePerson(personId);
       }
     });
   }

   if (confirmDeleteModal) {
     confirmDeleteModal.addEventListener('click', (e) => {
       if (e.target === confirmDeleteModal) {
         closeConfirmDeleteModal();
       }
     });
   }

   // Setup form error handling
   setupFormErrorListeners();

   // Close zone access modal
  const closeZoneAccessModalBtn = document.getElementById('close-zone-access-modal');
  const zoneAccessModalEl = document.getElementById('zone-access-modal');
  
  if (closeZoneAccessModalBtn && zoneAccessModalEl) {
    closeZoneAccessModalBtn.addEventListener('click', () => {
      zoneAccessModalEl.style.display = 'none';
    });
  }

  if (zoneAccessModalEl) {
    zoneAccessModalEl.addEventListener('click', (e) => {
      if (e.target.id === 'zone-access-modal') {
        e.target.style.display = 'none';
      }
    });
  }

  // Позволяем входить по нажатию Enter в поле пароля
  if (loginPasswordInput) {
    loginPasswordInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') btnLogin.click();
    });
  }
  // Функция проверки - является ли выбранный сотрудник админом
  function isAdmin() {
    return currentUser && currentUser.role === 'ADMIN';
  }

  // Обновить класс body для отображения админ-элементов
  function updateAdminMode() {
    if (isAdmin()) {
      document.body.classList.add('admin-mode');
      document.body.classList.remove('user-mode');
    } else {
      document.body.classList.remove('admin-mode');
      if (currentUser) {
        document.body.classList.add('user-mode');
      } else {
        document.body.classList.remove('user-mode');
      }
    }
    updatePersonSelectVisibility();
    renderAccessAdminLog();
    updateAccessAdminLogVisibility(accessAdminLogOpen);
  }

  // Дані приходять з сервера: список зон і поточний стан
  
  // Auth state
  
  // SSE for real-time updates
  let eventSource = null;

  function connectSSE() {
    if (eventSource) {
      eventSource.close();
    }
    eventSource = new EventSource(API_BASE + '/api/events');
    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      zones = data.zones || [];
      state = data.state || {};
      render();
    };
  }

  // Подключаем SSE при загрузке
  connectSSE();

  // Auth functions


  function getBundleId(zoneId, tkdRange) {
    return zoneId + '_' + tkdRange;
  }

  function getZoneOrderNumber(name) {
    const match = name.match(/\d+/);
    return match ? parseInt(match[0], 10) : 999;
  }

  function getZonesSorted() {
    return [...zones].sort((a, b) => {
      const numA = getZoneOrderNumber(a.name);
      const numB = getZoneOrderNumber(b.name);
      if (numA !== numB) return numA - numB;
      return a.name.localeCompare(b.name, 'uk', { numeric: true });
    });
  }

  async function load() {
    // Проверяем авторизацию перед загрузкой данных
    if (!authToken) {
      updateUI();
      return;
    }
    
    // Проверяем валидность токена
    try {
      const res = await fetch(API_BASE + '/api/whoami', {
        headers: { 'Authorization': 'Bearer ' + authToken },
      });
      if (!res.ok) {
        logout();
        return;
      }
      currentUser = await res.json();
    } catch (e) {
      logout();
      return;
    }

    // Скрываем экран входа если пользователь авторизован
    updateUI();

    try {
      const res = await fetch(API_BASE + '/api/state', {
        headers: { 'Authorization': 'Bearer ' + authToken },
      });
      const data = await res.json();
      zones = data.zones || [];
      state = data.state || {};
      
      // Загрузка людей и истории
      const pRes = await fetch(API_BASE + '/api/people', {
        headers: { 'Authorization': 'Bearer ' + authToken },
      });
      people = normalizePeopleResponse(await pRes.json());
      
      // Загружаем историю (с учётом активных фильтров)
      await loadHistory({ append: false, skipRender: true });

      await loadZoneAccessDataFromServer();
      
      render();
      renderAccessAdminLog();
      renderPeopleSelect(); // Обновляем список сотрудников после загрузки данных
    } catch (e) {
      console.error('Data load error', e);
    }
  }

  let historyOffset = 0;
  let historyHasMore = false;
  let historyRequestSeq = 0;
  const HISTORY_PAGE_SIZE = 100;

  async function loadHistory({ append = false, skipRender = false } = {}) {
    const reqId = ++historyRequestSeq;
    const offset = append ? historyOffset : 0;
    try {
      const params = new URLSearchParams({
        paginated: '1',
        limit: String(HISTORY_PAGE_SIZE),
        offset: String(offset),
      });
      if (historyFilterBundle) params.set('bundle', historyFilterBundle);
      if (historyFilterPerson) params.set('person', historyFilterPerson);

      const res = await fetch(API_BASE + '/api/history?' + params.toString(), {
        headers: { 'Authorization': 'Bearer ' + authToken },
      });
      if (!res.ok) throw new Error('Failed to load history');
      const data = await res.json();
      if (reqId !== historyRequestSeq) return; // Ignore stale out-of-order response

      const items = Array.isArray(data) ? data : (Array.isArray(data.items) ? data.items : []);
      historyHasMore = Boolean(!Array.isArray(data) && data.hasMore);
      if (append) {
        history = history.concat(items);
        historyOffset = offset + items.length;
      } else {
        history = items;
        historyOffset = items.length;
      }
      if (!skipRender) {
        renderHistory();
      }
    } catch (e) {
      console.error('Ошибка загрузки истории', e);
      if (!append) {
        history = [];
        historyOffset = 0;
        historyHasMore = false;
      }
    }
  }

  async function loadPeople() {
    try {
      const res = await fetch(API_BASE + '/api/people', {
        headers: { 'Authorization': 'Bearer ' + authToken },
      });
      if (!res.ok) throw new Error('Failed to load people');
      people = normalizePeopleResponse(await res.json());
      renderPeopleSelect();
      updateAdminMode();
    } catch (e) {
      console.error('Ошибка загрузки людей', e);
      people = [];
    }
  }

  async function takeKey(bundleId, personName, reload = true, quiet = false) {
    const name = (personName || '').trim();
    if (!bundleId || !name) return;
    try {
      const res = await fetch(API_BASE + '/api/take', {
        method: 'POST',
        headers: buildAuthJsonHeaders(),
        body: JSON.stringify({ bundleId, personName: name }),
      });
      if (!res.ok) {
        let errMsg = 'Не удалось взять связку';
        try {
          const errData = await res.json();
          if (errData && errData.error) errMsg = errData.error;
        } catch (_) {}
        throw new Error(errMsg);
      }
      if (reload) await load();
    } catch (e) {
      console.error('Ошибка "взять"', e);
      if (!quiet) {
        showCustomAlert(e.message || 'Не удалось сохранить на сервере. Попробуй еще раз.');
      }
      throw e;
    }
  }

  function getSelectedBundleIds() {
    return Array.from(selectedBundleIds);
  }

  async function takeKeys(bundleIds, personName) {
    if (!bundleIds || !bundleIds.length) return;
    const name = (personName || '').trim();
    if (!name) return;

    const promises = bundleIds.map((bundleId) => takeKey(bundleId, name, false, true));
    const results = await Promise.allSettled(promises);

    const failed = results.filter((r) => r.status === 'rejected');
    if (failed.length) {
      console.error('Ошибка при взятии связки', failed);
      const uniqueMsgs = [...new Set(failed.map(f => f.reason?.message).filter(Boolean))];
      showCustomAlert(uniqueMsgs.length ? uniqueMsgs.join('\n') : 'Некоторые связки не удалось взять. Попробуй еще раз.');
    }

    // Удаляем успешно взятые связки из выбора
    results.forEach((r, idx) => {
      if (r.status === 'fulfilled') {
        selectedBundleIds.delete(bundleIds[idx]);
      }
    });

    updateSelectedBundlesDisplay();
    await load();

    const successCount = results.filter(r => r.status === 'fulfilled').length;
    if (successCount > 0) {
      triggerTakeGlow();
      const w = pluralBundleRu(successCount, 'связка', 'связки', 'связок');
      showToast(`Взято: ${successCount} ${w}`, 'success');
    }
  }

  function triggerTakeGlow() {
    const existing = document.getElementById('take-glow-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'take-glow-overlay';
    document.body.appendChild(overlay);

    setTimeout(() => {
      if (overlay.parentNode) {
        overlay.remove();
      }
    }, 2500);
  }

  function triggerReturnGlow() {
    const existing = document.getElementById('return-glow-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'return-glow-overlay';
    document.body.appendChild(overlay);

    setTimeout(() => {
      if (overlay.parentNode) {
        overlay.remove();
      }
    }, 2500);
  }

  async function returnKeys(bundleIds) {
    if (!bundleIds || !bundleIds.length) return;

    const promises = bundleIds.map((bundleId) => returnKey(bundleId, false, true));
    const results = await Promise.allSettled(promises);

    const failed = results.filter((r) => r.status === 'rejected');
    if (failed.length) {
      console.error('Ошибка при возврате связок', failed);
      showCustomAlert('Некоторые связки не удалось вернуть. Попробуй еще раз.');
    }

    // Удаляем успешно возвращенные связки из выбора
    results.forEach((r, idx) => {
      if (r.status === 'fulfilled') {
        selectedBundleIds.delete(bundleIds[idx]);
      }
    });

    updateSelectedBundlesDisplay();
    await load();

    const successCount = results.filter(r => r.status === 'fulfilled').length;
    if (successCount > 0) {
      triggerReturnGlow();
      const w = pluralBundleRu(successCount, 'связка', 'связки', 'связок');
      showToast(`Возвращено: ${successCount} ${w}`, 'success');
    }
  }

  async function returnKey(bundleId, reload = true, quiet = false) {
    if (!bundleId) return;
    try {
      const res = await fetch(API_BASE + '/api/return', {
        method: 'POST',
        headers: buildAuthJsonHeaders(),
        body: JSON.stringify({ bundleId }),
      });
      if (!res.ok) throw new Error('Failed return');
      if (reload) await load();
    } catch (e) {
      console.error('Ошибка "вернуть"', e);
      if (!quiet) {
        showCustomAlert('Не удалось сохранить на сервере. Попробуй еще раз.');
      }
      throw e;
    }
  }

  async function saveComment(bundleId, comment) {
    if (!bundleId) return;
    try {
      const res = await fetch(API_BASE + '/api/comment', {
        method: 'POST',
        headers: buildAuthJsonHeaders(),
        body: JSON.stringify({ bundleId, comment }),
      });
      if (!res.ok) throw new Error('Failed to save comment');
      await load();
      showToast(comment ? 'Комментарий сохранён' : 'Комментарий удалён', 'success');
    } catch (e) {
      console.error('Ошибка сохранения комментария', e);
      showCustomAlert('Не удалось сохранить комментарий на сервере.');
    }
  }

  async function addPerson(name, phone, isAdminValue = false, password = null) {
    const n = (name || '').trim();
    const p = (phone || '').trim();
    const pw = password || '';
    if (!n) return;
    try {
      console.log('Adding person:', n, 'with token:', authToken ? authToken.substring(0, 20) + '...' : 'none');
      const res = await fetch(API_BASE + '/api/people/add', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + authToken
        },
        body: JSON.stringify({ name: n, phone: p, isAdmin: isAdminValue, password: pw }),
      });
      const data = await res.json();
      console.log('Response status:', res.status, 'Response data:', data);
      if (!res.ok && data && typeof data.error === 'string' && data.error.includes('Сотрудник с таким именем уже существует')) {
        showValidationErrors([
          `Сотрудник "${n}" уже существует. Используйте другое имя или отредактируйте текущую запись.`
        ], {
          title: 'Предупреждение',
          variant: 'warning'
        });
        return;
      }
      if (!res.ok) {
        showCustomAlert(data.error || 'Не удалось добавить сотрудника');
        return;
      }
      showEmployeeCreatedModal(n, isAdminValue ? 'ADMIN' : 'USER', pw);
      await loadPeople();
      renderPeopleManageList();
      return;
      // Show success message
      showCustomAlert(`Сотрудник создан!\n\nЛогин: ${n}\n\nРоль: ${isAdminValue ? 'ADMIN' : 'USER'}\n\nПароль: ${pw}`);
      await loadPeople();
      renderPeopleManageList();
    } catch (e) {
      console.error('Ошибка добавления сотрудника', e);
      showCustomAlert('Не удалось добавить сотрудника: ' + e.message);
    }
  }

  async function updatePerson(id, name, phone, isAdminValue) {
    const n = (name || '').trim();
    const p = (phone || '').trim();
    if (!n) return;
    try {
      const res = await fetch(API_BASE + '/api/people/update', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + authToken
        },
        body: JSON.stringify({ id, name: n, phone: p, isAdmin: isAdminValue }),
      });
      const data = await res.json();
      if (!res.ok) {
        showCustomAlert(data.error || 'Не удалось обновить сотрудника');
        return;
      }
      await loadPeople();
      renderPeopleManageList();
      renderViewPanel();
    } catch (e) {
      console.error('Ошибка обновления сотрудника', e);
      showCustomAlert('Не удалось обновить сотрудника.');
    }
  }

  async function deletePerson(id) {
    try {
      const res = await fetch(API_BASE + '/api/people/delete', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + authToken
        },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!res.ok) {
        showCustomAlert(data.error || 'Не удалось удалить сотрудника');
        return;
      }
      await loadPeople();
      renderPeopleManageList();
    } catch (e) {
      console.error('Ошибка удаления сотрудника', e);
      showCustomAlert('Не удалось удалить сотрудника.');
    }
  }

  async function changePassword(id, newPassword) {
    if (!newPassword || newPassword.length < 4) {
      showCustomAlert('Пароль должен быть не менее 4 символов');
      return;
    }
    try {
      const res = await fetch(API_BASE + '/api/change-password', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + authToken
        },
        body: JSON.stringify({ id, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        showCustomAlert(data.error || 'Не удалось изменить пароль');
        return;
      }
      showToast('Пароль успешно изменён', 'success');
    } catch (e) {
      console.error('Ошибка изменения пароля', e);
      showCustomAlert('Не удалось изменить пароль.');
    }
  }

  async function getPersonPassword(id) {
    try {
      const res = await fetch(API_BASE + '/api/people/' + id + '/password', {
        headers: { 
          'Authorization': 'Bearer ' + authToken
        },
      });
      if (!res.ok) throw new Error('Failed to get password');
      const data = await res.json();
      return data.password;
    } catch (e) {
      console.error('Ошибка получения пароля', e);
      return null;
    }
  }

  function getAllBundles() {
    const list = [];
    getZonesSorted().forEach((z) => {
      z.bundles.forEach((range) => {
        list.push({ zoneId: z.id, zoneName: getShortZoneName(z), tkdRange: range, bundleId: getBundleId(z.id, range) });
      });
    });
    return list;
  }

  // DOM
  //const keySearch = document.getElementById('key-search');
  //const btnSearch = document.getElementById('btn-search');
  //const searchResults = document.getElementById('search-results');
  const bundleSearch = document.getElementById('bundle-search');
  //const zoneSelect = document.getElementById('zone-select');
  //const bundleList = document.getElementById('bundle-list');
  const quickBundleSelect = document.getElementById('quick-bundle-select');
  const btnQuickSelect = document.getElementById('btn-quick-select');
  const personName = document.getElementById('person-name');
  //const btnTake = document.getElementById('btn-take');
  const peopleList = document.getElementById('people-list');
  const viewPanel = document.getElementById('view-panel');
  const viewPersonName = document.getElementById('view-person-name');
  const viewPersonPhone = document.getElementById('view-person-phone');
  const viewKeysInfo = document.getElementById('view-keys-info');
  const viewBundles = document.getElementById('view-bundles');
  const viewButtons = document.getElementById('view-buttons');
  
  // People modal elements
  const peopleModal = document.getElementById('people-modal');
  const btnManagePeople = document.getElementById('btn-manage-people');
  const btnUserProfileMenu = document.getElementById('btn-user-profile-menu');
  const userProfileModal = document.getElementById('user-profile-modal');
  const closeUserProfileModal = document.getElementById('close-user-profile-modal');
  const closePeopleModal = document.getElementById('close-people-modal');
  const newPersonName = document.getElementById('new-person-name');
  const newPersonPhone = document.getElementById('new-person-phone');
  const newPersonPassword = document.getElementById('new-person-password');
  const newPersonRole = document.getElementById('new-person-role');
  const btnAddPerson = document.getElementById('btn-add-person');
  const peopleManageList = document.getElementById('people-manage-list');
  const historyList = document.getElementById('history-list');
  //const historySection = document.getElementById('history-section');
  //const toggleHistoryBtn = document.getElementById('toggle-history-btn');
  const toggleHistoryHideBtn = document.getElementById('toggle-history');
  const historyPersonFilter = document.getElementById('history-person-filter');

  let historyFilterPerson = '';
  let historyFilterBundle = '';
  let selectedPerson = null;
  let searchQuery = '';
  let bundleSearchQuery = '';

  // Текущий «корзина» выбранных связок (чтобы можно было выбрать из разных зон подряд)
  //const selectedBundleIds = new Set();
  //const selectedBundlesList = document.getElementById('selected-bundles');

  // Выбор связок для возврата в панели просмотра пользователя
  let selectedReturnBundleIds = new Set();

  function getPeopleWithKeys() {
    const set = new Set();
    Object.values(state).forEach((v) => {
      if (v && v.personName) set.add(v.personName);
    });
    return Array.from(set).sort();
  }

  function getZoneNumberFromZoneId(zoneId) {
    const match = String(zoneId || '').match(/^zone_(\d+)$/i);
    return match ? match[1] : '';
  }

  function parseBundleRange(range) {
    const [start = '', end = ''] = String(range || '').split('-');
    return {
      start,
      end,
      startNum: Number.parseInt(start, 10),
      endNum: Number.parseInt(end, 10),
      groupPrefix: start.length > 1 ? start.slice(0, -1) : start,
    };
  }

  function bundleContainsKey(range, keyValue) {
    const key = String(keyValue || '').trim();
    if (!/^\d+$/.test(key)) {
      return false;
    }

    const keyVariants = [key];
    if (key.length >= 4 && key[1] === '0') {
      keyVariants.push(key[0] + key.slice(2));
    }

    const { start, end, startNum, endNum } = parseBundleRange(range);

    if (!start) {
      return false;
    }

    if (!end) {
      return key === start;
    }

    if (!Number.isFinite(startNum) || !Number.isFinite(endNum)) {
      return false;
    }

    return keyVariants.some((candidate) => {
      const candidateNum = Number.parseInt(candidate, 10);

      if (start.length === end.length) {
        return Number.isFinite(candidateNum) && candidateNum >= startNum && candidateNum <= endNum;
      }

      if (end.length === start.length + 1 && end.startsWith(start)) {
        const basePrefix = start.slice(0, -1);
        const startLastDigit = Number.parseInt(start.slice(-1), 10);
        const endSuffix = Number.parseInt(end.slice(start.length), 10);

        if (!Number.isFinite(startLastDigit) || !Number.isFinite(endSuffix)) {
          return false;
        }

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

  const ADDRESS_STOP_WORDS_KEYS = new Set([
    'ул', 'улица', 'вул', 'вулиця', 'просп', 'пр', 'проспект',
    'пер', 'переулок', 'пров', 'провулок', 'бул', 'бульвар',
    'пл', 'площадь', 'площа', 'буд', 'дом', 'кв', 'подъезд', 'под'
  ]);

  function normalizeCyrillicForKeys(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[іїй]/g, 'и')
      .replace(/є/g, 'е')
      .replace(/ґ/g, 'г')
      .replace(/ё/g, 'е')
      .replace(/[ьъ'’ʼ`"]/g, '')
      .replace(/[,.;:!?()]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function levenshteinKeys(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const dp = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j++) dp[j] = j;
    for (let i = 1; i <= a.length; i++) {
      let prev = dp[0];
      dp[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const tmp = dp[j];
        dp[j] = a[i - 1] === b[j - 1]
          ? prev
          : 1 + Math.min(prev, dp[j], dp[j - 1]);
        prev = tmp;
      }
    }
    return dp[b.length];
  }

  function addressTokenMatches(queryToken, targetTokens) {
    if (!queryToken) return false;
    if (/^\d+(?:\/\d+)?$/.test(queryToken)) {
      return targetTokens.some((t) => {
        if (t === queryToken || t.startsWith(queryToken + '/')) return true;
        return t.replace(/[^\d/]/g, '') === queryToken;
      });
    }
    const qStem = queryToken.length >= 5 ? queryToken.slice(0, queryToken.length - 2) : queryToken;
    return targetTokens.some((t) => {
      if (t.includes(queryToken) || queryToken.includes(t)) return true;
      if (qStem.length >= 4 && t.startsWith(qStem)) return true;
      if (queryToken.length >= 5 && t.length >= 5) {
        const maxDist = queryToken.length >= 8 ? 2 : 1;
        if (levenshteinKeys(queryToken, t) <= maxDist) return true;
        if (qStem.length >= 4 && levenshteinKeys(qStem, t.slice(0, qStem.length)) <= 1) return true;
      }
      return false;
    });
  }

  function getAddressMatchedBundles(rawQuery) {
    const matchedMap = new Map();
    const trimmed = String(rawQuery || '').trim();
    if (trimmed.length < 2 || !/[a-zа-яёіїєґ]/i.test(trimmed)) return matchedMap;
    if (/^(?:зона|zone)\s*\d*$/i.test(trimmed)) return matchedMap;

    const normQuery = normalizeCyrillicForKeys(trimmed);
    const rawTokens = normQuery.split(/\s+/).filter(Boolean);
    const letterTokens = rawTokens.filter((t) => t.length >= 2 && /[a-zа-я]/i.test(t) && !ADDRESS_STOP_WORDS_KEYS.has(t));
    const houseTokens = rawTokens.filter((t) => /^\d+(?:\/\d+)?$/.test(t) && t.length <= 4);
    if (!letterTokens.length) return matchedMap;

    Object.entries(zoneAccessData || {}).forEach(([, entries]) => {
      if (!Array.isArray(entries)) return;
      entries.forEach((addr) => {
        const addrStr = String((addr && addr.address) || '').trim();
        if (!addrStr) return;
        const addrTokens = normalizeCyrillicForKeys(addrStr).split(/\s+/).filter(Boolean);

        const allLettersMatch = letterTokens.every((lt) => addressTokenMatches(lt, addrTokens));
        if (!allLettersMatch) return;
        if (houseTokens.length > 0 && !houseTokens.every((ht) => addressTokenMatches(ht, addrTokens))) {
          return;
        }

        const tkds = [];
        if (Array.isArray(addr.tkdEntries)) {
          addr.tkdEntries.forEach((entry) => {
            const t = String((entry && entry.tkd) || '').trim();
            if (t) tkds.push(t);
          });
        }
        const fallbackText = [addr.code, ...(Array.isArray(addr.notes) ? addr.notes : [])].filter(Boolean).join(' ');
        const fallbackMatches = fallbackText.match(/\b\d+\s*[_-]\s*\d+(?:(?:\.\.|-|–)\d+)?\b/g) || [];
        fallbackMatches.forEach((t) => tkds.push(t.replace(/\s+/g, '')));

        tkds.forEach((tkd) => {
          const m = tkd.match(/^(\d+)[_-](\d+)(?:(?:\.\.|-|–)(\d+))?/);
          if (!m) return;
          const keyCandidates = [m[2]];
          if (m[3]) keyCandidates.push(m[3]);
          keyCandidates.forEach((kp) => {
            const bundleInfo = findBundleForTkdCode(`${m[1]}_${kp}`);
            if (!bundleInfo || !bundleInfo.bundleId) return;
            if (!matchedMap.has(bundleInfo.bundleId)) {
              matchedMap.set(bundleInfo.bundleId, []);
            }
            const arr = matchedMap.get(bundleInfo.bundleId);
            if (!arr.includes(addrStr)) arr.push(addrStr);
          });
        });
      });
    });

    return matchedMap;
  }

  function bundleMatchesSearch(bundle, rawQuery) {
    const query = String(rawQuery || '').trim().toLowerCase();
    if (!query) return true;

    const zoneNumber = getZoneNumberFromZoneId(bundle.zoneId);
    const zoneName = String(bundle.zoneName || '').toLowerCase();
    const tkdRange = String(bundle.tkdRange || '').toLowerCase();
    const bundleId = String(bundle.bundleId || '').toLowerCase();
    const displayBundleId = zoneNumber ? `${zoneNumber}_${tkdRange}` : tkdRange;
    const { start: rangeStart, end: rangeEnd } = parseBundleRange(tkdRange);

    const zonePrefixedMatch = query.match(/^(\d+)[_-](.*)$/);
    if (zonePrefixedMatch) {
      const [, queryZone, queryTermRaw] = zonePrefixedMatch;
      const queryTerm = String(queryTermRaw || '').trim().toLowerCase();
      if (!queryZone || zoneNumber !== queryZone) {
        return false;
      }
      if (!queryTerm) {
        return true;
      }
      if (queryTerm.includes('-')) {
        return tkdRange.startsWith(queryTerm) || displayBundleId === `${queryZone}_${queryTerm}`;
      }
      if (bundleContainsKey(tkdRange, queryTerm)) {
        return true;
      }
      return rangeStart.startsWith(queryTerm) ||
        rangeStart === queryTerm ||
        rangeEnd === queryTerm;
    }

    return zoneName.includes(query) || tkdRange.includes(query) || bundleId.includes(query) || displayBundleId.includes(query);
  }

  function filterBundlesBySearch() {
    let list = getAllBundles();
    if (searchQuery) {
      const q = searchQuery.trim();
      const qLower = q.toLowerCase();

      // Check if search is a number (zone number)
      const isZoneNumber = /^\d+$/.test(q);

      list = list.filter((b) => {
        return bundleMatchesSearch(b, qLower);
      });

      // If searching by zone number, sort to show that zone first
      if (isZoneNumber) {
        list.sort((a, b) => {
          const aZoneNum = parseInt(a.zoneName.replace('Зона ', '')) || 0;
          const bZoneNum = parseInt(b.zoneName.replace('Зона ', '')) || 0;
          const searchNum = parseInt(q);

          // Exact zone match first
          if (aZoneNum === searchNum && bZoneNum !== searchNum) return -1;
          if (bZoneNum === searchNum && aZoneNum !== searchNum) return 1;

          // Then sort by zone number
          return aZoneNum - bZoneNum || a.tkdRange.localeCompare(b.tkdRange);
        });
      }
    }
    return list;
  }

  function formatTime(ts) {
    if (!ts) return '—';
    const d = new Date(ts);
    return d.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function updateBundleCatalogFooter() {
    const selectedEl = document.getElementById('bundle-catalog-selected');
    const takeBtn = document.getElementById('bundle-modal-take');
    const resetBtn = document.getElementById('bundle-modal-reset');
    const count = selectedBundleIds.size;
    if (selectedEl) {
      selectedEl.textContent = count > 0 ? `Выбрано: ${count}` : 'Выбери связки';
      selectedEl.classList.toggle('bundle-catalog-selected--active', count > 0);
    }
    if (resetBtn) {
      resetBtn.style.display = count > 0 ? 'inline-flex' : 'none';
    }
    if (takeBtn) {
      takeBtn.disabled = count === 0;
      takeBtn.style.opacity = count === 0 ? '0.5' : '';
    }
  }

  function updateSelectedBundlesDisplay() {
    updateBundleCatalogFooter();
    try {
      localStorage.setItem('pendingSelectedBundles', JSON.stringify(Array.from(selectedBundleIds)));
    } catch (e) {}
    if (!selectedBundlesList) return;
    const listEl = selectedBundlesList.querySelector('.selected-bundles__list');
    if (!listEl) return;

    listEl.innerHTML = '';
    if (!selectedBundleIds.size) {
      // Скрываем весь блок если нет выбранных связок
      selectedBundlesList.classList.remove('selected-bundles--visible');
      return;
    }

    // Показываем блок если есть выбранные связки
    selectedBundlesList.classList.add('selected-bundles--visible');

    selectedBundleIds.forEach((bundleId) => {
      const parts = bundleId.split('_');
      const zoneId = parts.slice(0, 2).join('_');
      const tkdRange = parts.slice(2).join('_');
      const zone = zones.find((z) => z.id === zoneId);
      const zoneName = zone ? getShortZoneName(zone) : 'Зона неизвестна';
      const item = document.createElement('div');
      item.className = 'selected-bundles__item';
      item.innerHTML =
        `<span class="bundle-label">${escapeHtml(zoneName)} — <span class="tkd-label">ТКД ${escapeHtml(tkdRange)}</span></span>` +
        '<button type="button" class="selected-bundles__remove" aria-label="Убрать">×</button>';
      const removeBtn = item.querySelector('.selected-bundles__remove');
      removeBtn.addEventListener('click', () => {
        selectedBundleIds.delete(bundleId);
        updateSelectedBundlesDisplay();
        renderBundleSelect();
      });
      listEl.appendChild(item);
    });
  }

  function createBundleCommentEditor(bundleId, currentComment, options = {}) {
    const showCancel = options.showCancel !== false;
    const editor = document.createElement('div');
    editor.className = 'bundle-comment-editor';

    const input = document.createElement('input');
    input.type = 'text';
    input.autocomplete = 'off';
    input.setAttribute('data-lpignore', 'true');
    input.setAttribute('data-form-type', 'other');
    input.className = 'bundle-comment-editor__input';
    input.placeholder = 'Добавь комментарий';
    input.value = currentComment || '';

    let lastSavedValue = input.value.trim();
    let saveTimeout = null;

    const doSave = async () => {
      const nextComment = input.value.trim();
      if (nextComment === lastSavedValue) return;
      lastSavedValue = nextComment;
      await saveComment(bundleId, nextComment);

      // Visual feedback
      input.style.borderColor = '#10b981';
      setTimeout(() => {
        input.style.borderColor = '';
      }, 1000);
    };

    // Debounced auto-save
    input.addEventListener('input', () => {
      if (saveTimeout) clearTimeout(saveTimeout);
      saveTimeout = setTimeout(doSave, 1500);
    });

    input.addEventListener('blur', doSave);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        input.blur();
      }
      if (showCancel && e.key === 'Escape') {
        e.preventDefault();
        input.value = lastSavedValue;
        input.blur();
      }
    });

    editor.appendChild(input);
    return editor;
  }

   function renderZoneSelect() {
     if (!zoneSelect) return;
     zoneSelect.innerHTML = '<option value="">— Зона —</option>';
     getZonesSorted().forEach((z) => {
       const opt = document.createElement('option');
       opt.value = z.id;
       opt.textContent = getShortZoneName(z);
       zoneSelect.appendChild(opt);
     });
   }

   function populateModalZoneSelect() {
     const modalZoneSelect = document.getElementById('modal-add-zone');
     if (!modalZoneSelect) return;
     modalZoneSelect.value = '';
   }

  var historyFilterAction = 'all';

  function getHistoryDayLabel(date) {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    const diffDays = Math.round((startOfToday - startOfDay) / 86400000);
    if (diffDays === 0) return 'Сегодня';
    if (diffDays === 1) return 'Вчера';
    return date.toLocaleDateString('uk-UA');
  }

  function renderHistory() {
    if (!historyList) return;
    if (history.length === 0) {
      historyList.innerHTML = '<p class="empty-message">История пуста</p>';
      return;
    }
    historyList.innerHTML = '';

    // Filter by bundle, person, and action
    let filteredHistory = history;
    if (historyFilterBundle) {
      const bundleNeedle = historyFilterBundle.toLowerCase();
      filteredHistory = filteredHistory.filter((h) => {
        if (!h.bundleId) return false;
        const raw = h.bundleId.toLowerCase();
        const shortId = raw.startsWith('zone_') ? raw.replace('zone_', '') : raw;
        return raw.includes(bundleNeedle) || shortId.includes(bundleNeedle);
      });
    }
    if (historyFilterPerson) {
      filteredHistory = filteredHistory.filter(h =>
        h.personName === historyFilterPerson ||
        (h.personName && h.personName.startsWith(historyFilterPerson + ' (')) ||
        h.action === `transfer:${historyFilterPerson}`
      );
    }
    if (historyFilterAction && historyFilterAction !== 'all') {
      filteredHistory = filteredHistory.filter((h) => {
        if (historyFilterAction === 'take') return h.action === 'take';
        if (historyFilterAction === 'return') return h.action === 'return';
        if (historyFilterAction === 'transfer') return Boolean(h.action && h.action.startsWith('transfer:'));
        return true;
      });
    }

    // Сортируем историю по времени: новые события вверху
    filteredHistory.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    if (!filteredHistory.length) {
      historyList.innerHTML = '<p class="empty-message">Нет записей по выбранному фильтру</p>';
    }

    let lastDayKey = '';
    filteredHistory.forEach(h => {
      const date = new Date(h.timestamp);
      const dayKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      if (dayKey !== lastDayKey) {
        lastDayKey = dayKey;
        const divider = document.createElement('div');
        divider.className = 'history-day-divider';
        divider.textContent = getHistoryDayLabel(date);
        historyList.appendChild(divider);
      }

      const item = document.createElement('div');
      item.className = 'history-item';
      const dateStr = date.toLocaleDateString('uk-UA');
      const timeStr = date.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });

      // Format bundle ID: zone_1_101-105 -> 1_101-105
      let bundleDisplay = h.bundleId || '';
      if (bundleDisplay.startsWith('zone_')) {
        const parts = bundleDisplay.replace('zone_', '').split('_');
        if (parts.length >= 2) {
          const zoneNum = parts[0];
          const tkdRange = parts.slice(1).join('_');
          bundleDisplay = `${zoneNum}_${tkdRange}`;
        }
      }

      let actionText = 'Вернул';
      let actionClass = 'action-return';
      if (h.action === 'take') {
        actionText = 'Взял';
        actionClass = 'action-take';
      } else if (h.action && h.action.startsWith('transfer:')) {
        const target = h.action.slice('transfer:'.length);
        actionText = `Передал → ${escapeHtml(target)}`;
        actionClass = 'action-transfer';
      }
      item.innerHTML = `
        <span class="history-person">${escapeHtml(h.personName || 'Неизвестно')}</span>
        <span class="history-action ${actionClass}">${actionText}</span>
        <button type="button" class="history-bundle history-bundle--clickable" title="Показать историю этой связки">${escapeHtml(bundleDisplay)}</button>
        <span class="history-time" title="${escapeHtml(dateStr + ' ' + timeStr)}">${timeStr}</span>
      `;

      const bundleBtn = item.querySelector('.history-bundle--clickable');
      if (bundleBtn && bundleDisplay) {
        bundleBtn.addEventListener('click', () => {
          if (historyBundleFilter) {
            historyBundleFilter.value = bundleDisplay;
            historyBundleFilter.dispatchEvent(new Event('input', { bubbles: true }));
          } else {
            historyFilterBundle = bundleDisplay;
            loadHistory({ append: false });
          }
        });
      }

      historyList.appendChild(item);
    });

    if (historyHasMore) {
      const loadMoreWrap = document.createElement('div');
      loadMoreWrap.style.cssText = 'display: flex; justify-content: center; padding: 0.75rem 0 0.25rem;';
      const loadMoreBtn = document.createElement('button');
      loadMoreBtn.type = 'button';
      loadMoreBtn.className = 'btn btn-ghost-action history-load-more-btn';
      loadMoreBtn.textContent = 'Показать ещё';
      loadMoreBtn.addEventListener('click', async () => {
        loadMoreBtn.disabled = true;
        loadMoreBtn.textContent = 'Загрузка...';
        await loadHistory({ append: true });
      });
      loadMoreWrap.appendChild(loadMoreBtn);
      historyList.appendChild(loadMoreWrap);
    }
  }

  function renderPeopleSelect() {
    if (!personName) return;
    if (!Array.isArray(people)) people = [];
    const currentValue = personName.value;
    
    // Определяем, каких сотрудников показывать
    let peopleToShow = people;
    if (!isAdmin()) {
      // USER видит только себя
      if (currentUser) {
        peopleToShow = people.filter(p => p.name === currentUser.name);
      } else {
        peopleToShow = [];
      }
    }
    
    // Add disabled placeholder option
    const placeholderOpt = document.createElement('option');
    placeholderOpt.value = '';
    placeholderOpt.disabled = true;
    placeholderOpt.hidden = true;
    placeholderOpt.selected = !currentValue;
    placeholderOpt.textContent = 'Выбери сотрудника';
    personName.innerHTML = '';
    personName.appendChild(placeholderOpt);
    
    peopleToShow.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.name;
      opt.textContent = p.name;
      // Store phone in dataset for easy access
      opt.dataset.phone = p.phone || '';
      personName.appendChild(opt);
    });
    
    // Restore selection if still valid
    if (currentValue && peopleToShow.some(p => p.name === currentValue)) {
      placeholderOpt.selected = false;
      personName.value = currentValue;
    } else if (!isAdmin() && currentUser && currentUser.name) {
      placeholderOpt.selected = false;
      personName.value = currentUser.name;
    }

    updatePersonSelectVisibility();
  }

  function updatePersonSelectVisibility() {
    if (!personName) return;
    const field = personName.closest('.field');
    if (!field) return;
    field.style.display = 'none';
  }

  var peopleManageSearchQuery = '';
  var peopleModalsInitialized = false;
  var currentEditPersonId = null;
  var currentPasswordPerson = null;

  function syncRoleSegmented(containerId, roleValue) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const normalized = roleValue === 'ADMIN' ? 'ADMIN' : 'USER';
    el.querySelectorAll('.role-seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.role === normalized);
    });
  }

  function setPasswordEyeState(isVisible) {
    const btnShowPassword = document.getElementById('btn-show-password');
    if (!btnShowPassword) return;
    const eye = btnShowPassword.querySelector('.icon-eye');
    const eyeOff = btnShowPassword.querySelector('.icon-eye-off');
    if (eye) eye.style.display = isVisible ? 'none' : '';
    if (eyeOff) eyeOff.style.display = isVisible ? '' : 'none';
    btnShowPassword.title = isVisible ? 'Скрыть пароль' : 'Показать пароль';
  }

  function initPeopleSubModalsOnce() {
    if (peopleModalsInitialized) return;
    peopleModalsInitialized = true;

    const passwordModal = document.getElementById('password-modal');
    const closePasswordModal = document.getElementById('close-password-modal');
    const passwordModalCurrent = document.getElementById('password-modal-current');
    const passwordModalNew = document.getElementById('password-modal-new');
    const passwordModalCancel = document.getElementById('password-modal-cancel');
    const passwordModalSave = document.getElementById('password-modal-save');
    const btnShowPassword = document.getElementById('btn-show-password');
    const btnCopyCredentials = document.getElementById('btn-copy-credentials');
    const btnGenModalPassword = document.getElementById('btn-gen-modal-password');

    const editPersonModal = document.getElementById('edit-person-modal');
    const closeEditPersonModal = document.getElementById('close-edit-person-modal');
    const editPersonModalName = document.getElementById('edit-person-modal-name');
    const editPersonModalPhone = document.getElementById('edit-person-modal-phone');
    const editPersonModalRole = document.getElementById('edit-person-modal-role');
    const editPersonModalCancel = document.getElementById('edit-person-modal-cancel');
    const editPersonModalSave = document.getElementById('edit-person-modal-save');

    const closePasswordModalFn = () => {
      if (passwordModal) passwordModal.style.display = 'none';
      currentEditPersonId = null;
      currentPasswordPerson = null;
    };

    if (btnShowPassword && passwordModalCurrent) {
      btnShowPassword.addEventListener('click', async () => {
        if (passwordModalCurrent.textContent === '••••••••') {
          if (currentEditPersonId !== null) {
            const realPassword = await getPersonPassword(currentEditPersonId);
            if (realPassword) {
              passwordModalCurrent.textContent = realPassword;
              setPasswordEyeState(true);
            } else {
              showCustomAlert('Не удалось получить пароль сотрудника');
            }
          }
        } else {
          passwordModalCurrent.textContent = '••••••••';
          setPasswordEyeState(false);
        }
      });
    }

    if (btnCopyCredentials && passwordModalCurrent) {
      btnCopyCredentials.addEventListener('click', async () => {
        if (!currentPasswordPerson || currentEditPersonId === null) return;
        let pwd = passwordModalCurrent.textContent;
        if (!pwd || pwd === '••••••••') {
          pwd = await getPersonPassword(currentEditPersonId);
        }
        if (!pwd) {
          showCustomAlert('Не удалось получить пароль для копирования');
          return;
        }
        const text = `Логин: ${currentPasswordPerson.name}\nПароль: ${pwd}`;
        try {
          await navigator.clipboard.writeText(text);
        } catch (err) {
          const ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        const copyIcon = btnCopyCredentials.querySelector('.icon-copy');
        const copiedIcon = btnCopyCredentials.querySelector('.icon-copied');
        if (copyIcon) copyIcon.style.display = 'none';
        if (copiedIcon) copiedIcon.style.display = '';
        showToast('Логин и пароль скопированы', 'success');
        setTimeout(() => {
          if (copyIcon) copyIcon.style.display = '';
          if (copiedIcon) copiedIcon.style.display = 'none';
        }, 1600);
      });
    }

    if (btnGenModalPassword && passwordModalNew) {
      btnGenModalPassword.addEventListener('click', () => {
        passwordModalNew.value = generateSimplePassword();
        passwordModalNew.focus();
      });
    }

    if (closePasswordModal) closePasswordModal.addEventListener('click', closePasswordModalFn);
    if (passwordModalCancel) passwordModalCancel.addEventListener('click', closePasswordModalFn);
    if (passwordModal) {
      passwordModal.addEventListener('click', (e) => {
        if (e.target === passwordModal) closePasswordModalFn();
      });
    }
    if (passwordModalSave) {
      passwordModalSave.addEventListener('click', async () => {
        const newPassword = passwordModalNew ? passwordModalNew.value.trim() : '';
        if (!newPassword || newPassword.length < 4) {
          showCustomAlert('Пароль должен быть не менее 4 символов');
          return;
        }
        if (currentEditPersonId !== null) {
          await changePassword(currentEditPersonId, newPassword);
          closePasswordModalFn();
        }
      });
    }
    if (passwordModalNew) {
      passwordModalNew.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && passwordModalSave) passwordModalSave.click();
      });
    }

    // Edit person modal segmented role toggle
    const editRoleSeg = document.getElementById('edit-person-role-segmented');
    if (editRoleSeg) {
      editRoleSeg.querySelectorAll('.role-seg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const role = btn.dataset.role || 'USER';
          if (editPersonModalRole) editPersonModalRole.value = role;
          syncRoleSegmented('edit-person-role-segmented', role);
        });
      });
    }

    const closeEditPersonModalFn = () => {
      if (editPersonModal) editPersonModal.style.display = 'none';
      currentEditPersonId = null;
    };

    if (closeEditPersonModal) closeEditPersonModal.addEventListener('click', closeEditPersonModalFn);
    if (editPersonModalCancel) editPersonModalCancel.addEventListener('click', closeEditPersonModalFn);
    if (editPersonModal) {
      editPersonModal.addEventListener('click', (e) => {
        if (e.target === editPersonModal) closeEditPersonModalFn();
      });
    }
    if (editPersonModalSave) {
      editPersonModalSave.addEventListener('click', async () => {
        const name = editPersonModalName ? editPersonModalName.value.trim() : '';
        const phone = editPersonModalPhone ? editPersonModalPhone.value.trim() : '';
        if (!name) {
          showCustomAlert('Введи ФИО сотрудника');
          return;
        }
        if (currentEditPersonId !== null) {
          const isAdminValue = editPersonModalRole ? editPersonModalRole.value === 'ADMIN' : null;
          await updatePerson(currentEditPersonId, name, phone, isAdminValue);
          await loadPeople();
          renderPeopleManageList();
          closeEditPersonModalFn();
        }
      });
    }
    if (editPersonModalPhone) {
      editPersonModalPhone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && editPersonModalSave) editPersonModalSave.click();
      });
    }
  }

  function openPasswordModal(person) {
    initPeopleSubModalsOnce();
    const passwordModal = document.getElementById('password-modal');
    const passwordModalCurrent = document.getElementById('password-modal-current');
    const passwordModalNew = document.getElementById('password-modal-new');
    const personNameSub = document.getElementById('password-modal-person-name');
    currentEditPersonId = person.id;
    currentPasswordPerson = person;
    if (personNameSub) personNameSub.textContent = person.name;
    if (passwordModalCurrent) passwordModalCurrent.textContent = '••••••••';
    setPasswordEyeState(false);
    if (passwordModalNew) passwordModalNew.value = '';
    if (passwordModal) passwordModal.style.display = 'flex';
  }

  function openEditPersonModal(person) {
    initPeopleSubModalsOnce();
    const editPersonModal = document.getElementById('edit-person-modal');
    const editPersonModalName = document.getElementById('edit-person-modal-name');
    const editPersonModalPhone = document.getElementById('edit-person-modal-phone');
    const editPersonModalRole = document.getElementById('edit-person-modal-role');
    currentEditPersonId = person.id;
    if (editPersonModalName) editPersonModalName.value = person.name;
    if (editPersonModalPhone) editPersonModalPhone.value = person.phone || '';
    const roleVal = person.isAdmin ? 'ADMIN' : 'USER';
    if (editPersonModalRole) editPersonModalRole.value = roleVal;
    syncRoleSegmented('edit-person-role-segmented', roleVal);
    if (editPersonModal) editPersonModal.style.display = 'flex';
  }

  function renderPeopleManageList() {
    initPeopleSubModalsOnce();
    if (!peopleManageList) return;
    if (!Array.isArray(people)) people = [];
    peopleManageList.innerHTML = '';

    const q = String(peopleManageSearchQuery || '').trim().toLowerCase();
    const filteredPeople = q
      ? people.filter((p) => {
          const name = String(p.name || '').toLowerCase();
          const phone = String(p.phone || '').toLowerCase();
          return name.includes(q) || phone.includes(q);
        })
      : people;

    const countEl = document.getElementById('people-manage-count');
    if (countEl) {
      countEl.textContent = q ? `${filteredPeople.length} / ${people.length}` : String(people.length);
    }

    if (filteredPeople.length === 0) {
      peopleManageList.innerHTML = `<p class="empty-message">${q ? 'Никого не найдено' : 'Список сотрудников пуст'}</p>`;
      return;
    }

    const isCurrentUserAdmin = isAdmin();
    const svgEdit = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
    const svgKey = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>';
    const svgTrash = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';

    filteredPeople.forEach((p) => {
      const item = document.createElement('div');
      item.className = 'person-manage-item';
      const tone = getPersonAvatarTone(p.name);
      const initials = getPersonInitials(p.name);
      const heldCount = getHeldBundlesCount(p.name);
      const isSelf = Boolean(currentUser && p.name === currentUser.name);

      item.innerHTML = `
        <span class="person-avatar" style="background: ${tone.bg}; border-color: ${tone.border}; color: ${tone.color};">${escapeHtml(initials)}</span>
        <div class="person-manage-header">
          <span class="person-manage-name">${escapeHtml(p.name)}</span>
          <div class="person-manage-badges">
            <span class="person-manage-role ${p.isAdmin ? 'person-manage-role--admin' : 'person-manage-role--user'}">${p.isAdmin ? 'ADMIN' : 'USER'}</span>
            ${heldCount > 0 ? `<span class="person-manage-keys-badge" title="Связок на руках">${heldCount} связ.</span>` : ''}
          </div>
        </div>
        <div class="person-manage-details">
          <span class="person-manage-phone">${p.phone ? escapeHtml(p.phone) : '—'}</span>
        </div>
        ${isCurrentUserAdmin ? `
        <div class="person-manage-actions">
          <button type="button" class="btn-edit" data-id="${p.id}" title="Редактировать">${svgEdit}</button>
          <button type="button" class="btn-change-password" data-id="${p.id}" title="Сменить пароль">${svgKey}</button>
          <button type="button" class="btn-delete" data-id="${p.id}" ${isSelf ? 'disabled title="Нельзя удалить свой аккаунт"' : 'title="Удалить"'}>${svgTrash}</button>
        </div>
        ` : ''}
      `;
      peopleManageList.appendChild(item);
    });

    peopleManageList.querySelectorAll('.btn-edit').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!isAdmin()) return;
        const person = people.find((p) => p.id === parseInt(btn.dataset.id, 10));
        if (person) openEditPersonModal(person);
      });
    });

    peopleManageList.querySelectorAll('.btn-change-password').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!isAdmin()) return;
        const person = people.find((p) => p.id === parseInt(btn.dataset.id, 10));
        if (person) openPasswordModal(person);
      });
    });

    peopleManageList.querySelectorAll('.btn-delete').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!isAdmin() || btn.disabled) return;
        const person = people.find((p) => p.id === parseInt(btn.dataset.id, 10));
        if (person) openPersonDeleteModal(person);
      });
    });
  }

  function renderBundleSelect() {
    const zoneId = zoneSelect ? zoneSelect.value : '';
    if (!bundleList) return;

    bundleList.innerHTML = '';

    const bundles = zoneId
      ? (zones.find((z) => z.id === zoneId)?.bundles || []).map((range) => ({
          zoneId,
          zoneName: getShortZoneName(zones.find((z) => z.id === zoneId)) || `Зона ${zoneId.split('_')[1] || 'неизвестна'}`,
          tkdRange: range,
          bundleId: getBundleId(zoneId, range),
        }))
      : getAllBundles();

    const sortedBundles = [...bundles].sort((a, b) => {
      const zoneCmp = a.zoneName.localeCompare(b.zoneName, 'uk', { numeric: true });
      if (zoneCmp !== 0) return zoneCmp;
      return a.tkdRange.localeCompare(b.tkdRange, 'uk', { numeric: true });
    });

    const addressMatchedMap = bundleSearchQuery ? getAddressMatchedBundles(bundleSearchQuery) : new Map();

    const searchMatchedBundles = bundleSearchQuery
      ? sortedBundles.filter((b) => bundleMatchesSearch(b, bundleSearchQuery) || addressMatchedMap.has(b.bundleId))
      : sortedBundles;

    // Update live counts on filter chips (both main & catalog modal)
    let takenCount = 0;
    let commentedCount = 0;
    searchMatchedBundles.forEach((b) => {
      const st = state[b.bundleId];
      if (st && st.personName) takenCount++;
      if (st && st.comment) commentedCount++;
    });
    const counts = {
      all: searchMatchedBundles.length,
      free: searchMatchedBundles.length - takenCount,
      taken: takenCount,
      commented: commentedCount,
    };
    ['bundle-filter-chips', 'bundle-modal-filter-chips'].forEach((id) => {
      const chipsEl = document.getElementById(id);
      if (!chipsEl) return;
      Object.entries(counts).forEach(([key, val]) => {
        const badge = chipsEl.querySelector(`[data-count="${key}"]`);
        if (badge) badge.textContent = val;
      });
    });

    const filteredBundles = searchMatchedBundles.filter((b) => {
      const st = state[b.bundleId];
      const isTaken = Boolean(st && st.personName);
      if (bundleFilterMode === 'free') return !isTaken;
      if (bundleFilterMode === 'taken') return isTaken;
      if (bundleFilterMode === 'commented') return Boolean(st && st.comment);
      return true;
    });

    const renderListInto = (targetEl, { fromModal = false } = {}) => {
      if (!targetEl) return;
      targetEl.innerHTML = '';

      if (!filteredBundles.length) {
        const empty = document.createElement('div');
        empty.className = 'bundle-empty';
        empty.textContent = bundleFilterMode === 'commented'
          ? 'Нет связок с комментариями.'
          : (bundleFilterMode === 'taken'
              ? 'Нет занятых связок.'
              : (zoneId ? 'В этой зоне нет связок.' : 'Нет связок для показа.'));
        targetEl.appendChild(empty);
        return;
      }

      filteredBundles.forEach((b) => {
        const taken = Boolean(state[b.bundleId]?.personName);
        const bundleState = state[b.bundleId];
        const label = document.createElement('label');
        label.className = 'bundle-item';
        if (selectedBundleIds.has(b.bundleId)) label.classList.add('bundle-item--selected');
        if (taken) label.classList.add('bundle-item--taken');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = b.bundleId;
        checkbox.checked = selectedBundleIds.has(b.bundleId);
        if (taken) checkbox.disabled = true;

        checkbox.addEventListener('change', () => {
          if (checkbox.checked) {
            selectedBundleIds.add(b.bundleId);
            label.classList.add('bundle-item--selected');
          } else {
            selectedBundleIds.delete(b.bundleId);
            label.classList.remove('bundle-item--selected');
          }
          // Keep checkbox state synced between main list and catalog modal
          const otherContainer = fromModal ? bundleList : document.getElementById('bundle-modal-list');
          if (otherContainer) {
            const otherCb = otherContainer.querySelector(`input[type="checkbox"][value="${CSS.escape(b.bundleId)}"]`);
            if (otherCb) {
              otherCb.checked = checkbox.checked;
              const otherLabel = otherCb.closest('.bundle-item');
              if (otherLabel) otherLabel.classList.toggle('bundle-item--selected', checkbox.checked);
            }
          }
          updateSelectedBundlesDisplay();
        });

        const isBundleOverdue = Boolean(taken && bundleState && bundleState.takenAt && isOverdue(bundleState.takenAt));
        const dot = document.createElement('span');
        dot.className = 'bundle-status-dot ' + (isBundleOverdue ? 'bundle-status-dot--overdue' : (taken ? 'bundle-status-dot--taken' : 'bundle-status-dot--free'));

        const text = document.createElement('span');
        text.className = 'bundle-item__title';
        if (zoneId) {
          text.innerHTML = `<span class="bundle-item__zone">ТКД</span> <span class="bundle-item__tkd">${escapeHtml(b.tkdRange)}</span>`;
        } else {
          text.innerHTML = `<span class="bundle-item__zone">${escapeHtml(b.zoneName)}</span> <span class="bundle-item__sep">·</span> <span class="bundle-item__tkd">${escapeHtml(b.tkdRange)}</span>`;
        }

        const matchedAddrs = addressMatchedMap.get(b.bundleId);
        label.appendChild(checkbox);
        label.appendChild(dot);
        if (matchedAddrs && matchedAddrs.length) {
          const infoWrap = document.createElement('span');
          infoWrap.className = 'bundle-item__info';
          infoWrap.appendChild(text);

          const addrBadge = document.createElement('span');
          addrBadge.className = 'bundle-item__addr';
          const firstAddr = matchedAddrs[0];
          const extraCount = matchedAddrs.length > 1 ? ` (+${matchedAddrs.length - 1})` : '';
          addrBadge.title = matchedAddrs.join(' · ');
          addrBadge.innerHTML = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg><span>${escapeHtml(firstAddr + extraCount)}</span>`;
          infoWrap.appendChild(addrBadge);
          label.appendChild(infoWrap);
        } else {
          label.appendChild(text);
        }

        const meta = document.createElement('span');
        meta.className = 'bundle-item__meta';

        if (bundleState && bundleState.comment) {
          const commentSpan = document.createElement('span');
          commentSpan.className = 'bundle-comment';
          commentSpan.textContent = bundleState.comment;
          meta.appendChild(commentSpan);
        }

        const statusBadge = document.createElement('span');
        if (taken && bundleState && bundleState.personName) {
          statusBadge.className = 'bundle-item__status bundle-item__status--taken';
          statusBadge.textContent = bundleState.personName;
        } else {
          statusBadge.className = 'bundle-item__status bundle-item__status--free';
          statusBadge.textContent = 'Свободна';
        }
        meta.appendChild(statusBadge);
        label.appendChild(meta);

        // Clicking a taken bundle opens its holder's card directly
        if (taken && bundleState && bundleState.personName) {
          label.title = `Открыть ключи: ${bundleState.personName}`;
          label.addEventListener('click', (e) => {
            e.preventDefault();
            if (fromModal) {
              closeBundleCatalogModal();
            }
            selectedPerson = bundleState.personName;
            renderPeople();
            renderViewPanel();
            if (viewPanel) {
              viewPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          });
        }

        targetEl.appendChild(label);
      });
    };

    renderListInto(bundleList, { fromModal: false });

    const bundleModalEl = document.getElementById('bundle-catalog-modal');
    if (bundleModalEl && bundleModalEl.style.display !== 'none') {
      renderListInto(document.getElementById('bundle-modal-list'), { fromModal: true });
    }

    // Smart max-height: fit exactly 5 items + padding on any screen/font size
    syncBundleListMaxHeight();
    updateBundleCatalogFooter();
  }

  function syncBundleListMaxHeight() {
    if (!bundleList) return;
    requestAnimationFrame(() => {
      const items = bundleList.querySelectorAll('.bundle-item');
      if (items.length > 5) {
        const listStyle = getComputedStyle(bundleList);
        const padBottom = parseFloat(listStyle.paddingBottom) || 0;
        const borderTop = parseFloat(listStyle.borderTopWidth) || 0;
        const borderBottom = parseFloat(listStyle.borderBottomWidth) || 0;
        const fifth = items[4];
        const exactHeight = fifth.offsetTop + fifth.offsetHeight + padBottom + borderTop + borderBottom;
        bundleList.style.maxHeight = Math.ceil(exactHeight) + 'px';
      } else {
        bundleList.style.maxHeight = 'none';
      }
    });
  }

  let bundleListResizeTimer = null;
  window.addEventListener('resize', () => {
    if (bundleListResizeTimer) clearTimeout(bundleListResizeTimer);
    bundleListResizeTimer = setTimeout(syncBundleListMaxHeight, 120);
  });

  function getPersonInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return String(name || '?').trim().slice(0, 2).toUpperCase();
  }

  function getPersonAvatarTone(name) {
    const tones = [
      { bg: 'rgba(14, 165, 233, 0.22)', border: 'rgba(56, 189, 248, 0.45)', color: '#7dd3fc' },
      { bg: 'rgba(16, 185, 129, 0.22)', border: 'rgba(52, 211, 153, 0.45)', color: '#6ee7b7' },
      { bg: 'rgba(139, 92, 246, 0.22)', border: 'rgba(167, 139, 250, 0.45)', color: '#c4b5fd' },
      { bg: 'rgba(245, 158, 11, 0.22)', border: 'rgba(251, 191, 36, 0.45)', color: '#fcd34d' },
      { bg: 'rgba(236, 72, 153, 0.22)', border: 'rgba(244, 114, 182, 0.45)', color: '#f9a8d4' },
      { bg: 'rgba(20, 184, 166, 0.22)', border: 'rgba(45, 212, 191, 0.45)', color: '#5eead4' },
    ];
    let hash = 0;
    const str = String(name || '');
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return tones[Math.abs(hash) % tones.length];
  }

  function renderPeople() {
    updateAdminMode();
    let people = getPeopleWithKeys();

    // Put current logged-in user first for quick 1-tap access
    if (currentUser && currentUser.name) {
      const myName = currentUser.name;
      people.sort((a, b) => {
        if (a === myName && b !== myName) return -1;
        if (b === myName && a !== myName) return 1;
        return 0;
      });
    }
    
    peopleList.innerHTML = '';
    
    // Скрываем секцию если нет людей с ключами или не в Учёт ключей
    if (peopleSection) {
      peopleSection.style.display = (currentActivity === 'keys' && people.length) ? '' : 'none';
    }
    
    people.forEach((name) => {
      const personEntries = Object.values(state).filter((v) => v && v.personName === name);
      const count = personEntries.length;
      const hasOverdue = personEntries.some((v) => v.takenAt && isOverdue(v.takenAt));
      const initials = getPersonInitials(name);
      const tone = getPersonAvatarTone(name);

      const personDiv = document.createElement('div');
      personDiv.className = 'person-item';
      const chip = document.createElement('span');
      chip.className = 'person-chip' + (selectedPerson === name ? ' active' : '') + (hasOverdue ? ' person-chip--overdue' : '');
      chip.innerHTML =
        `<span class="person-avatar" style="background:${tone.bg};border-color:${tone.border};color:${tone.color};">${escapeHtml(initials)}</span>` +
        `<span class="person-chip-name">${escapeHtml(name)}</span>` +
        (hasOverdue ? '<span class="person-overdue-dot" title="Есть просроченные ключи (> 2 дней)"></span>' : '') +
        `<span class="person-chip-count">${count}</span>`;
      chip.addEventListener('click', () => {
        const isOpening = selectedPerson !== name;
        selectedPerson = isOpening ? name : null;
        renderPeople();
        if (selectedPerson) {
          viewPanel.classList.remove('view-panel--animate');
          renderViewPanel();
          void viewPanel.offsetWidth;
          viewPanel.classList.add('view-panel--animate');
        } else {
          viewPanel.style.display = 'none';
        }
      });
      personDiv.appendChild(chip);
      peopleList.appendChild(personDiv);
    });
  }

  function openTransferModalForPerson(fromPerson, precheckedIds = [], preselectTargetName = '') {
    const bundlesOwned = getAllBundles().filter((b) => state[b.bundleId] && state[b.bundleId].personName === fromPerson);
    if (!bundlesOwned.length) {
      showCustomAlert('Нет связок для передачи');
      return;
    }

    selectedPerson = fromPerson;
    const bundleIds = Array.isArray(precheckedIds) ? precheckedIds.slice() : [];
    window.currentTransferBundleIds = bundleIds.slice();

    const selectEl = document.getElementById('transfer-person-select');
    if (selectEl) selectEl.innerHTML = '';

    const availablePeople = people.filter((p) => p.name !== fromPerson);
    if (availablePeople.length === 0) {
      showCustomAlert('Нет других сотрудников для передачи');
      return;
    }

    availablePeople.forEach((p) => {
      const option = document.createElement('option');
      option.value = p.name;
      option.textContent = p.name;
      if (selectEl) selectEl.appendChild(option);
    });
    if (selectEl && preselectTargetName && availablePeople.some((p) => p.name === preselectTargetName)) {
      selectEl.value = preselectTargetName;
    }

    const transferFromEl = document.getElementById('transfer-modal-from');
    if (transferFromEl) {
      transferFromEl.textContent = fromPerson ? `От: ${fromPerson}` : '';
    }

    const syncTransferControls = () => {
      const listEl = document.getElementById('transfer-bundles-list');
      const toggleBtn = document.getElementById('transfer-toggle-all');
      const confirmBtn = document.getElementById('transfer-confirm-btn');
      if (!listEl) return;
      const allCbs = Array.from(listEl.querySelectorAll('input[type="checkbox"]'));
      const checkedCount = allCbs.filter((cb) => cb.checked).length;
      if (toggleBtn) {
        toggleBtn.style.display = allCbs.length > 1 ? '' : 'none';
        toggleBtn.textContent = checkedCount === allCbs.length ? 'Снять все' : 'Выбрать все';
      }
      if (confirmBtn) {
        confirmBtn.disabled = checkedCount === 0;
      }
    };

    const bundlesListEl = document.getElementById('transfer-bundles-list');
    if (bundlesListEl) {
      bundlesListEl.innerHTML = '';
      bundlesOwned.forEach((b) => {
        const item = document.createElement('label');
        const isInitiallyChecked = bundleIds.includes(b.bundleId);
        item.className = 'transfer-bundle-row' + (isInitiallyChecked ? ' is-checked' : '');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = b.bundleId;
        checkbox.checked = isInitiallyChecked;

        checkbox.addEventListener('change', () => {
          item.classList.toggle('is-checked', checkbox.checked);
          if (checkbox.checked) {
            if (!window.currentTransferBundleIds.includes(b.bundleId)) {
              window.currentTransferBundleIds.push(b.bundleId);
            }
          } else {
            window.currentTransferBundleIds = window.currentTransferBundleIds.filter((id) => id !== b.bundleId);
          }
          syncTransferControls();
        });

        const label = document.createElement('span');
        label.className = 'view-bundle-label';
        label.innerHTML = `<span class="bundle-item__zone">${escapeHtml(b.zoneName)}</span> <span class="bundle-item__sep">·</span> <span class="bundle-item__tkd">${escapeHtml(b.tkdRange)}</span>`;

        item.appendChild(checkbox);
        item.appendChild(label);
        bundlesListEl.appendChild(item);
      });
    }

    const transferToggleAllBtn = document.getElementById('transfer-toggle-all');
    if (transferToggleAllBtn) {
      transferToggleAllBtn.onclick = () => {
        const listEl = document.getElementById('transfer-bundles-list');
        if (!listEl) return;
        const allCbs = Array.from(listEl.querySelectorAll('input[type="checkbox"]'));
        const shouldCheck = allCbs.some((cb) => !cb.checked);
        allCbs.forEach((cb) => {
          cb.checked = shouldCheck;
          const row = cb.closest('.transfer-bundle-row');
          if (row) row.classList.toggle('is-checked', shouldCheck);
        });
        window.currentTransferBundleIds = shouldCheck ? allCbs.map((cb) => cb.value) : [];
        syncTransferControls();
      };
    }
    syncTransferControls();

    const transferModalEl = document.getElementById('transfer-modal');
    if (transferModalEl) transferModalEl.style.display = 'flex';
  }

  function renderViewPanel() {
    if (!viewPanel || !viewPersonName || !viewKeysInfo || !viewBundles || !viewButtons) return;

    // Если выбрали другого сотрудника (или закрыли панель) - сбрасываем историю выделений
    if (window.lastSelectedPerson !== selectedPerson) {
      window.lastSelectedPerson = selectedPerson;
      window.seenBundlesForSelectedPerson = new Set();
      selectedReturnBundleIds.clear();
    }

    if (!selectedPerson) {
      viewPanel.style.display = 'none';
      return;
    }

    // Обычные пользователи могут просматривать ключи других, но не могут возвращать
    // if (!isAdmin() && currentUser && selectedPerson !== currentUser.name) {
    //   viewPanel.style.display = 'none';
    //   return;
    // }

    viewPanel.style.display = '';
    viewPersonName.textContent = `Ключи у: ${selectedPerson}`;

    // Get person's phone and set link (clicking a phone number always dials via tel:)
    const person = people.find(p => p.name === selectedPerson);
    const viewPersonPhoneEdit = document.getElementById('view-person-phone-edit');
    viewPersonPhone.onclick = null;
    if (viewPersonPhoneEdit) {
      viewPersonPhoneEdit.onclick = null;
      viewPersonPhoneEdit.style.display = 'none';
    }

    const openPhoneEditor = async () => {
      if (!person) return;
      const newPhone = await showCustomPrompt({
        title: 'Номер телефона',
        subtitle: person.name,
        label: 'Телефон:',
        value: person.phone || '',
        placeholder: '+380XXXXXXXXX',
      });
      if (newPhone !== null) {
        updatePerson(person.id, person.name, newPhone.trim(), person.isAdmin);
      }
    };

    if (person) {
      if (person.phone) {
        const telHref = String(person.phone).replace(/[^\d+]/g, '');
        viewPersonPhone.textContent = person.phone;
        viewPersonPhone.href = `tel:${telHref || person.phone}`;
        viewPersonPhone.style.display = '';
        viewPersonPhone.title = 'Нажми для звонка';
        if (isAdmin() && viewPersonPhoneEdit) {
          viewPersonPhoneEdit.style.display = 'inline-flex';
          viewPersonPhoneEdit.onclick = (e) => {
            e.preventDefault();
            openPhoneEditor();
          };
        }
      } else if (isAdmin()) {
        viewPersonPhone.textContent = '+ Добавить телефон';
        viewPersonPhone.href = '#';
        viewPersonPhone.style.display = '';
        viewPersonPhone.title = 'Нажми для добавления телефона';
        viewPersonPhone.onclick = (e) => {
          e.preventDefault();
          openPhoneEditor();
        };
      } else {
        viewPersonPhone.style.display = 'none';
      }
    } else {
      viewPersonPhone.style.display = 'none';
    }

    // Get person's bundles
    const personBundles = Object.entries(state)
      .filter(([_, data]) => data && data.personName === selectedPerson)
      .map(([bundleId, data]) => {
        const parts = bundleId.split('_');
        const zoneId = parts.slice(0, 2).join('_');
        const tkdRange = parts.slice(2).join('_');
        const zone = zones.find((z) => z.id === zoneId);
        const zoneName = zone ? getShortZoneName(zone) : 'Зона неизвестна';
        return { bundleId, zoneName, tkdRange, takenAt: data.takenAt, comment: data.comment || '' };
      })
      .sort((a, b) => a.zoneName.localeCompare(b.zoneName) || a.tkdRange.localeCompare(b.tkdRange));

    if (!personBundles.length) {
      viewKeysInfo.textContent = 'У этого человека нет ключей.';
      viewBundles.innerHTML = '';
      viewButtons.innerHTML = '';

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'btn btn-secondary';
      closeBtn.textContent = 'Закрыть';
      closeBtn.addEventListener('click', () => {
        selectedPerson = null;
        renderPeople();
        renderViewPanel();
      });

      viewButtons.appendChild(closeBtn);
      return;
    }

    // Сохраняем состояние чекбоксов при SSE-обновлениях
    if (!window.seenBundlesForSelectedPerson) {
      window.seenBundlesForSelectedPerson = new Set();
    }
    // Если у пользователя появились новые связки, добавляем их в seen и сразу помечаем
    personBundles.forEach(b => {
      if (!window.seenBundlesForSelectedPerson.has(b.bundleId)) {
        window.seenBundlesForSelectedPerson.add(b.bundleId);
        selectedReturnBundleIds.add(b.bundleId);
      }
    });
    // Очищаем удаленные связки
    const currentBundleIds = new Set(personBundles.map(b => b.bundleId));
    for (const id of window.seenBundlesForSelectedPerson) {
      if (!currentBundleIds.has(id)) {
        window.seenBundlesForSelectedPerson.delete(id);
        selectedReturnBundleIds.delete(id);
      }
    }

    // Проверяем, может ли текущий пользователь возвращать ключи
    const canReturn = isAdmin() || (currentUser && selectedPerson === currentUser.name);

    const countWord = pluralBundleRu(personBundles.length, 'связка', 'связки', 'связок');
    if (canReturn) {
      viewKeysInfo.textContent = `Всего: ${personBundles.length} ${countWord}. Выбери, какие вернуть:`;
    } else {
      viewKeysInfo.textContent = `Всего: ${personBundles.length} ${countWord}`;
    }

    viewBundles.innerHTML = '';
    
    // Отображаем ключи сотрудника
    personBundles.forEach((bundle) => {
      const item = document.createElement('div');
      item.className = 'view-bundle-item';
      
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = bundle.bundleId;
      checkbox.checked = selectedReturnBundleIds.has(bundle.bundleId);
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) {
          selectedReturnBundleIds.add(bundle.bundleId);
        } else {
          selectedReturnBundleIds.delete(bundle.bundleId);
        }
      });
      
      const label = document.createElement('label');
      label.className = 'view-bundle-label';
      label.innerHTML = `<span class="bundle-item__zone">${escapeHtml(bundle.zoneName)}</span> <span class="bundle-item__sep">·</span> <span class="bundle-item__tkd">${escapeHtml(bundle.tkdRange)}</span>`;
      
      const timeInfo = document.createElement('span');
      timeInfo.className = 'view-bundle-time';
      timeInfo.textContent = `Взято: ${formatTime(bundle.takenAt)}`;

      const rightCol = document.createElement('div');
      rightCol.className = 'view-bundle-right';
      rightCol.appendChild(timeInfo);
      rightCol.appendChild(createBundleCommentEditor(bundle.bundleId, bundle.comment || '', { showCancel: false }));

      if (canReturn) {
        item.appendChild(checkbox);
      }
      item.appendChild(label);
      item.appendChild(rightCol);
      
      viewBundles.appendChild(item);
    });
    
    // Кнопки действий
    viewButtons.innerHTML = '';
    
    const returnBtn = document.createElement('button');
    returnBtn.type = 'button';
    returnBtn.className = 'btn btn-return';
    returnBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg><span>Вернуть</span>';
    returnBtn.addEventListener('click', async () => {
      const bundleIds = Array.from(selectedReturnBundleIds);
      if (!bundleIds.length) {
        showToast('Выбери связки для возврата', 'info');
        return;
      }
      await returnKeys(bundleIds);
      selectedPerson = null;
      renderPeople();
      renderViewPanel();
    });
    
    const returnAllBtn = document.createElement('button');
    
    const transferBtn = document.createElement('button');
    transferBtn.type = 'button';
    transferBtn.className = 'btn btn-return';
    
    transferBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg><span>Передать</span>';
    transferBtn.addEventListener('click', () => {
      openTransferModalForPerson(selectedPerson, Array.from(selectedReturnBundleIds));
    });

    returnAllBtn.type = 'button';
    returnAllBtn.className = 'btn btn-return';
    returnAllBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg><span>Вернуть все</span>';
    returnAllBtn.addEventListener('click', async () => {
      const bundleIds = personBundles.map(b => b.bundleId);
      if (!bundleIds.length) {
        showCustomAlert('У этого человека нет ключей');
        return;
      }
      const bundleWord = (n) => {
        const m10 = n % 10;
        const m100 = n % 100;
        if (m10 === 1 && m100 !== 11) return 'связку';
        if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'связки';
        return 'связок';
      };
      if (await showCustomConfirm(`Ты уверен, что хочешь вернуть все ${bundleIds.length} ${bundleWord(bundleIds.length)}?`)) {
        await returnKeys(bundleIds);
        selectedPerson = null;
        renderPeople();
        renderViewPanel();
      }
    });

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn-danger';
    closeBtn.textContent = 'Закрыть';
    closeBtn.addEventListener('click', () => {
      selectedPerson = null;
      renderPeople();
      renderViewPanel();
    });
    
    if (canReturn) {
      viewButtons.appendChild(returnBtn);
      viewButtons.appendChild(returnAllBtn);
      viewButtons.appendChild(transferBtn);
    }
    viewButtons.appendChild(closeBtn);
  }

  function isOverdue(takenAt) {
    const now = Date.now();
    const diffDays = Math.floor((now - takenAt) / (1000 * 60 * 60 * 24));
    return diffDays >= 2;
  }

  function getDaysOverdue(takenAt) {
    const now = Date.now();
    return Math.floor((now - takenAt) / (1000 * 60 * 60 * 24));
  }

  function renderOverdueNotification() {
    const notification = document.getElementById('overdue-notification');
    const countEl = document.getElementById('overdue-count');
    const listEl = document.getElementById('overdue-list');
    if (!notification || !countEl || !listEl) return;

    const overdueItems = [];
    for (const [bundleId, data] of Object.entries(state)) {
      if (data && data.takenAt && isOverdue(data.takenAt)) {
        const days = getDaysOverdue(data.takenAt);
        overdueItems.push({ bundleId, personName: data.personName, days });
      }
    }

    if (overdueItems.length === 0 || currentActivity !== 'keys') {
      notification.style.display = 'none';
      return;
    }

    notification.style.display = 'block';
    countEl.textContent = overdueItems.length;
    listEl.innerHTML = '';
    overdueItems.forEach((item) => {
      const tkd = item.bundleId.split('_').slice(2).join('_');
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'overdue-item-chip';
      chip.title = `Открыть ключи: ${item.personName}`;
      chip.innerHTML = `<span class="overdue-item-chip__tkd">${escapeHtml(tkd)}</span><span class="overdue-item-chip__meta">${escapeHtml(item.personName)} · ${item.days} дн.</span>`;
      chip.addEventListener('click', () => {
        selectedPerson = item.personName;
        renderPeople();
        renderViewPanel();
        if (viewPanel) {
          viewPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
      listEl.appendChild(chip);
    });
   }

   function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function cleanupSelectedBundles() {
    let changed = false;
    selectedBundleIds.forEach(id => {
      if (state[id] && state[id].personName) {
        selectedBundleIds.delete(id);
        changed = true;
      }
    });
    if (changed) updateSelectedBundlesDisplay();
  }

  function render() {
    cleanupSelectedBundles();
    renderZoneSelect();
    renderBundleSelect();
    updateSelectedBundlesDisplay();
    renderPeople();
    if (selectedPerson) renderViewPanel();
    renderOverdueNotification();
    renderMyKeysBar();
    updateHistoryPersonFilter();
    renderHistory();
    renderAccessAdminLog();
    syncAccessTkdBundlePills();
    
    // Show/hide people section based on whether any keys are taken and activity
    const hasTakenKeys = Object.keys(state).some(key => state[key] && state[key].personName);
    if (peopleSection) {
      peopleSection.style.display = (currentActivity === 'keys' && hasTakenKeys) ? 'block' : 'none';
    }
  }

  function updateHistoryPersonFilter() {
    if (!historyPersonFilter) return;
    const currentValue = historyFilterPerson || historyPersonFilter.value;
    historyPersonFilter.innerHTML = '<option value="">Все сотрудники</option>';
    // Union of all known employees and people appearing in loaded history
    const namesSet = new Set();
    if (Array.isArray(people)) {
      people.forEach(p => { if (p && p.name) namesSet.add(p.name); });
    }
    history.forEach(h => {
      if (h && h.personName) {
        const baseName = h.personName.replace(/\s*\([^)]*\)\s*$/, '').trim();
        if (baseName) namesSet.add(baseName);
      }
    });
    const uniquePeople = [...namesSet].sort((a, b) => a.localeCompare(b, 'ru'));
    uniquePeople.forEach(person => {
      const opt = document.createElement('option');
      opt.value = person;
      opt.textContent = person;
      historyPersonFilter.appendChild(opt);
    });
    // Restore selection if still valid
    if (currentValue && uniquePeople.includes(currentValue)) {
      historyPersonFilter.value = currentValue;
    }
  }

    if (addressSearch) {
     addressSearch.addEventListener('input', () => {
       addressSearchQuery = addressSearch.value;
       if (addressSearchQuery.trim()) {
         renderAddressSearchResults();
       } else {
         if (addressSearchResults) addressSearchResults.style.display = 'none';
       }
     });

     addressSearch.addEventListener('keydown', (e) => {
       if (e.key === 'Escape') {
         addressSearch.value = '';
         addressSearchQuery = '';
         if (addressSearchResults) addressSearchResults.style.display = 'none';
       }
     });
   }

   if (bundleSearch) {
    bundleSearch.addEventListener('input', () => {
      bundleSearchQuery = bundleSearch.value;
      renderBundleSelect();
    });
    bundleSearch.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        bundleSearch.value = '';
        bundleSearchQuery = '';
        renderBundleSelect();
      }
    });
  }

  // Access address search handlers
  const accessAddressSearch = document.getElementById('access-address-search');
  const accessAddressSearchResults = document.getElementById('access-address-search-results');

  function resizeAccessSearchInput() {}

// Filter addresses/TKD by search query for access section
  // Использует window.FuzzySearch (см. js/zone-access/search.js) для нечёткого поиска
  // с допуском опечаток, нормализацией адресных сокращений и переключения раскладки.
  function filterAccessAddressesBySearch() {
    const results = [];
    const rawQuery = accessAddressSearchQuery.trim();
    if (!rawQuery) return results;

    const qLower = rawQuery.toLowerCase();
    const qCompact = qLower.replace(/\s+/g, '');
    const isTkdQuery = /^\d+[_-]\d*$/.test(qCompact);
    const normQuery = normalizeCyrillicForKeys(rawQuery);
    const queryTokens = normQuery.split(/\s+/).filter(Boolean);
    const fuzzy = window.FuzzySearch;

    Object.keys(zoneAccessData).forEach((zoneNum) => {
      const addresses = zoneAccessData[zoneNum] || [];
      addresses.forEach((addr, addressIdx) => {
        const fullAddress = String(addr.address || '').trim();
        const accessItems = getAddressAccessItems(addr);
        const codeStr = accessItems.join(' · ');
        const tkdEntries = Array.isArray(addr.tkdEntries) ? addr.tkdEntries : [];

        let score = -1;
        let matchType = 'address';

        if (!isTkdQuery) {
          if (fuzzy && typeof fuzzy.matchScore === 'function') {
            const fs = fuzzy.matchScore(rawQuery, fullAddress);
            if (fs >= 0) score = fs;
          }
          if (score < 0 && fullAddress) {
            const addrTokens = normalizeCyrillicForKeys(fullAddress).split(/\s+/).filter(Boolean);
            if (queryTokens.length && queryTokens.every((qt) => addressTokenMatches(qt, addrTokens))) {
              score = fullAddress.toLowerCase().includes(qLower) ? 1 : 5;
            }
          }
        }

        if (score < 0 && tkdEntries.length) {
          const tkdHit = tkdEntries.some((entry) => {
            const tkdVal = String((entry && entry.tkd) || '').toLowerCase().replace(/\s+/g, '');
            return tkdVal && (tkdVal.includes(qCompact) || tkdVal.replace(/[_-]/g, '').includes(qCompact.replace(/[_-]/g, '')));
          });
          if (tkdHit) {
            score = 2;
            matchType = 'tkd';
          }
        }

        if (score < 0 && accessItems.length) {
          const qDigits = qLower.replace(/\D/g, '');
          const accessHit = accessItems.some((itemText) => {
            const low = itemText.toLowerCase();
            if (low.includes(qLower)) return true;
            if (qDigits.length >= 4 && low.replace(/\D/g, '').includes(qDigits)) return true;
            if (normQuery.length >= 2 && normalizeCyrillicForKeys(itemText).includes(normQuery)) return true;
            return false;
          });
          if (accessHit) {
            score = 8;
            matchType = 'code';
          }
        }

        if (score < 0) return;

        results.push({
          zoneNum,
          zoneName: getZoneDisplayName(zoneNum),
          address: fullAddress,
          addressIdx,
          code: codeStr,
          tkdEntries,
          matchType,
          score,
        });
      });
    });

    results.sort((a, b) => (a.score || 0) - (b.score || 0));
    return results;
  }

  // Render access address/TKD search results
  function renderAccessAddressSearchResults() {
    if (!accessAddressSearchResults) return;

    const list = filterAccessAddressesBySearch();
    accessAddressSearchResults.innerHTML = '';

    if (!list.length) {
      accessAddressSearchResults.innerHTML = '<p class="search-no-results">Ничего не найдено</p>';
      accessAddressSearchResults.style.display = '';
      return;
    }

    list.forEach((item) => {
      const zoneNum = item.zoneNum;
      const formattedAddr = formatAddress(item.address);
      const tkds = (item.tkdEntries || []).map((e) => String((e && e.tkd) || '').trim()).filter(Boolean);
      const visibleTkds = tkds.slice(0, 4);
      const extraTkds = tkds.length > 4 ? tkds.length - 4 : 0;

      const el = document.createElement('div');
      el.className = 'access-search-item';
      el.setAttribute('role', 'button');
      el.tabIndex = 0;

      const tkdPillsHtml = visibleTkds.map((t) => `<span class="access-search-item__tkd">${escapeHtml(t)}</span>`).join('')
        + (extraTkds > 0 ? `<span class="access-search-item__tkd">+${extraTkds}</span>` : '');
      const codeHtml = item.code
        ? `<span class="access-search-item__code"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg><span>${escapeHtml(item.code)}</span></span>`
        : '';

      el.innerHTML = `
        <div class="access-search-item__top">
          <div class="access-search-item__left">
            <span class="access-search-item__pin"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></span>
            <span class="access-search-item__street">${escapeHtml(formattedAddr)}</span>
          </div>
          <div class="access-search-item__right">
            <span class="access-search-item__zone">Зона ${escapeHtml(zoneNum)}</span>
            <button type="button" class="access-search-item__map" title="Открыть на карте" aria-label="Открыть на карте"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg></button>
          </div>
        </div>
        ${(codeHtml || tkdPillsHtml) ? `<div class="access-search-item__meta">${codeHtml}${tkdPillsHtml}</div>` : ''}
      `;

      const mapBtn = el.querySelector('.access-search-item__map');
      if (mapBtn) {
        mapBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (formattedAddr) openAddressMap(formattedAddr);
        });
      }

      const openTargetAddress = () => {
        currentZoneNum = parseInt(zoneNum, 10);
        showZoneAccessView();
        requestAnimationFrame(() => {
          const targetCard = document.querySelector(`#zone-addresses .address-card[data-idx="${item.addressIdx}"]`);
          if (targetCard) {
            targetCard.classList.add('expanded');
            targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      };

      el.addEventListener('click', openTargetAddress);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openTargetAddress();
        }
      });

      accessAddressSearchResults.appendChild(el);
    });

    accessAddressSearchResults.style.display = '';
  }

  if (accessAddressSearch) {
    resizeAccessSearchInput();

    accessAddressSearch.addEventListener('input', () => {
      resizeAccessSearchInput();
      accessAddressSearchQuery = accessAddressSearch.value;
      if (accessAddressSearchQuery.trim()) {
        renderAccessAddressSearchResults();
      } else {
        if (accessAddressSearchResults) accessAddressSearchResults.style.display = 'none';
      }
    });

    accessAddressSearch.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        accessAddressSearch.value = '';
        accessAddressSearchQuery = '';
        resizeAccessSearchInput();
        if (accessAddressSearchResults) accessAddressSearchResults.style.display = 'none';
      }
    });
  }

// Modal for adding address to any zone
const addAddressModal = document.getElementById('add-address-modal');
const btnAddAddressAllZones = document.getElementById('btn-add-address-all-zones');
const btnExportZoneAccess = document.getElementById('btn-export-zone-access');
const toggleAccessAdminLogBtn = document.getElementById('toggle-access-admin-log');
const closeAddAddressModal = document.getElementById('close-add-address-modal');
const modalAddZone = document.getElementById('modal-add-zone');
const modalAddCancel = document.getElementById('modal-add-cancel');
const modalAddConfirm = document.getElementById('modal-add-confirm');

// Voice input for address modal and edit form
const voiceInputBtnModal = document.getElementById('voice-input-btn');
const modalAddAddress = document.getElementById('modal-add-address');
const modalAddCode = document.getElementById('modal-add-code');

const voiceInputBtnEdit = document.getElementById('voice-input-edit-address');
const voiceInputBtnZoneForm = document.getElementById('voice-input-zone-form');
const editFormAddress = document.getElementById('access-form-address');
const editFormCode = document.getElementById('access-form-code');

if (window.VoiceInput && typeof window.VoiceInput.attach === 'function') {
    const aiVoiceParser = typeof window.VoiceInput.createAiParser === 'function'
      ? window.VoiceInput.createAiParser({
          endpoint: '/api/voice/parse',
          getAuthToken: () => (window.api && window.api.token ? window.api.token : ''),
        })
      : null;

    const baseVoiceOptions = {
      lang: 'uk-UA',
      fallbackLang: 'ru-RU',
      aiParse: aiVoiceParser,
      aiMode: 'prefer',
      aiConfidenceThreshold: 55,
      showToast,
    };

    if (voiceInputBtnModal) {
      window.VoiceInput.attach(voiceInputBtnModal, {
        ...baseVoiceOptions,
        fields: {
          address: modalAddAddress,
          code: modalAddCode,
        },
        isActive: () => {
          if (!addAddressModal) return false;
          const display = addAddressModal.style.display;
          return display === '' || display === 'block' || display === 'flex';
        },
        getZoneNum: () => document.getElementById('modal-add-zone')?.value || '',
      });
    }

    const editVoiceOptions = {
      ...baseVoiceOptions,
      fields: {
        address: editFormAddress,
        code: editFormCode,
      },
      isActive: () => {
        const editForm = document.getElementById('zone-edit-form');
        if (!editForm) return false;
        const display = editForm.style.display;
        return display === '' || display === 'block' || display === 'flex';
      },
      getZoneNum: () => currentZoneNum ? String(currentZoneNum) : '',
    };

    if (voiceInputBtnEdit) {
      window.VoiceInput.attach(voiceInputBtnEdit, editVoiceOptions);
    }
    if (voiceInputBtnZoneForm) {
      window.VoiceInput.attach(voiceInputBtnZoneForm, editVoiceOptions);
    }
} else {
    if (voiceInputBtnModal) voiceInputBtnModal.style.display = 'none';
    if (voiceInputBtnEdit) voiceInputBtnEdit.style.display = 'none';
    if (voiceInputBtnZoneForm) voiceInputBtnZoneForm.style.display = 'none';
}

  // Initialize modal zone select
  populateModalZoneSelect();

  const modalAddTkdContainer = document.getElementById('modal-add-tkd-container');
  const btnModalAddTkdRow = document.getElementById('btn-modal-add-tkd-row');
  if (btnModalAddTkdRow && modalAddTkdContainer) {
    btnModalAddTkdRow.addEventListener('click', (e) => {
      e.stopPropagation();
      const isFirst = modalAddTkdContainer.querySelectorAll('.tkd-form-row').length === 0;
      modalAddTkdContainer.appendChild(createTkdFormRowEl({}, isFirst));
    });
  }

  if (btnAddAddressAllZones) {
    btnAddAddressAllZones.addEventListener('click', () => {
      if (modalAddZone) modalAddZone.value = '1';
      if (modalAddAddress) modalAddAddress.value = '';
      if (modalAddCode) modalAddCode.value = '';
      if (modalAddTkdContainer) modalAddTkdContainer.innerHTML = '';
      addAddressModal.style.display = 'flex';
    });
  }

  const btnAddAddressInZone = document.getElementById('btn-add-address-in-zone');
  if (btnAddAddressInZone) {
    btnAddAddressInZone.addEventListener('click', () => {
      showZoneAccessEdit(true, -1);
    });
  }

  if (toggleAccessAdminLogBtn) {
    toggleAccessAdminLogBtn.addEventListener('click', () => {
      renderAccessAdminLog();
      updateAccessAdminLogVisibility();
    });
  }

  if (btnExportZoneAccess) {
    btnExportZoneAccess.addEventListener('click', () => {
      exportZoneAccessData();
    });
  }

  if (modalAddZone) {
    modalAddZone.addEventListener('input', () => {
      modalAddZone.value = modalAddZone.value.replace(/\D/g, '');
    });
  }

  if (closeAddAddressModal) {
    closeAddAddressModal.addEventListener('click', () => {
      addAddressModal.style.display = 'none';
    });
  }

  if (modalAddCancel) {
    modalAddCancel.addEventListener('click', () => {
      addAddressModal.style.display = 'none';
    });
  }

  if (modalAddConfirm) {
    modalAddConfirm.addEventListener('click', () => {
      const zoneNum = modalAddZone.value.trim();
      const address = modalAddAddress.value.trim();
      const code = modalAddCode.value.trim();

      if (!zoneNum || !/^\d+$/.test(zoneNum)) {
        showToast('Выбери зону', 'info');
        return;
      }

      if (!address) {
        showToast('Введи адрес', 'info');
        return;
      }

      let tkdEntries = [];
      if (modalAddTkdContainer && modalAddTkdContainer.querySelectorAll('.tkd-form-row').length > 0) {
        const tkdFormCheck = validateTkdForm(modalAddTkdContainer);
        if (!tkdFormCheck.valid) {
          showCustomAlert(tkdFormCheck.errors.join('\n'));
          return;
        }
        tkdEntries = collectTkdEntriesFromForm(modalAddTkdContainer);
        if (tkdEntries.length > 0) {
          const dupErrors = validateTkdEntries(tkdEntries, zoneNum, -1);
          if (dupErrors.length > 0) {
            showCustomAlert(dupErrors.join('\n'));
            return;
          }
        }
      }

      // Add address to zone
      if (!zoneAccessData[zoneNum]) {
        zoneAccessData[zoneNum] = [];
      }

      zoneAccessData[zoneNum].push({
        address: address,
        code: code || '',
        tkdEntries,
        audit: stampAddressAudit(null, { isNew: true })
      });

      saveZoneAccessData();
      showToast(`Адрес "${address}" добавлен в Зону ${zoneNum}`, 'success');
      addAddressModal.style.display = 'none';
    });
  }

  // Close modal on background click
  if (addAddressModal) {
    addAddressModal.addEventListener('click', (e) => {
      if (e.target === addAddressModal) {
        addAddressModal.style.display = 'none';
      }
    });
  }

  if (zoneSelect) {
    zoneSelect.addEventListener('change', () => {
      if (bundleSearch) {
        bundleSearch.value = '';
        bundleSearchQuery = '';
      }
      renderBundleSelect();
    });
  }

  btnTake.addEventListener('click', () => {
    const bundleIds = getSelectedBundleIds();
    const name = String(currentUser && currentUser.name ? currentUser.name : '').trim();
    if (!name) {
      showCustomAlert(isAdmin() ? 'Выбери сотрудника из списка.' : 'Не удалось определить авторизованного пользователя.');
      return;
    }
    if (!bundleIds.length) {
      showToast('Выбери хотя бы одну связку', 'info');
      return;
    }
    takeKeys(bundleIds, name);
    if (document.activeElement) document.activeElement.blur();
    if (isAdmin()) {
      personName.value = '';
    }
  });

  // Quick bundle select removed from UI.

  // User Profile modal handlers
  if (btnUserProfileMenu && userProfileModal) {
    const modalBtnSwitch = document.getElementById('modal-btn-switch-profile');
    if (modalBtnSwitch) {
      modalBtnSwitch.addEventListener('click', () => {
        userProfileModal.style.display = 'none';
        logout();
      });
    }
    btnUserProfileMenu.addEventListener('click', () => {
      userProfileModal.style.display = 'flex';
    });
    if (closeUserProfileModal) {
      closeUserProfileModal.addEventListener('click', () => {
        userProfileModal.style.display = 'none';
      });
    }
    userProfileModal.addEventListener('click', (e) => {
      if (e.target === userProfileModal) {
        userProfileModal.style.display = 'none';
      }
    });
  }

  // People modal handlers
  if (btnManagePeople && peopleModal) {
    btnManagePeople.addEventListener('click', () => {
      renderPeopleManageList();
      peopleModal.style.display = 'flex';
    });
    closePeopleModal.addEventListener('click', () => {
      peopleModal.style.display = 'none';
    });
    peopleModal.addEventListener('click', (e) => {
      if (e.target === peopleModal) {
        peopleModal.style.display = 'none';
      }
    });
    if (btnAddPerson && newPersonName) {
      btnAddPerson.addEventListener('click', async () => {
        console.log('Add person button clicked');
        console.log('Elements found:', {
          btnAddPerson: !!btnAddPerson,
          newPersonName: !!newPersonName,
          newPersonPhone: !!newPersonPhone,
          newPersonPassword: !!newPersonPassword,
          newPersonRole: !!newPersonRole
        });
        
        if (!isAdmin()) {
          showCustomAlert('Только администратор может добавлять сотрудников');
          return;
        }
        const name = newPersonName.value.trim();
        // Phone is optional - get value if field exists
        const phone = newPersonPhone ? newPersonPhone.value.trim() : '';
        // Password is required
        const password = newPersonPassword ? newPersonPassword.value.trim() : '';
        // Role selection (ADMIN or USER)
        const role = newPersonRole ? newPersonRole.value : 'USER';
        const isAdminValue = role === 'ADMIN';
        
        console.log('Form data:', { name, phone, password, isAdminValue });
        
        if (!name) {
          showCustomAlert('Введи ФИО сотрудника');
          return;
        }
        
        const duplicatePerson = Array.isArray(people)
          ? people.find((person) => normalizePersonNameForCompare(person.name) === normalizePersonNameForCompare(name))
          : null;

        if (duplicatePerson) {
          showValidationErrors([
            `Сотрудник "${name}" уже есть в списке. Нельзя добавить второго сотрудника с таким же именем.`
          ], {
            title: 'Предупреждение',
            variant: 'warning'
          });
          return;
        }

        if (!password || password.length < 4) {
          showCustomAlert('Введи пароль (минимум 4 символа)');
          return;
        }
        
        try {
          console.log('Attempting to add person:', { name, phone, isAdminValue, password });
          await addPerson(name, phone, isAdminValue, password);
          // Clear form fields & collapse add form
          newPersonName.value = '';
          if (newPersonPhone) newPersonPhone.value = '';
          if (newPersonPassword) newPersonPassword.value = '';
          if (newPersonRole) newPersonRole.value = 'USER';
          syncRoleSegmented('new-person-role-segmented', 'USER');
          const addFormEl = document.getElementById('add-person-form');
          const toggleAddBtn = document.getElementById('btn-toggle-add-person');
          if (addFormEl) addFormEl.style.display = 'none';
          if (toggleAddBtn) toggleAddBtn.classList.remove('active');
        } catch (error) {
          console.error('Error adding person:', error);
          showCustomAlert('Ошибка при добавлении сотрудника: ' + error.message);
        }
      });
      newPersonName.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') btnAddPerson.click();
      });
    }
  }

  // History modal open/close handlers
  function closeHistoryModal() {
    if (historySection) historySection.style.display = 'none';
    if (toggleHistoryBtn) toggleHistoryBtn.classList.remove('active');
  }

  if (toggleHistoryBtn && historySection) {
    toggleHistoryBtn.addEventListener('click', () => {
      if (historySection.style.display === 'none' || !historySection.style.display) {
        historySection.style.display = 'flex';
        toggleHistoryBtn.classList.add('active');
        loadHistory({ append: false });
      } else {
        closeHistoryModal();
      }
    });
  }

  // History close button & backdrop click
  if (toggleHistoryHideBtn && historySection) {
    toggleHistoryHideBtn.addEventListener('click', closeHistoryModal);
  }
  if (historySection) {
    historySection.addEventListener('click', (e) => {
      if (e.target === historySection) {
        closeHistoryModal();
      }
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && historySection && historySection.style.display === 'flex') {
      closeHistoryModal();
    }
  });

  // Person select handler — only update admin mode, don't affect view panel
  if (personName) {
    personName.addEventListener('change', () => {
      updateAdminMode();
    });
  }

  // Login modal handlers
  const loginModal = document.getElementById('login-modal');
  const closeLoginModal = document.getElementById('close-login-modal');
  const btnDoLogin = document.getElementById('btn-do-login');
  const loginName = document.getElementById('login-name');

  if (btnLogin && loginModal) {
    btnLogin.addEventListener('click', () => {
      loginModal.style.display = 'flex';
    });
  }

  if (closeLoginModal && loginModal) {
    closeLoginModal.addEventListener('click', () => {
      loginModal.style.display = 'none';
    });
    loginModal.addEventListener('click', (e) => {
      if (e.target === loginModal) {
        loginModal.style.display = 'none';
      }
    });
  }

  const loginPassword = document.getElementById('login-password');
  
  if (btnDoLogin && loginName && loginPassword) {
    btnDoLogin.addEventListener('click', async () => {
      const name = loginName.value;
      const password = loginPassword.value;
      if (!name || !name.trim()) {
        showCustomAlert('Введи имя пользователя');
        return;
      }
      if (!password) {
        showCustomAlert('Введи пароль');
        return;
      }
      const success = await login(name.trim(), password);
      if (success) {
        loginModal.style.display = 'none';
        loginName.value = '';
        loginPassword.value = '';
      }
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      logout();
    });
  }

  // Switch profile button - logout and show login screen
  const btnSwitchProfile = document.getElementById('btn-switch-profile');
  if (btnSwitchProfile) {
    btnSwitchProfile.addEventListener('click', () => {
      if (peopleModal) peopleModal.style.display = 'none';
      logout();
    });
  }

  const headerBtnSwitchProfile = document.getElementById('header-btn-switch-profile');
  if (headerBtnSwitchProfile) {
    headerBtnSwitchProfile.addEventListener('click', () => {
      logout();
    });
  }

  // History person filter handler (queries full DB on server)
  if (historyPersonFilter) {
    historyPersonFilter.addEventListener('change', () => {
      historyFilterPerson = historyPersonFilter.value;
      loadHistory({ append: false });
    });
  }
  
  // History bundle filter handler (debounced server search across full DB)
  const historyBundleFilter = document.getElementById('history-bundle-filter');
  let historySearchDebounce = null;
  if (historyBundleFilter) {
    historyBundleFilter.addEventListener('input', () => {
      historyFilterBundle = historyBundleFilter.value.trim();
      if (historySearchDebounce) clearTimeout(historySearchDebounce);
      historySearchDebounce = setTimeout(() => {
        loadHistory({ append: false });
      }, 250);
    });
  }

  // Инициализация
  const accessSection = document.getElementById('access-section');
  const searchSection = document.querySelector('.search-section');
  const actionsSection = document.querySelector('.actions-section');
  const historySectionEl = document.getElementById('history-section');
  const peopleSection = document.getElementById('people-section');
  const zoneAccessModal = document.getElementById('zone-access-modal');
  
  // Ensure modal is hidden initially
  if (zoneAccessModal) zoneAccessModal.style.display = 'none';
  
  // Set initial view - always start with keys activity (default)
  // Hide access section initially
  if (accessSection) accessSection.style.display = 'none';
  
  // Keys sections should be visible
  if (searchSection) searchSection.style.display = 'block';
  if (actionsSection) actionsSection.style.display = 'block';

  // Load zone access data from localStorage
  // Transfer modal handlers (inside IIFE so takeKey/returnKey/selectedPerson are in scope)
  const transferModalEl = document.getElementById('transfer-modal');
  const closeTransferModalEl = document.getElementById('close-transfer-modal');
  const transferPersonSelectEl = document.getElementById('transfer-person-select');
  const transferCancelBtnEl = document.getElementById('transfer-cancel-btn');
  const transferConfirmBtnEl = document.getElementById('transfer-confirm-btn');

  if (closeTransferModalEl && transferModalEl) {
    closeTransferModalEl.addEventListener('click', () => { transferModalEl.style.display = 'none'; });
  }
  if (transferCancelBtnEl && transferModalEl) {
    transferCancelBtnEl.addEventListener('click', () => { transferModalEl.style.display = 'none'; });
  }
  if (transferModalEl) {
    transferModalEl.addEventListener('click', (e) => {
      if (e.target === transferModalEl) transferModalEl.style.display = 'none';
    });
  }
  if (transferConfirmBtnEl && transferModalEl && transferPersonSelectEl) {
    transferConfirmBtnEl.addEventListener('click', async () => {
      const targetName = transferPersonSelectEl.value;
      if (!targetName) {
        showCustomAlert('Выбери сотрудника');
        return;
      }
      const bundlesListEl = document.getElementById('transfer-bundles-list');
      const bundleIds = bundlesListEl
        ? Array.from(bundlesListEl.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value)
        : (window.currentTransferBundleIds || []);
      if (!bundleIds.length) {
        showCustomAlert('Выбери хотя бы одну связку для передачи');
        return;
      }

      transferModalEl.style.display = 'none';

      try {
        const res = await fetch(API_BASE + '/api/transfer', {
          method: 'POST',
          headers: buildAuthJsonHeaders(),
          body: JSON.stringify({ bundleIds, targetPersonName: targetName }),
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || 'Не удалось передать связки');
        }
        showToast(`Передано → ${targetName} (${bundleIds.length})`, 'success');
      } catch (e) {
        console.error('Ошибка передачи связок', e);
        showCustomAlert(e.message || 'Не удалось передать связки');
      }

      selectedPerson = null;
      selectedReturnBundleIds.clear();
      await load();
      renderPeople();
      renderViewPanel();
    });
  }

  // Clear (×) buttons for search inputs
  function attachClearButton(inputEl, onClear) {
    if (!inputEl || inputEl.dataset.hasClearBtn) return;
    inputEl.dataset.hasClearBtn = '1';

    let container = inputEl.parentElement;
    if (!container.classList.contains('search-input-wrapper')) {
      const wrap = document.createElement('div');
      wrap.className = 'search-input-wrapper search-input-wrapper--inline';
      inputEl.parentNode.insertBefore(wrap, inputEl);
      wrap.appendChild(inputEl);
      container = wrap;
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'search-clear-btn';
    btn.setAttribute('aria-label', 'Очистить');
    btn.textContent = '×';
    btn.style.display = inputEl.value ? 'flex' : 'none';
    container.appendChild(btn);

    const sync = () => {
      btn.style.display = inputEl.value ? 'flex' : 'none';
    };
    inputEl.addEventListener('input', sync);
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      inputEl.value = '';
      sync();
      if (typeof onClear === 'function') onClear();
      inputEl.focus();
    });
  }

  var bundleFilterMode = 'all';

  function syncFilterChipActiveState() {
    ['bundle-filter-chips', 'bundle-modal-filter-chips'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.querySelectorAll('.filter-chip[data-filter]').forEach((c) => {
        c.classList.toggle('active', (c.dataset.filter || 'all') === bundleFilterMode);
      });
    });
  }

  ['bundle-filter-chips', 'bundle-modal-filter-chips'].forEach((id) => {
    const chipsEl = document.getElementById(id);
    if (!chipsEl) return;
    chipsEl.querySelectorAll('.filter-chip[data-filter]').forEach((chip) => {
      chip.addEventListener('click', () => {
        bundleFilterMode = chip.dataset.filter || 'all';
        syncFilterChipActiveState();
        renderBundleSelect();
      });
    });
  });

  const bundleCatalogModal = document.getElementById('bundle-catalog-modal');
  const bundleModalSearch = document.getElementById('bundle-modal-search');
  const closeBundleCatalogBtn = document.getElementById('close-bundle-catalog');
  const bundleModalCloseBtn = document.getElementById('bundle-modal-close-btn');
  const bundleModalTakeBtn = document.getElementById('bundle-modal-take');
  const bundleModalResetBtn = document.getElementById('bundle-modal-reset');
  const expandBundleListBtn = document.getElementById('btn-expand-bundle-list');

  function openBundleCatalogModal() {
    if (!bundleCatalogModal) return;
    if (bundleModalSearch) {
      bundleModalSearch.value = bundleSearchQuery || '';
      bundleModalSearch.dispatchEvent(new Event('input', { bubbles: true }));
    }
    syncFilterChipActiveState();
    bundleCatalogModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    renderBundleSelect();
    updateBundleCatalogFooter();
  }

  function closeBundleCatalogModal() {
    if (!bundleCatalogModal) return;
    bundleCatalogModal.style.display = 'none';
    document.body.style.overflow = '';
  }

  if (expandBundleListBtn) {
    expandBundleListBtn.addEventListener('click', openBundleCatalogModal);
  }
  if (closeBundleCatalogBtn) {
    closeBundleCatalogBtn.addEventListener('click', closeBundleCatalogModal);
  }
  if (bundleModalCloseBtn) {
    bundleModalCloseBtn.addEventListener('click', closeBundleCatalogModal);
  }
  if (bundleCatalogModal) {
    bundleCatalogModal.addEventListener('click', (e) => {
      if (e.target === bundleCatalogModal) closeBundleCatalogModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bundleCatalogModal && bundleCatalogModal.style.display !== 'none') {
      closeBundleCatalogModal();
    }
  });
  if (bundleModalSearch) {
    bundleModalSearch.addEventListener('input', () => {
      const val = bundleModalSearch.value;
      if (bundleSearch && bundleSearch.value !== val) {
        bundleSearch.value = val;
        bundleSearch.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        bundleSearchQuery = val.trim();
        renderBundleSelect();
      }
    });
    attachClearButton(bundleModalSearch, () => {
      bundleSearchQuery = '';
      if (bundleSearch) {
        bundleSearch.value = '';
        bundleSearch.dispatchEvent(new Event('input', { bubbles: true }));
      }
      renderBundleSelect();
    });
  }
  if (bundleModalResetBtn) {
    bundleModalResetBtn.addEventListener('click', () => {
      selectedBundleIds.clear();
      renderBundleSelect();
      updateSelectedBundlesDisplay();
    });
  }
  if (bundleModalTakeBtn) {
    bundleModalTakeBtn.addEventListener('click', () => {
      if (!selectedBundleIds.size) return;
      closeBundleCatalogModal();
      if (btnTake) btnTake.click();
    });
  }

  // Live Access <-> Keys pill click handler (take / return / call without collapsing card)
  document.addEventListener('click', async (e) => {
    const pill = e.target.closest('.tkd-bundle-pill');
    if (!pill) return;
    e.stopPropagation();

    const action = pill.dataset.bundleAction;
    const bundleId = pill.dataset.bundleId;
    if (!action || !bundleId) return;

    e.preventDefault();
    if (!currentUser || !currentUser.name) {
      showCustomAlert('Сначала войди в систему');
      return;
    }

    if (pill.disabled) return;
    pill.disabled = true;
    pill.style.opacity = '0.65';

    try {
      if (action === 'take') {
        await takeKeys([bundleId], currentUser.name);
      } else if (action === 'return') {
        await returnKeys([bundleId]);
      }
    } finally {
      syncAccessTkdBundlePills();
    }
  });

  // People management modal toolbar: search, collapsible add form, role toggle, password generator
  const peopleManageSearchInput = document.getElementById('people-manage-search');
  if (peopleManageSearchInput) {
    peopleManageSearchInput.addEventListener('input', () => {
      peopleManageSearchQuery = peopleManageSearchInput.value.trim();
      renderPeopleManageList();
    });
    attachClearButton(peopleManageSearchInput, () => {
      peopleManageSearchQuery = '';
      renderPeopleManageList();
    });
  }

  const btnToggleAddPerson = document.getElementById('btn-toggle-add-person');
  const addPersonFormEl = document.getElementById('add-person-form');
  if (btnToggleAddPerson && addPersonFormEl) {
    btnToggleAddPerson.addEventListener('click', () => {
      const isOpen = addPersonFormEl.style.display !== 'none';
      addPersonFormEl.style.display = isOpen ? 'none' : '';
      btnToggleAddPerson.classList.toggle('active', !isOpen);
      if (!isOpen && newPersonName) {
        newPersonName.focus();
      }
    });
  }

  const newPersonRoleSeg = document.getElementById('new-person-role-segmented');
  if (newPersonRoleSeg) {
    newPersonRoleSeg.querySelectorAll('.role-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const role = btn.dataset.role || 'USER';
        if (newPersonRole) newPersonRole.value = role;
        syncRoleSegmented('new-person-role-segmented', role);
      });
    });
  }

  const btnGenNewPassword = document.getElementById('btn-gen-new-password');
  if (btnGenNewPassword && newPersonPassword) {
    btnGenNewPassword.addEventListener('click', () => {
      newPersonPassword.value = generateSimplePassword();
      newPersonPassword.focus();
    });
  }

  const historyActionChipsEl = document.getElementById('history-action-chips');
  if (historyActionChipsEl) {
    historyActionChipsEl.querySelectorAll('.filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        historyFilterAction = chip.dataset.action || 'all';
        historyActionChipsEl.querySelectorAll('.filter-chip').forEach((c) => {
          c.classList.toggle('active', c === chip);
        });
        renderHistory();
      });
    });
  }

  attachClearButton(addressSearch, () => {
    addressSearchQuery = '';
    if (addressSearchResults) addressSearchResults.style.display = 'none';
  });
  attachClearButton(accessAddressSearch, () => {
    accessAddressSearchQuery = '';
    if (accessAddressSearchResults) accessAddressSearchResults.style.display = 'none';
  });
  attachClearButton(bundleSearch, () => {
    bundleSearchQuery = '';
    renderBundleSelect();
  });
  attachClearButton(historyBundleFilter, () => {
    historyFilterBundle = '';
    loadHistory({ append: false });
  });

  loadZoneAccessData();
  updateZoneButtonCounts();

  function renderMyKeysBar() {
    const bar = document.getElementById('my-keys-bar');
    const textEl = document.getElementById('my-keys-bar-text');
    if (!bar || !textEl) return;
    if (currentActivity !== 'keys' || !currentUser || !currentUser.name) {
      bar.style.display = 'none';
      return;
    }
    const count = getHeldBundlesCount(currentUser.name);
    if (count <= 0) {
      bar.style.display = 'none';
      return;
    }
    textEl.textContent = `У тебя ${count} ${pluralBundleRu(count, 'связка', 'связки', 'связок')}`;
    bar.style.display = 'flex';
  }

  const myKeysBarBtn = document.getElementById('my-keys-bar');
  if (myKeysBarBtn) {
    myKeysBarBtn.addEventListener('click', openMyKeysCard);
  }

  // Close open person key card (#view-panel) when clicking outside on empty space
  document.addEventListener('click', (e) => {
    if (!selectedPerson || !viewPanel || viewPanel.style.display === 'none') return;
    const target = e.target;
    // Ignore if target was detached during re-render (e.g., clicking a person chip rebuilds #people-list)
    if (!target || !document.body.contains(target)) return;
    // Ignore if any modal overlay is currently open
    const anyModalOpen = Array.from(document.querySelectorAll('.modal-overlay')).some(
      (m) => m.style.display && m.style.display !== 'none'
    );
    if (anyModalOpen) return;

    if (
      target.closest('#view-panel') ||
      target.closest('#people-list') ||
      target.closest('#my-keys-bar') ||
      target.closest('#overdue-notification') ||
      target.closest('.bundle-item--taken') ||
      target.closest('.toast-container')
    ) {
      return;
    }

    selectedPerson = null;
    renderPeople();
    renderViewPanel();
  });

  function openMyKeysCard() {
    if (!currentUser || !currentUser.name) return;
    selectedPerson = currentUser.name;
    renderPeople();
    renderViewPanel();
    if (viewPanel && viewPanel.style.display !== 'none') {
      viewPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  // Try auto-login with persistent token first, then load
  tryAutoLogin().then(async (autoLoggedIn) => {
    if (autoLoggedIn) {
      console.log('Auto-login successful');
    }
    await load();
    render();

    // If opened from push notification (/?mykeys=1), jump straight to user's keys
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('mykeys') === '1' && currentUser && currentUser.name) {
        openMyKeysCard();
        params.delete('mykeys');
        const cleanUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : '');
        window.history.replaceState({}, '', cleanUrl);
      }
    } catch (e) {}

    // --- Smart AI Voice Assistant for Keys Tab ---
    const voicePanel = document.getElementById('voice-assistant-panel');
    const voiceMicButtons = [
      document.getElementById('btn-bundle-voice'),
      document.getElementById('btn-bundle-modal-voice'),
    ].filter(Boolean);

    let activeVoiceRecognition = null;
    let voiceIsListening = false;

    const setVoiceButtonsState = (mode) => {
      voiceMicButtons.forEach((btn) => {
        btn.classList.toggle('is-listening', mode === 'listening');
        btn.classList.toggle('is-loading', mode === 'loading');
      });
    };

    const closeVoicePanel = () => {
      if (!voicePanel) return;
      voicePanel.style.display = 'none';
      voicePanel.innerHTML = '';
    };

    const formatVoiceBundleLabel = (bundleId) => {
      const m = String(bundleId || '').match(/^zone_(\d+)_(.+)$/i);
      return m ? `Зона ${m[1]} · ${m[2]}` : String(bundleId || '');
    };

    const findPersonTelHref = (name) => {
      const person = people.find((p) => p.name === name);
      if (!person || !person.phone) return null;
      const cleaned = String(person.phone).replace(/[^\d+]/g, '');
      return { phone: person.phone, href: `tel:${cleaned || person.phone}` };
    };

    const openHolderCardByName = (holderName) => {
      if (!holderName) return;
      selectedPerson = holderName;
      renderPeople();
      renderViewPanel();
      if (viewPanel) {
        viewPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    };

    const setSearchFilterForVoice = (queryText) => {
      bundleSearchQuery = String(queryText || '').trim();
      if (bundleSearch) {
        bundleSearch.value = bundleSearchQuery;
        bundleSearch.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (bundleModalSearch) {
        bundleModalSearch.value = bundleSearchQuery;
        bundleModalSearch.dispatchEvent(new Event('input', { bubbles: true }));
      }
      renderBundleSelect();
    };

    const renderListeningVoicePanel = (interimText) => {
      if (!voicePanel) return;
      voicePanel.style.display = 'block';
      voicePanel.innerHTML = `
        <div class="voice-action-card voice-action-card--listening">
          <div class="voice-action-card__head">
            <span class="voice-action-card__badge"><span class="voice-dot-live"></span>Слушаю команду...</span>
            <span class="voice-action-card__warn-actions">
              <button type="button" class="voice-mini-link" id="voice-type-fallback-btn">Текстом</button>
              <button type="button" class="voice-action-card__close" id="voice-stop-btn" title="Остановить">&times;</button>
            </span>
          </div>
          <div class="voice-action-card__quote">${interimText ? `«${escapeHtml(interimText)}»` : 'Скажи, например: «Возьми 1_101», «Майдану 8» или «Передай 1_121 Богдану»'}</div>
        </div>
      `;
      const typeBtn = document.getElementById('voice-type-fallback-btn');
      if (typeBtn) {
        typeBtn.addEventListener('click', () => {
          if (activeVoiceRecognition) {
            try { activeVoiceRecognition.abort ? activeVoiceRecognition.abort() : activeVoiceRecognition.stop(); } catch (_) {}
          }
          voiceIsListening = false;
          setVoiceButtonsState('idle');
          closeVoicePanel();
          fallbackTextVoicePrompt();
        });
      }
      const stopBtn = document.getElementById('voice-stop-btn');
      if (stopBtn) {
        stopBtn.addEventListener('click', () => {
          if (activeVoiceRecognition) {
            try { activeVoiceRecognition.stop(); } catch (_) {}
          }
          voiceIsListening = false;
          setVoiceButtonsState('idle');
          closeVoicePanel();
        });
      }
    };

    const applyVoiceCommandResult = async (result) => {
      if (!result) return;
      closeBundleCatalogModal();

      const intent = result.intent || 'search';
      const matchedIds = Array.isArray(result.bundleIds) ? result.bundleIds : [];
      const currentName = String(currentUser && currentUser.name ? currentUser.name : '').trim();

      if (intent === 'search') {
        const q = result.searchQuery || (matchedIds.length === 1 ? matchedIds[0].replace(/^zone_/, '') : result.transcript);
        setSearchFilterForVoice(q);
        closeVoicePanel();
        showToast(result.explanation || `Поиск: ${q}`, 'info');
        return;
      }

      if (intent === 'find_holder') {
        const takenHolders = [];
        const freeOnes = [];
        matchedIds.forEach((id) => {
          const st = state[id];
          if (st && st.personName) {
            takenHolders.push({ bundleId: id, holder: st.personName });
          } else {
            freeOnes.push(id);
          }
        });

        if (takenHolders.length) {
          openHolderCardByName(takenHolders[0].holder);
          closeVoicePanel();
          showToast(`${formatVoiceBundleLabel(takenHolders[0].bundleId)} → у ${takenHolders[0].holder}`, 'info');
          return;
        }
        if (result.targetPersonName) {
          openHolderCardByName(result.targetPersonName);
          closeVoicePanel();
          return;
        }
        if (freeOnes.length) {
          setSearchFilterForVoice(result.searchQuery || freeOnes[0].replace(/^zone_/, ''));
          closeVoicePanel();
          showToast(`${formatVoiceBundleLabel(freeOnes[0])} — свободна`, 'success');
          return;
        }
        showToast('Связка или сотрудник не найдены', 'info');
        closeVoicePanel();
        return;
      }

      if (intent === 'transfer') {
        const ownBundles = getAllBundles().filter((b) => state[b.bundleId] && state[b.bundleId].personName === currentName);
        if (!ownBundles.length) {
          showToast('У тебя сейчас нет связок для передачи', 'info');
          closeVoicePanel();
          return;
        }
        const matchedSet = new Set(matchedIds);
        const prechecked = matchedIds.length
          ? ownBundles.filter((b) => matchedSet.has(b.bundleId)).map((b) => b.bundleId)
          : ownBundles.map((b) => b.bundleId);

        if (matchedIds.length && !prechecked.length) {
          showToast('Указанные связки сейчас не у тебя', 'info');
          closeVoicePanel();
          return;
        }
        closeVoicePanel();
        openTransferModalForPerson(currentName, prechecked, result.targetPersonName || '');
        return;
      }

      if (intent === 'return' || intent === 'return_all') {
        const ownBundles = getAllBundles().filter((b) => state[b.bundleId] && state[b.bundleId].personName === currentName);
        const matchedSet = new Set(matchedIds);
        let toReturn = intent === 'return_all'
          ? ownBundles.map((b) => b.bundleId)
          : ownBundles.filter((b) => matchedSet.has(b.bundleId)).map((b) => b.bundleId);

        if (!toReturn.length && isAdmin() && matchedIds.length) {
          toReturn = matchedIds.filter((id) => state[id] && state[id].personName);
        }

        if (!toReturn.length) {
          showToast(intent === 'return_all' ? 'У тебя сейчас нет связок на руках' : 'Указанные связки не числятся за тобой', 'info');
          closeVoicePanel();
          return;
        }

        if (!voicePanel) return;
        const pillsHtml = toReturn.map((id) => `<span class="voice-bundle-pill">${escapeHtml(formatVoiceBundleLabel(id))}</span>`).join('');
        voicePanel.style.display = 'block';
        voicePanel.innerHTML = `
          <div class="voice-action-card">
            <div class="voice-action-card__head">
              <span class="voice-action-card__badge">Вернуть связки (${toReturn.length})</span>
              <button type="button" class="voice-action-card__close" id="voice-cancel-btn" aria-label="Отмена">&times;</button>
            </div>
            <div class="voice-action-card__quote">«${escapeHtml(result.transcript)}»</div>
            <div class="voice-action-card__bundles">${pillsHtml}</div>
            <div class="voice-action-card__actions">
              <button type="button" class="btn btn-take" id="voice-confirm-return">Вернуть (${toReturn.length})</button>
              <button type="button" class="btn btn-ghost-action" id="voice-dismiss-btn">Отмена</button>
            </div>
          </div>
        `;
        document.getElementById('voice-confirm-return')?.addEventListener('click', async () => {
          closeVoicePanel();
          await returnKeys(toReturn);
          renderPeople();
          renderViewPanel();
        });
        document.getElementById('voice-cancel-btn')?.addEventListener('click', closeVoicePanel);
        document.getElementById('voice-dismiss-btn')?.addEventListener('click', closeVoicePanel);
        return;
      }

      // intent === 'take'
      const freeToTake = [];
      const alreadyTaken = [];
      matchedIds.forEach((id) => {
        const st = state[id];
        if (st && st.personName) {
          alreadyTaken.push({ bundleId: id, holder: st.personName });
        } else {
          freeToTake.push(id);
        }
      });

      if (!matchedIds.length) {
        if (result.searchQuery) setSearchFilterForVoice(result.searchQuery);
        showToast('Не удалось точно определить связку — проверь поиск', 'info');
        closeVoicePanel();
        return;
      }

      freeToTake.forEach((id) => selectedBundleIds.add(id));
      if (result.searchQuery) {
        setSearchFilterForVoice(result.searchQuery);
      } else {
        renderBundleSelect();
      }
      updateSelectedBundlesDisplay();

      if (!voicePanel) return;
      const freePills = freeToTake.map((id) => `<span class="voice-bundle-pill">${escapeHtml(formatVoiceBundleLabel(id))}</span>`).join('');
      const takenWarns = alreadyTaken.map((item) => {
        const tel = findPersonTelHref(item.holder);
        const callHtml = tel ? `<a class="voice-mini-link" href="${escapeHtml(tel.href)}">Позвонить</a>` : '';
        return `
          <div class="voice-action-card__warn">
            <span>${escapeHtml(formatVoiceBundleLabel(item.bundleId))} уже у: <strong>${escapeHtml(item.holder)}</strong></span>
            <span class="voice-action-card__warn-actions">
              ${callHtml}
              <button type="button" class="voice-mini-link voice-open-holder-btn" data-holder="${escapeHtml(item.holder)}">Открыть</button>
            </span>
          </div>
        `;
      }).join('');

      voicePanel.style.display = 'block';
      voicePanel.innerHTML = `
        <div class="voice-action-card">
          <div class="voice-action-card__head">
            <span class="voice-action-card__badge">${freeToTake.length ? `Взять связки (${freeToTake.length})` : 'Связки уже заняты'}</span>
            <button type="button" class="voice-action-card__close" id="voice-cancel-btn" aria-label="Закрыть">&times;</button>
          </div>
          <div class="voice-action-card__quote">«${escapeHtml(result.transcript)}»</div>
          ${freePills ? `<div class="voice-action-card__bundles">${freePills}</div>` : ''}
          ${takenWarns}
          <div class="voice-action-card__actions">
            ${freeToTake.length ? `<button type="button" class="btn btn-take" id="voice-confirm-take">Взять (${freeToTake.length})</button>` : ''}
            <button type="button" class="btn btn-ghost-action" id="voice-dismiss-btn">${freeToTake.length ? 'Отмена' : 'Понятно'}</button>
          </div>
        </div>
      `;

      voicePanel.querySelectorAll('.voice-open-holder-btn').forEach((btn) => {
        btn.addEventListener('click', () => openHolderCardByName(btn.dataset.holder));
      });
      document.getElementById('voice-confirm-take')?.addEventListener('click', async () => {
        if (!currentName) {
          showCustomAlert('Не удалось определить авторизованного пользователя.');
          return;
        }
        closeVoicePanel();
        await takeKeys(freeToTake, currentName);
      });
      document.getElementById('voice-cancel-btn')?.addEventListener('click', () => {
        freeToTake.forEach((id) => selectedBundleIds.delete(id));
        renderBundleSelect();
        updateSelectedBundlesDisplay();
        closeVoicePanel();
      });
      document.getElementById('voice-dismiss-btn')?.addEventListener('click', closeVoicePanel);
    };

    const submitVoiceTranscript = async (transcript) => {
      const clean = String(transcript || '').trim();
      if (!clean) {
        closeVoicePanel();
        setVoiceButtonsState('idle');
        return;
      }
      setVoiceButtonsState('loading');
      if (voicePanel) {
        voicePanel.style.display = 'block';
        voicePanel.innerHTML = `
          <div class="voice-action-card">
            <div class="voice-action-card__head">
              <span class="voice-action-card__badge">Распознаю команду...</span>
            </div>
            <div class="voice-action-card__quote">«${escapeHtml(clean)}»</div>
          </div>
        `;
      }

      try {
        const res = await fetch(API_BASE + '/api/voice/keys-parse', {
          method: 'POST',
          headers: buildAuthJsonHeaders(),
          body: JSON.stringify({ transcript: clean }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || 'Не удалось распознать команду');
        }
        setVoiceButtonsState('idle');
        await applyVoiceCommandResult(data);
      } catch (err) {
        console.error('Voice keys-parse error:', err);
        setVoiceButtonsState('idle');
        closeVoicePanel();
        showToast(err.message || 'Ошибка голосового разбора', 'error');
      }
    };

    const fallbackTextVoicePrompt = async () => {
      const typed = await showCustomPrompt({
        title: 'Голосовая команда',
        subtitle: 'Напиши фразу — например: «Возьми первую зону сто один», «Майдану 8» или «Передай 1_121 Богдану»',
        label: 'Команда:',
        placeholder: 'Возьми 1_101 или майдану 8',
      });
      if (typed && typed.trim()) {
        await submitVoiceTranscript(typed.trim());
      }
    };

    const startVoiceKeyCapture = () => {
      if (!authToken) return;
      if (voiceIsListening && activeVoiceRecognition) {
        try { activeVoiceRecognition.stop(); } catch (_) {}
        voiceIsListening = false;
        setVoiceButtonsState('idle');
        closeVoicePanel();
        return;
      }

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        fallbackTextVoicePrompt();
        return;
      }

      closeBundleCatalogModal();
      const recognition = new SpeechRecognition();
      activeVoiceRecognition = recognition;
      voiceIsListening = true;

      const browserLang = String(navigator.language || '').toLowerCase();
      recognition.lang = browserLang.startsWith('uk') ? 'uk-UA' : 'ru-RU';
      recognition.interimResults = true;
      recognition.maxAlternatives = 3;
      recognition.continuous = false;

      let latestTranscript = '';
      let handledFinal = false;

      setVoiceButtonsState('listening');
      renderListeningVoicePanel('');

      recognition.onresult = (event) => {
        let interim = '';
        let finalStr = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalStr += piece + ' ';
          } else {
            interim += piece;
          }
        }
        if (interim) {
          latestTranscript = interim.trim();
          renderListeningVoicePanel(latestTranscript);
        }
        if (finalStr.trim()) {
          handledFinal = true;
          latestTranscript = finalStr.trim();
          voiceIsListening = false;
          setVoiceButtonsState('loading');
          submitVoiceTranscript(latestTranscript);
        }
      };

      recognition.onerror = (event) => {
        voiceIsListening = false;
        setVoiceButtonsState('idle');
        closeVoicePanel();
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed' || event.error === 'audio-capture' || event.error === 'network') {
          fallbackTextVoicePrompt();
        } else if (event.error !== 'aborted') {
          showToast('Речь не распознана — можно ввести текстом', 'info');
          fallbackTextVoicePrompt();
        }
      };

      recognition.onend = () => {
        voiceIsListening = false;
        activeVoiceRecognition = null;
        if (!handledFinal) {
          if (latestTranscript) {
            submitVoiceTranscript(latestTranscript);
          } else {
            setVoiceButtonsState('idle');
            closeVoicePanel();
          }
        }
      };

      try {
        recognition.start();
      } catch (err) {
        voiceIsListening = false;
        setVoiceButtonsState('idle');
        closeVoicePanel();
        fallbackTextVoicePrompt();
      }
    };

    voiceMicButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        startVoiceKeyCapture();
      });
    });

    // Register service worker for push notifications
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((e) => {
        console.error('SW registration error:', e);
      });
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'OPEN_MY_KEYS') {
          openMyKeysCard();
        }
      });
    }
    // Mobile fix: first tap on input inside fixed overlay often doesn't
    // open keyboard. Focus the login field on the very first touch.
    if (loginNameInput) {
      const firstTouch = () => {
        if (loginScreen && loginScreen.style.display !== 'none') {
          loginNameInput.focus();
        }
        document.removeEventListener('touchstart', firstTouch, true);
      };
      document.addEventListener('touchstart', firstTouch, { capture: true, passive: true });
    }
  });
})();






// --- Auto-resize disabled (inputs use full 100% container width) ---
window.autoResizeInput = function() {};

document.addEventListener('input', (e) => {
  if (e.target.matches('#access-form-address, #access-form-code, #modal-add-address, #modal-add-code')) {
    window.autoResizeInput(e.target);
  }
});
// --- End Auto-resize logic ---
