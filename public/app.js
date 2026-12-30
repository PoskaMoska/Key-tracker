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
   let zoneAccessDataVersionSig = 0;
   let lastZoneAccessJsonSig = '';
   let lastRenderedStateSig = '';
   let adminLogDirty = true;
   let bundlesListDirty = false;
   let tkdPillsDirty = false;
   let cachedBundleToAddressesKey = '';
   let cachedBundleToAddressesMap = null;
   let lastKnownZoneAccessVersion = null;
   let lastLocalZoneAccessSaveAt = 0;
   let lastVisibilitySyncAt = 0;
   let lastSwUpdateCheckAt = 0;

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
   let returnToSearchAfterZoneEdit = false;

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
        lastZoneAccessJsonSig = saved;
        zoneAccessDataVersionSig += 1;
      }
    } catch (e) {
      console.error('Error loading zone access data:', e);
    }
  }

  function updateZoneButtonCounts() {
    document.querySelectorAll('.zone-btn[data-zone]').forEach((btn) => {
      const zNum = btn.dataset.zone;
      const count = Array.isArray(zoneAccessData[zNum]) ? zoneAccessData[zNum].filter(hasRecordedAddressAccess).length : 0;
      const countEl = btn.querySelector('.zone-btn__count');
      if (countEl) {
        countEl.textContent = String(count);
      }
      btn.classList.toggle('zone-btn--empty', count === 0);
    });
  }

  async function loadZoneAccessDataFromServer({ silentIfUnchanged = false } = {}) {
    if (!authToken) {
      return false;
    }

    try {
      const response = await fetch(API_BASE + '/api/zone-access/full', {
        headers: { 'Authorization': 'Bearer ' + authToken },
      });

      if (!response.ok) {
        throw new Error('Failed to load zone access data');
      }

      const data = await response.json();
      const nextJson = JSON.stringify(data || {});
      if (silentIfUnchanged && nextJson === lastZoneAccessJsonSig) {
        return false;
      }

      Object.keys(zoneAccessData).forEach((key) => delete zoneAccessData[key]);
      Object.assign(zoneAccessData, data || {});
      lastZoneAccessJsonSig = nextJson;
      zoneAccessDataVersionSig += 1;
      try {
        localStorage.setItem('zoneAccessData', nextJson);
      } catch (_) {}
      updateZoneButtonCounts();
      if (currentActivity === 'keys') {
        renderBundleSelect();
        bundlesListDirty = false;
      } else {
        bundlesListDirty = true;
      }
      if (currentActivity === 'access') {
        renderAccessAdminLog();
        adminLogDirty = false;
      } else {
        adminLogDirty = true;
      }
      if (typeof accessAddressSearchQuery === 'string' && accessAddressSearchQuery.trim()) {
        renderAccessAddressSearchResults();
      }
      const zoneModal = document.getElementById('zone-access-modal');
      const editFormEl = document.getElementById('zone-edit-form');
      if (zoneModal && zoneModal.style.display && zoneModal.style.display !== 'none' && (!editFormEl || editFormEl.style.display === 'none') && currentZoneNum) {
        showZoneAccessView();
      }
      if (selectedPerson) renderViewPanel();
      return true;
    } catch (error) {
      console.error('Error loading zone access data from server:', error);
      return false;
    }
  }

  async function saveZoneAccessData(targetZones = null) {
    zoneAccessDataVersionSig += 1;
    updateZoneButtonCounts();
    try {
      lastZoneAccessJsonSig = JSON.stringify(zoneAccessData);
      localStorage.setItem('zoneAccessData', lastZoneAccessJsonSig);
    } catch (e) {
      console.error('Error saving zone access data:', e);
    }

    if (typeof accessAddressSearchQuery === 'string' && accessAddressSearchQuery.trim()) {
      renderAccessAddressSearchResults();
    }

    if (!authToken) {
      if (currentActivity === 'access') renderAccessAdminLog();
      else adminLogDirty = true;
      return false;
    }

    let payload = zoneAccessData;
    const zoneList = Array.isArray(targetZones) ? targetZones.map((z) => String(z || '').trim()).filter(Boolean) : [];
    if (zoneList.length) {
      const partialZones = {};
      zoneList.forEach((z) => {
        partialZones[z] = Array.isArray(zoneAccessData[z]) ? zoneAccessData[z] : [];
      });
      payload = { partial: true, zones: partialZones };
    }

    lastLocalZoneAccessSaveAt = Date.now();
    try {
      const response = await fetch(API_BASE + '/api/zone-access', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + authToken,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        if (response.status === 403) {
          showToast('Нет прав для изменения доступа (только админ)', 'error');
        } else if (response.status === 401) {
          showToast('Сессия истекла — войди заново', 'error');
        } else {
          showToast(errData.error || 'Не удалось сохранить изменения на сервере', 'error');
        }
        await loadZoneAccessDataFromServer();
        return false;
      }

      const result = await response.json().catch(() => null);
      if (result && result.data && typeof result.data === 'object') {
        Object.keys(zoneAccessData).forEach((key) => delete zoneAccessData[key]);
        Object.assign(zoneAccessData, result.data);
        zoneAccessDataVersionSig += 1;
        try {
          lastZoneAccessJsonSig = JSON.stringify(zoneAccessData);
          localStorage.setItem('zoneAccessData', lastZoneAccessJsonSig);
        } catch (_) {}
        updateZoneButtonCounts();
        if (typeof accessAddressSearchQuery === 'string' && accessAddressSearchQuery.trim()) {
          renderAccessAddressSearchResults();
        }
      }
      if (currentActivity === 'access') {
        renderAccessAdminLog();
        adminLogDirty = false;
      } else {
        adminLogDirty = true;
      }
      return true;
    } catch (error) {
      console.error('Error saving zone access data to server:', error);
      showToast('Ошибка сети: не сохранено на сервере', 'error');
      return false;
    }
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

  function restoreOfflineCachedSnapshot() {
    try {
      const cachedUser = JSON.parse(localStorage.getItem('keyTrackerCachedUser') || 'null');
      const cachedSnap = JSON.parse(localStorage.getItem('keyTrackerCachedSnapshot') || 'null');
      if (cachedUser && cachedUser.name) {
        currentUser = cachedUser;
        updateUI();
      }
      if (!zones.length && cachedSnap && Array.isArray(cachedSnap.zones) && cachedSnap.zones.length) {
        zones = cachedSnap.zones;
        state = cachedSnap.state || {};
        people = Array.isArray(cachedSnap.people) ? cachedSnap.people : [];
        lastRenderedStateSig = JSON.stringify({ zones, state });
        render();
        renderPeopleSelect();
      }
      return Boolean(currentUser && currentUser.name);
    } catch (_) {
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
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem('persistentToken');
        return false;
      }
      if (!res.ok) {
        // Temporary 5xx / deploy restart: keep persistentToken and render cached offline state
        return restoreOfflineCachedSnapshot();
      }
      const data = await res.json();
      authToken = data.token;
      currentUser = data.user;
      if (window.api) window.api.token = data.token;
      try {
        localStorage.setItem('keyTrackerCachedUser', JSON.stringify(currentUser));
      } catch (_) {}
      updateUI();
      initPushNotifications();
      return true;
    } catch (e) {
      console.warn('Auto-login offline/network fallback:', e);
      // Network error / offline: keep persistentToken and render cached offline state
      return restoreOfflineCachedSnapshot();
    }
  }

  function logout() {
    authToken = null;
    currentUser = null;
    if (window.api) window.api.token = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('persistentToken');
    localStorage.removeItem('keyTrackerCachedUser');
    localStorage.removeItem('keyTrackerCachedSnapshot');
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
        syncBundleListMaxHeight();
        if (bundlesListDirty && typeof renderBundleSelect === 'function') {
          bundlesListDirty = false;
          renderBundleSelect();
        }
        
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
        syncBundleListMaxHeight();
        if (adminLogDirty && typeof renderAccessAdminLog === 'function') {
          adminLogDirty = false;
          renderAccessAdminLog();
        }
        if (tkdPillsDirty && typeof syncAccessTkdBundlePills === 'function') {
          tkdPillsDirty = false;
          syncAccessTkdBundlePills();
        }
        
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
      showZoneAccessView('access');
    });
  });

  // Функция для форматирования адреса с запятой между улицей и номером дома
  function formatAddress(address) {
    if (!address) return '';
    
    // Ищем паттерн: название улицы (буквы) followed by номер дома (цифры)
    // Например: "Парковая 107" -> "Парковая, 107"
    const match = String(address).match(/^(.+?)\s+(\d+.*)$/);
    if (match) {
      const street = match[1].replace(/,+\s*$/, '').trim();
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

  // === Глобальный справочник ТКД города (599 домов / 975 ТКД из tkd-houses.json) ===
  let cityTkdHouses = [];
  let cityTkdByCanonKey = new Map();
  let cityTkdLoadPromise = null;

  function buildAddressCanonKey(rawAddr) {
    const p = parseAddressForSort(rawAddr);
    if (!p || !p.streetCanon) return '';
    return `${p.streetCanon}::${Number.isFinite(p.num) ? p.num : 'x'}::${p.sub || 0}::${p.suffix || ''}`;
  }

  function loadCityTkdDirectory() {
    if (cityTkdLoadPromise) return cityTkdLoadPromise;
    cityTkdLoadPromise = fetch('/js/tkd-houses.json')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        cityTkdHouses = Array.isArray(data) ? data : [];
        const map = new Map();
        cityTkdHouses.forEach((h) => {
          const key = buildAddressCanonKey(h && h.address);
          if (key && !map.has(key)) {
            map.set(key, h);
          }
        });
        cityTkdByCanonKey = map;
        cachedBundleToAddressesKey = '';
        // Обновим результаты поиска и ключницу, когда подгрузился полный справочник города
        if (typeof accessAddressSearchQuery === 'string' && accessAddressSearchQuery.trim()) {
          try { renderAccessAddressSearchResults(); } catch (_) {}
        }
        if (currentActivity === 'keys') {
          try { if (typeof renderBundleSelect === 'function') { bundlesListDirty = false; renderBundleSelect(); } } catch (_) {}
        } else {
          bundlesListDirty = true;
        }
        return cityTkdHouses;
      })
      .catch(() => {
        cityTkdHouses = [];
        return cityTkdHouses;
      });
    return cityTkdLoadPromise;
  }

  window.__getCityTkdHouses = () => loadCityTkdDirectory();
  // Загружаем справочник в фоне сразу при открытии сайта (кэшируется в SW для офлайна)
  loadCityTkdDirectory();

  function findCityTkdHousesForAddress(rawAddr) {
    if (!rawAddr || !cityTkdByCanonKey.size) return [];
    const keys = typeof expandAddressCanonKeys === 'function'
      ? expandAddressCanonKeys(rawAddr)
      : [buildAddressCanonKey(rawAddr)].filter(Boolean);
    const hits = [];
    const seen = new Set();
    keys.forEach((k) => {
      const h = cityTkdByCanonKey.get(k);
      if (h && !seen.has(h)) {
        seen.add(h);
        hits.push(h);
      }
    });
    return hits;
  }

  function findCityTkdHouseByAddress(rawAddr) {
    const hits = findCityTkdHousesForAddress(rawAddr);
    return hits.length ? hits[0] : null;
  }

  function parseTkdPlaceInfo(rawPlace) {
    const raw = String(rawPlace || '').trim();
    if (!raw) return { shortPlace: '', upsNote: '', tier: 'roof' };

    let basePart = raw;
    let upsNote = '';
    const commaIdx = raw.indexOf(',');
    if (commaIdx > 0) {
      const head = raw.slice(0, commaIdx).trim();
      const tail = raw.slice(commaIdx + 1).trim();
      if (tail && /(?:дбж|ups|акб|ecoflow|абонент|клієнт|осбб|підключено|встановлено)/i.test(tail)) {
        basePart = head;
        upsNote = tail;
      }
    }

    const prettyBase = basePart
      .replace(/пеедліфт/gi, 'передліфт')
      .replace(/\s*\/\s*/g, ' / ')
      .replace(/^./u, (ch) => ch.toUpperCase());

    const low = prettyBase.toLowerCase();
    let tier = 'roof';
    if (/підвал|подвал|цокол|1\s*(?:поверх|этаж|эт\b)/.test(low)) {
      tier = 'basement';
    } else if (/передліфт|сходов|лестнич|щитов|тамбур|коридор|[2-8]\s*(?:поверх|этаж|эт\b)/.test(low)) {
      tier = 'mid';
    }

    return { shortPlace: prettyBase, upsNote, tier };
  }

  function formatUpsNoteHtml(noteText) {
    const raw = String(noteText || '').trim();
    if (!raw) return '';
    // Подсвечиваем номера телефонов кликабельными tel:-ссылками
    const phoneRe = /(?:\+?38)?\s*\(?0\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}|\b0\d{9}\b|\b380\d{9}\b/g;
    let html = '';
    let lastIdx = 0;
    let m;
    while ((m = phoneRe.exec(raw)) !== null) {
      html += escapeHtml(raw.slice(lastIdx, m.index));
      const matched = m[0];
      const tel = normalizePhoneToTel(matched);
      if (tel) {
        html += `<a class="house-ups-phone" href="tel:${escapeHtml(tel)}" onclick="event.stopPropagation()">${escapeHtml(matched)}</a>`;
      } else {
        html += escapeHtml(matched);
      }
      lastIdx = m.index + matched.length;
    }
    html += escapeHtml(raw.slice(lastIdx));
    return html;
  }

    function getDisplayTkdEntries(addr) {
      const raw = addr && Array.isArray(addr.tkdEntries) ? addr.tkdEntries : [];
      const own = raw.filter((entry) => {
        const entrance = String(entry && entry.entrance || '').trim();
        const tkd = String(entry && entry.tkd || '').trim();
        return !!(entrance || tkd);
      });
      if (own.length) return own;
      const cityMatches = addr && addr.address ? findCityTkdHousesForAddress(addr.address) : [];
      if (cityMatches.length) {
        const merged = [];
        const seenTkd = new Set();
        cityMatches.forEach((h) => {
          (Array.isArray(h.tkdEntries) ? h.tkdEntries : []).forEach((entry) => {
            const entrance = String(entry && entry.entrance || '').trim();
            const tkd = String(entry && entry.tkd || '').trim();
            if (!entrance && !tkd) return;
            const tk = tkd.toLowerCase();
            if (tk && seenTkd.has(tk)) return;
            if (tk) seenTkd.add(tk);
            merged.push(entry);
          });
        });
        return merged;
      }
      return [];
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

     const normalizeForDedup = (str) => String(str || '')
       .toLowerCase()
       .replace(/[^\p{L}\p{N}]+/gu, ' ')
       .replace(/\s+/g, ' ')
       .trim();

     const isNearDuplicateAccess = (candidate, existingList) => {
       const candNorm = normalizeForDedup(candidate);
       if (!candNorm) return true;
       const candTokens = candNorm.split(' ').filter((t) => t.length >= 2);
       return existingList.some((prev) => {
         const prevNorm = normalizeForDedup(prev);
         if (!prevNorm) return false;
         if (prevNorm === candNorm) return true;
         if (prevNorm.includes(candNorm) || candNorm.includes(prevNorm)) return true;
         if (candTokens.length >= 2) {
           const prevSet = new Set(prevNorm.split(' ').filter((t) => t.length >= 2));
           const shared = candTokens.filter((t) => prevSet.has(t)).length;
           if (shared / candTokens.length >= 0.75) return true;
         }
         return false;
       });
     };

     const pushItem = (value) => {
       const text = String(value || '').trim();
       if (!text) return;
       const normalized = text.toLowerCase();
       if (seen.has(normalized)) return;
       if (isNearDuplicateAccess(text, items)) return;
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

   function hasRecordedAddressAccess(addr) {
     return getAddressAccessItems(addr).length > 0;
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
       return `<button type="button" class="tkd-bundle-pill tkd-bundle-pill--free" data-bundle-id="${bundleIdEsc}" data-bundle-label="${escapeHtml(bundleLabel)}" data-bundle-action="take" title="Взять связку ${escapeHtml(bundleLabel)}"><span class="tkd-pill-dot"></span><span>Взять</span></button>`;
     }

     if (currentUser && holder === currentUser.name) {
       return `<button type="button" class="tkd-bundle-pill tkd-bundle-pill--mine" data-bundle-id="${bundleIdEsc}" data-bundle-label="${escapeHtml(bundleLabel)}" data-bundle-action="return" title="Вернуть связку ${escapeHtml(bundleLabel)}"><span class="tkd-pill-dot"></span><span>Вернуть</span></button>`;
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

   function scrollHouseSchemaToFirstTkd(card) {
     if (!card || !card.classList.contains('expanded')) return;
     requestAnimationFrame(() => {
       const wrap = card.querySelector('.house-schema-wrap');
       if (!wrap || wrap.scrollWidth <= wrap.clientWidth + 4) return;
       const activeCol = wrap.querySelector('.house-col--active');
       if (!activeCol) return;
       const targetLeft = Math.max(0, activeCol.offsetLeft - Math.max(12, (wrap.clientWidth - activeCol.offsetWidth) / 2));
       wrap.scrollTo({ left: targetLeft, behavior: 'smooth' });
     });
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

   function buildAddressCardTkdDetails(addr, addressIdx = -1) {
      const entries = getDisplayTkdEntries(addr);
      if (!entries.length) {
        const idxAttr = Number.isInteger(addressIdx) && addressIdx >= 0 ? ` data-edit-idx="${addressIdx}"` : '';
        return `
          <div class="house-schema-wrap">
            <div class="house-schema house-schema--placeholder">
              <div class="house-col house-col--empty">
                <div class="house-col__roof"></div>
                <div class="house-col__eave"></div>
                <div class="house-col__facade">
                  <div class="house-col__windows">
                    <span class="house-win"></span><span class="house-win"></span>
                    <span class="house-win"></span><span class="house-win"></span>
                    <span class="house-win"></span><span class="house-win"></span>
                  </div>
                  <div class="house-col__door-row"><span class="house-col__door"><span class="house-col__door-num">1</span></span></div>
                </div>
                <div class="house-col__footer"><div class="house-col__entr-label">Пд. 1</div><span class="house-col__empty-dash">—</span></div>
              </div>
              <div class="house-col house-col--active house-col--placeholder-center">
                <div class="house-col__roof">
                  <button type="button" class="house-tkd-box house-tkd-box--add"${idxAttr} title="Добавить ТКД для этого адреса">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    <span>Добавить ТКД</span>
                  </button>
                </div>
                <div class="house-col__eave"></div>
                <div class="house-col__facade">
                  <div class="house-col__windows">
                    <span class="house-win"></span><span class="house-win"></span><span class="house-win"></span>
                    <span class="house-win"></span><span class="house-win"></span><span class="house-win"></span>
                    <span class="house-win"></span><span class="house-win"></span><span class="house-win"></span>
                  </div>
                  <div class="house-col__door-row"><span class="house-col__door"><span class="house-col__door-num">2</span></span></div>
                </div>
                <div class="house-col__footer"><div class="house-col__entr-label">ТКД не указаны</div></div>
              </div>
              <div class="house-col house-col--empty">
                <div class="house-col__roof"></div>
                <div class="house-col__eave"></div>
                <div class="house-col__facade">
                  <div class="house-col__windows">
                    <span class="house-win"></span><span class="house-win"></span>
                    <span class="house-win"></span><span class="house-win"></span>
                    <span class="house-win"></span><span class="house-win"></span>
                  </div>
                  <div class="house-col__door-row"><span class="house-col__door"><span class="house-col__door-num">3</span></span></div>
                </div>
                <div class="house-col__footer"><div class="house-col__entr-label">Пд. 3</div><span class="house-col__empty-dash">—</span></div>
              </div>
            </div>
          </div>
        `;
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
        if (col.entries.length > maxRoofCount) maxRoofCount = col.entries.length;
        return col;
      });
      const roofMinHeightPx = maxRoofCount > 1 ? maxRoofCount * 27 + 6 : 30;

      const colsHtml = preparedCols.map((col) => {
        const hasTkd = col.entries.length > 0;

        const uniquePlaces = [];
        const seenPlaceKeys = new Set();
        col.entries.forEach((e) => {
          const parsed = parseTkdPlaceInfo(e.place);
          if (parsed.shortPlace) {
            const pk = parsed.shortPlace.toLowerCase();
            if (!seenPlaceKeys.has(pk)) {
              seenPlaceKeys.add(pk);
              uniquePlaces.push(parsed);
            }
          }
        });

        const placeBadgesHtml = uniquePlaces.map((p) => {
          return `<span class="house-col__place house-col__place--${p.tier}" title="${escapeHtml(p.shortPlace)}">${escapeHtml(p.shortPlace)}</span>`;
        }).join('');

        const footerItems = `
          <div class="house-col__tkd-meta">
            ${placeBadgesHtml}
          </div>
        `;

        return `
          <div class="house-col ${hasTkd ? 'house-col--active' : 'house-col--empty'}">
            <div class="house-col__roof">
              ${hasTkd ? renderTkdBoxes(col.entries) : ''}
            </div>
            <div class="house-col__eave"></div>
            <div class="house-col__facade">
              <div class="house-col__windows">
                <span class="house-win"></span><span class="house-win"></span><span class="house-win"></span>
                <span class="house-win"></span><span class="house-win"></span><span class="house-win"></span>
                <span class="house-win"></span><span class="house-win"></span><span class="house-win"></span>
              </div>
              <div class="house-col__door-row">
                <span class="house-col__door" title="Під'їзд ${escapeHtml(col.label)}">
                  <span class="house-col__door-num">${escapeHtml(col.label)}</span>
                </span>
              </div>
            </div>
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

   function normalizePhoneToTel(rawMatch) {
     const cleaned = String(rawMatch || '').replace(/[^\d+]/g, '');
     const digits = cleaned.replace(/\D/g, '');
     if (digits.length < 9 || digits.length > 13) return '';
     if (cleaned.startsWith('+')) return cleaned;
     if (digits.length === 9) return `+380${digits}`;
     if (digits.length === 10 && digits.startsWith('0')) return `+38${digits}`;
     if (digits.length === 12 && digits.startsWith('380')) return `+${digits}`;
     return digits;
   }

   function extractAllAccessPhones(text) {
     const raw = String(text || '');
     const re = /(?:\+?38\s*)?(?:\(?0?\d{2}\)?[\s-]*\d{3}[\s-]*\d{2}[\s-]*\d{2})|(?:\+\d[\d\s()-]{8,}\d)|(?:\b\d{9,12}\b)/g;
     const found = [];
     const seen = new Set();
     let m;
     while ((m = re.exec(raw)) !== null) {
       const display = m[0].trim();
       const tel = normalizePhoneToTel(display);
       if (tel && !seen.has(tel)) {
         seen.add(tel);
         found.push({ display, tel });
       }
     }
     return found;
   }

   function openPhonePickerModal(rawText, phones) {
     if (!Array.isArray(phones) || !phones.length) return;
     let overlay = document.getElementById('phone-picker-modal');
     if (!overlay) {
       overlay = document.createElement('div');
       overlay.id = 'phone-picker-modal';
       overlay.className = 'modal-overlay';
       overlay.style.display = 'none';
       overlay.style.zIndex = '10050';
       overlay.addEventListener('click', (e) => {
         if (e.target === overlay) overlay.style.display = 'none';
       });
       document.body.appendChild(overlay);
     }
     const phoneSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
     const linksHtml = phones.map((p) => `
       <a class="phone-picker-item" href="tel:${escapeHtml(p.tel)}">
         <span class="phone-picker-item__icon">${phoneSvg}</span>
         <span class="phone-picker-item__num">${escapeHtml(p.display)}</span>
         <span class="phone-picker-item__action">Позвонить</span>
       </a>
     `).join('');

     overlay.innerHTML = `
       <div class="modal modal--small phone-picker-card">
         <div class="modal-header">
           <div class="zone-modal-title">
             <span class="phone-picker-title-icon">${phoneSvg}</span>
             <h3>Выбери номер</h3>
           </div>
           <button type="button" class="modal-close phone-picker-close" aria-label="Закрыть">&times;</button>
         </div>
         <div class="modal-body">
           ${rawText ? `<div class="phone-picker-context">${escapeHtml(rawText)}</div>` : ''}
           <div class="phone-picker-list">${linksHtml}</div>
         </div>
       </div>
     `;
     overlay.querySelector('.phone-picker-close')?.addEventListener('click', () => {
       overlay.style.display = 'none';
     });
     overlay.querySelectorAll('.phone-picker-item').forEach((a) => {
       a.addEventListener('click', () => {
         setTimeout(() => { overlay.style.display = 'none'; }, 150);
       });
     });
     overlay.style.display = 'flex';
   }

   function buildAddressCardAccessHtml(addr) {
     const accessItems = getAddressAccessItems(addr);
     if (!accessItems.length) return '';

     const phoneSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
     const keySvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>';

     return accessItems.map((item) => {
       const phones = extractAllAccessPhones(item);
       if (phones.length === 1) {
         return `
           <a class="address-card__access-item address-card__access-item--phone" href="tel:${escapeHtml(phones[0].tel)}" title="Позвонить: ${escapeHtml(item)}">
             <span class="address-card__access-icon">${phoneSvg}</span>
             <span class="address-card__access-text">${escapeHtml(item)}</span>
           </a>
         `;
       }
       if (phones.length > 1) {
         const safeRawAttr = escapeHtml(item).replace(/"/g, '&quot;');
         return `
           <button type="button" class="address-card__access-item address-card__access-item--phone address-card__access-item--multi-phone" data-raw="${safeRawAttr}" title="Выбрать номер для звонка">
             <span class="address-card__access-icon">${phoneSvg}</span>
             <span class="address-card__access-text">${escapeHtml(item)}</span>
           </button>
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

     if (isNew) {
       return {
         scope: ACCESS_AUDIT_SCOPE,
         createdBy: actor,
         createdAt: now,
         updatedBy: actor,
         updatedAt: now
       };
     }

     if (!normalized.createdAt) {
       return {
         scope: normalized.scope || ACCESS_AUDIT_SCOPE,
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

       const cleanZoneLabel = String(getZoneDisplayName(item.zoneNum) || '')
         .replace(/^[^\p{L}\p{N}]+/u, '')
         .replace(/\s*->\s*/g, ' · ')
         .trim() || `Зона ${item.zoneNum}`;

       return `
         <div class="access-admin-log__row access-admin-log__row--clickable" data-zone="${escapeHtml(item.zoneNum)}" data-address-idx="${item.addressIdx}" role="button" tabindex="0" title="Открыть в ${escapeHtml(cleanZoneLabel)}">
           <div class="access-admin-log__col access-admin-log__col--info">
             <div class="access-admin-log__title-row">
               <span class="access-search-item__zone">${escapeHtml(cleanZoneLabel)}</span>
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
               scrollHouseSchemaToFirstTkd(targetCard);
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

   function createTkdFormRowEl(entry, showLabels = true, defaultZoneNum = '') {
     const row = document.createElement('div');
     row.className = 'tkd-form-row';
     if (showLabels) row.classList.add('tkd-form-row--labeled');
     const en = escapeHtml(String(entry.entrance ?? ''));
     const rawTkd = String(entry.tkd ?? '').trim();
     const initialTkd = rawTkd || (defaultZoneNum ? `${defaultZoneNum}_` : '');
     const tkd = escapeHtml(initialTkd);
     const pl = escapeHtml(String(entry.place ?? ''));
     const tkdPlaceholder = defaultZoneNum ? `${defaultZoneNum}_1031` : '1_1031';
     row.innerHTML = `
       <div class="tkd-form-cell">
         <label class="tkd-form-label">Подъезд</label>
         <input type="text" class="zone-input tkd-form-entrance" placeholder="1" value="${en}" autocomplete="off" />
       </div>
       <div class="tkd-form-cell">
         <label class="tkd-form-label">Номер ТКД</label>
         <input type="text" class="zone-input tkd-form-tkd" placeholder="${escapeHtml(tkdPlaceholder)}" value="${tkd}" autocomplete="off" />
       </div>
       <div class="tkd-form-cell">
         <label class="tkd-form-label">Расположение</label>
         <input type="text" class="zone-input tkd-form-place" placeholder="Техповерх" value="${pl}" autocomplete="off" />
       </div>
       <button type="button" class="btn-tkd-row-remove" title="Убрать строку" aria-label="Убрать строку">&times;</button>
     `;
     const tkdInputEl = row.querySelector('.tkd-form-tkd');
     if (tkdInputEl) {
       tkdInputEl.addEventListener('input', () => {
         if (/_{2,}/.test(tkdInputEl.value)) {
           const pos = tkdInputEl.selectionStart;
           const nextVal = tkdInputEl.value.replace(/_{2,}/g, '_');
           const diff = tkdInputEl.value.length - nextVal.length;
           tkdInputEl.value = nextVal;
           if (typeof pos === 'number') {
             const nextPos = Math.max(0, pos - diff);
             tkdInputEl.setSelectionRange(nextPos, nextPos);
           }
         }
       });
     }
     row.querySelector('.btn-tkd-row-remove').addEventListener('click', (e) => {
       e.stopPropagation();
       const parent = row.parentNode;
       if (!parent) return;
       if (parent.id === 'modal-add-tkd-container' || currentFormMode.addNew || parent.querySelectorAll('.tkd-form-row').length > 1) {
         row.remove();
       } else {
         row.querySelectorAll('input').forEach((inp) => { inp.value = ''; inp.classList.remove('input-error'); });
       }
     });
     return row;
   }

   function extractHouseNumberKey(rawAddr) {
     const s = String(formatAddress(rawAddr) || rawAddr || '').trim();
     const m = s.match(/(?:,\s*|\s+)(?:д\.?|дом|буд\.?)?\s*(\d+[а-яіїєґa-z]?(?:\s*\/\s*\d+[а-яіїєґa-z]?)?)\s*$/i);
     if (!m || !m[1]) return '';
     return transliterateLatinToCyr(m[1].replace(/\s+/g, '').toLowerCase())
       .replace(/[іїйы]/g, 'и')
       .replace(/[єёэ]/g, 'е');
   }

   function stripStreetInitials(streetStr) {
     return String(streetStr || '')
       .replace(/(?:^|\s)[а-яіїєґa-z]\.(?=\s|$|[а-яіїєґa-z])|(?:^|\s)[а-яіїєґa-z](?=\s|$)/gi, ' ')
       .replace(/\s+/g, ' ')
       .trim();
   }

   function areAddressesDuplicate(rawA, rawB) {
     const a = formatAddress(rawA);
     const b = formatAddress(rawB);
     if (!a || !b) return false;
     const normA = normalizeCyrillicForKeys(a);
     const normB = normalizeCyrillicForKeys(b);
     if (!normA || !normB) return false;
     if (normA === normB) return true;

     // Проверяем канонические ключи (учитывает несколько домов через запятую, 36 переименованных улиц, инициалы и сокращения)
     const keysA = expandAddressCanonKeys(a);
     const keysB = expandAddressCanonKeys(b);
     if (keysA.length && keysB.length && keysA.some((k) => keysB.includes(k))) {
       return true;
     }

     const houseA = extractHouseNumberKey(a);
     const houseB = extractHouseNumberKey(b);
     if (!houseA || houseA !== houseB) return false;

     const streetA = stripStreetInitials(extractStreetOnly(a)) || extractStreetOnly(a);
     const streetB = stripStreetInitials(extractStreetOnly(b)) || extractStreetOnly(b);
     if (!streetA || !streetB || streetA.length < 3 || streetB.length < 3) return false;

     const sAB = smartMatchScore(streetA, streetB);
     const sBA = smartMatchScore(streetB, streetA);
     if (sAB >= 0 && sAB <= 8.5 && ((sBA >= 0 && sBA <= 8.5) || sAB <= 1.0)) return true;
     return false;
   }

   function findDuplicateAddress(zoneNum, rawAddress, excludeIdx = -1) {
     const targetZoneStr = String(zoneNum || '').trim();
     const targetList = Array.isArray(zoneAccessData[targetZoneStr]) ? zoneAccessData[targetZoneStr] : [];
     for (let idx = 0; idx < targetList.length; idx++) {
       if (idx === excludeIdx) continue;
       const item = targetList[idx];
       if (item && item.address && areAddressesDuplicate(rawAddress, item.address)) {
         return {
           zoneNum: targetZoneStr,
           addressIdx: idx,
           address: formatAddress(item.address),
           access: getAddressAccessItems(item).join(' · '),
           sameZone: true,
         };
       }
     }

     const allZones = Object.keys(zoneAccessData || {});
     for (const zNum of allZones) {
       if (String(zNum) === targetZoneStr) continue;
       const list = Array.isArray(zoneAccessData[zNum]) ? zoneAccessData[zNum] : [];
       for (let idx = 0; idx < list.length; idx++) {
         const item = list[idx];
         if (item && item.address && areAddressesDuplicate(rawAddress, item.address)) {
           return {
             zoneNum: String(zNum),
             addressIdx: idx,
             address: formatAddress(item.address),
             access: getAddressAccessItems(item).join(' · '),
             sameZone: false,
           };
         }
       }
     }
     return null;
   }

   function renderDuplicateAddressHint(hintEl, dup) {
     if (!hintEl) return;
     if (!dup) {
       hintEl.style.display = 'none';
       hintEl.innerHTML = '';
       return;
     }
     const accessLine = dup.access
       ? `<span class="dup-address-hint__access">${escapeHtml(dup.access)}</span>`
       : '<span class="dup-address-hint__access">Доступ пока не указан</span>';

     hintEl.innerHTML = `
       <div class="dup-address-hint__info">
         <span class="dup-address-hint__title">Уже есть в Зоне ${escapeHtml(dup.zoneNum)}: ${escapeHtml(dup.address)}</span>
         ${accessLine}
       </div>
       <button type="button" class="dup-address-hint__btn">Редактировать →</button>
     `;
     hintEl.style.display = 'flex';

     const editBtn = hintEl.querySelector('.dup-address-hint__btn');
     if (editBtn) {
       editBtn.addEventListener('click', (e) => {
         e.preventDefault();
         e.stopPropagation();
         if (addAddressModal && addAddressModal.style.display !== 'none') {
           addAddressModal.style.display = 'none';
         }
         currentZoneNum = parseInt(dup.zoneNum, 10);
         const zoneModalOverlay = document.getElementById('zone-access-modal');
         if (zoneModalOverlay) zoneModalOverlay.style.display = 'flex';
         showZoneAccessEdit(false, dup.addressIdx);
       });
     }
   }

   function isDuplicateAddressInZone(zoneNum, rawAddress, excludeIdx = -1) {
     return Boolean(findDuplicateAddress(zoneNum, rawAddress, excludeIdx));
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
       const isOnlyZonePrefix = /^\d+_$/.test(tkd);
       const hasTkd = !!tkd && !isOnlyZonePrefix;
       const hasPlace = !!place;
       const rowHasData = hasEntrance || hasTkd || hasPlace;

       // Сброс классов ошибки
       if (entranceInput) entranceInput.classList.remove('input-error');
       if (tkdInput) tkdInput.classList.remove('input-error');
       if (placeInput) placeInput.classList.remove('input-error');

       // Если строка заполнена частично — требовать все три поля
       if (rowHasData && !(hasEntrance && hasTkd && hasPlace)) {
         const missing = [];
         if (!hasEntrance) {
           missing.push('подъезд');
           if (entranceInput) entranceInput.classList.add('input-error');
         }
         if (!hasTkd) {
           missing.push('номер ТКД');
           if (tkdInput) tkdInput.classList.add('input-error');
         }
         if (!hasPlace) {
           missing.push('расположение');
           if (placeInput) placeInput.classList.add('input-error');
         }
         errors.push(`Строка ${rowNum}: укажи ${missing.join(' и ')}`);
       } else if (hasTkd) {
         if (/_{2,}/.test(tkd) || !/^\d+_\d+(?:_\d+|-\d+|\.\.\d+)?$/.test(tkd)) {
           errors.push(`Строка ${rowNum}: неверный формат ТКД «${tkd}» — должно быть одно «_» (например: 11_2021 или 1_1025_1)`);
           if (tkdInput) tkdInput.classList.add('input-error');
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
             existingMap.set(tkd.toLowerCase(), addr.address);
           }
         });
       }
     });

     // Проверяем каждую запись
     tkdEntries.forEach((entry, idx) => {
       const tkd = String(entry.tkd || '').trim();
       if (!tkd) return;
       const tkdKey = tkd.toLowerCase();

       // Проверка префикса зоны
       const expectedPrefix = String(zoneNum) + '_';
       if (!tkd.startsWith(expectedPrefix)) {
         errors.push({
           message: `ТКД "${tkd}" должен начинаться с "${expectedPrefix}" (номер зоны)`,
           type: 'prefix'
         });
       }

       // Дубли в самой форме
       if (seenInForm.has(tkdKey)) {
         errors.push({
           message: `ТКД "${tkd}" дублируется в этом же адресе`,
           type: 'duplicate-form'
         });
       } else {
         seenInForm.add(tkdKey);
       }

       // Дубли в других адресах этой же зоны
       if (existingMap.has(tkdKey)) {
         const existingAddr = existingMap.get(tkdKey);
         errors.push({
           message: `ТКД "${tkd}" уже используется в этой зоне по адресу: ${existingAddr}`,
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
      const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}&travelmode=driving`;

      if (isAndroid) {
        window.location.href = directionsUrl;
        return;
      }

      window.open(directionsUrl, '_blank', 'noopener,noreferrer');
    }

    let currentZoneModalMode = 'access';
    let currentZoneModalFilter = '';
    let lastOpenedZoneForFilter = null;

    function wireZoneModalSearchOnce() {
      const inp = document.getElementById('zone-modal-search');
      const clr = document.getElementById('zone-modal-search-clear');
      if (!inp || inp.dataset.wired) return;
      inp.dataset.wired = '1';
      inp.addEventListener('focus', () => {
        const overlay = document.getElementById('zone-access-modal');
        if (overlay) overlay.classList.add('is-searching-mobile');
      });
      inp.addEventListener('blur', () => {
        const overlay = document.getElementById('zone-access-modal');
        if (overlay) overlay.classList.remove('is-searching-mobile');
      });
      inp.addEventListener('input', () => {
        currentZoneModalFilter = inp.value;
        if (clr) clr.style.display = inp.value.trim() ? 'inline-flex' : 'none';
        showZoneAccessView();
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && inp.value) {
          e.stopPropagation();
          inp.value = '';
          currentZoneModalFilter = '';
          if (clr) clr.style.display = 'none';
          showZoneAccessView();
        }
      });
      if (clr) {
        clr.addEventListener('click', () => {
          inp.value = '';
          currentZoneModalFilter = '';
          clr.style.display = 'none';
          showZoneAccessView();
          inp.focus();
        });
      }
    }

    function copyTextToClipboardWithToast(text) {
      const val = String(text || '').trim();
      if (!val) return;
      const fallbackCopy = () => {
        const ta = document.createElement('textarea');
        ta.value = val;
        ta.style.position = 'fixed';
        ta.style.top = '0';
        ta.style.left = '0';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          showToast(`Скопировано: ${val}`, 'success');
        } catch (_) {
          showToast('Не удалось скопировать', 'info');
        }
        document.body.removeChild(ta);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val)
          .then(() => showToast(`Скопировано: ${val}`, 'success'))
          .catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    }

    function buildInlineEquipmentPillsHtml(tkdEntries, maxPills = 6) {
      const valid = (Array.isArray(tkdEntries) ? tkdEntries : [])
        .filter((e) => e && (String(e.tkd || '').trim() || String(e.entrance || '').trim()))
        .slice()
        .sort((a, b) => {
          const ea = parseInt(String(a.entrance || '').trim(), 10);
          const eb = parseInt(String(b.entrance || '').trim(), 10);
          const na = Number.isFinite(ea) ? ea : 9999;
          const nb = Number.isFinite(eb) ? eb : 9999;
          if (na !== nb) return na - nb;
          return String(a.tkd || '').localeCompare(String(b.tkd || ''), 'uk', { numeric: true });
        });
      if (!valid.length) return '';

      const visible = valid.slice(0, maxPills);
      const extra = valid.length > maxPills ? valid.length - maxPills : 0;

      // Если у всех ТКД дома одно место установки (включая дома с 1 ТКД) — всегда ставим бейдж слева для ровной колонки
      const parsedVisible = visible.map((e) => parseTkdPlaceInfo(e.place));
      const nonEmptyPlaces = parsedVisible.map((p) => p.shortPlace).filter(Boolean);
      const uniquePlaceSet = new Set(nonEmptyPlaces.map((p) => p.toLowerCase()));
      const hasSharedPlace = visible.length >= 1 && nonEmptyPlaces.length === visible.length && uniquePlaceSet.size === 1;
      const sharedInfo = hasSharedPlace ? parsedVisible[0] : null;

      const sharedBadgeHtml = sharedInfo
        ? `<span class="tkd-shared-place tkd-chip-place tkd-chip-place--${sharedInfo.tier}" title="Все ТКД дома: ${escapeHtml(sharedInfo.shortPlace)}">${escapeHtml(sharedInfo.shortPlace)}</span>`
        : '';

      const html = visible.map((entry, i) => {
        const tkdCode = String(entry.tkd || '').trim();
        const entrance = String(entry.entrance || '').trim();
        const parsed = parsedVisible[i];
        const tooltipParts = [tkdCode, entrance ? `Подъезд ${entrance}` : '', parsed.shortPlace, tkdCode ? '(нажми, чтобы скопировать)' : ''].filter(Boolean);
        const copyAttrs = tkdCode ? ` data-copy-tkd="${escapeHtml(tkdCode)}" role="button" tabindex="0"` : '';
        return `<span class="access-search-item__tkd access-search-item__tkd--${parsed.tier}${tkdCode ? ' tkd-chip--copyable' : ''}"${copyAttrs} title="${escapeHtml(tooltipParts.join(' · '))}">` +
          (tkdCode ? `<span class="tkd-chip-code">${escapeHtml(tkdCode)}</span>` : '') +
          (entrance ? `<span class="tkd-chip-entr">пд. ${escapeHtml(entrance)}</span>` : '') +
          (!hasSharedPlace && parsed.shortPlace ? `<span class="tkd-chip-place tkd-chip-place--${parsed.tier}">${escapeHtml(parsed.shortPlace)}</span>` : '') +
          `</span>`;
      }).join('');
      return sharedBadgeHtml + html + (extra > 0 ? `<span class="access-search-item__tkd">+${extra}</span>` : '');
    }

    function showZoneAccessView(forcedMode) {
     const prevMode = currentZoneModalMode;
     if (forcedMode === 'access' || forcedMode === 'tkd') {
       currentZoneModalMode = forcedMode;
     }
     const modeChanged = prevMode !== currentZoneModalMode;
     wireZoneModalSearchOnce();
     const zoneChanged = lastOpenedZoneForFilter !== currentZoneNum;
     if (zoneChanged) {
       lastOpenedZoneForFilter = currentZoneNum;
       currentZoneModalFilter = '';
       const zSearch = document.getElementById('zone-modal-search');
       const zClear = document.getElementById('zone-modal-search-clear');
       if (zSearch) zSearch.value = '';
       if (zClear) zClear.style.display = 'none';
     }
     const addresses = zoneAccessData[currentZoneNum] || [];
     const zoneKey = String(currentZoneNum);

     // Собираем все дома с ТКД в этой зоне (объединяя базу Доступа и справочник города)
     const accessByCanon = new Map();
     const accessTkdCodes = new Set();
     addresses.forEach((addr, idx) => {
       expandAddressCanonKeys(addr && addr.address).forEach((ck) => {
         if (ck && !accessByCanon.has(ck)) accessByCanon.set(ck, { addr, idx });
       });
       getDisplayTkdEntries(addr).forEach((e) => {
         const code = String((e && e.tkd) || '').trim().toLowerCase();
         if (code) accessTkdCodes.add(code);
       });
     });

     const allZoneTkdItems = [];
     const addedTkdCanon = new Set();
     addresses.forEach((addr, idx) => {
       const entries = getDisplayTkdEntries(addr);
       const ck = buildAddressCanonKey(addr && addr.address);
       if (entries.length) {
         if (ck) addedTkdCanon.add(ck);
         allZoneTkdItems.push({ addr, idx, tkdOnlyKey: '', isTkdOnly: false });
       }
     });
     cityTkdHouses.forEach((h) => {
       if (String(h.zone) !== zoneKey) return;
       const ck = buildAddressCanonKey(h.address);
       if (ck && (addedTkdCanon.has(ck) || accessByCanon.has(ck))) return;
       const hEntries = Array.isArray(h.tkdEntries) ? h.tkdEntries : [];
       const overlapsExistingTkd = hEntries.some((e) => {
         const code = String((e && e.tkd) || '').trim().toLowerCase();
         return code && accessTkdCodes.has(code);
       });
       if (overlapsExistingTkd) return;
       if (ck) addedTkdCanon.add(ck);
       hEntries.forEach((e) => {
         const code = String((e && e.tkd) || '').trim().toLowerCase();
         if (code) accessTkdCodes.add(code);
       });
       const displayAddress = resolvePreferredZoneStreetAddress(zoneKey, h.address);
       allZoneTkdItems.push({
         addr: { address: displayAddress, tkdEntries: hEntries },
         idx: -1,
         tkdOnlyKey: ck || `${zoneKey}::${h.address}`,
         isTkdOnly: true,
       });
     });

     const accessOnlyCount = addresses.filter((addr) => hasRecordedAddressAccess(addr)).length;
     const countAccessEl = document.getElementById('zone-mode-count-access');
     const countTkdEl = document.getElementById('zone-mode-count-tkd');
     if (countAccessEl) countAccessEl.textContent = String(accessOnlyCount);
     if (countTkdEl) countTkdEl.textContent = String(allZoneTkdItems.length);

     const modeBarEl = document.getElementById('zone-access-mode-bar');
     if (modeBarEl) {
       modeBarEl.style.display = '';
       modeBarEl.querySelectorAll('.zone-mode-tab').forEach((tab) => {
         const active = tab.dataset.zoneMode === currentZoneModalMode;
         tab.classList.toggle('active', active);
         tab.onclick = () => {
           if (currentZoneModalMode !== tab.dataset.zoneMode) {
             showZoneAccessView(tab.dataset.zoneMode);
           }
         };
       });
     }
    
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
      let itemsToRender = currentZoneModalMode === 'tkd'
        ? allZoneTkdItems.slice().sort((a, b) => compareAddressesSmart(a.addr && a.addr.address, b.addr && b.addr.address))
        : addresses.map((addr, idx) => ({ addr, idx, tkdOnlyKey: '', isTkdOnly: false }))
            .filter(({ addr }) => hasRecordedAddressAccess(addr))
            .sort((a, b) => compareAddressesSmart(a.addr && a.addr.address, b.addr && b.addr.address));

      const zoneFilterQ = String(currentZoneModalFilter || '').trim();
      if (zoneFilterQ) {
        const qLow = zoneFilterQ.toLowerCase();
        const qComp = qLow.replace(/\s+/g, '');
        itemsToRender = itemsToRender.filter(({ addr, isTkdOnly }) => {
          const fullAddr = String((addr && addr.address) || '').trim();
          if (fullAddr && smartMatchScore(zoneFilterQ, fullAddr) >= 0) return true;
          const tkds = getDisplayTkdEntries(addr);
          if (tkds.some((t) => {
            const pl = String((t && t.place) || '').toLowerCase();
            return tkdCodeMatchesQuery(t && t.tkd, qComp) || (pl && pl.includes(qLow));
          })) return true;
          if (!isTkdOnly) {
            const accessItems = getAddressAccessItems(addr);
            if (accessItems.some((txt) => txt.toLowerCase().includes(qLow))) return true;
          }
          return false;
        });
      }

      if (itemsToRender.length === 0) {
        const canQuickAddInZone = Boolean(
          zoneFilterQ
          && currentZoneModalMode === 'access'
          && zoneFilterQ.length >= 3
          && /[a-zа-яёіїєґ]/i.test(zoneFilterQ)
          && !/^\d+[_-]\d*$/.test(zoneFilterQ.replace(/\s+/g, ''))
        );
        const prettyAddrInZone = canQuickAddInZone ? formatAddress(zoneFilterQ) : '';
        const quickAddBtnHtml = canQuickAddInZone
          ? `<button type="button" class="search-quick-add-btn" id="btn-zone-search-quick-add" style="margin-top: 12px;">
               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
               <span>Добавить «${escapeHtml(prettyAddrInZone)}»</span>
             </button>`
          : '';
        addressesEl.innerHTML = `
          <div class="zone-empty">
            <div class="zone-empty-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></div>
            <div class="zone-empty-text">${zoneFilterQ ? 'Ничего не найдено' : 'Пока ничего нет'}</div>
            <div class="zone-empty-hint">${zoneFilterQ ? 'Попробуй другой адрес, номер дома или ТКД' : (currentZoneModalMode === 'tkd' ? 'В этой зоне нет ТКД в справочнике' : 'Нажми «+», чтобы добавить первый адрес')}</div>
            ${quickAddBtnHtml}
          </div>
        `;
        if (canQuickAddInZone) {
          const quickBtn = addressesEl.querySelector('#btn-zone-search-quick-add');
          if (quickBtn) {
            quickBtn.addEventListener('click', () => {
              showZoneAccessEdit(true, -1);
              const addrInp = document.getElementById('access-form-address');
              const codeInp = document.getElementById('access-form-code');
              if (addrInp) addrInp.value = prettyAddrInZone;
              setTimeout(() => { if (codeInp) codeInp.focus(); }, 30);
            });
          }
        }
      } else {
        const pinSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
        const editSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>';
        const deleteSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>';
        const mapSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>';
        const chevronSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
        const plusSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>';
        const keyAccessSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="M21 2l-9.6 9.6"/><path d="M15.5 7.5l3 3L22 7l-3-3"/></svg>';
        const isTkdTab = currentZoneModalMode === 'tkd';

        // Группировка по улицам для длинных списков (>= 6 домов и >= 2 разных улиц)
        const streetGroupCounts = new Map();
        itemsToRender.forEach(({ addr }) => {
          const stKey = parseAddressForSort(addr && addr.address).streetCanon || '';
          if (stKey) streetGroupCounts.set(stKey, (streetGroupCounts.get(stKey) || 0) + 1);
        });
        const useStreetDividers = itemsToRender.length >= 6 && streetGroupCounts.size >= 2;
        let lastStreetKey = null;

        addressesEl.innerHTML = itemsToRender.map(({ addr, idx, tkdOnlyKey, isTkdOnly }, displayPos) => {
          const formattedFull = formatAddress(addr.address);
          let dividerHtml = '';
          if (useStreetDividers) {
            const pSort = parseAddressForSort(addr && addr.address);
            const stKey = pSort.streetCanon || '';
            if (stKey && stKey !== lastStreetKey) {
              lastStreetKey = stKey;
              const prettyStreet = (extractStreetOnly(formattedFull) || formattedFull).replace(/,$/, '').trim();
              const cnt = streetGroupCounts.get(stKey) || 1;
              dividerHtml = `<div class="zone-street-divider"><span class="zone-street-divider__name">${escapeHtml(prettyStreet)}</span><span class="zone-street-divider__count">${cnt}</span></div>`;
            }
          }

          const accessHtml = (isTkdTab || isTkdOnly) ? '' : buildAddressCardAccessHtml(addr);
          const tkdEntries = getDisplayTkdEntries(addr);
          const inlineTkdHtml = isTkdTab ? buildInlineEquipmentPillsHtml(tkdEntries, 8) : '';
          const cardAttr = isTkdOnly
            ? `data-tkd-key="${escapeHtml(tkdOnlyKey)}"`
            : `data-idx="${idx}"`;

          const cardHasAccess = !isTkdOnly && idx >= 0 && hasRecordedAddressAccess(addr);
          let actionsHtml;
          if (isTkdTab) {
            const accessActionBtn = cardHasAccess
              ? `<button type="button" class="address-card__goto-access-btn" data-goto-idx="${idx}" title="Перейти к доступу этого дома" aria-label="Перейти к доступу этого дома">${keyAccessSvg}</button>`
              : '';
            actionsHtml = `
              ${accessActionBtn}
              <button type="button" class="address-card__map-btn-accent" title="Открыть на карте" aria-label="Открыть на карте">${mapSvg}</button>
              <button type="button" class="address-card__expand-btn" title="Схема дома" aria-label="Схема дома">${chevronSvg}</button>
            `;
          } else {
            actionsHtml = `
              <button type="button" class="address-card__edit-btn" data-edit-idx="${idx}" title="Редактировать" aria-label="Редактировать">${editSvg}</button>
              <button type="button" class="address-card__delete-btn" data-delete-idx="${idx}" title="Удалить" aria-label="Удалить">${deleteSvg}</button>
              <button type="button" class="address-card__map-btn-accent" title="Открыть на карте" aria-label="Открыть на карте">${mapSvg}</button>
              <button type="button" class="address-card__expand-btn" data-expand="${idx}" title="Подробнее" aria-label="Подробнее">${chevronSvg}</button>
            `;
          }

          const cardClasses = [
            'address-card',
            isTkdTab ? 'address-card--tkd-view' : '',
            isTkdTab && cardHasAccess ? 'address-card--has-access' : '',
          ].filter(Boolean).join(' ');

          return `${dividerHtml}
          <div class="${cardClasses}" ${cardAttr}>
            <div class="address-card__header">
              <div class="address-card__info">
                <span class="address-card__index">${displayPos + 1}.</span>
                <span class="address-card__pin">${pinSvg}</span>
                <span class="address-card__street">${escapeHtml(formattedFull)}</span>
              </div>
              ${accessHtml ? `<div class="address-card__access">${accessHtml}</div>` : ''}
              ${inlineTkdHtml ? `<div class="address-card__tkd-inline">${inlineTkdHtml}</div>` : ''}
              <div class="address-card__actions">
                ${actionsHtml}
              </div>
             </div>
             <div class="address-card__details">
               ${buildAddressCardTkdDetails(addr, idx)}
             </div>
          </div>
        `;
        }).join('');

        const openSingleAddressAccessModal = (zoneNum, addressIdx) => {
          const list = zoneAccessData[zoneNum] || [];
          const targetAddr = list[addressIdx];
          if (!targetAddr) return;

          let overlay = document.getElementById('single-address-access-modal');
          if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'single-address-access-modal';
            overlay.className = 'modal-overlay';
            overlay.style.display = 'none';
            overlay.style.zIndex = '10020';
            overlay.innerHTML = `
              <div class="modal bundle-houses-modal-card">
                <div class="modal-header">
                  <div class="zone-modal-title">
                    <span class="zone-modal-title__icon">${keyAccessSvg}</span>
                    <h3 id="single-address-access-title">Доступ</h3>
                  </div>
                  <button type="button" class="modal-close zone-modal-close" id="close-single-address-access-modal" aria-label="Закрыть">&times;</button>
                </div>
                <div class="modal-body" id="single-address-access-body"></div>
              </div>
            `;
            document.body.appendChild(overlay);
            const closeFn = () => { overlay.style.display = 'none'; };
            overlay.querySelector('#close-single-address-access-modal')?.addEventListener('click', closeFn);
            overlay.addEventListener('click', (ev) => { if (ev.target === overlay) closeFn(); });
          }

          const titleEl = overlay.querySelector('#single-address-access-title');
          const bodyEl = overlay.querySelector('#single-address-access-body');
          const cleanZoneTitle = String(getZoneDisplayName(zoneNum) || '')
            .replace(/^[^\p{L}\p{N}]+/u, '')
            .replace(/\s*->\s*/g, ' · ')
            .trim() || `Зона ${zoneNum}`;
          if (titleEl) titleEl.textContent = cleanZoneTitle;

          const formattedAddr = formatAddress(targetAddr.address);
          const accessHtml = buildAddressCardAccessHtml(targetAddr);
          const tkdHtml = buildInlineEquipmentPillsHtml(getDisplayTkdEntries(targetAddr), 8);

          bodyEl.innerHTML = '';
          const row = document.createElement('div');
          row.className = 'bundle-house-row';
          row.innerHTML = `
            <div class="bundle-house-row__top">
              <span class="bundle-house-row__street">${pinSvg}<span>${escapeHtml(formattedAddr)}</span></span>
              <div style="display:inline-flex;align-items:center;gap:6px;flex-shrink:0;">
                <button type="button" class="access-search-item__edit" title="Редактировать доступ" aria-label="Редактировать доступ">${editSvg}</button>
                <button type="button" class="access-search-item__map" title="Открыть на карте" aria-label="Открыть на карте">${mapSvg}</button>
              </div>
            </div>
            ${accessHtml ? `<div class="bundle-house-row__meta">${accessHtml}</div>` : '<div class="bundle-house-row__meta"><span style="color:#94a3b8;font-size:0.8rem;">Доступ не указан</span></div>'}
            ${tkdHtml ? `<div class="bundle-house-row__meta">${tkdHtml}</div>` : ''}
          `;

          row.querySelector('.access-search-item__edit')?.addEventListener('click', (ev) => {
            ev.stopPropagation();
            overlay.style.display = 'none';
            currentZoneNum = parseInt(zoneNum, 10);
            showZoneAccessEdit(false, addressIdx);
          });

          row.querySelector('.access-search-item__map')?.addEventListener('click', (ev) => {
            ev.stopPropagation();
            if (formattedAddr) openAddressMap(formattedAddr);
          });

          row.querySelectorAll('.tkd-chip--copyable[data-copy-tkd]').forEach((chip) => {
            chip.addEventListener('click', (ev) => {
              ev.stopPropagation();
              copyTextToClipboardWithToast(chip.dataset.copyTkd);
            });
          });

          row.querySelectorAll('.address-card__access-item--phone').forEach((link) => {
            link.addEventListener('click', (ev) => {
              ev.stopPropagation();
              if (link.classList.contains('address-card__access-item--multi-phone')) {
                ev.preventDefault();
                const raw = link.dataset.raw || link.textContent || '';
                const phones = extractAllAccessPhones(raw);
                if (phones.length) openPhonePickerModal(raw, phones);
              }
            });
          });

          row.querySelectorAll('.address-card__access-item--code').forEach((codeBtn) => {
            codeBtn.addEventListener('click', (ev) => {
              ev.stopPropagation();
              const code = codeBtn.dataset.code;
              if (code) copyTextToClipboardWithToast(code);
            });
          });

          bodyEl.appendChild(row);
          overlay.style.display = 'flex';
        };

        addressesEl.querySelectorAll('.address-card__goto-access-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const targetIdx = parseInt(btn.dataset.gotoIdx, 10);
            if (!Number.isInteger(targetIdx) || targetIdx < 0) return;
            openSingleAddressAccessModal(currentZoneNum, targetIdx);
          });
        });
        
        addressesEl.querySelectorAll('.address-card__edit-btn, .house-tkd-box--add').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const idx = parseInt(btn.dataset.editIdx, 10);
            if (Number.isInteger(idx) && idx >= 0) {
              showZoneAccessEdit(false, idx);
            }
          });
        });

        addressesEl.querySelectorAll('.address-card__add-access-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const prefillAddr = btn.dataset.addAddress || '';
            const zoneModal = document.getElementById('zone-access-modal');
            if (zoneModal) zoneModal.style.display = 'none';
            openAddAddressModal({
              address: prefillAddr,
              zone: String(currentZoneNum),
              zoneAutoGuessed: true,
              focusCode: true,
            });
          });
        });
        
        addressesEl.querySelectorAll('.address-card__delete-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openAddressDeleteModal(parseInt(btn.dataset.deleteIdx, 10));
          });
        });

        addressesEl.querySelectorAll('.tkd-chip--copyable[data-copy-tkd]').forEach((chip) => {
          chip.addEventListener('click', (e) => {
            e.stopPropagation();
            copyTextToClipboardWithToast(chip.dataset.copyTkd);
          });
        });

        addressesEl.querySelectorAll('.address-card__header').forEach(header => {
          header.addEventListener('click', (e) => {
            if (e.target.closest('button, a, .tkd-chip--copyable')) return;
            const card = header.closest('.address-card');
            if (card) {
              card.classList.toggle('expanded');
              if (card.classList.contains('expanded')) scrollHouseSchemaToFirstTkd(card);
            }
          });
        });

        addressesEl.querySelectorAll('.address-card__expand-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const card = btn.closest('.address-card');
            if (card) {
              card.classList.toggle('expanded');
              if (card.classList.contains('expanded')) scrollHouseSchemaToFirstTkd(card);
            }
          });
        });

        addressesEl.querySelectorAll('.address-card__access-item--phone').forEach(link => {
          link.addEventListener('click', (e) => {
            e.stopPropagation();
            if (link.classList.contains('address-card__access-item--multi-phone')) {
              e.preventDefault();
              const raw = link.dataset.raw || link.textContent || '';
              const phones = extractAllAccessPhones(raw);
              if (phones.length) openPhonePickerModal(raw, phones);
            }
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
     const wasModalHidden = !zoneModal || zoneModal.style.display === 'none' || zoneModal.style.display === '';
     if (zoneModalCard) zoneModalCard.classList.remove('zone-modal--compact');
     if (editForm) editForm.style.display = 'none';
     if (addressListEl) addressListEl.style.display = 'block';
     if (zoneModal) zoneModal.style.display = 'flex';
     if (zoneChanged || modeChanged || wasModalHidden) {
       const resetZoneScroll = () => {
         if (addressListEl) addressListEl.scrollTop = 0;
         if (zoneModal) {
           zoneModal.querySelectorAll('.modal-body, .zone-modal-body, .zone-addresses').forEach((el) => {
             el.scrollTop = 0;
           });
         }
       };
       resetZoneScroll();
       requestAnimationFrame(resetZoneScroll);
     }
     // Show FAB '+' button only in 'access' tab (not in 'Все ТКД' directory)
     if (fabBtnInZone) fabBtnInZone.style.display = currentZoneModalMode === 'tkd' ? 'none' : '';
     // Show footer when showing address list
     const zoneFooter = document.querySelector('.zone-modal-footer');
     if (zoneFooter) zoneFooter.style.display = 'flex';
  }

   function showZoneAccessEdit(addNew = false, editIdx = -1, { returnToSearch = false, focusCode = false } = {}) {
     returnToSearchAfterZoneEdit = Boolean(returnToSearch);
     const zoneModalCard = document.querySelector('#zone-access-modal .zone-modal');
     if (zoneModalCard) zoneModalCard.classList.toggle('zone-modal--compact', Boolean(addNew));
     const modeBarEl = document.getElementById('zone-access-mode-bar');
     if (modeBarEl) modeBarEl.style.display = 'none';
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
     renderDuplicateAddressHint(document.getElementById('zone-edit-dup-hint'), null);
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
        const accessItemsList = addr ? getAddressAccessItems(addr) : [];
        const codeValue = addr ? String(addr.code || '').trim() : '';
        codeInputEl.value = accessItemsList.length ? accessItemsList.join('; ') : codeValue;
      }
     if (idxInputEl) idxInputEl.value = editIdx >= 0 ? editIdx : '';

     // Показываем блок ТКД и при добавлении, и при редактировании адреса
     if (tkdFieldEl) {
       tkdFieldEl.style.display = 'block';
     }
     if (zoneFormVoiceBtnEl) {
       zoneFormVoiceBtnEl.style.display = editIdx >= 0 ? 'none' : 'inline-flex';
     }

     const tkdEntriesForForm = (editIdx >= 0 && addr)
       ? ((Array.isArray(addr.tkdEntries) && addr.tkdEntries.length) ? addr.tkdEntries : getDisplayTkdEntries(addr))
       : [];
     if (editIdx >= 0 && tkdEntriesForForm.length) {
       if (tkdContainer) {
         mountTkdFormRows(tkdContainer, tkdEntriesForForm);
       }
     } else if (tkdContainer) {
       tkdContainer.innerHTML = '';
     }

     const auditEl = document.getElementById('zone-edit-audit');
     if (auditEl) {
       if (!addNew && addr && addr.audit) {
         const info = normalizeAuditInfo(addr.audit);
         if (info.updatedAt && info.updatedAt !== info.createdAt) {
           const actor = info.updatedBy || info.createdBy || 'Неизвестно';
           auditEl.textContent = `Обновил: ${actor} · ${formatAuditTimestamp(info.updatedAt)}`;
           auditEl.style.display = 'block';
         } else if (info.createdAt) {
           const actor = info.createdBy || 'Неизвестно';
           auditEl.textContent = `Добавил: ${actor} · ${formatAuditTimestamp(info.createdAt)}`;
           auditEl.style.display = 'block';
         } else {
           auditEl.textContent = '';
           auditEl.style.display = 'none';
         }
       } else {
         auditEl.textContent = '';
         auditEl.style.display = 'none';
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
      if (focusCode && codeInputEl) {
        setTimeout(() => { codeInputEl.focus(); }, 30);
      }
}

   const btnCancelEdit = document.getElementById('btn-cancel-edit');
   if (btnCancelEdit) {
     btnCancelEdit.addEventListener('click', (e) => {
       e.stopPropagation();
       if (returnToSearchAfterZoneEdit) {
         returnToSearchAfterZoneEdit = false;
         const zoneModal = document.getElementById('zone-access-modal');
         if (zoneModal) zoneModal.style.display = 'none';
         return;
       }
       showZoneAccessView();
     });
   }

   const canAppendNewTkdRow = (container) => {
     if (!container) return false;
     const rows = container.querySelectorAll('.tkd-form-row');
     if (!rows.length) return true;
     const check = validateTkdForm(container);
     if (!check.valid) {
       showToast(check.errors[0] || 'Заполни все поля ТКД', 'info');
       return false;
     }
     const lastRow = rows[rows.length - 1];
     const en = lastRow.querySelector('.tkd-form-entrance')?.value.trim() || '';
     const tkd = lastRow.querySelector('.tkd-form-tkd')?.value.trim() || '';
     const pl = lastRow.querySelector('.tkd-form-place')?.value.trim() || '';
     if (!en && (!tkd || /^\d+_$/.test(tkd)) && !pl) {
       lastRow.querySelectorAll('.zone-input').forEach((inp) => inp.classList.add('input-error'));
       showToast('Заполни подъезд, номер ТКД и расположение', 'info');
       return false;
     }
     return true;
   };

   const btnAddTkdRow = document.getElementById('btn-add-tkd-row');
   if (btnAddTkdRow) {
     btnAddTkdRow.addEventListener('click', (e) => {
       e.stopPropagation();
       const container = document.getElementById('tkd-entries-container');
       if (canAppendNewTkdRow(container)) {
         const isFirst = container.querySelectorAll('.tkd-form-row').length === 0;
         container.appendChild(createTkdFormRowEl({}, isFirst, currentZoneNum ? String(currentZoneNum) : ''));
       }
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
      if (!address) {
        addressInputEl.classList.add('input-error');
        showToast('Введи адрес', 'info');
        addressInputEl.focus();
        return;
      }

      if (!hasValidHouseNumber(normalizedAddress)) {
        addressInputEl.classList.add('input-error');
        showToast('Укажи номер дома в адресе', 'info');
        addressInputEl.focus();
        return;
      }

      const excludeAddressIdx = editIdx !== '' ? parseInt(editIdx, 10) : -1;
      const dupAddr = findDuplicateAddress(currentZoneNum, normalizedAddress, excludeAddressIdx);
      if (dupAddr) {
        addressInputEl.classList.add('input-error');
        renderDuplicateAddressHint(document.getElementById('zone-edit-dup-hint'), dupAddr);
        return;
      }
      renderDuplicateAddressHint(document.getElementById('zone-edit-dup-hint'), null);

     // Initialize array if not exists
     if (!zoneAccessData[currentZoneNum]) {
       zoneAccessData[currentZoneNum] = [];
     }

      // Собираем и валидируем TKD-entries (и при добавлении, и при редактировании)
      let tkdEntries = [];
      const tkdFormContainer = document.getElementById('tkd-entries-container');
      if (tkdFormContainer && tkdFormContainer.querySelectorAll('.tkd-form-row').length > 0) {
        const formValidation = validateTkdForm(tkdFormContainer);
        if (!formValidation.valid) {
          if (formValidation.errors && formValidation.errors.length) {
            showToast(formValidation.errors[0], 'info');
          }
          return;
        }

        tkdEntries = collectTkdEntriesFromForm(tkdFormContainer);

        if (tkdEntries.length > 0) {
          const validationErrors = validateTkdEntries(tkdEntries, currentZoneNum, excludeAddressIdx);
          if (validationErrors.length > 0) {
            showValidationErrors(validationErrors);
            return;
          }
        }
      }

const existingAddress = editIdx !== '' ? zoneAccessData[currentZoneNum][parseInt(editIdx, 10)] : null;
      const addressChanged = !existingAddress || String(existingAddress.address || '').trim().toLowerCase() !== normalizedAddress.toLowerCase();
      const addrData = {
        address: normalizedAddress,
        code,
        tkdEntries,
        audit: stampAddressAudit(existingAddress && existingAddress.audit, { isNew: editIdx === '' })
      };
      if (!addressChanged && existingAddress) {
        if (Number.isFinite(Number(existingAddress.lat)) && Number.isFinite(Number(existingAddress.lng))) {
          addrData.lat = Number(existingAddress.lat);
          addrData.lng = Number(existingAddress.lng);
        }
        if (Array.isArray(existingAddress.polygon) && existingAddress.polygon.length >= 3) {
          addrData.polygon = existingAddress.polygon;
        }
      }

     // Update or add
     if (editIdx !== '') {
       zoneAccessData[currentZoneNum][parseInt(editIdx, 10)] = addrData;
     } else {
       zoneAccessData[currentZoneNum].push(addrData);
     }

     // Save to localStorage & server (scoped to current zone)
     const targetZoneStr = String(currentZoneNum);
     const savePromise = saveZoneAccessData([targetZoneStr]);
     if (typeof window.syncNewAccessAddressToMap === 'function') {
       window.syncNewAccessAddressToMap(currentZoneNum, addrData);
     }

      // Если редактирование открыли прямо из поиска — закрываем модалку и сразу обновляем карточку в поиске
      const shouldReturnToSearch = returnToSearchAfterZoneEdit;
      returnToSearchAfterZoneEdit = false;
      const zoneModal = document.getElementById('zone-access-modal');
      if (shouldReturnToSearch) {
        if (zoneModal) zoneModal.style.display = 'none';
        if (typeof accessAddressSearchQuery === 'string' && accessAddressSearchQuery.trim()) {
          renderAccessAddressSearchResults();
        }
        savePromise.then((ok) => {
          if (ok) showToast('Сохранено');
        });
      } else {
        showZoneAccessView();
        savePromise.then((ok) => {
          if (ok) {
            showToast('Сохранено');
          }
          const editFormEl = document.getElementById('zone-edit-form');
          if (zoneModal && zoneModal.style.display && zoneModal.style.display !== 'none' && (!editFormEl || editFormEl.style.display === 'none')) {
            showZoneAccessView();
          }
        });
      }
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
         const delZoneStr = String(currentZoneNum);
         saveZoneAccessData([delZoneStr]).then((ok) => {
           if (ok) showToast('Адрес удалён');
           showZoneAccessView();
         });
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
      returnToSearchAfterZoneEdit = false;
      zoneAccessModalEl.style.display = 'none';
    });
  }

  if (zoneAccessModalEl) {
    zoneAccessModalEl.addEventListener('click', (e) => {
      if (e.target.id === 'zone-access-modal') {
        returnToSearchAfterZoneEdit = false;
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
  
  // Отслеживание актуальной версии сайта (SSE /health / Service Worker)
  let initialServerAppVersion = null;
  let dismissedAppUpdateKey = null;
  let lastAppVersionCheckAt = 0;

  function showAppUpdateBanner(reasonKey = 'update') {
    const bannerEl = document.getElementById('app-update-banner');
    if (!bannerEl) return;
    if (dismissedAppUpdateKey && dismissedAppUpdateKey === reasonKey) return;
    bannerEl.dataset.updateKey = reasonKey;
    bannerEl.style.display = 'flex';
  }

  function handleServerAppVersion(rawVersion) {
    const ver = String(rawVersion || '').trim();
    if (!ver) return;
    if (!initialServerAppVersion) {
      initialServerAppVersion = ver;
      return;
    }
    if (ver !== initialServerAppVersion) {
      showAppUpdateBanner(ver);
    }
  }

  async function checkServerAppVersion(force = false) {
    if (!navigator.onLine) return null;
    const now = Date.now();
    if (!force && now - lastAppVersionCheckAt < 30000) return null;
    lastAppVersionCheckAt = now;
    try {
      const res = await fetch(API_BASE + '/health', { cache: 'no-store' });
      if (!res.ok) return null;
      const data = await res.json().catch(() => null);
      if (data && data.version) {
        handleServerAppVersion(data.version);
      }
      if (data && data.zoneAccessVersion) {
        const changedZoneAccess = lastKnownZoneAccessVersion !== null && data.zoneAccessVersion !== lastKnownZoneAccessVersion;
        if (lastKnownZoneAccessVersion === null) {
          lastKnownZoneAccessVersion = data.zoneAccessVersion;
        }
        return { changedZoneAccess, zoneAccessVersion: data.zoneAccessVersion };
      }
      return data;
    } catch (_) {
      return null;
    }
  }

  // SSE for real-time updates
  let eventSource = null;

  function connectSSE() {
    if (eventSource) {
      eventSource.close();
    }
    eventSource = new EventSource(API_BASE + '/api/events');
    eventSource.onmessage = (event) => {
      let data;
      try {
        data = JSON.parse(event.data);
      } catch (_) {
        return;
      }
      if (data && data.appVersion) {
        handleServerAppVersion(data.appVersion);
      }
      if (!authToken) return;

      const nextZones = data.zones || [];
      const nextState = data.state || {};
      const nextSig = JSON.stringify({ zones: nextZones, state: nextState });
      zones = nextZones;
      state = nextState;
      if (data.zoneAccessVersion) {
        if (lastKnownZoneAccessVersion !== null && data.zoneAccessVersion !== lastKnownZoneAccessVersion) {
          if (Date.now() - lastLocalZoneAccessSaveAt > 2500) {
            loadZoneAccessDataFromServer({ silentIfUnchanged: true });
          }
        }
        lastKnownZoneAccessVersion = data.zoneAccessVersion;
      }
      if (nextSig !== lastRenderedStateSig) {
        lastRenderedStateSig = nextSig;
        if (currentUser) {
          try {
            localStorage.setItem('keyTrackerCachedSnapshot', JSON.stringify({ zones, state, people }));
          } catch (_) {}
        }
        render();
      }
    };
  }

  // Подключаем SSE при загрузке
  connectSSE();
  checkServerAppVersion(true);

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

    // Мгновенный рендер кешированного снимка до ответа сети
    if (!zones.length) {
      restoreOfflineCachedSnapshot();
    }

    const authHeaders = { 'Authorization': 'Bearer ' + authToken };
    const whoamiPromise = fetch(API_BASE + '/api/whoami', { headers: authHeaders });
    const statePromise = fetch(API_BASE + '/api/state', { headers: authHeaders });
    const peoplePromise = fetch(API_BASE + '/api/people', { headers: authHeaders });
    const historyPromise = loadHistory({ append: false, skipRender: true });
    const zoneAccessPromise = loadZoneAccessDataFromServer({ silentIfUnchanged: zones.length > 0 });

    // Проверяем валидность токена (с поддержкой офлайн-режима)
    try {
      const res = await whoamiPromise;
      if (res.status === 401 || res.status === 403) {
        logout();
        return;
      }
      if (!res.ok) {
        throw new Error('offline_or_server_error');
      }
      currentUser = await res.json();
      try {
        localStorage.setItem('keyTrackerCachedUser', JSON.stringify(currentUser));
      } catch (_) {}
    } catch (e) {
      let cachedUser = null;
      try {
        cachedUser = JSON.parse(localStorage.getItem('keyTrackerCachedUser') || 'null');
      } catch (_) {}
      if (cachedUser && cachedUser.name) {
        currentUser = cachedUser;
      } else {
        logout();
        return;
      }
    }

    // Скрываем экран входа если пользователь авторизован
    updateUI();

    try {
      const [sRes, pRes] = await Promise.all([statePromise, peoplePromise]);
      const data = await sRes.json();
      const nextZones = data.zones || [];
      const nextState = data.state || {};
      const nextPeople = normalizePeopleResponse(await pRes.json());
      const nextSig = JSON.stringify({ zones: nextZones, state: nextState });
      const peopleChanged = JSON.stringify(nextPeople) !== JSON.stringify(people);
      const stateChanged = nextSig !== lastRenderedStateSig;

      zones = nextZones;
      state = nextState;
      people = nextPeople;
      lastRenderedStateSig = nextSig;

      await Promise.all([historyPromise, zoneAccessPromise]);

      try {
        localStorage.setItem('keyTrackerCachedSnapshot', JSON.stringify({ zones, state, people }));
      } catch (_) {}

      if (stateChanged || peopleChanged) {
        render();
      } else {
        renderHistory();
        if (currentActivity === 'access') {
          renderAccessAdminLog();
          adminLogDirty = false;
        }
      }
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
      const uniqueMsgs = [...new Set(failed.map((f) => f.reason && f.reason.message).filter(Boolean))];
      showCustomAlert(uniqueMsgs.length ? uniqueMsgs.join('\n') : 'Некоторые связки не удалось вернуть. Попробуй еще раз.');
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
      if (!res.ok) {
        let errMsg = 'Не удалось вернуть связку';
        try {
          const errData = await res.json();
          if (errData && errData.error) errMsg = errData.error;
        } catch (_) {}
        throw new Error(errMsg);
      }
      if (reload) await load();
    } catch (e) {
      console.error('Ошибка "вернуть"', e);
      if (!quiet) {
        showCustomAlert(e.message || 'Не удалось сохранить на сервере. Попробуй еще раз.');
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
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, password: null, error: data.error || 'Не удалось получить пароль сотрудника' };
      }
      return { ok: true, password: data.password || null, error: null };
    } catch (e) {
      console.error('Ошибка получения пароля', e);
      return { ok: false, password: null, error: 'Ошибка соединения при получении пароля' };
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
    'ул', 'улица', 'вул', 'вулиця', 'просп', 'пр', 'прт', 'проспект',
    'пер', 'переулок', 'пров', 'провулок', 'бул', 'бр', 'бульв', 'бульвар',
    'пл', 'площадь', 'площа', 'буд', 'дом', 'кв', 'подъезд', 'подезд', 'под'
  ]);

  const EN_TO_RU_LAYOUT_MAP = {
    q: 'й', w: 'ц', e: 'у', r: 'к', t: 'е', y: 'н', u: 'г', i: 'ш', o: 'щ', p: 'з',
    '[': 'х', ']': 'ъ', a: 'ф', s: 'ы', d: 'в', f: 'а', g: 'п', h: 'р', j: 'о', k: 'л', l: 'д',
    ';': 'ж', "'": 'э', z: 'я', x: 'ч', c: 'с', v: 'м', b: 'и', n: 'т', m: 'ь',
    ',': 'б', '.': 'ю', '`': 'ё',
  };

  function convertEnLayoutToCyr(str) {
    let out = '';
    for (const ch of String(str || '')) {
      const lower = ch.toLowerCase();
      out += EN_TO_RU_LAYOUT_MAP[lower] || lower;
    }
    return out;
  }

  function transliterateLatinToCyr(str) {
    let s = String(str || '').toLowerCase();
    if (!/[a-z]/.test(s)) return s;
    const multi = [
      ['shch', 'щ'], ['sch', 'щ'], ['zh', 'ж'], ['ch', 'ч'], ['sh', 'ш'],
      ['kh', 'х'], ['ts', 'ц'], ['yu', 'ю'], ['ju', 'ю'], ['iu', 'ю'],
      ['ya', 'я'], ['ja', 'я'], ['ia', 'я'], ['ye', 'е'], ['je', 'е'],
      ['ie', 'е'], ['yo', 'е'], ['jo', 'е'], ['yi', 'и'],
    ];
    for (const [lat, cyr] of multi) {
      s = s.split(lat).join(cyr);
    }
    const single = {
      a: 'а', b: 'б', c: 'к', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'г',
      i: 'и', j: 'и', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п',
      q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'кс',
      y: 'и', z: 'з',
    };
    let out = '';
    for (const ch of s) {
      out += single[ch] || ch;
    }
    return out;
  }

  function normalizeCyrillicForKeys(str) {
    return transliterateLatinToCyr(String(str || '').toLowerCase())
      .replace(/[іїйы]/g, 'и')
      .replace(/[єёэ]/g, 'е')
      .replace(/ґ/g, 'г')
      .replace(/[ьъ'’ʼ`"]/g, '')
      .replace(/[-–—]/g, ' ')
      .replace(/[,.;:!?()]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const SMART_SYNONYM_MAP = (() => {
    const groups = [
      ['перемог', 'перемоги', 'перемога', 'побед', 'победы', 'победи', 'победа'],
      ['рокив', 'роков', 'року', 'риччя', 'лет'],
      ['героив', 'героев', 'герои', 'героя'],
      ['днипр', 'днипро', 'днипра', 'днипру', 'днепр', 'днепра', 'днепру'],
      ['илленк', 'илленко', 'илленка', 'иленк', 'иленко', 'иленка'],
      ['король', 'корольов', 'корольова', 'королев', 'королева'],
      ['маидан', 'маидана', 'маидану', 'майдан', 'майдана', 'майдану'],
      ['чорновол', 'чорновола', 'черновол', 'черновола', 'черновил', 'чорновил'],
      ['митниц', 'митниця', 'митници', 'митницька', 'таможн', 'таможня'],
      ['сумгаитск', 'сумгаитска', 'сумгаитская', 'сумгаитскои'],
      ['симиренкивск', 'симиренкивска', 'симиренковская', 'симиренковска'],
      ['шевченк', 'шевченко', 'шевченка'],
      ['хмельницк', 'хмельницкого', 'хмельницького'],
      ['благовисн', 'благовисна', 'благовестная', 'благовестна'],
      ['небесн', 'небесна', 'небеснои', 'небесной'],
      ['святотроицк', 'святотроицка', 'святотроицкая'],
      ['вокзал', 'вокзальна', 'вокзальная'],
      ['зелен', 'зелена', 'зеленая'],
      ['синн', 'синна', 'сенн', 'сенная', 'сенна'],
      ['пионерск', 'пионерска', 'пионерская'],
      ['радянск', 'радянска', 'советск', 'советская', 'советска'],
      ['гостромогильн', 'гостромогильна', 'остромогильн', 'остромогильная'],
      ['соломянск', 'соломянска', 'соломенск', 'соломенская'],
      ['олександр', 'александр', 'саша'],
      ['микола', 'николаи', 'николай', 'коля'],
      ['володимир', 'владимир', 'вова'],
      ['дмитр', 'дмитро', 'дмитрии', 'дмитрий'],
      ['серги', 'сергии', 'сергеи', 'сергей'],
      ['андри', 'андрии', 'андреи', 'андрей'],
      ['витали', 'виталии', 'виталий'],
    ];
    const map = new Map();
    groups.forEach((group) => {
      const canon = normalizeCyrillicForKeys(group[0]);
      group.forEach((word) => {
        const key = normalizeCyrillicForKeys(word);
        if (key) map.set(key, canon);
      });
    });
    return map;
  })();

  // 36 пар переименованных улиц Черкасс (новое название <-> старое название)
  const CITY_STREET_ALIAS_PAIRS = [
    ['Перемоги', '30-річчя Перемоги'],
    ['Героїв Майдану', 'Гайдара'],
    ['Прикордонника Лазаренка', 'Ярославська'],
    ['Припортова', 'Героїв Сталінграда'],
    ['Нижня Горова', 'Калініна'],
    ['Кривалівська', 'Паризької Комуни'],
    ['Гуржіївська', 'Рози Люксембург'],
    ['Олени Теліги', 'Конєва'],
    ['Віталія Вергая', 'Батицького Маршала'],
    ['Володимира Великого', 'Гагаріна'],
    ['Митницька', 'Піонерська'],
    ['Надпільна', 'Ільїна'],
    ['Небесної сотні', 'Леніна'],
    ['Верхня Горова', 'Фрунзе'],
    ['Новопречистенська', 'Сєдова'],
    ['Юрія Іллєнка', 'Горького'],
    ['Захисників України', 'Гостромогильна', 'Волкова'],
    ['Сергія Амброса', 'Орджонікідзе'],
    ['Олександра Маламужа', 'Невського Олександра'],
    ['Максима Залізняка', 'Громова'],
    ['Євгена Кухарця', 'Красовського Маршала'],
    ['Михайла Ханенка', 'Крупської'],
    ['Володимира Ложешнікова', 'Крупської'],
    ['Кобзарська', 'Вербовецького'],
    ['Сінна', 'Добровольського'],
    ["Солом'янська", 'Толстого'],
    ['Нарбутівська', 'Петровського'],
    ['Гетьмана Сагайдачного', 'Ватутіна'],
    ['Петра Дорошенка', 'Пацаєва'],
    ['Симиренківська', 'Рябоконя'],
    ['Грушевського', 'Котовського'],
    ['Праведниці Шулежко', 'Пушкіна'],
    ['Самійла Кішки', 'Рози Люксембург'],
    ['Анатолія Лупиноса', 'Радянська'],
    ['Мазепи Івана', 'Чайковського'],
    ["В'ячеслава Галви", 'Руднєва'],
    ['Корольова', 'К. Академіка'],
  ];

  function normalizeStreetBaseKey(rawStreet) {
    return normalizeCyrillicForKeys(rawStreet)
      .replace(/^(?:б|в|г|к|м|с|о|ю|ул|вул|пр|бул|бульвар|проспект|пров|провулок)\s+/, '')
      .replace(/^30\s*(?:рокив|риччя|лет)\s+/, '')
      .replace(/^(?:вячеслава|в ячеслава|героев|героив|богдана|максима|тараса|михайла|михаила|академика|прикордонника|генерала|сержанта|гетмана|гетьмана|петра|олени|виталия|володимира|владимира|юрия|сергия|сергея|олександра|александра|евгена|евгения|самиила|анатолия|ивана|праведници|маршала|капитана)\s+/, '')
      .replace(/\s+(?:маршала|олександра|александра|ивана|академика|капитана|гетмана)$/u, '')
      .replace(/(^|\s)днепр([ау]?)(?=\s|$)/g, '$1днипр$2')
      .replace(/(^|\s)иленк([ао]?)(?=\s|$)/g, '$1илленк$2')
      .replace(/([а-яa-z]{4,})[ао]$/u, '$1')
      .trim();
  }

  const STREET_ALIAS_INDEX = (() => {
    const toCanon = new Map();
    const aliasGroupCount = new Map();
    const lookupByToken = new Map();

    // Подсчитываем частоту каждой стороны, чтобы 1-к-многим (Рози Люксембург, Крупської)
    // работали в поиске, но НЕ склеивали две разные улицы при сортировке/дедупликации
    CITY_STREET_ALIAS_PAIRS.forEach((group) => {
      const uniq = new Set(group.map((n) => normalizeStreetBaseKey(n)).filter(Boolean));
      uniq.forEach((k) => aliasGroupCount.set(k, (aliasGroupCount.get(k) || 0) + 1));
    });

    const addLookupRule = (srcPhrase, altPhrase) => {
      const srcNorm = normalizeCyrillicForKeys(srcPhrase);
      const altNorm = normalizeCyrillicForKeys(altPhrase);
      if (!srcNorm || !altNorm || srcNorm === altNorm) return;

      const srcTokens = srcNorm.split(/\s+/).filter(Boolean);
      const baseSrc = normalizeStreetBaseKey(srcPhrase);
      const baseTokens = baseSrc ? baseSrc.split(/\s+/).filter(Boolean) : srcTokens;
      // Для фраз с именем/титулом ("Володимира Великого", "Гетьмана Сагайдачного")
      // регистрируем и полную фразу, и краткую фамилию ("великого", "сагайдачного")
      const tokenSets = [srcTokens];
      if (baseTokens.length && baseTokens.join(' ') !== srcTokens.join(' ')) {
        tokenSets.push(baseTokens);
      }

      tokenSets.forEach((reqTokens) => {
        const anchor = reqTokens[reqTokens.length - 1];
        if (!anchor || anchor.length < 3) return;
        const rule = { reqTokens, altNorm };
        const keys = new Set([anchor, stripSlavicEnding(anchor)]);
        keys.forEach((k) => {
          if (!k || k.length < 3) return;
          if (!lookupByToken.has(k)) lookupByToken.set(k, []);
          lookupByToken.get(k).push(rule);
        });
      });
    };

    CITY_STREET_ALIAS_PAIRS.forEach((group) => {
      const keys = group.map((n) => normalizeStreetBaseKey(n)).filter(Boolean);
      const canonKey = keys[0];
      if (canonKey && keys.every((k) => aliasGroupCount.get(k) === 1)) {
        keys.forEach((k) => toCanon.set(k, canonKey));
      }
      for (let i = 0; i < group.length; i += 1) {
        for (let j = 0; j < group.length; j += 1) {
          if (i !== j) addLookupRule(group[i], group[j]);
        }
      }
    });

    return { toCanon, lookupByToken };
  })();

  function getStreetAliasPhrases(rawTarget) {
    const normTarget = normalizeCyrillicForKeys(rawTarget);
    if (!normTarget) return [];
    const tokens = normTarget.split(/\s+/).filter(Boolean);
    if (!tokens.length) return [];

    const tokenStems = new Set();
    tokens.forEach((t) => {
      tokenStems.add(t);
      const st = stripSlavicEnding(t);
      if (st) tokenStems.add(st);
    });

    const alts = new Set();
    tokens.forEach((t) => {
      if (!t || /^\d/.test(t) || t.length < 3) return;
      const rules = [
        ...(STREET_ALIAS_INDEX.lookupByToken.get(t) || []),
        ...(STREET_ALIAS_INDEX.lookupByToken.get(stripSlavicEnding(t)) || []),
      ];
      rules.forEach((rule) => {
        const allPresent = rule.reqTokens.every((rt) => tokenStems.has(rt) || tokenStems.has(stripSlavicEnding(rt)));
        if (allPresent) alts.add(rule.altNorm);
      });
    });

    return Array.from(alts);
  }

  function getCanonicalWord(token) {
    if (SMART_SYNONYM_MAP.has(token)) return SMART_SYNONYM_MAP.get(token);
    return token;
  }

  function stripSlavicEnding(token) {
    if (token.length < 5) return token;
    return token.replace(/(?:ская|ска|скии|ски|ского|скои|ои|ого|ая|яя|ов|ев|ин|ив|ам|ах|а|я|у|ю|и|е|о)$/, '') || token;
  }

  function phoneticFold(token) {
    return String(token || '')
      .replace(/о/g, 'а')
      .replace(/е/g, 'и')
      .replace(/([а-яa-z0-9])\1+/g, '$1');
  }

  function levenshteinKeys(a, b) {
    if (a === b) return 0;
    const al = a.length;
    const bl = b.length;
    if (!al) return bl;
    if (!bl) return al;
    const dp = Array.from({ length: al + 1 }, () => new Array(bl + 1));
    for (let i = 0; i <= al; i++) dp[i][0] = i;
    for (let j = 0; j <= bl; j++) dp[0][j] = j;
    for (let i = 1; i <= al; i++) {
      for (let j = 1; j <= bl; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let val = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          val = Math.min(val, dp[i - 2][j - 2] + 1);
        }
        dp[i][j] = val;
      }
    }
    return dp[al][bl];
  }

  function scoreTokenAgainstTargets(queryToken, targetTokens, metaOut) {
    if (!queryToken || !targetTokens.length) return -1;

    // Numeric / house-number token (e.g. "2", "24/1", "30")
    if (/^\d+(?:\/\d+)?$/.test(queryToken)) {
      let best = -1;
      for (const t of targetTokens) {
        if (t === queryToken) return 0;
        if (t.startsWith(queryToken + '/') || t.replace(/[^\d/]/g, '') === queryToken) {
          best = best < 0 ? 1 : Math.min(best, 1);
        } else if (queryToken.length >= 2 && /^\d+$/.test(t) && t.startsWith(queryToken)) {
          best = best < 0 ? 2.5 : Math.min(best, 2.5);
        }
      }
      return best;
    }

    const qCanon = getCanonicalWord(queryToken);
    const qStem = stripSlavicEnding(qCanon);
    const qPhon = phoneticFold(qCanon);
    let best = -1;
    let bestFromInitial = false;
    const consider = (s, isInitial = false) => {
      if (s >= 0 && (best < 0 || s < best)) {
        best = s;
        bestFromInitial = isInitial;
      }
    };

    for (const t of targetTokens) {
      if (!t || /^\d+(?:\/\d+)?$/.test(t)) continue;
      if (t === queryToken) {
        if (metaOut) metaOut.hasFullWordMatch = true;
        return 0;
      }
      if (t.length >= 2 && t.startsWith(queryToken)) {
        consider(1);
        continue;
      }

      // Сокращённые инициалы в адресе ("Г. Дніпра", "В. Чорновола", "Ю. Іллєнка", "Б. Шевченка", "С. Амброса")
      if (t.length === 1 && queryToken.length >= 2 && /[a-zа-я]/.test(t)) {
        if (queryToken.startsWith(t) || qCanon.startsWith(t)) {
          consider(1.4, true);
        }
        continue;
      }

      const tCanon = getCanonicalWord(t);
      if (tCanon === qCanon) {
        consider(1.2);
        continue;
      }
      if (tCanon.startsWith(qCanon) || (qCanon.length >= 4 && tCanon.length >= 4 && qCanon.startsWith(tCanon))) {
        consider(1.8);
        continue;
      }

      const tStem = stripSlavicEnding(tCanon);
      if (qStem.length >= 3 && (tStem === qStem || tStem.startsWith(qStem) || t.startsWith(qStem))) {
        consider(2.2);
        continue;
      }

      if (queryToken.length >= 3 && t.includes(queryToken)) {
        consider(2.8);
        continue;
      }

      // Phonetic exact / prefix (e.g. чарнавола -> чорновола, тараскава -> тараскова)
      const tPhon = phoneticFold(tCanon);
      if (qPhon.length >= 3 && (tPhon === qPhon || tPhon.startsWith(qPhon))) {
        consider(3.5);
        continue;
      }

      // Fuzzy Damerau-Levenshtein (typos, swapped letters, missing/extra letters)
      if (qCanon.length >= 5 && tCanon.length >= 4) {
        const maxDist = qCanon.length >= 8 ? 3 : qCanon.length >= 6 ? 2 : 1;
        const dFull = levenshteinKeys(qCanon, tCanon);
        if (dFull <= maxDist) {
          consider(4 + dFull * 2);
        } else if (qStem.length >= 4 && tStem.length >= 4) {
          const stemMax = qStem.length >= 7 ? 2 : 1;
          const dStem = levenshteinKeys(qStem, tStem);
          if (dStem <= stemMax) consider(4.5 + dStem * 2);
        }

        // Prefix fuzzy match for misspelled partial words (e.g. "тарак" -> "тараскова")
        if (qCanon.length >= 5 && tCanon.length > qCanon.length) {
          const prefDist = levenshteinKeys(qCanon, tCanon.slice(0, qCanon.length));
          const prefMax = qCanon.length >= 7 ? 2 : 1;
          if (prefDist <= prefMax) consider(5 + prefDist * 2);
        }

        // Phonetic fuzzy fallback (e.g. "сумгоитска", "шефченка")
        if (qPhon.length >= 5 && tPhon.length >= 5) {
          const pMax = qPhon.length >= 7 ? 2 : 1;
          const dPhon = levenshteinKeys(qPhon, tPhon);
          if (dPhon <= pMax) {
            consider(5.5 + dPhon * 2);
          } else if (tPhon.length > qPhon.length) {
            const dpPref = levenshteinKeys(qPhon, tPhon.slice(0, qPhon.length));
            if (dpPref <= 1) consider(6 + dpPref * 2);
          }
        }
      }
    }

    if (metaOut && best >= 0) {
      if (bestFromInitial) metaOut.usedInitial = true;
      else metaOut.hasFullWordMatch = true;
    }
    return best;
  }

  function smartMatchScoreDirect(queryVariants, normTarget) {
    if (!normTarget) return -1;
    const targetTokens = normTarget.split(/\s+/).filter(Boolean);
    if (!targetTokens.length) return -1;

    let bestScore = -1;
    for (const variant of queryVariants) {
      if (!variant.text) continue;

      if (normTarget.includes(variant.text)) {
        const subScore = (normTarget.startsWith(variant.text) ? 0 : 0.8) + variant.penalty;
        if (bestScore < 0 || subScore < bestScore) bestScore = subScore;
        continue;
      }

      const rawTokens = variant.text.split(/\s+/).filter(Boolean);
      const meaningfulTokens = rawTokens.filter((t) => !ADDRESS_STOP_WORDS_KEYS.has(t));
      const tokens = meaningfulTokens.length ? meaningfulTokens : rawTokens;
      if (!tokens.length) continue;

      let total = variant.penalty;
      let allMatched = true;
      const meta = { usedInitial: false, hasFullWordMatch: false };
      for (const qt of tokens) {
        const ts = scoreTokenAgainstTargets(qt, targetTokens, meta);
        if (ts < 0) {
          allMatched = false;
          break;
        }
        total += ts;
      }

      // Не допускаем ложного срабатывания, когда весь запрос совпал только по 1-буквенному инициалу ("Г.") без совпадения полного слова
      if (allMatched && meta.usedInitial && !meta.hasFullWordMatch) {
        allMatched = false;
      }

      if (allMatched) {
        const avg = total / tokens.length + (tokens.length > 1 ? 0 : 0.2);
        if (bestScore < 0 || avg < bestScore) bestScore = avg;
      }
    }

    return bestScore;
  }

  function smartMatchScore(rawQuery, rawTarget) {
    const qRaw = String(rawQuery || '').trim();
    const tRaw = String(rawTarget || '').trim();
    if (!qRaw || !tRaw) return -1;

    const normTarget = normalizeCyrillicForKeys(tRaw);
    if (!normTarget) return -1;

    const queryVariants = [{ text: normalizeCyrillicForKeys(qRaw), penalty: 0 }];
    if (/[a-z\[\];',.`]/i.test(qRaw)) {
      const layoutNorm = normalizeCyrillicForKeys(convertEnLayoutToCyr(qRaw));
      if (layoutNorm && layoutNorm !== queryVariants[0].text) {
        queryVariants.push({ text: layoutNorm, penalty: 0.4 });
      }
    }

    let bestScore = smartMatchScoreDirect(queryVariants, normTarget);

    // Проверяем альтернативные названия улицы (старое <-> новое)
    if (bestScore < 0 || bestScore > 1.5) {
      const aliasPhrases = getStreetAliasPhrases(normTarget);
      if (aliasPhrases.length) {
        const numTokens = normTarget
          .split(/\s+/)
          .filter((t) => /^\d/.test(t) && t !== '30')
          .join(' ');
        for (const altPhrase of aliasPhrases) {
          const altTarget = numTokens ? `${altPhrase} ${numTokens}` : altPhrase;
          const altScore = smartMatchScoreDirect(queryVariants, altTarget);
          if (altScore >= 0) {
            const penalized = altScore + 0.6;
            if (bestScore < 0 || penalized < bestScore) bestScore = penalized;
          }
        }
      }
    }

    return bestScore;
  }

  function addressTokenMatches(queryToken, targetTokens) {
    return scoreTokenAgainstTargets(queryToken, targetTokens) >= 0;
  }

  function getAddressMatchedBundles(rawQuery) {
    const matchedMap = new Map();
    const matchedCanonPerBundle = new Map();
    const trimmed = String(rawQuery || '').trim();
    if (trimmed.length < 2 || !/[a-zа-яёіїєґ]/i.test(trimmed)) return matchedMap;
    if (/^(?:зона|zone)\s*\d*$/i.test(trimmed)) return matchedMap;

    const rawDirectTokens = normalizeCyrillicForKeys(trimmed).split(/\s+/).filter(Boolean);
    const hasLetterWord = rawDirectTokens.some((t) => t.length >= 2 && /[a-zа-я]/i.test(t) && !ADDRESS_STOP_WORDS_KEYS.has(t));
    if (!hasLetterWord) return matchedMap;

    const queryParsed = parseAddressForSort(trimmed);
    const queryHouseNum = Number.isFinite(queryParsed.num) ? queryParsed.num : null;
    const queryHouseSub = queryParsed.sub || 0;
    const queryHouseSuffix = queryParsed.suffix || '';
    const rawCandidates = []; // { tkds, addrStr, isExactNum }

    const collectCandidate = (tkds, addrStr) => {
      let isExactNum = false;
      if (queryHouseNum !== null) {
        const p = parseAddressForSort(addrStr);
        isExactNum = Number.isFinite(p.num)
          && p.num === queryHouseNum
          && (!queryHouseSub || p.sub === queryHouseSub)
          && (!queryHouseSuffix || p.suffix === queryHouseSuffix);
      }
      rawCandidates.push({ tkds, addrStr, isExactNum });
    };

    // 1. Поиск по адресам из Доступа (с автоподтягиванием ТКД из справочника города)
    Object.entries(zoneAccessData || {}).forEach(([, entries]) => {
      if (!Array.isArray(entries)) return;
      entries.forEach((addr) => {
        const addrStr = String((addr && addr.address) || '').trim();
        if (!addrStr) return;
        if (smartMatchScore(trimmed, addrStr) < 0) return;

        const tkds = [];
        const dispEntries = getDisplayTkdEntries(addr);
        dispEntries.forEach((entry) => {
          const t = String((entry && entry.tkd) || '').trim();
          if (t) tkds.push(t);
        });
        const fallbackText = [addr.code, ...(Array.isArray(addr.notes) ? addr.notes : [])].filter(Boolean).join(' ');
        const fallbackMatches = fallbackText.match(/\b\d+\s*[_-]\s*\d+(?:(?:\.\.|-|–)\d+)?\b/g) || [];
        fallbackMatches.forEach((t) => tkds.push(t.replace(/\s+/g, '')));

        if (tkds.length) collectCandidate(tkds, addrStr);
      });
    });

    // 2. Поиск по ВСЕМ домам с ТКД города (из tkd-houses.json)
    if (Array.isArray(cityTkdHouses) && cityTkdHouses.length) {
      cityTkdHouses.forEach((h) => {
        const addrStr = String((h && h.address) || '').trim();
        if (!addrStr) return;
        if (smartMatchScore(trimmed, addrStr) < 0) return;
        const tkds = (Array.isArray(h.tkdEntries) ? h.tkdEntries : [])
          .map((e) => String((e && e.tkd) || '').trim())
          .filter(Boolean);
        if (tkds.length) collectCandidate(tkds, addrStr);
      });
    }

    // Если введён номер дома (например "Нижня Горова 2") и есть точное совпадение номера — отсекаем префиксные (27, 24 и т.д.)
    const hasExactHouseMatch = queryHouseNum !== null && rawCandidates.some((c) => c.isExactNum);
    const chosenCandidates = hasExactHouseMatch
      ? rawCandidates.filter((c) => c.isExactNum)
      : rawCandidates;

    chosenCandidates.forEach(({ tkds, addrStr }) => {
      const ck = buildAddressCanonKey(addrStr) || addrStr.toLowerCase();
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
            matchedCanonPerBundle.set(bundleInfo.bundleId, new Set());
          }
          const seenSet = matchedCanonPerBundle.get(bundleInfo.bundleId);
          if (!seenSet.has(ck)) {
            seenSet.add(ck);
            matchedMap.get(bundleInfo.bundleId).push(addrStr);
          }
        });
      });
    });

    matchedMap.forEach((arr) => {
      arr.sort((a, b) => compareAddressesSmart(a, b));
    });

    return matchedMap;
  }

  function buildKeyHookAddrHtml(matchedAddrs) {
    const list = Array.isArray(matchedAddrs) ? matchedAddrs.filter(Boolean) : [];
    if (!list.length) return '';

    const splitCompact = (raw) => {
      const cleaned = String(formatAddress(raw) || raw || '')
        .trim()
        .replace(/\[[^\]]*\]/g, '')
        .replace(/^(?:вул\.?|ул\.?|улица|вулиця|просп\.?|пр-т\.?|пр\.?|бул\.?|б-р\.?|бульв\.?|б\.|пров\.?|пер\.?|пл\.?)\s+/i, '')
        .replace(/\s+/g, ' ')
        .trim();
      const m = cleaned.match(/^(.*?)[,\s]+(\d+(?:\s*\/\s*\d+)?[а-яА-ЯіїєґІЇЄҐa-zA-Z]*)$/);
      if (m && m[1].trim()) {
        return { street: m[1].trim().replace(/,$/, ''), num: m[2].replace(/\s+/g, '') };
      }
      return { street: cleaned, num: '' };
    };

    const first = splitCompact(list[0]);
    if (!first.num) {
      return `<span class="key-hook__addr-street">${escapeHtml(first.street)}</span>`;
    }

    // Если на этой связке нашлось несколько домов на той же улице — покажем номера через запятую (до 2 + "+N")
    const sameStreetNums = [first.num];
    const firstKey = normalizeCyrillicForKeys(first.street);
    for (let i = 1; i < list.length; i++) {
      const p = splitCompact(list[i]);
      if (p.num && normalizeCyrillicForKeys(p.street) === firstKey && !sameStreetNums.includes(p.num)) {
        sameStreetNums.push(p.num);
      }
    }

    let numLabel = sameStreetNums.slice(0, 2).join(', ');
    if (sameStreetNums.length > 2) {
      numLabel += ` +${sameStreetNums.length - 2}`;
    } else if (list.length > sameStreetNums.length) {
      numLabel += ` +${list.length - sameStreetNums.length}`;
    }

    return `<span class="key-hook__addr-street">${escapeHtml(first.street)}</span> <span class="key-hook__addr-num">${escapeHtml(numLabel)}</span>`;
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
      syncBundleListMaxHeight();
      return;
    }

    // Показываем блок если есть выбранные связки
    selectedBundlesList.classList.add('selected-bundles--visible');
    syncBundleListMaxHeight();

    const countEl = document.getElementById('selected-bundles-count');
    if (countEl) countEl.textContent = String(selectedBundleIds.size);
    const takeInlineBtn = document.getElementById('btn-take-selected-bundles');
    if (takeInlineBtn) takeInlineBtn.textContent = `Взять (${selectedBundleIds.size})`;

    selectedBundleIds.forEach((bundleId) => {
      const parts = bundleId.split('_');
      const zoneId = parts.slice(0, 2).join('_');
      const tkdRange = parts.slice(2).join('_');
      const zone = zones.find((z) => z.id === zoneId);
      const zoneName = zone ? getShortZoneName(zone) : 'Зона';
      const item = document.createElement('div');
      item.className = 'selected-bundles__item';
      item.innerHTML =
        `<span class="selected-bundles__zone">${escapeHtml(zoneName)}</span>` +
        `<span class="selected-bundles__tkd">${escapeHtml(tkdRange)}</span>` +
        '<button type="button" class="selected-bundles__remove" aria-label="Убрать" title="Убрать">&times;</button>';
      const removeBtn = item.querySelector('.selected-bundles__remove');
      removeBtn.addEventListener('click', () => {
        selectedBundleIds.delete(bundleId);
        updateSelectedBundlesDisplay();
        renderBundleSelect();
      });
      listEl.appendChild(item);
    });
  }

  const clearSelectedBundlesBtn = document.getElementById('btn-clear-selected-bundles');
  if (clearSelectedBundlesBtn) {
    clearSelectedBundlesBtn.addEventListener('click', () => {
      if (!selectedBundleIds.size) return;
      selectedBundleIds.clear();
      updateSelectedBundlesDisplay();
      renderBundleSelect();
    });
  }

  const takeSelectedBundlesBtn = document.getElementById('btn-take-selected-bundles');
  if (takeSelectedBundlesBtn) {
    takeSelectedBundlesBtn.addEventListener('click', () => {
      if (!selectedBundleIds.size) return;
      if (btnTake) btnTake.click();
    });
  }

  // === Per-key comments inside a bundle (stored transparently in bundle.comment as "174: пропал | 178: гнутый") ===
  function normalizeBundleKeyToken(rawKey) {
    const s = String(rawKey || '').trim();
    if (!s) return '';
    const underscoreIdx = s.indexOf('_');
    return underscoreIdx >= 0 ? s.slice(underscoreIdx + 1).trim() : s;
  }

  function parseBundleKeyNotes(rawComment) {
    const str = String(rawComment || '').trim();
    if (!str) return [];
    const parts = str.split(/\s*\|\s*|\r?\n/).map((p) => p.trim()).filter(Boolean);
    const notes = [];
    parts.forEach((part) => {
      const m = part.match(/^(\d+(?:_\d+)?)\s*:\s*(.+)$/);
      if (m) {
        const key = normalizeBundleKeyToken(m[1]);
        const text = m[2].trim();
        if (text) notes.push({ key, text });
      } else {
        notes.push({ key: '', text: part });
      }
    });
    return notes;
  }

  function serializeBundleKeyNotes(notes) {
    return (Array.isArray(notes) ? notes : [])
      .filter((n) => n && String(n.text || '').trim())
      .map((n) => {
        const k = normalizeBundleKeyToken(n.key);
        const t = String(n.text || '').trim();
        return k ? `${k}: ${t}` : t;
      })
      .join(' | ');
  }

  function upsertBundleKeyNote(rawComment, keyToken, nextText) {
    const normKey = normalizeBundleKeyToken(keyToken);
    const cleanText = String(nextText || '').trim();
    const notes = parseBundleKeyNotes(rawComment);
    const idx = notes.findIndex((n) => n.key === normKey);
    if (!cleanText) {
      if (idx >= 0) notes.splice(idx, 1);
    } else if (idx >= 0) {
      notes[idx].text = cleanText;
    } else {
      notes.push({ key: normKey, text: cleanText });
    }
    return serializeBundleKeyNotes(notes);
  }

  function formatKeyboxCommentBadge(rawComment) {
    const notes = parseBundleKeyNotes(rawComment);
    if (!notes.length) return { label: '', tooltip: '' };
    const tooltip = notes.map((n) => (n.key ? `Ключ ${n.key}: ${n.text}` : n.text)).join('\n');
    if (notes.length === 1) {
      const n = notes[0];
      return { label: n.key ? `${n.key}: ${n.text}` : n.text, tooltip };
    }
    const keyNums = notes.map((n) => n.key).filter(Boolean);
    const label = keyNums.length
      ? `${keyNums.slice(0, 2).join(', ')}${keyNums.length > 2 ? '…' : ''} · ${notes.length}`
      : `${notes.length} заметки`;
    return { label, tooltip };
  }

  function expandBundleIndividualKeys(tkdRange, housesList) {
    const keys = [];
    const seen = new Set();
    const keyAddressMap = new Map();

    const addKey = (k, addrText) => {
      const norm = normalizeBundleKeyToken(k);
      if (!norm) return;
      if (addrText && !keyAddressMap.has(norm)) keyAddressMap.set(norm, addrText);
      if (!seen.has(norm)) {
        seen.add(norm);
        keys.push(norm);
      }
    };

    const raw = String(tkdRange || '').trim();
    const rangeMatch = raw.match(/^(\d+)\s*[-–]\s*(\d+)$/);
    if (rangeMatch) {
      const startStr = rangeMatch[1];
      const endStr = rangeMatch[2];
      const startNum = parseInt(startStr, 10);
      const endNum = parseInt(endStr, 10);
      const prefix = startStr.length >= 2 ? startStr.slice(0, -1) : '';
      if (prefix && endStr.startsWith(prefix) && endStr.length >= startStr.length) {
        const sIdx = parseInt(startStr.slice(prefix.length), 10);
        const eIdx = parseInt(endStr.slice(prefix.length), 10);
        if (Number.isFinite(sIdx) && Number.isFinite(eIdx) && eIdx >= sIdx && (eIdx - sIdx) <= 25) {
          for (let i = sIdx; i <= eIdx; i++) addKey(`${prefix}${i}`);
        }
      } else if (Number.isFinite(startNum) && Number.isFinite(endNum) && endNum >= startNum && (endNum - startNum) <= 25) {
        for (let i = startNum; i <= endNum; i++) addKey(String(i));
      }
    }

    (Array.isArray(housesList) ? housesList : []).forEach((h) => {
      const addrLabel = h && h.addr && h.addr.address ? formatAddress(h.addr.address) : '';
      (Array.isArray(h && h.tkds) ? h.tkds : []).forEach((t) => {
        if (t && t.tkd) addKey(t.tkd, addrLabel);
      });
    });

    return { keys, keyAddressMap };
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

  function bundleMatchesHistoryFilter(bundleId, rawQuery) {
    const id = String(bundleId || '').trim();
    const query = String(rawQuery || '').trim().toLowerCase().replace(/\s+/g, '');
    if (!id || !query) return Boolean(id);

    const m = id.match(/^zone_(\d+)_(.+)$/i);
    const zoneNamed = query.match(/^(?:зона|zone)[_-]?(\d+)$/i);
    if (zoneNamed) {
      return Boolean(m && m[1] === zoneNamed[1]);
    }

    const normalizedQuery = query.replace(/^zone_/i, '').replace(/^(\d+[_-]\d+)_\d+$/, '$1');
    if (m) {
      const zoneNum = m[1];
      const tkdRange = m[2];
      if (bundleMatchesSearch({
        zoneId: `zone_${zoneNum}`,
        zoneName: `Зона ${zoneNum}`,
        bundleId: id,
        tkdRange
      }, normalizedQuery)) {
        return true;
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
      filteredHistory = filteredHistory.filter((h) => bundleMatchesHistoryFilter(h.bundleId, historyFilterBundle));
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
            const pwdRes = await getPersonPassword(currentEditPersonId);
            if (!pwdRes.ok) {
              showCustomAlert(pwdRes.error || 'Не удалось получить пароль сотрудника');
            } else if (pwdRes.password) {
              passwordModalCurrent.textContent = pwdRes.password;
              setPasswordEyeState(true);
            } else {
              passwordModalCurrent.textContent = 'Не сохранён (задай новый ниже)';
              setPasswordEyeState(true);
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
        if (!pwd || pwd === '••••••••' || pwd.startsWith('Не сохранён')) {
          const pwdRes = await getPersonPassword(currentEditPersonId);
          if (!pwdRes.ok) {
            showCustomAlert(pwdRes.error || 'Не удалось получить пароль для копирования');
            return;
          }
          pwd = pwdRes.password;
        }
        if (!pwd) {
          showCustomAlert('Пароль этого сотрудника не сохранён в открытом виде. Сначала задай новый пароль ниже.');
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
    const editRoleSeg = document.getElementById('edit-person-role-segmented');
    if (editRoleSeg) {
      const lockRole = Boolean(person.isProtected);
      editRoleSeg.querySelectorAll('.role-seg-btn').forEach((b) => {
        b.disabled = lockRole && b.dataset.role !== 'ADMIN';
      });
    }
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

    const svgLock = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

    filteredPeople.forEach((p) => {
      const item = document.createElement('div');
      item.className = 'person-manage-item';
      const tone = getPersonAvatarTone(p.name);
      const initials = getPersonInitials(p.name);
      const heldCount = getHeldBundlesCount(p.name);
      const isSelf = Boolean(currentUser && p.name === currentUser.name);
      const isProtectedOther = Boolean(p.isProtected && !isSelf);

      let actionsHtml = '';
      if (isCurrentUserAdmin) {
        if (isProtectedOther) {
          actionsHtml = `
            <div class="person-manage-actions">
              <span class="person-protected-badge" title="Защищённый аккаунт главного администратора">${svgLock}<span>Защищён</span></span>
            </div>
          `;
        } else {
          actionsHtml = `
            <div class="person-manage-actions">
              <button type="button" class="btn-edit" data-id="${p.id}" title="Редактировать">${svgEdit}</button>
              <button type="button" class="btn-change-password" data-id="${p.id}" title="Сменить пароль">${svgKey}</button>
              <button type="button" class="btn-delete" data-id="${p.id}" ${isSelf || p.isProtected ? 'disabled title="Нельзя удалить этот аккаунт"' : 'title="Удалить"'}>${svgTrash}</button>
            </div>
          `;
        }
      }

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
        ${actionsHtml}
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

  let modalCabinetActiveZone = null;

  let bundleViewMode = (() => {
    try {
      const saved = localStorage.getItem('keyTrackerBundleView');
      return saved === 'list' ? 'list' : 'cabinet';
    } catch (_) {
      return 'cabinet';
    }
  })();

  const toggleBundleViewBtn = document.getElementById('btn-toggle-bundle-view');
  const syncBundleViewToggleUI = () => {
    if (!toggleBundleViewBtn) return;
    const isCabinet = bundleViewMode === 'cabinet';
    toggleBundleViewBtn.classList.toggle('is-cabinet', isCabinet);
    const cabIcon = toggleBundleViewBtn.querySelector('.icon-view-cabinet');
    const listIcon = toggleBundleViewBtn.querySelector('.icon-view-list');
    if (cabIcon) cabIcon.style.display = isCabinet ? 'none' : '';
    if (listIcon) listIcon.style.display = isCabinet ? '' : 'none';
    toggleBundleViewBtn.title = isCabinet ? 'Переключить на список' : 'Переключить на ключницу';
    toggleBundleViewBtn.setAttribute('aria-label', toggleBundleViewBtn.title);
    const catalogTitle = document.querySelector('#bundle-catalog-modal .section-title');
    if (catalogTitle) catalogTitle.textContent = isCabinet ? 'Ключница' : 'Список связок';
  };
  syncBundleViewToggleUI();
  if (toggleBundleViewBtn) {
    toggleBundleViewBtn.addEventListener('click', () => {
      bundleViewMode = bundleViewMode === 'cabinet' ? 'list' : 'cabinet';
      try {
        localStorage.setItem('keyTrackerBundleView', bundleViewMode);
      } catch (_) {}
      syncBundleViewToggleUI();
      renderBundleSelect();
    });
  }

  function formatHeldDuration(takenAt) {
    if (!takenAt) return null;
    const diffMs = Date.now() - Number(takenAt);
    if (!Number.isFinite(diffMs) || diffMs < 24 * 60 * 60 * 1000) return null;
    const totalHours = Math.floor(diffMs / (60 * 60 * 1000));
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    return {
      text: hours > 0 ? `${days}д ${hours}ч` : `${days}д`,
      severity: totalHours >= 48 ? 'danger' : 'warn',
      totalHours,
    };
  }

  function buildHeldDurationBadgeHtml(takenAt) {
    const info = formatHeldDuration(takenAt);
    if (!info) return '';
    return `<span class="held-duration-badge held-duration-badge--${info.severity}" title="Ключ на руках уже ${escapeHtml(info.text)}">${escapeHtml(info.text)}</span>`;
  }

  function buildBundleToAddressesMap() {
    const cacheKey = `${zoneAccessDataVersionSig}::${cityTkdHouses.length}::${zones.length}`;
    if (cachedBundleToAddressesMap && cachedBundleToAddressesKey === cacheKey) {
      return cachedBundleToAddressesMap;
    }

    const map = new Map(); // bundleId -> [{ zoneNum, addressIdx, addr, tkds: [], isTkdOnly, tkdOnlyKey }]
    const seenPerBundle = new Map();
    const seenTkdsPerBundle = new Map();

    const addHouseBundles = (zoneNum, addressIdx, addr, entries, isTkdOnly = false) => {
      if (!entries.length) return;
      const perBundle = new Map();
      entries.forEach((entry) => {
        const tkdCode = String((entry && entry.tkd) || '').trim();
        if (!tkdCode) return;
        const bInfo = findBundleForTkdCode(tkdCode);
        if (!bInfo || !bInfo.bundleId) return;
        if (!perBundle.has(bInfo.bundleId)) perBundle.set(bInfo.bundleId, []);
        perBundle.get(bInfo.bundleId).push({
          tkd: tkdCode,
          entrance: String((entry && entry.entrance) || '').trim(),
          place: String((entry && entry.place) || '').trim(),
        });
      });
      const ck = buildAddressCanonKey(addr && addr.address) || `${zoneNum}::${String((addr && addr.address) || '').toLowerCase()}`;
      perBundle.forEach((tkds, bundleId) => {
        if (!map.has(bundleId)) {
          map.set(bundleId, []);
          seenPerBundle.set(bundleId, new Set());
          seenTkdsPerBundle.set(bundleId, new Set());
        }
        const seen = seenPerBundle.get(bundleId);
        const seenTkds = seenTkdsPerBundle.get(bundleId);
        if (seen.has(ck)) return;
        const hasDuplicateTkd = tkds.some((t) => seenTkds.has(String(t.tkd || '').toLowerCase()));
        if (hasDuplicateTkd) return;
        seen.add(ck);
        tkds.forEach((t) => {
          const k = String(t.tkd || '').toLowerCase();
          if (k) seenTkds.add(k);
        });
        map.get(bundleId).push({
          zoneNum,
          addressIdx,
          addr,
          tkds,
          isTkdOnly,
          tkdOnlyKey: isTkdOnly ? ck : '',
        });
      });
    };

    Object.keys(zoneAccessData || {}).forEach((zoneNum) => {
      const addresses = zoneAccessData[zoneNum] || [];
      addresses.forEach((addr, addressIdx) => {
        addHouseBundles(zoneNum, addressIdx, addr, getDisplayTkdEntries(addr), false);
      });
    });

    map.forEach((arr) => {
      arr.sort((a, b) => compareAddressesSmart(a.addr && a.addr.address, b.addr && b.addr.address));
    });
    cachedBundleToAddressesKey = cacheKey;
    cachedBundleToAddressesMap = map;
    return map;
  }

  function openBundleHousesModal(bundle, housesList) {
    const items = Array.isArray(housesList) ? housesList : [];
    if (!items.length) return;

    const targetBundleId = String((bundle && (bundle.bundleId || bundle.id)) || '');

    let overlay = document.getElementById('bundle-houses-modal');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'bundle-houses-modal';
      overlay.className = 'modal-overlay';
      overlay.style.display = 'none';
      overlay.innerHTML = `
        <div class="modal bundle-houses-modal-card">
          <div class="modal-header">
            <div class="zone-modal-title">
              <span class="zone-modal-title__icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></span>
              <h3 id="bundle-houses-modal-title">Дома связки</h3>
            </div>
            <button type="button" class="modal-close zone-modal-close" id="close-bundle-houses-modal" aria-label="Закрыть">&times;</button>
          </div>
          <div class="modal-body" id="bundle-houses-modal-body"></div>
        </div>
      `;
      document.body.appendChild(overlay);
      const closeFn = () => { overlay.style.display = 'none'; };
      overlay.querySelector('#close-bundle-houses-modal')?.addEventListener('click', closeFn);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) closeFn(); });
    }

    const titleEl = overlay.querySelector('#bundle-houses-modal-title');
    const bodyEl = overlay.querySelector('#bundle-houses-modal-body');
    const titleLabel = `${bundle.zoneName || ''} · ${bundle.tkdRange || ''}`.trim();
    if (titleEl) titleEl.textContent = titleLabel;

    const countWord = pluralBundleRu(items.length, 'дом', 'дома', 'домов');
    const pinSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
    const mapSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>';

    bodyEl.innerHTML = `<p class="bundle-houses-subtitle">Эта связка открывает ${items.length} ${countWord} (нажми на дом, чтобы открыть схему):</p>`;

    items.forEach((h) => {
      const formattedAddr = formatAddress(h.addr.address);
      const accessHtml = h.isTkdOnly ? '' : buildAddressCardAccessHtml(h.addr);
      const tkdHtml = buildInlineEquipmentPillsHtml(h.tkds || [], 6);

      const row = document.createElement('div');
      row.className = 'bundle-house-row';
      row.innerHTML = `
        <div class="bundle-house-row__top">
          <span class="bundle-house-row__street">${pinSvg}<span>${escapeHtml(formattedAddr)}</span></span>
          <button type="button" class="access-search-item__map" title="Открыть на карте" aria-label="Открыть на карте">${mapSvg}</button>
        </div>
        ${accessHtml ? `<div class="bundle-house-row__meta">${accessHtml}</div>` : ''}
        ${tkdHtml ? `<div class="bundle-house-row__meta">${tkdHtml}</div>` : ''}
      `;

      row.querySelector('.access-search-item__map')?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (formattedAddr) openAddressMap(formattedAddr);
      });

      row.querySelectorAll('.tkd-chip--copyable[data-copy-tkd]').forEach((chip) => {
        chip.addEventListener('click', (e) => {
          e.stopPropagation();
          copyTextToClipboardWithToast(chip.dataset.copyTkd);
        });
      });

      row.querySelectorAll('.address-card__access-item--phone').forEach((link) => {
        link.addEventListener('click', (e) => {
          e.stopPropagation();
          if (link.classList.contains('address-card__access-item--multi-phone')) {
            e.preventDefault();
            const raw = link.dataset.raw || link.textContent || '';
            const phones = extractAllAccessPhones(raw);
            if (phones.length) openPhonePickerModal(raw, phones);
          }
        });
      });

      row.querySelectorAll('.address-card__access-item--code').forEach((codeBtn) => {
        codeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const code = codeBtn.dataset.code;
          if (!code) return;
          copyTextToClipboardWithToast(code);
        });
      });

      row.addEventListener('click', (e) => {
        if (e.target.closest('button, a, .tkd-chip--copyable')) return;
        overlay.style.display = 'none';
        closeBundleCatalogModal();
        currentZoneNum = parseInt(h.zoneNum, 10);
        showZoneAccessView(h.isTkdOnly ? 'tkd' : 'access');
        requestAnimationFrame(() => {
          let targetCard = null;
          if (h.isTkdOnly && h.tkdOnlyKey) {
            targetCard = Array.from(document.querySelectorAll('#zone-addresses .address-card[data-tkd-key]'))
              .find((c) => c.dataset.tkdKey === h.tkdOnlyKey) || null;
          } else {
            targetCard = document.querySelector(`#zone-addresses .address-card[data-idx="${h.addressIdx}"]`);
          }
          if (targetCard) {
            targetCard.classList.add('expanded');
            targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            scrollHouseSchemaToFirstTkd(targetCard);
          }
        });
      });

      bodyEl.appendChild(row);
    });

    overlay.style.display = 'flex';
  }

  function renderBundleSelect() {
    const zoneId = zoneSelect ? zoneSelect.value : '';
    if (!bundleList) return;

    bundleList.innerHTML = '';

    const bundleHousesMap = buildBundleToAddressesMap();
    const houseIconSvg = '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
    const hookPegSvg = '<svg width="24" height="20" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-linecap="round"><line x1="3" y1="3.5" x2="21" y2="3.5" stroke-width="1.6" stroke-opacity="0.35"/><circle cx="12" cy="3.5" r="2.2" fill="currentColor" stroke="none"/><rect x="10.3" y="5.5" width="3.4" height="10.5" rx="1.7" stroke-width="1.65"/></svg>';
    const keyTagSvg = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="M21 2l-9.6 9.6"/><path d="M15.5 7.5l3 3L22 7l-3-3"/></svg>';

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
      const isCabinet = bundleViewMode === 'cabinet';
      targetEl.classList.toggle('bundle-list--cabinet', isCabinet);

      if (!filteredBundles.length) {
        targetEl.classList.remove('bundle-list--cabinet');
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

      if (isCabinet) {
        // Group filtered bundles into clear Zone Shelves (like the real key board!)
        const zoneGroups = [];
        const groupMap = new Map();
        filteredBundles.forEach((b) => {
          const zKey = b.zoneId || b.zoneName || 'other';
          if (!groupMap.has(zKey)) {
            const g = { zoneId: b.zoneId, zoneName: b.zoneName, items: [] };
            groupMap.set(zKey, g);
            zoneGroups.push(g);
          }
          groupMap.get(zKey).items.push(b);
        });

        const useModalZoneTabs = Boolean(fromModal && !bundleSearchQuery.trim() && zoneGroups.length >= 2);
        let groupsToRender = zoneGroups;
        if (useModalZoneTabs) {
          const validZoneNums = zoneGroups.map((g) => String(getZoneNumberFromZoneId(g.zoneId) || '')).filter(Boolean);
          if (!modalCabinetActiveZone || !validZoneNums.includes(String(modalCabinetActiveZone))) {
            modalCabinetActiveZone = validZoneNums[0] || null;
          }
          groupsToRender = zoneGroups.filter((g) => String(getZoneNumberFromZoneId(g.zoneId) || '') === String(modalCabinetActiveZone));
        }

        groupsToRender.forEach((group) => {
          const zNum = getZoneNumberFromZoneId(group.zoneId);
          const shelf = document.createElement('div');
          shelf.className = 'cabinet-zone-shelf';
          if (zNum) shelf.dataset.zoneNum = String(zNum);

          const freeInGroup = group.items.filter((b) => !(state[b.bundleId] && state[b.bundleId].personName)).length;
          const rawDisplay = zNum ? String(getZoneDisplayName(zNum) || '') : '';
          const districtMatch = rawDisplay.match(/->\s*(.+)$/);
          const districtName = districtMatch ? districtMatch[1].trim() : '';

          const shelfHead = document.createElement('div');
          shelfHead.className = 'cabinet-zone-shelf__head';
          shelfHead.innerHTML =
            `<div class="cabinet-zone-shelf__title-wrap">` +
              `<span class="cabinet-zone-shelf__badge">${escapeHtml(group.zoneName.toUpperCase())}</span>` +
              (districtName ? `<span class="cabinet-zone-shelf__district">${escapeHtml(districtName)}</span>` : '') +
            `</div>` +
            `<span class="cabinet-zone-shelf__stats">${freeInGroup} / ${group.items.length} на месте</span>`;

          const shelfGrid = document.createElement('div');
          shelfGrid.className = 'cabinet-zone-shelf__grid';

          group.items.forEach((b) => {
            const taken = Boolean(state[b.bundleId]?.personName);
            const bundleState = state[b.bundleId];
            const isMine = Boolean(taken && currentUser && bundleState.personName === currentUser.name);
            const durationInfo = taken && bundleState && bundleState.takenAt ? formatHeldDuration(bundleState.takenAt) : null;
            const bundleHouses = bundleHousesMap.get(b.bundleId) || [];
            const matchedAddrs = addressMatchedMap.get(b.bundleId);

            const card = document.createElement('label');
            const isSelected = selectedBundleIds.has(b.bundleId);
            card.className = 'key-hook-card '
              + (taken ? (isMine ? 'key-hook-card--mine' : 'key-hook-card--taken') : 'key-hook-card--free')
              + (isSelected ? ' key-hook-card--selected' : '');

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.value = b.bundleId;
            checkbox.checked = isSelected;
            if (taken) checkbox.disabled = true;

            checkbox.addEventListener('change', () => {
              if (checkbox.checked) {
                selectedBundleIds.add(b.bundleId);
                card.classList.add('key-hook-card--selected');
              } else {
                selectedBundleIds.delete(b.bundleId);
                card.classList.remove('key-hook-card--selected');
              }
              const statusEl = card.querySelector('.key-hook__status');
              if (statusEl && !taken) {
                statusEl.className = 'key-hook__status ' + (checkbox.checked ? 'key-hook__status--selected' : 'key-hook__status--free');
                statusEl.textContent = checkbox.checked ? '✓ Взять' : 'На месте';
              }
              const otherContainer = fromModal ? bundleList : document.getElementById('bundle-modal-list');
              if (otherContainer) {
                const otherCb = otherContainer.querySelector(`input[type="checkbox"][value="${CSS.escape(b.bundleId)}"]`);
                if (otherCb) {
                  otherCb.checked = checkbox.checked;
                  const otherCard = otherCb.closest('.key-hook-card, .bundle-item');
                  if (otherCard) {
                    otherCard.classList.toggle('key-hook-card--selected', checkbox.checked);
                    otherCard.classList.toggle('bundle-item--selected', checkbox.checked);
                  }
                }
              }
              updateSelectedBundlesDisplay();
            });

            // 1. Hook / peg
            const peg = document.createElement('span');
            peg.className = 'key-hook__peg';
            peg.innerHTML = hookPegSvg;

            // 2. Compact hanging tag with TKD number right on the tag
            const tag = document.createElement('div');
            tag.className = 'key-hook__tag';

            const tkdEl = document.createElement('div');
            tkdEl.className = 'key-hook__tkd';
            tkdEl.innerHTML = (!taken ? `<span class="key-hook__key-inline">${keyTagSvg}</span>` : '') + `<span>${escapeHtml(b.tkdRange)}</span>`;
            tag.appendChild(tkdEl);

            if (matchedAddrs && matchedAddrs.length) {
              const addrEl = document.createElement('div');
              addrEl.className = 'key-hook__addr';
              addrEl.title = matchedAddrs.join(' · ');
              addrEl.innerHTML = buildKeyHookAddrHtml(matchedAddrs);
              tag.appendChild(addrEl);
            }

            if (bundleState && bundleState.comment) {
              const cEl = document.createElement('div');
              cEl.className = 'key-hook__comment';
              cEl.title = bundleState.comment;
              cEl.textContent = bundleState.comment;
              tag.appendChild(cEl);
            }

            const footer = document.createElement('div');
            footer.className = 'key-hook__footer';
            const statusEl = document.createElement('span');
            if (taken) {
              statusEl.className = 'key-hook__status ' + (isMine ? 'key-hook__status--mine' : 'key-hook__status--taken');
              statusEl.textContent = isMine ? 'У тебя' : bundleState.personName;
            } else if (isSelected) {
              statusEl.className = 'key-hook__status key-hook__status--selected';
              statusEl.textContent = '✓ Взять';
            } else {
              statusEl.className = 'key-hook__status key-hook__status--free';
              statusEl.textContent = 'Свободна';
            }
            footer.appendChild(statusEl);

            tag.appendChild(footer);

            if (bundleHouses.length) {
              const hBtn = document.createElement('button');
              hBtn.type = 'button';
              hBtn.className = 'bundle-houses-btn';
              hBtn.title = `Дома этой связки (${bundleHouses.length})`;
              hBtn.innerHTML = `${houseIconSvg}<span>${bundleHouses.length}</span>`;
              hBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                openBundleHousesModal(b, bundleHouses);
              });
              tag.appendChild(hBtn);
            }

            card.appendChild(checkbox);
            card.appendChild(peg);
            card.appendChild(tag);

            if (taken && bundleState && bundleState.personName) {
              if (fromModal) {
                card.title = isMine ? 'Эта связка сейчас у тебя' : `Связка у: ${bundleState.personName}`;
                card.addEventListener('click', (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (isMine) {
                    showToast('Эта связка сейчас у тебя', 'info');
                  } else {
                    const holderObj = Array.isArray(people) ? people.find((p) => p.name === bundleState.personName) : null;
                    const phonePart = holderObj && holderObj.phone ? ` · ${holderObj.phone}` : '';
                    showToast(`Связка у: ${bundleState.personName}${phonePart}`, 'info');
                  }
                });
              } else {
                card.title = `Открыть ключи: ${bundleState.personName}`;
                card.addEventListener('click', (e) => {
                  e.preventDefault();
                  selectedPerson = bundleState.personName;
                  renderPeople();
                  renderViewPanel();
                  if (viewPanel) viewPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                });
              }
            }

            shelfGrid.appendChild(card);
          });

          shelf.appendChild(shelfHead);
          shelf.appendChild(shelfGrid);
          targetEl.appendChild(shelf);
        });

        if (fromModal) {
          const jumpBar = document.getElementById('bundle-modal-zone-jump');
          if (jumpBar) {
            if (useModalZoneTabs) {
              jumpBar.innerHTML = '';
              zoneGroups.forEach((group) => {
                const zNum = getZoneNumberFromZoneId(group.zoneId);
                if (!zNum) return;
                const zStr = String(zNum);
                const rawDisplay = String(getZoneDisplayName(zNum) || '');
                const dm = rawDisplay.match(/->\s*(.+)$/);
                const tip = dm ? `Зона ${zStr} · ${dm[1].trim()}` : `Зона ${zStr}`;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'bundle-zone-jump-btn' + (zStr === String(modalCabinetActiveZone) ? ' is-active' : '');
                btn.textContent = zStr;
                btn.title = tip;
                btn.addEventListener('click', () => {
                  if (String(modalCabinetActiveZone) === zStr) return;
                  modalCabinetActiveZone = zStr;
                  renderBundleSelect();
                  targetEl.scrollTop = 0;
                });
                jumpBar.appendChild(btn);
              });
              jumpBar.style.display = 'flex';
            } else {
              jumpBar.style.display = 'none';
              jumpBar.innerHTML = '';
            }
          }
        }
        return;
      }

      if (fromModal) {
        const jumpBar = document.getElementById('bundle-modal-zone-jump');
        if (jumpBar) {
          jumpBar.style.display = 'none';
          jumpBar.innerHTML = '';
        }
      }

      let prevListZoneKey = null;
      filteredBundles.forEach((b) => {
        const curListZoneKey = b.zoneId || b.zoneName || '';
        if (!zoneId && prevListZoneKey !== null && prevListZoneKey !== curListZoneKey) {
          const zNum = getZoneNumberFromZoneId(b.zoneId);
          const rawDisplay = zNum ? String(getZoneDisplayName(zNum) || '') : '';
          const dm = rawDisplay.match(/->\s*(.+)$/);
          const dividerLabel = dm ? `${b.zoneName} · ${dm[1].trim()}` : b.zoneName;
          const divider = document.createElement('div');
          divider.className = 'bundle-list-zone-divider';
          divider.innerHTML = `<span>${escapeHtml(dividerLabel)}</span>`;
          targetEl.appendChild(divider);
        }
        prevListZoneKey = curListZoneKey;

        const taken = Boolean(state[b.bundleId]?.personName);
        const bundleState = state[b.bundleId];
        const durationInfo = taken && bundleState && bundleState.takenAt ? formatHeldDuration(bundleState.takenAt) : null;
        const isBundleOverdue = Boolean(taken && bundleState && bundleState.takenAt && isOverdue(bundleState.takenAt));
        const bundleHouses = bundleHousesMap.get(b.bundleId) || [];
        const matchedAddrs = addressMatchedMap.get(b.bundleId);

        const openHolderCard = (e) => {
          e.preventDefault();
          if (fromModal) {
            e.stopPropagation();
            const isHolderMe = Boolean(currentUser && bundleState.personName === currentUser.name);
            if (isHolderMe) {
              showToast('Эта связка сейчас у тебя', 'info');
            } else {
              const holderObj = Array.isArray(people) ? people.find((p) => p.name === bundleState.personName) : null;
              const phonePart = holderObj && holderObj.phone ? ` · ${holderObj.phone}` : '';
              showToast(`Связка у: ${bundleState.personName}${phonePart}`, 'info');
            }
            return;
          }
          selectedPerson = bundleState.personName;
          renderPeople();
          renderViewPanel();
          if (viewPanel) viewPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        };

        const createHousesBtn = () => {
          if (!bundleHouses.length) return null;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'bundle-houses-btn';
          btn.title = `Дома этой связки (${bundleHouses.length})`;
          btn.innerHTML = `${houseIconSvg}<span>${bundleHouses.length}</span>`;
          btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openBundleHousesModal(b, bundleHouses);
          });
          return btn;
        };

        // Classic list view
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

        const dot = document.createElement('span');
        dot.className = 'bundle-status-dot ' + (isBundleOverdue ? 'bundle-status-dot--overdue' : (taken ? 'bundle-status-dot--taken' : 'bundle-status-dot--free'));

        const text = document.createElement('span');
        text.className = 'bundle-item__title';
        if (zoneId) {
          text.innerHTML = `<span class="bundle-item__zone">ТКД</span> <span class="bundle-item__tkd">${escapeHtml(b.tkdRange)}</span>`;
        } else {
          text.innerHTML = `<span class="bundle-item__zone">${escapeHtml(b.zoneName)}</span> <span class="bundle-item__sep">·</span> <span class="bundle-item__tkd">${escapeHtml(b.tkdRange)}</span>`;
        }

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

        const hBtn = createHousesBtn();
        if (hBtn) meta.appendChild(hBtn);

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

        if (taken && bundleState && bundleState.personName) {
          label.title = `Открыть ключи: ${bundleState.personName}`;
          label.addEventListener('click', openHolderCard);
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

  function syncActionsSectionBottomClearance() {
    if (!bundleList) return;
    const actionsSection = bundleList.closest('.actions-section');
    const peopleSection = document.getElementById('people-section');
    if (!actionsSection) return;

    actionsSection.style.marginBottom = '';

    if (
      !peopleSection ||
      peopleSection.offsetParent === null ||
      bundleList.offsetParent === null ||
      window.innerWidth > 640 ||
      !bundleList.classList.contains('bundle-list--cabinet') ||
      (selectedBundlesList && selectedBundlesList.classList.contains('selected-bundles--visible'))
    ) {
      return;
    }

    const baseMarginBottom = parseFloat(getComputedStyle(actionsSection).marginBottom) || 0;
    const peopleDocTop = peopleSection.getBoundingClientRect().top + window.scrollY;
    const shortfall = Math.ceil(window.innerHeight - peopleDocTop) + 12;
    if (shortfall > 0 && shortfall <= 260) {
      actionsSection.style.marginBottom = (baseMarginBottom + shortfall) + 'px';
    }
  }

  function syncBundleListMaxHeight() {
    if (!bundleList) return;
    requestAnimationFrame(() => {
      if (bundleList.offsetParent === null) return;
      if (bundleList.classList.contains('bundle-list--cabinet')) {
        const shelves = bundleList.querySelectorAll('.cabinet-zone-shelf');
        if (shelves.length > 1) {
          const firstShelf = shelves[0];
          const listStyle = getComputedStyle(bundleList);
          const padBottom = parseFloat(listStyle.paddingBottom) || 0;
          const borderTop = parseFloat(listStyle.borderTopWidth) || 0;
          const borderBottom = parseFloat(listStyle.borderBottomWidth) || 0;
          const exactShelfH = firstShelf.offsetTop + firstShelf.offsetHeight + padBottom + borderTop + borderBottom;
          const clampedH = Math.min(Math.max(Math.ceil(exactShelfH), 360), 460);
          bundleList.style.maxHeight = clampedH + 'px';
        } else {
          bundleList.style.maxHeight = 'none';
        }
        syncActionsSectionBottomClearance();
        return;
      }
      const items = bundleList.querySelectorAll('.bundle-item');
      if (items.length > 5) {
        const fifth = items[4];
        if (!fifth || fifth.offsetHeight <= 0) {
          syncActionsSectionBottomClearance();
          return;
        }
        const listStyle = getComputedStyle(bundleList);
        const padBottom = parseFloat(listStyle.paddingBottom) || 0;
        const borderTop = parseFloat(listStyle.borderTopWidth) || 0;
        const borderBottom = parseFloat(listStyle.borderBottomWidth) || 0;
        const exactHeight = fifth.offsetTop + fifth.offsetHeight + padBottom + borderTop + borderBottom;
        bundleList.style.maxHeight = Math.ceil(exactHeight) + 'px';
      } else {
        bundleList.style.maxHeight = 'none';
      }
      syncActionsSectionBottomClearance();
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
    const initialTarget = (preselectTargetName && availablePeople.some((p) => p.name === preselectTargetName))
      ? preselectTargetName
      : availablePeople[0].name;
    if (selectEl) selectEl.value = initialTarget;

    // Populate custom dark employee picker (no native white Android select)
    const pickerEl = document.getElementById('transfer-person-picker');
    const triggerEl = document.getElementById('transfer-person-trigger');
    const labelEl = document.getElementById('transfer-person-label');
    const menuEl = document.getElementById('transfer-person-menu');
    if (pickerEl && triggerEl && labelEl && menuEl) {
      const closeTransferMenu = () => {
        menuEl.style.display = 'none';
        pickerEl.classList.remove('is-open');
        triggerEl.setAttribute('aria-expanded', 'false');
      };
      const openTransferMenu = () => {
        menuEl.style.display = 'block';
        pickerEl.classList.add('is-open');
        triggerEl.setAttribute('aria-expanded', 'true');
      };

      if (!triggerEl.dataset.wired) {
        triggerEl.dataset.wired = '1';
        triggerEl.addEventListener('click', (e) => {
          e.stopPropagation();
          if (menuEl.style.display === 'none') openTransferMenu();
          else closeTransferMenu();
        });
        document.addEventListener('click', (e) => {
          if (!pickerEl.contains(e.target)) closeTransferMenu();
        });
      }

      const checkSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
      const renderTransferMenu = (selectedName) => {
        labelEl.textContent = selectedName || 'Выберите сотрудника';
        menuEl.innerHTML = '';
        availablePeople.forEach((p) => {
          const isSelected = p.name === selectedName;
          const tone = getPersonAvatarTone(p.name);
          const initials = getPersonInitials(p.name);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'history-person-picker__opt' + (isSelected ? ' is-selected' : '');
          btn.setAttribute('role', 'option');
          btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
          btn.innerHTML =
            `<span class="history-person-picker__avatar" style="background: ${tone.bg}; border-color: ${tone.border}; color: ${tone.color};">${escapeHtml(initials)}</span>` +
            `<span class="history-person-picker__opt-name">${escapeHtml(p.name)}</span>` +
            (isSelected ? `<span class="history-person-picker__check">${checkSvg}</span>` : '');
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (selectEl) selectEl.value = p.name;
            renderTransferMenu(p.name);
            closeTransferMenu();
          });
          menuEl.appendChild(btn);
        });
      };

      closeTransferMenu();
      renderTransferMenu(initialTarget);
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
        const phoneIconSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
        viewPersonPhone.innerHTML = `${phoneIconSvg}<span>${escapeHtml(person.phone)}</span>`;
        viewPersonPhone.classList.add('view-person-phone--call');
        viewPersonPhone.href = `tel:${telHref || person.phone}`;
        viewPersonPhone.style.display = 'inline-flex';
        viewPersonPhone.title = 'Нажми для звонка';
        if (isAdmin() && viewPersonPhoneEdit) {
          viewPersonPhoneEdit.style.display = 'inline-flex';
          viewPersonPhoneEdit.onclick = (e) => {
            e.preventDefault();
            openPhoneEditor();
          };
        }
      } else if (isAdmin()) {
        viewPersonPhone.classList.remove('view-person-phone--call');
        viewPersonPhone.textContent = '+ Добавить телефон';
        viewPersonPhone.href = '#';
        viewPersonPhone.style.display = 'inline-flex';
        viewPersonPhone.title = 'Нажми для добавления телефона';
        viewPersonPhone.onclick = (e) => {
          e.preventDefault();
          openPhoneEditor();
        };
      } else {
        viewPersonPhone.classList.remove('view-person-phone--call');
        viewPersonPhone.style.display = 'none';
      }
    } else {
      viewPersonPhone.classList.remove('view-person-phone--call');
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
      selectedPerson = null;
      viewPanel.style.display = 'none';
      viewKeysInfo.textContent = '';
      viewBundles.innerHTML = '';
      viewButtons.innerHTML = '';
      renderPeople();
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
    const syncViewToggleAllBtn = () => {
      const btn = viewKeysInfo.querySelector('.view-keys-toggle-btn');
      if (!btn) return;
      const allSelected = personBundles.every((b) => selectedReturnBundleIds.has(b.bundleId));
      btn.textContent = allSelected ? 'Снять все' : 'Выбрать все';
    };

    if (canReturn) {
      const toggleHtml = personBundles.length > 1
        ? '<button type="button" class="view-keys-toggle-btn">Снять все</button>'
        : '';
      viewKeysInfo.innerHTML = `<span class="view-keys-info__text">Всего: <strong>${personBundles.length}</strong> ${countWord} · выбери, какие вернуть</span>${toggleHtml}`;
      const toggleBtn = viewKeysInfo.querySelector('.view-keys-toggle-btn');
      if (toggleBtn) {
        syncViewToggleAllBtn();
        toggleBtn.addEventListener('click', () => {
          const allSelected = personBundles.every((b) => selectedReturnBundleIds.has(b.bundleId));
          personBundles.forEach((b) => {
            if (allSelected) {
              selectedReturnBundleIds.delete(b.bundleId);
            } else {
              selectedReturnBundleIds.add(b.bundleId);
            }
          });
          viewBundles.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
            cb.checked = !allSelected;
          });
          syncViewToggleAllBtn();
        });
      }
    } else {
      viewKeysInfo.innerHTML = `<span class="view-keys-info__text">Всего: <strong>${personBundles.length}</strong> ${countWord}</span>`;
    }

    viewBundles.innerHTML = '';
    const viewBundleHousesMap = buildBundleToAddressesMap();
    const viewHouseSvg = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';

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
        syncViewToggleAllBtn();
      });
      
      const label = document.createElement('label');
      label.className = 'view-bundle-label';
      label.innerHTML = `<span class="bundle-item__zone">${escapeHtml(bundle.zoneName)}</span> <span class="bundle-item__sep">·</span> <span class="bundle-item__tkd">${escapeHtml(bundle.tkdRange)}</span>`;
      const bHouses = viewBundleHousesMap.get(bundle.bundleId) || [];
      if (bHouses.length) {
        const hBtn = document.createElement('button');
        hBtn.type = 'button';
        hBtn.className = 'bundle-houses-btn';
        hBtn.title = `Дома этой связки (${bHouses.length})`;
        hBtn.innerHTML = `${viewHouseSvg}<span>${bHouses.length}</span>`;
        hBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openBundleHousesModal(bundle, bHouses);
        });
        label.appendChild(hBtn);
      }
      
      const timeInfo = document.createElement('span');
      timeInfo.className = 'view-bundle-time';
      timeInfo.textContent = `Взято: ${formatTime(bundle.takenAt)}`;

      const rightCol = document.createElement('div');
      rightCol.className = 'view-bundle-right';
      rightCol.appendChild(timeInfo);
      rightCol.appendChild(createBundleCommentEditor(bundle.bundleId, bundle.comment || '', { showCancel: false, tkdRange: bundle.tkdRange, houses: bHouses }));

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
    returnBtn.className = 'btn btn-return btn-return--primary';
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
      await returnKeys(bundleIds);
      selectedPerson = null;
      renderPeople();
      renderViewPanel();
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
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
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
    if (currentActivity === 'keys') {
      renderBundleSelect();
      bundlesListDirty = false;
    } else {
      bundlesListDirty = true;
    }
    updateSelectedBundlesDisplay();
    renderPeople();
    if (selectedPerson) renderViewPanel();
    renderOverdueNotification();
    renderMyKeysBar();
    updateHistoryPersonFilter();
    renderHistory();
    if (currentActivity === 'access') {
      renderAccessAdminLog();
      adminLogDirty = false;
      syncAccessTkdBundlePills();
      tkdPillsDirty = false;
    } else {
      adminLogDirty = true;
      tkdPillsDirty = true;
    }
    
    // Show/hide people section based on whether any keys are taken and activity
    const hasTakenKeys = Object.keys(state).some(key => state[key] && state[key].personName);
    if (peopleSection) {
      peopleSection.style.display = (currentActivity === 'keys' && hasTakenKeys) ? 'block' : 'none';
    }
  }

  const historyPersonPicker = document.getElementById('history-person-picker');
  const historyPersonTrigger = document.getElementById('history-person-trigger');
  const historyPersonLabel = document.getElementById('history-person-label');
  const historyPersonMenu = document.getElementById('history-person-menu');

  function closeHistoryPersonMenu() {
    if (historyPersonPicker) historyPersonPicker.classList.remove('is-open');
    if (historyPersonMenu) historyPersonMenu.style.display = 'none';
    if (historyPersonTrigger) historyPersonTrigger.setAttribute('aria-expanded', 'false');
  }

  if (historyPersonTrigger && historyPersonMenu && historyPersonPicker) {
    historyPersonTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !historyPersonPicker.classList.contains('is-open');
      if (willOpen) {
        historyPersonPicker.classList.add('is-open');
        historyPersonMenu.style.display = 'flex';
        historyPersonTrigger.setAttribute('aria-expanded', 'true');
      } else {
        closeHistoryPersonMenu();
      }
    });

    document.addEventListener('click', (e) => {
      if (historyPersonPicker.classList.contains('is-open') && !historyPersonPicker.contains(e.target)) {
        closeHistoryPersonMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && historyPersonPicker.classList.contains('is-open')) {
        closeHistoryPersonMenu();
      }
    });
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
    const resolvedVal = (currentValue && uniquePeople.includes(currentValue)) ? currentValue : '';
    historyPersonFilter.value = resolvedVal;
    if (historyPersonLabel) {
      historyPersonLabel.textContent = resolvedVal || 'Все сотрудники';
    }

    if (historyPersonMenu) {
      const checkSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
      const usersSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
      historyPersonMenu.innerHTML = '';

      const appendOption = (value, labelText, isAll = false) => {
        const isSelected = value === resolvedVal;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'history-person-picker__opt' + (isSelected ? ' is-selected' : '');
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');

        let avatarHtml = '';
        if (isAll) {
          avatarHtml = `<span class="history-person-picker__avatar history-person-picker__avatar--all">${usersSvg}</span>`;
        } else {
          const initials = getPersonInitials(labelText);
          const tone = getPersonAvatarTone(labelText);
          avatarHtml = `<span class="history-person-picker__avatar" style="background:${tone.bg};border-color:${tone.border};color:${tone.color};">${escapeHtml(initials)}</span>`;
        }

        btn.innerHTML =
          avatarHtml +
          `<span class="history-person-picker__opt-name">${escapeHtml(labelText)}</span>` +
          (isSelected ? `<span class="history-person-picker__check">${checkSvg}</span>` : '');

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          historyPersonFilter.value = value;
          historyFilterPerson = value;
          if (historyPersonLabel) historyPersonLabel.textContent = labelText;
          closeHistoryPersonMenu();
          updateHistoryPersonFilter();
          loadHistory({ append: false });
        });
        historyPersonMenu.appendChild(btn);
      };

      appendOption('', 'Все сотрудники', true);
      uniquePeople.forEach((person) => appendOption(person, person, false));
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
  function parseAddressForSort(rawAddr) {
    const clean = String(formatAddress(rawAddr) || rawAddr || '')
      .trim()
      .replace(/\[[^\]]*\]/g, '')
      .replace(/^(?:вул\.?|ул\.?|улица|вулиця|проспект|просп\.?|пр-т\.?|пр\.?|бульвар|бульв\.?|бул\.?|б-р\.?|б\.|провулок|пров\.?|пер\.?|переулок|площа|площадь|пл\.?)\s+/i, '')
      .replace(/\s+/g, ' ')
      .trim();

    // Поддержка нескольких домов в одной записи: "Нижня Горова, 2, 4" -> улица "Нижня Горова", номера [2, 4]
    const multiMatch = clean.match(/^(.*?)[,\s]+(\d+(?:\s*\/\s*\d+)?[а-яА-ЯіїєґІЇЄҐa-zA-Z]*(?:\s*,\s*\d+(?:\s*\/\s*\d+)?[а-яА-ЯіїєґІЇЄҐa-zA-Z]*)+)$/);
    let streetRaw = clean;
    let num = Number.POSITIVE_INFINITY;
    let sub = 0;
    let suffix = '';
    if (multiMatch && multiMatch[1].trim()) {
      streetRaw = multiMatch[1].trim().replace(/,$/, '');
      const firstToken = multiMatch[2].split(',')[0].trim();
      const fm = firstToken.match(/^(\d+)(?:\s*\/\s*(\d+))?([а-яА-ЯіїєґІЇЄҐa-zA-Z]*)$/);
      if (fm) {
        num = parseInt(fm[1], 10);
        sub = fm[2] ? parseInt(fm[2], 10) : 0;
        suffix = String(fm[3] || '').toLowerCase();
      }
    } else {
      const m = clean.match(/^(.*?)[,\s]+(\d+)\s*(?:\/\s*(\d+))?\s*([а-яА-ЯіїєґІЇЄҐa-zA-Z]*)$/);
      if (m && m[1].trim()) {
        streetRaw = m[1].trim();
        num = parseInt(m[2], 10);
        sub = m[3] ? parseInt(m[3], 10) : 0;
        suffix = String(m[4] || '').toLowerCase();
      }
    }

    const streetBase = normalizeStreetBaseKey(streetRaw);
    const streetCanon = STREET_ALIAS_INDEX.toCanon.get(streetBase) || streetBase;

    return { streetCanon, streetRaw: streetRaw.toLowerCase(), num, sub, suffix };
  }

  function resolvePreferredZoneStreetAddress(zoneNum, rawAddress) {
    const formatted = formatAddress(rawAddress);
    const parsed = parseAddressForSort(formatted);
    if (!parsed.streetCanon || !STREET_ALIAS_INDEX.toCanon.has(parsed.streetCanon)) return rawAddress;

    // Принудительное отображение: команда использует «Гагаріна», а не «Володимира Великого»
    const FORCED_STREET_DISPLAY = { [normalizeStreetBaseKey('Гагаріна')]: 'Гагаріна' };
    const forcedStreet = FORCED_STREET_DISPLAY[parsed.streetCanon];
    if (forcedStreet) {
      const curSt = extractStreetOnly(formatted);
      if (!curSt || normalizeStreetBaseKey(curSt) === normalizeStreetBaseKey(forcedStreet)) return rawAddress;
      const numP = formatted.slice(curSt.length).replace(/^[\s,]+/, '').trim();
      return numP ? `${forcedStreet}, ${numP}` : forcedStreet;
    }

    const zoneList = zoneAccessData[String(zoneNum)] || [];
    if (!zoneList.length) return rawAddress;

    const counts = new Map();
    zoneList.forEach((item) => {
      const p = parseAddressForSort(item && item.address);
      if (p.streetCanon !== parsed.streetCanon) return;
      const stLabel = extractStreetOnly(formatAddress(item.address));
      if (stLabel) counts.set(stLabel, (counts.get(stLabel) || 0) + 1);
    });
    if (!counts.size) return rawAddress;

    let bestStreet = '';
    let bestCount = 0;
    counts.forEach((cnt, st) => {
      if (cnt > bestCount) {
        bestCount = cnt;
        bestStreet = st;
      }
    });
    if (!bestStreet) return rawAddress;

    const currentStreet = extractStreetOnly(formatted);
    if (!currentStreet || normalizeStreetBaseKey(currentStreet) === normalizeStreetBaseKey(bestStreet)) {
      return rawAddress;
    }

    const numPart = formatted.slice(currentStreet.length).replace(/^[\s,]+/, '').trim();
    return numPart ? `${bestStreet}, ${numPart}` : bestStreet;
  }

  function hasValidHouseNumber(rawAddr) {
    const parsed = parseAddressForSort(rawAddr);
    return Boolean(parsed && parsed.streetRaw && parsed.streetRaw.length >= 2 && Number.isFinite(parsed.num));
  }

  function expandAddressCanonKeys(rawAddr) {
    const clean = String(formatAddress(rawAddr) || rawAddr || '')
      .trim()
      .replace(/\[[^\]]*\]/g, '')
      .replace(/^(?:вул\.?|ул\.?|улица|вулиця|проспект|просп\.?|пр-т\.?|пр\.?|бульвар|бульв\.?|бул\.?|б-р\.?|б\.|провулок|пров\.?|пер\.?|переулок|площа|площадь|пл\.?)\s+/i, '')
      .replace(/\s+/g, ' ')
      .trim();
    const multiMatch = clean.match(/^(.*?)[,\s]+(\d+(?:\s*\/\s*\d+)?[а-яА-ЯіїєґІЇЄҐa-zA-Z]*(?:\s*,\s*\d+(?:\s*\/\s*\d+)?[а-яА-ЯіїєґІЇЄҐa-zA-Z]*)+)$/);
    if (multiMatch && multiMatch[1].trim()) {
      const st = multiMatch[1].trim().replace(/,$/, '');
      const pStreet = parseAddressForSort(`${st} 1`).streetCanon;
      if (pStreet) {
        const keys = [];
        multiMatch[2].split(',').forEach((tok) => {
          const fm = tok.trim().match(/^(\d+)(?:\s*\/\s*(\d+))?([а-яА-ЯіїєґІЇЄҐa-zA-Z]*)$/);
          if (fm) {
            keys.push(`${pStreet}::${parseInt(fm[1], 10)}::${fm[2] ? parseInt(fm[2], 10) : 0}::${String(fm[3] || '').toLowerCase()}`);
          }
        });
        if (keys.length) return keys;
      }
    }
    const single = buildAddressCanonKey(rawAddr);
    return single ? [single] : [];
  }

  function compareAddressesSmart(rawA, rawB) {
    const a = parseAddressForSort(rawA);
    const b = parseAddressForSort(rawB);
    const stCmp = a.streetCanon.localeCompare(b.streetCanon, ['uk', 'ru'], { sensitivity: 'base' });
    if (stCmp !== 0) return stCmp;
    if (a.num !== b.num) return a.num - b.num;
    if (a.sub !== b.sub) return a.sub - b.sub;
    const sufCmp = a.suffix.localeCompare(b.suffix, ['uk', 'ru'], { sensitivity: 'base' });
    if (sufCmp !== 0) return sufCmp;
    return a.streetRaw.localeCompare(b.streetRaw, ['uk', 'ru'], { numeric: true, sensitivity: 'base' });
  }

  function tkdCodeMatchesQuery(rawTkd, rawQuery) {
    const tkdVal = String(rawTkd || '').toLowerCase().replace(/\s+/g, '');
    const qComp = String(rawQuery || '').toLowerCase().replace(/\s+/g, '');
    if (!tkdVal || !qComp) return false;

    const getNumVariants = (numStr) => {
      const variants = [numStr];
      // Сокращённый номер с бирки ключа (например 7_1024 -> на бирке 124, 9_2013 -> 213, 10_3021 -> 321)
      if (numStr.length >= 3 && numStr[1] === '0') {
        variants.push(numStr[0] + numStr.slice(2));
      }
      return variants;
    };

    const qPref = qComp.match(/^(\d+)[_-](.*)$/);
    if (qPref) {
      const qZone = qPref[1];
      const qRest = qPref[2];
      const tPref = tkdVal.match(/^(\d+)[_-](.*)$/);
      if (!tPref || tPref[1] !== qZone) return false;
      if (!qRest) return true;
      const qRestClean = qRest.replace(/[_-]/g, '');
      const tVariants = getNumVariants(tPref[2]);
      return tVariants.some((tv) => tv.startsWith(qRest) || tv.replace(/[_-]/g, '').startsWith(qRestClean));
    }

    if (/^\d+$/.test(qComp)) {
      const tPref = tkdVal.match(/^(\d+)[_-](.*)$/);
      if (tPref) {
        const tVariants = getNumVariants(tPref[2]);
        return tVariants.some((tv) => tv.startsWith(qComp) || tv.includes(qComp))
          || (qComp.length >= 4 && tkdVal.replace(/[_-]/g, '').includes(qComp));
      }
      return tkdVal.includes(qComp);
    }

    return tkdVal.includes(qComp) || tkdVal.replace(/[_-]/g, '').includes(qComp.replace(/[_-]/g, ''));
  }

  function filterAccessAddressesBySearch() {
    const results = [];
    const rawQuery = accessAddressSearchQuery.trim();
    if (!rawQuery) return results;

    const qLower = rawQuery.toLowerCase();
    const qCompact = qLower.replace(/\s+/g, '');
    const isTkdQuery = /^\d+[_-]\d*(?:[_-]\d*)?$/.test(qCompact);
    const normQuery = normalizeCyrillicForKeys(rawQuery);
    const seenCanonKeys = new Set();
    const seenTkdCodes = new Set();

    Object.keys(zoneAccessData).forEach((zoneNum) => {
      const addresses = zoneAccessData[zoneNum] || [];
      addresses.forEach((addr, addressIdx) => {
        const fullAddress = String(addr.address || '').trim();
        expandAddressCanonKeys(fullAddress).forEach((ck) => {
          if (ck) seenCanonKeys.add(ck);
        });

        const accessItems = getAddressAccessItems(addr);
        const codeStr = accessItems.join(' · ');
        const tkdEntries = getDisplayTkdEntries(addr);
        tkdEntries.forEach((e) => {
          const code = String((e && e.tkd) || '').trim().toLowerCase();
          if (code) seenTkdCodes.add(code);
        });

        let score = -1;
        let matchType = 'address';

        if (!isTkdQuery && fullAddress) {
          const smartAddrScore = smartMatchScore(rawQuery, fullAddress);
          if (smartAddrScore >= 0) {
            score = smartAddrScore;
          }
        }

        if (score < 0 && tkdEntries.length) {
          const tkdHit = tkdEntries.some((entry) => tkdCodeMatchesQuery(entry && entry.tkd, qCompact));
          if (tkdHit) {
            score = 2;
            matchType = 'tkd';
          }
        }

        if (score < 0 && accessItems.length) {
          const qDigits = qLower.replace(/\D/g, '');
          let bestAccessScore = -1;
          for (const itemText of accessItems) {
            const low = itemText.toLowerCase();
            if (low.includes(qLower) || (qDigits.length >= 4 && low.replace(/\D/g, '').includes(qDigits))) {
              bestAccessScore = 8;
              break;
            }
            if (normQuery.length >= 3) {
              const s = smartMatchScore(rawQuery, itemText);
              if (s >= 0 && (bestAccessScore < 0 || s + 9 < bestAccessScore)) {
                bestAccessScore = s + 9;
              }
            }
          }
          if (bestAccessScore >= 0) {
            score = bestAccessScore;
            matchType = 'code';
          }
        }

        if (score < 0) return;

        results.push({
          zoneNum,
          zoneName: getZoneDisplayName(zoneNum),
          address: fullAddress,
          addressIdx,
          tkdOnlyKey: '',
          isTkdOnly: false,
          addr,
          code: codeStr,
          tkdEntries,
          matchType,
          score,
        });
      });
    });

    // Ищем также по всем остальным домам с ТКД из справочника города (все 599 домов / 975 ТКД)
    if (Array.isArray(cityTkdHouses) && cityTkdHouses.length) {
      cityTkdHouses.forEach((h) => {
        const fullAddress = String(h && h.address || '').trim();
        if (!fullAddress) return;
        const ck = buildAddressCanonKey(fullAddress);
        if (ck && seenCanonKeys.has(ck)) return;

        const tkdEntries = Array.isArray(h.tkdEntries) ? h.tkdEntries : [];
        const hasOverlapTkd = tkdEntries.some((e) => {
          const code = String((e && e.tkd) || '').trim().toLowerCase();
          return code && seenTkdCodes.has(code);
        });
        if (hasOverlapTkd) return;
        let score = -1;
        let matchType = 'address';

        if (!isTkdQuery) {
          const smartAddrScore = smartMatchScore(rawQuery, fullAddress);
          if (smartAddrScore >= 0) {
            score = smartAddrScore;
          }
        }

        if (score < 0 && tkdEntries.length) {
          const tkdHit = tkdEntries.some((entry) => tkdCodeMatchesQuery(entry && entry.tkd, qCompact));
          if (tkdHit) {
            score = 2;
            matchType = 'tkd';
          }
        }

        if (score < 0) return;
        if (ck) seenCanonKeys.add(ck);

        const zoneNum = String(h.zone || '');
        const displayAddress = resolvePreferredZoneStreetAddress(zoneNum, fullAddress);
        results.push({
          zoneNum,
          zoneName: getZoneDisplayName(zoneNum),
          address: displayAddress,
          addressIdx: -1,
          tkdOnlyKey: ck || `${zoneNum}::${fullAddress}`,
          isTkdOnly: true,
          addr: { address: displayAddress, tkdEntries },
          code: '',
          tkdEntries,
          matchType,
          score,
        });
      });
    }

    // Если нашлись прямые совпадения по адресу или ТКД — не подмешиваем случайный шум из заметок доступа
    // (например, запрос "Пере" для "Перемоги" не должен тянуть "передліфтова" / "перейти")
    const hasAddressOrTkdMatch = results.some((r) => r.matchType === 'address' || r.matchType === 'tkd');
    const qDigitsOnly = qLower.replace(/\D/g, '');
    const isPhoneOrCodeQuery = qDigitsOnly.length >= 4 && !/[a-zа-яёіїєґ]/i.test(rawQuery);
    let finalResults = (hasAddressOrTkdMatch && !isPhoneOrCodeQuery)
      ? results.filter((r) => r.matchType !== 'code')
      : results;

    // Если есть улицы, слова которых НАЧИНАЮТСЯ с запроса (например "Шев" -> "Шевченка"),
    // отсекаем случайные совпадения из середины чужого слова ("Гру-шев-ського").
    // Учитываем и альтернативные названия улицы (старое <-> новое), синонимы и инициалы ("Г. Дніпра", "В. Чорновола").
    const letterQueryTokens = normQuery.split(/\s+/).filter((t) => t.length >= 2 && /[a-zа-я]/i.test(t) && !ADDRESS_STOP_WORDS_KEYS.has(t));
    if (!isTkdQuery && letterQueryTokens.length) {
      const tokenMatchesWordPrefix = (qt, words) => {
        const qtCanon = getCanonicalWord(qt);
        return words.some((w) => {
          if (w.startsWith(qt)) return true;
          const wCanon = getCanonicalWord(w);
          if (wCanon === qtCanon || wCanon.startsWith(qtCanon)) return true;
          if (w.length === 1 && /[a-zа-я]/.test(w) && (qt.startsWith(w) || qtCanon.startsWith(w))) return true;
          return false;
        });
      };
      const hasWordPrefixMatch = (addrStr) => {
        const words = normalizeCyrillicForKeys(addrStr).split(/\s+/).filter(Boolean);
        if (letterQueryTokens.every((qt) => tokenMatchesWordPrefix(qt, words))) return true;
        const aliasPhrases = getStreetAliasPhrases(addrStr);
        return aliasPhrases.some((ap) => {
          const aWords = ap.split(/\s+/).filter(Boolean);
          return letterQueryTokens.every((qt) => tokenMatchesWordPrefix(qt, aWords));
        });
      };
      const prefixHits = finalResults.filter((r) => r.matchType === 'address' && hasWordPrefixMatch(r.address));
      if (prefixHits.length > 0) {
        finalResults = finalResults.filter((r) => r.matchType !== 'address' || hasWordPrefixMatch(r.address));
      }
    }

    const queryParsedSort = parseAddressForSort(rawQuery);
    const queryExactNum = Number.isFinite(queryParsedSort.num) ? queryParsedSort.num : null;
    const isExactHouseMatch = (item) => {
      if (queryExactNum === null || item.matchType !== 'address') return false;
      const keys = expandAddressCanonKeys(item.address);
      if (keys.some((k) => {
        const parts = k.split('::');
        return Number(parts[1]) === queryExactNum;
      })) return true;
      const p = parseAddressForSort(item.address);
      return Number.isFinite(p.num) && p.num === queryExactNum;
    };

    finalResults.sort((a, b) => {
      // Если введён номер дома (например "Перемоги 6") — точные совпадения номера (6) всегда идут ПЕРВЫМИ выше префиксных (60, 62)
      if (queryExactNum !== null) {
        const exactA = isExactHouseMatch(a) ? 0 : 1;
        const exactB = isExactHouseMatch(b) ? 0 : 1;
        if (exactA !== exactB) return exactA - exactB;
      }
      // Group direct address matches (including "бульвар Шевченка", "Б. Шевченка", "Шевченка") into one tier so house numbers stay strictly ascending
      const tierA = a.matchType === 'address' && (a.score || 0) <= 5 ? 0 : (a.score || 0) + 10;
      const tierB = b.matchType === 'address' && (b.score || 0) <= 5 ? 0 : (b.score || 0) + 10;
      if (tierA !== tierB) return tierA - tierB;
      return compareAddressesSmart(a.address, b.address);
    });
    return finalResults;
  }

  // Render access address/TKD search results
  function renderAccessAddressSearchResults() {
    if (!accessAddressSearchResults) return;

    const list = filterAccessAddressesBySearch();
    accessAddressSearchResults.innerHTML = '';

    if (!list.length) {
      const rawQ = accessAddressSearchQuery.trim();
      const canQuickAdd = rawQ.length >= 3 && /[a-zа-яёіїєґ]/i.test(rawQ) && !/^\d+[_-]\d*$/.test(rawQ.replace(/\s+/g, ''));
      if (canQuickAdd) {
        const prettyAddr = formatAddress(rawQ);
        const guessed = guessZoneForAddress(prettyAddr);
        const zoneTag = guessed ? `<span class="search-quick-add-btn__zone">Зона ${escapeHtml(guessed.zone)}</span>` : '';
        accessAddressSearchResults.innerHTML = `
          <div class="search-no-results-box">
            <p class="search-no-results">Ничего не найдено</p>
            <button type="button" class="search-quick-add-btn" id="btn-search-quick-add">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              <span>Добавить «${escapeHtml(prettyAddr)}»</span>
              ${zoneTag}
            </button>
          </div>
        `;
        const quickBtn = accessAddressSearchResults.querySelector('#btn-search-quick-add');
        if (quickBtn) {
          quickBtn.addEventListener('click', () => {
            openAddAddressModal({
              address: prettyAddr,
              zone: guessed ? guessed.zone : '',
              zoneAutoGuessed: Boolean(guessed),
              focusCode: true,
            });
          });
        }
      } else {
        accessAddressSearchResults.innerHTML = '<p class="search-no-results">Ничего не найдено</p>';
      }
      accessAddressSearchResults.style.display = '';
      return;
    }

    list.forEach((item) => {
      const zoneNum = item.zoneNum;
      const formattedAddr = formatAddress(item.address);
      const cleanZoneTitle = String(item.zoneName || '')
        .replace(/^[^\p{L}\p{N}]+/u, '')
        .replace(/\s*->\s*/g, ' · ')
        .trim() || `Зона ${zoneNum}`;

      const tkdPillsHtml = buildInlineEquipmentPillsHtml(item.tkdEntries, 6);
      const hasAccess = !item.isTkdOnly && hasRecordedAddressAccess(item.addr);
      const accessHtml = hasAccess && item.addr ? buildAddressCardAccessHtml(item.addr) : '';

      const el = document.createElement('div');
      el.className = hasAccess ? 'access-search-item' : 'access-search-item access-search-item--tkd-only';
      el.setAttribute('role', 'button');
      el.tabIndex = 0;

      const editOrAddActionHtml = item.isTkdOnly
        ? ''
        : `<button type="button" class="access-search-item__edit" title="Редактировать адрес" aria-label="Редактировать адрес"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>`;

      const addAccessPillHtml = !accessHtml
        ? `<div class="access-search-item__meta access-search-item__meta--add-access"><button type="button" class="access-search-add-access-pill" title="Записать информацию о доступе для этого дома"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="4.5"/><path d="M21 2l-9.6 9.6"/><path d="M15.5 7.5l3 3L22 7l-3-3"/></svg><span>Добавить доступ</span></button></div>`
        : '';

      el.innerHTML = `
        <div class="access-search-item__top">
          <div class="access-search-item__left">
            <span class="access-search-item__pin"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></span>
            <span class="access-search-item__street">${escapeHtml(formattedAddr)}</span>
          </div>
          <div class="access-search-item__right">
            <span class="access-search-item__zone">${escapeHtml(cleanZoneTitle)}</span>
            ${editOrAddActionHtml}
            <button type="button" class="access-search-item__map" title="Открыть на карте" aria-label="Открыть на карте"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg></button>
          </div>
        </div>
        ${accessHtml ? `<div class="access-search-item__meta access-search-item__meta--access">${accessHtml}</div>` : addAccessPillHtml}
        ${tkdPillsHtml ? `<div class="access-search-item__meta access-search-item__meta--tkd">${tkdPillsHtml}</div>` : ''}
      `;

      const addAccessPillBtn = el.querySelector('.access-search-add-access-pill');
      if (addAccessPillBtn) {
        addAccessPillBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (!item.isTkdOnly && item.addressIdx >= 0) {
            currentZoneNum = parseInt(zoneNum, 10);
            const zoneModal = document.getElementById('zone-access-modal');
            if (zoneModal) zoneModal.style.display = 'flex';
            showZoneAccessEdit(false, item.addressIdx, { returnToSearch: true, focusCode: true });
          } else {
            openAddAddressModal({
              address: formattedAddr,
              zone: String(zoneNum),
              zoneAutoGuessed: false,
              focusCode: true,
              tkdEntries: Array.isArray(item.tkdEntries) ? item.tkdEntries : [],
            });
          }
        });
      }

      const editBtn = el.querySelector('.access-search-item__edit');
      if (editBtn) {
        editBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          currentZoneNum = parseInt(zoneNum, 10);
          const zoneModal = document.getElementById('zone-access-modal');
          if (zoneModal) zoneModal.style.display = 'flex';
          showZoneAccessEdit(false, item.addressIdx, { returnToSearch: true });
        });
      }

      const addBtn = el.querySelector('.access-search-item__add');
      if (addBtn) {
        addBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openAddAddressModal({
            address: formattedAddr,
            zone: String(zoneNum),
            zoneAutoGuessed: true,
            focusCode: true,
          });
        });
      }

      el.querySelectorAll('.tkd-chip--copyable[data-copy-tkd]').forEach((chip) => {
        chip.addEventListener('click', (e) => {
          e.stopPropagation();
          copyTextToClipboardWithToast(chip.dataset.copyTkd);
        });
      });

      const mapBtn = el.querySelector('.access-search-item__map');
      if (mapBtn) {
        mapBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (formattedAddr) openAddressMap(formattedAddr);
        });
      }

      el.querySelectorAll('.address-card__access-item--phone').forEach((link) => {
        link.addEventListener('click', (e) => {
          e.stopPropagation();
          if (link.classList.contains('address-card__access-item--multi-phone')) {
            e.preventDefault();
            const raw = link.dataset.raw || link.textContent || '';
            const phones = extractAllAccessPhones(raw);
            if (phones.length) openPhonePickerModal(raw, phones);
          }
        });
      });

      el.querySelectorAll('.address-card__access-item--code').forEach((codeBtn) => {
        codeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const code = codeBtn.dataset.code;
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
            } catch (_) {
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

      const openTargetAddress = () => {
        currentZoneNum = parseInt(zoneNum, 10);
        showZoneAccessView(hasAccess ? 'access' : 'tkd');
        requestAnimationFrame(() => {
          let targetCard = null;
          if (item.isTkdOnly && item.tkdOnlyKey) {
            targetCard = Array.from(document.querySelectorAll('#zone-addresses .address-card[data-tkd-key]'))
              .find((c) => c.dataset.tkdKey === item.tkdOnlyKey) || null;
          } else {
            targetCard = document.querySelector(`#zone-addresses .address-card[data-idx="${item.addressIdx}"]`);
          }
          if (targetCard) {
            targetCard.classList.add('expanded');
            targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            scrollHouseSchemaToFirstTkd(targetCard);
          }
        });
      };

      el.addEventListener('click', openTargetAddress);
      el.addEventListener('keydown', (e) => {
        if (e.target !== el) return;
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

const VALID_ACCESS_ZONES_SET = new Set(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '15', '16', '17', '18']);

function extractStreetOnly(rawAddr) {
  let s = String(rawAddr || '').trim();
  if (!s) return '';
  // Remove trailing house number (e.g. ", 42", " 42/1", " 42а"), keeping leading numbers like "30 років Перемоги"
  s = s.replace(/(?:,\s*|\s+)(?:д\.?|дом|буд\.?)?\s*\d+[а-яіїєґa-z]?(?:\s*\/\s*\d+[а-яіїєґa-z]?)?\s*$/i, '').trim();
  s = s.replace(/,+\s*$/, '').trim();
  return s;
}

function guessZoneForAddress(rawAddress, tkdCode) {
  const tkdStr = String(tkdCode || '').trim();
  if (tkdStr) {
    const tm = tkdStr.match(/^(\d{1,2})\s*[_-]\s*\d+/);
    if (tm && VALID_ACCESS_ZONES_SET.has(tm[1])) {
      return { zone: tm[1], reason: 'tkd' };
    }
  }

  // 1. Точное совпадение адреса в полном справочнике ТКД города (599 домов)
  const exactCity = typeof findCityTkdHouseByAddress === 'function' ? findCityTkdHouseByAddress(rawAddress) : null;
  if (exactCity && VALID_ACCESS_ZONES_SET.has(String(exactCity.zone))) {
    return { zone: String(exactCity.zone), reason: 'exact' };
  }

  const parsedInput = parseAddressForSort(rawAddress);
  const inputNum = Number.isFinite(parsedInput.num) ? parsedInput.num : null;
  const streetPart = extractStreetOnly(rawAddress);
  const normStreet = normalizeCyrillicForKeys(streetPart);
  if (!normStreet || normStreet.length < 3) return null;

  const zoneStats = new Map(); // zoneNum -> { bestScore, count }
  const streetHouses = []; // { zone, num, score }

  const considerHouse = (zNum, addrStr) => {
    const z = String(zNum || '');
    if (!VALID_ACCESS_ZONES_SET.has(z) || !addrStr) return;
    const existingStreet = extractStreetOnly(addrStr);
    if (!existingStreet) return;
    const sc = smartMatchScore(streetPart, existingStreet);
    if (sc >= 0 && sc <= 4.5) {
      const cur = zoneStats.get(z) || { bestScore: Infinity, count: 0 };
      cur.bestScore = Math.min(cur.bestScore, sc);
      cur.count += 1;
      zoneStats.set(z, cur);
      const p = parseAddressForSort(addrStr);
      if (Number.isFinite(p.num)) {
        streetHouses.push({ zone: z, num: p.num, score: sc });
      }
    }
  };

  Object.keys(zoneAccessData || {}).forEach((zNum) => {
    (zoneAccessData[zNum] || []).forEach((entry) => considerHouse(zNum, entry && entry.address));
  });
  if (Array.isArray(cityTkdHouses)) {
    cityTkdHouses.forEach((h) => considerHouse(h && h.zone, h && h.address));
  }

  if (!zoneStats.size) return null;

  // 2. Если улица целиком лежит в одной зоне — угадываем со 100% уверенностью
  if (zoneStats.size === 1) {
    const onlyZone = Array.from(zoneStats.keys())[0];
    return { zone: onlyZone, reason: 'street' };
  }

  // 3. Улица проходит через несколько зон (как Шевченка): определяем по ближайшему номеру дома (с учётом чётности стороны)
  if (inputNum !== null && streetHouses.length) {
    let bestNeighbor = null;
    let bestDist = Infinity;
    for (const h of streetHouses) {
      const rawDist = Math.abs(h.num - inputNum);
      const parityPenalty = (h.num % 2 !== inputNum % 2) ? 6 : 0;
      const weightedDist = rawDist + parityPenalty;
      if (weightedDist < bestDist) {
        bestDist = weightedDist;
        bestNeighbor = h;
      }
    }
    if (bestNeighbor && Math.abs(bestNeighbor.num - inputNum) <= 45) {
      return { zone: bestNeighbor.zone, reason: 'nearest_house' };
    }
  }

  // 4. Если улица в нескольких зонах, а близкого дома нет — не подставляем наугад, пусть пользователь выберет сам
  return null;
}

function parseQuickAccessNote(rawText) {
  let text = String(rawText || '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) return null;

  let zone = '';
  let tkd = '';
  let entrance = '';
  let place = '';

  // 1. Explicit zone (e.g. "Зона 4", "4 зона")
  const zoneRe = /(?:^|\s)(?:зона|зону)\s*(\d{1,2})\b|(?:^|\s)(\d{1,2})\s*зона\b/i;
  const zm = text.match(zoneRe);
  if (zm) {
    const zVal = zm[1] || zm[2];
    if (VALID_ACCESS_ZONES_SET.has(zVal)) {
      zone = zVal;
      text = text.replace(zoneRe, ' ').replace(/\s+/g, ' ').trim();
    }
  }

  // 2. Explicit TKD (e.g. "1_1055", "ТКД 1_1055_2", "1-1055")
  const tkdRe = /(?:^|\s)(?:ткд|tkd)?\s*(\d{1,2})\s*[_-]\s*(\d{2,5}(?:[_-]\d{1,2})?)\b/i;
  const tm = text.match(tkdRe);
  if (tm && VALID_ACCESS_ZONES_SET.has(tm[1])) {
    tkd = `${tm[1]}_${tm[2].replace(/-/g, '_')}`;
    if (!zone) zone = tm[1];
    text = text.replace(tkdRe, ' ').replace(/\s+/g, ' ').trim();
  }

  // 3. TKD entrance + place (only when TKD was found, or explicit technical placement is mentioned)
  const placeRe = /(передліфтова|предлифтовая|техповерх|техэтаж|тех\s*этаж|горище|чердак|підвал|подвал|щитова|щитовая|сходова(?:\s+клітка)?|лестничная|надбудова|дах|крыша|цоколь)/i;
  const pm = text.match(placeRe);
  if (tkd || pm) {
    if (pm && pm[1]) {
      const p = pm[1].trim();
      place = p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
      text = text.replace(placeRe, ' ').replace(/\s+/g, ' ').trim();
    }
    const entrRe = /(?:^|\s)(?:подъезд|під['’ʼ]?їзд|пд\.?)\s*(\d{1,2})\b|(?:^|\s)(\d{1,2})\s*(?:подъезд|під['’ʼ]?їзд|пд\.?)(?=\s|$|,)/i;
    const em = text.match(entrRe);
    if (em) {
      entrance = em[1] || em[2] || '';
      text = text.replace(entrRe, ' ').replace(/\s+/g, ' ').trim();
    }
  }

  // Clean dangling separators after stripping TKD/zone
  text = text.replace(/^[\s,;—–:-]+|[\s,;—–:-]+$/g, '').replace(/\s+/g, ' ').trim();

  // 4. Split remaining text into Address and Access
  let address = '';
  let access = '';

  const phoneRe = /(?:\+?38\s*)?(?:\(?0\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}|\b0\d{9}\b|\b\d{9,12}\b)/;
  const accessKwRe = /(?:^|\s)(?:ключ\w*|код|домофон\w*|осбб|голова|диспетчер|вахтер|охорон\w*|консьєрж\w*|консьерж\w*|кв\.?\s*\d+|\d+\s*кв\.?)(?=\s|$|,)/i;

  const phoneMatch = text.match(phoneRe);
  const kwMatch = text.match(accessKwRe);

  let splitIdx = -1;
  if (phoneMatch && typeof phoneMatch.index === 'number') splitIdx = phoneMatch.index;
  if (kwMatch && typeof kwMatch.index === 'number') {
    const kwStart = kwMatch.index + (/^\s/.test(kwMatch[0]) ? 1 : 0);
    if (splitIdx < 0 || kwStart < splitIdx) splitIdx = kwStart;
  }

  if (splitIdx > 0) {
    address = text.slice(0, splitIdx).replace(/[\s,;—–:-]+$/g, '').trim();
    access = text.slice(splitIdx).replace(/^[\s,;—–:-]+/g, '').trim();
  } else if (splitIdx === 0) {
    access = text;
  } else {
    // Fallback: split right after the house number (preceded by at least one word with letters)
    const houseSplitRe = /^((?:[^\d]*[a-zа-яёіїєґ][^\d]*?|\d+\s+[a-zа-яёіїєґ][^\d]*?)\s*,?\s*\d+[а-яіїєґa-z]?(?:\/\d+[а-яіїєґa-z]?)?)(?:[\s,;—–:-]+(.*))?$/i;
    const hm = text.match(houseSplitRe);
    if (hm) {
      address = hm[1].trim();
      access = (hm[2] || '').trim();
    } else {
      address = text;
    }
  }

  if (address) {
    address = formatAddress(address);
  }

  if (!zone && (address || tkd)) {
    const guessed = guessZoneForAddress(address, tkd);
    if (guessed) zone = guessed.zone;
  }

  return {
    zone,
    address,
    access,
    tkdEntry: (tkd || entrance || place) ? { entrance, tkd, place } : null,
  };
}

function parseVoiceTkdDetails(rawTranscript, defaultZoneNum) {
  let text = String(rawTranscript || '').trim();
  if (!text) return null;
  if (window.VoiceNumberParser && typeof window.VoiceNumberParser.replaceNumberWords === 'function') {
    text = window.VoiceNumberParser.replaceNumberWords(text);
  }
  const zoneMatch = text.match(/(?:зона|зону)\s*(\d{1,2})/i);
  const resolvedZone = (zoneMatch && VALID_ACCESS_ZONES_SET.has(zoneMatch[1]))
    ? zoneMatch[1]
    : String(defaultZoneNum || '').trim();

  const entrMatch = text.match(/(?:подъезд|під['’ʼ]?їзд|пд\.?)\s*(\d{1,2})\b|\b(\d{1,2})\s*(?:подъезд|під['’ʼ]?їзд)/i);
  const entrance = entrMatch ? (entrMatch[1] || entrMatch[2] || '') : '';

  const tkdMatch = text.match(/(?:ткд|tkd)\s*(\d+(?:[\s_-]+\d+(?:[\s_-]+\d+)?)?)/i);
  let tkd = '';
  if (tkdMatch && tkdMatch[1]) {
    const compact = tkdMatch[1].trim().replace(/[\s-]+/g, '_').replace(/_{2,}/g, '_');
    if (compact.includes('_')) {
      tkd = compact;
    } else if (resolvedZone) {
      tkd = `${resolvedZone}_${compact}`;
    } else {
      tkd = compact;
    }
  }

  const placePatterns = [
    /(передліфтова|предлифтовая|техповерх|техэтаж|тех\s*этаж|горище|чердак|підвал|подвал|щитова|щитовая|сходова(?:\s+клітка)?|лестничная|надбудова|дах|крыша|цоколь|\d{1,2}\s*(?:поверх|этаж))/i,
  ];
  let place = '';
  for (const re of placePatterns) {
    const m = text.match(re);
    if (m && m[1]) {
      const p = m[1].trim();
      place = p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
      break;
    }
  }

  if (!entrance && !tkd && !place && !zoneMatch) return null;
  return {
    zone: zoneMatch && VALID_ACCESS_ZONES_SET.has(zoneMatch[1]) ? zoneMatch[1] : '',
    entrance,
    tkd,
    place,
  };
}

function updateZoneVoiceStatusBar(barEl, { active, interim }) {
  if (!barEl) return;
  if (!active) {
    barEl.style.display = 'none';
    barEl.innerHTML = '';
    return;
  }
  const text = interim ? `«${escapeHtml(interim)}»` : 'Слушаю... Скажи адрес, доступ или ТКД';
  barEl.innerHTML = `<span class="zone-voice-live-bar__dot"></span><span class="zone-voice-live-bar__text">${text}</span>`;
  barEl.style.display = 'flex';
}

function applyVoiceTkdAndCleanup({ parsed, rawTranscript, codeInputEl, tkdContainerEl, zoneNum, updateZoneFn }) {
  const details = parseVoiceTkdDetails(rawTranscript, zoneNum);
  let activeZone = String(zoneNum || '').trim();

  const voiceZone = (parsed && parsed.zone && VALID_ACCESS_ZONES_SET.has(String(parsed.zone)))
    ? String(parsed.zone)
    : (details && details.zone ? details.zone : '');
  if (voiceZone && typeof updateZoneFn === 'function') {
    updateZoneFn(voiceZone);
    activeZone = voiceZone;
  }

  if (codeInputEl && codeInputEl.value) {
    const cleanedCode = codeInputEl.value
      .replace(/\s*(?:подъезд|під['’ʼ]?їзд|пд\.?|ткд|tkd)\b.*$/i, '')
      .replace(/[,;.\s]+$/, '')
      .trim();
    if (cleanedCode !== codeInputEl.value) {
      codeInputEl.value = cleanedCode;
    }
  }

  if (details && (details.entrance || details.tkd || details.place) && tkdContainerEl) {
    let finalTkd = details.tkd;
    if (finalTkd && !finalTkd.includes('_') && activeZone) {
      finalTkd = `${activeZone}_${finalTkd}`;
    }
    const existingRows = tkdContainerEl.querySelectorAll('.tkd-form-row');
    const isFirst = existingRows.length === 0;
    tkdContainerEl.appendChild(createTkdFormRowEl({
      entrance: details.entrance,
      tkd: finalTkd,
      place: details.place,
    }, isFirst, activeZone));
  }
}

if (window.VoiceInput && typeof window.VoiceInput.attach === 'function') {
    const baseVoiceOptions = {
      lang: 'uk-UA',
      fallbackLang: 'ru-RU',
      aiParse: null,
      aiMode: 'fallback',
      showToast,
    };

    const modalAddVoiceStatusEl = document.getElementById('modal-add-voice-status');
    const zoneEditVoiceStatusEl = document.getElementById('zone-edit-voice-status');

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
        onStateChange: (st) => updateZoneVoiceStatusBar(modalAddVoiceStatusEl, st),
        onApplied: (parsed, rawTranscript) => {
          applyVoiceTkdAndCleanup({
            parsed,
            rawTranscript,
            codeInputEl: modalAddCode,
            tkdContainerEl: document.getElementById('modal-add-tkd-container'),
            zoneNum: document.getElementById('modal-add-zone')?.value || '1',
            updateZoneFn: (z) => {
              if (typeof setModalAddZoneValue === 'function') setModalAddZoneValue(z);
            },
          });
        },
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
      onStateChange: (st) => updateZoneVoiceStatusBar(zoneEditVoiceStatusEl, st),
      onApplied: (parsed, rawTranscript) => {
        applyVoiceTkdAndCleanup({
          parsed,
          rawTranscript,
          codeInputEl: editFormCode,
          tkdContainerEl: document.getElementById('tkd-entries-container'),
          zoneNum: currentZoneNum ? String(currentZoneNum) : '',
          updateZoneFn: null,
        });
      },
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
      if (!canAppendNewTkdRow(modalAddTkdContainer)) return;
      const isFirst = modalAddTkdContainer.querySelectorAll('.tkd-form-row').length === 0;
      const selectedZone = modalAddZone ? String(modalAddZone.value || '').trim() : '';
      modalAddTkdContainer.appendChild(createTkdFormRowEl({}, isFirst, selectedZone));
    });
  }

  const modalAddZonePicker = document.getElementById('modal-add-zone-picker');
  const modalAddZoneTrigger = document.getElementById('modal-add-zone-trigger');
  const modalAddZoneLabel = document.getElementById('modal-add-zone-label');
  const modalAddZoneMenu = document.getElementById('modal-add-zone-menu');

  const closeModalZoneMenu = () => {
    if (modalAddZonePicker) modalAddZonePicker.classList.remove('is-open');
    if (modalAddZoneMenu) modalAddZoneMenu.style.display = 'none';
    if (modalAddZoneTrigger) modalAddZoneTrigger.setAttribute('aria-expanded', 'false');
  };

  let modalZoneManuallySelected = false;

  const setModalAddZoneValue = (val, { manual = false } = {}) => {
    const clean = String(val || '1');
    if (manual) modalZoneManuallySelected = true;
    if (modalAddZone) modalAddZone.value = clean;
    if (modalAddZoneLabel) modalAddZoneLabel.textContent = `Зона ${clean}`;
    if (modalAddZoneMenu) {
      modalAddZoneMenu.querySelectorAll('.zone-custom-select__opt').forEach((opt) => {
        opt.classList.toggle('is-selected', opt.dataset.value === clean);
      });
    }
  };

  const modalQuickPasteInput = document.getElementById('modal-add-quick-paste');
  const btnModalQuickParse = document.getElementById('btn-modal-quick-parse');

  const flashModalInput = (el) => {
    if (!el) return;
    el.classList.remove('input-filled-flash');
    void el.offsetWidth;
    el.classList.add('input-filled-flash');
    setTimeout(() => el.classList.remove('input-filled-flash'), 900);
  };

  const runQuickPasteParse = () => {
    if (!modalQuickPasteInput) return;
    const raw = modalQuickPasteInput.value.trim();
    if (!raw) return;

    const parsed = parseQuickAccessNote(raw);
    if (!parsed) return;

    if (parsed.zone && VALID_ACCESS_ZONES_SET.has(parsed.zone)) {
      setModalAddZoneValue(parsed.zone);
      flashModalInput(modalAddZoneTrigger);
    }
    if (parsed.address && modalAddAddress) {
      modalAddAddress.value = parsed.address;
      flashModalInput(modalAddAddress);
    }
    if (parsed.access && modalAddCode) {
      modalAddCode.value = parsed.access;
      flashModalInput(modalAddCode);
    }
    if (parsed.tkdEntry && modalAddTkdContainer) {
      const { entrance, tkd, place } = parsed.tkdEntry;
      if (tkd || entrance || place) {
        const zoneForTkd = parsed.zone || (modalAddZone ? modalAddZone.value : '');
        const finalTkd = tkd || (zoneForTkd ? `${zoneForTkd}_` : '');
        const existingRows = modalAddTkdContainer.querySelectorAll('.tkd-form-row');
        const hasSame = Array.from(existingRows).some((row) => {
          const tVal = (row.querySelector('.tkd-form-tkd')?.value || '').trim();
          return finalTkd && tVal === finalTkd;
        });
        if (!hasSame) {
          modalAddTkdContainer.appendChild(createTkdFormRow({ entrance, tkd: finalTkd, place }));
        }
      }
    }

    modalQuickPasteInput.value = '';
    const filledParts = [];
    if (parsed.zone) filledParts.push(`Зона ${parsed.zone}`);
    if (parsed.address) filledParts.push('адрес');
    if (parsed.access) filledParts.push('доступ');
    if (parsed.tkdEntry) filledParts.push('ТКД');
    if (filledParts.length) {
      showToast(`Разобрано: ${filledParts.join(', ')}`, 'success');
    }
  };

  if (btnModalQuickParse) {
    btnModalQuickParse.addEventListener('click', runQuickPasteParse);
  }
  if (modalQuickPasteInput) {
    modalQuickPasteInput.addEventListener('paste', () => {
      setTimeout(runQuickPasteParse, 0);
    });
    modalQuickPasteInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runQuickPasteParse();
      }
    });
  }

  if (editFormAddress) {
    editFormAddress.addEventListener('blur', () => {
      const val = editFormAddress.value.trim();
      const idxInputEl = document.getElementById('edit-address-idx');
      const excludeIdx = idxInputEl && idxInputEl.value !== '' ? parseInt(idxInputEl.value, 10) : -1;
      const dup = val ? findDuplicateAddress(currentZoneNum, val, excludeIdx) : null;
      renderDuplicateAddressHint(document.getElementById('zone-edit-dup-hint'), dup);
    });
    editFormAddress.addEventListener('input', () => {
      editFormAddress.classList.remove('input-error');
      const hintEl = document.getElementById('zone-edit-dup-hint');
      if (hintEl && hintEl.style.display !== 'none') {
        const val = editFormAddress.value.trim();
        const idxInputEl = document.getElementById('edit-address-idx');
        const excludeIdx = idxInputEl && idxInputEl.value !== '' ? parseInt(idxInputEl.value, 10) : -1;
        renderDuplicateAddressHint(hintEl, val ? findDuplicateAddress(currentZoneNum, val, excludeIdx) : null);
      }
    });
  }

  if (modalAddAddress) {
    modalAddAddress.addEventListener('blur', () => {
      const val = modalAddAddress.value.trim();
      const currentZ = modalAddZone ? modalAddZone.value : '1';
      const dup = val ? findDuplicateAddress(currentZ, val, -1) : null;
      renderDuplicateAddressHint(document.getElementById('modal-add-dup-hint'), dup);
      if (!dup && !modalZoneManuallySelected && val) {
        const guessed = guessZoneForAddress(val);
        if (guessed && modalAddZone && modalAddZone.value !== guessed.zone) {
          setModalAddZoneValue(guessed.zone);
          flashModalInput(modalAddZoneTrigger);
          showToast(`Зона ${guessed.zone} определена по улице`, 'info');
        }
      }
    });
    modalAddAddress.addEventListener('input', () => {
      modalAddAddress.classList.remove('input-error');
      const hintEl = document.getElementById('modal-add-dup-hint');
      if (hintEl && hintEl.style.display !== 'none') {
        const val = modalAddAddress.value.trim();
        const currentZ = modalAddZone ? modalAddZone.value : '1';
        renderDuplicateAddressHint(hintEl, val ? findDuplicateAddress(currentZ, val, -1) : null);
      }
    });
  }

  function openAddAddressModal({ address = '', zone = '', zoneAutoGuessed = false, focusCode = false, tkdEntries = [] } = {}) {
    modalZoneManuallySelected = Boolean(zone && !zoneAutoGuessed);
    const targetZone = (zone && VALID_ACCESS_ZONES_SET.has(String(zone))) ? String(zone) : '1';
    setModalAddZoneValue(targetZone);
    closeModalZoneMenu();
    if (modalQuickPasteInput) modalQuickPasteInput.value = '';
    if (modalAddAddress) {
      modalAddAddress.value = address;
      modalAddAddress.classList.remove('input-error');
    }
    renderDuplicateAddressHint(document.getElementById('modal-add-dup-hint'), null);
    if (modalAddCode) modalAddCode.value = '';
    if (modalAddTkdContainer) {
      modalAddTkdContainer.innerHTML = '';
      if (Array.isArray(tkdEntries) && tkdEntries.length && typeof createTkdFormRowEl === 'function') {
        tkdEntries.forEach((entry, idx) => {
          if (entry && (entry.tkd || entry.entrance)) {
            modalAddTkdContainer.appendChild(
              createTkdFormRowEl(
                { entrance: entry.entrance || '', tkd: entry.tkd || '', place: entry.place || '' },
                idx === 0,
                targetZone
              )
            );
          }
        });
      }
    }
    addAddressModal.style.display = 'flex';
    if (zoneAutoGuessed && zone) {
      showToast(`Зона ${zone} определена по улице`, 'info');
    }
    if (focusCode && modalAddCode) {
      setTimeout(() => modalAddCode.focus(), 60);
    }
  }

  if (modalAddZoneTrigger && modalAddZoneMenu && modalAddZonePicker) {
    modalAddZoneTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !modalAddZonePicker.classList.contains('is-open');
      if (willOpen) {
        modalAddZonePicker.classList.add('is-open');
        modalAddZoneMenu.style.display = 'grid';
        modalAddZoneTrigger.setAttribute('aria-expanded', 'true');
      } else {
        closeModalZoneMenu();
      }
    });

    modalAddZoneMenu.querySelectorAll('.zone-custom-select__opt').forEach((opt) => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        setModalAddZoneValue(opt.dataset.value, { manual: true });
        closeModalZoneMenu();
      });
    });

    document.addEventListener('click', (e) => {
      if (modalAddZonePicker.classList.contains('is-open') && !modalAddZonePicker.contains(e.target)) {
        closeModalZoneMenu();
      }
    });
  }

  if (btnAddAddressAllZones) {
    btnAddAddressAllZones.addEventListener('click', () => {
      openAddAddressModal();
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
        if (modalAddAddress) {
          modalAddAddress.classList.add('input-error');
          modalAddAddress.focus();
        }
        showToast('Введи адрес', 'info');
        return;
      }

      if (!hasValidHouseNumber(address)) {
        if (modalAddAddress) {
          modalAddAddress.classList.add('input-error');
          modalAddAddress.focus();
        }
        showToast('Укажи номер дома в адресе', 'info');
        return;
      }

      const dupModalAddr = findDuplicateAddress(zoneNum, address, -1);
      if (dupModalAddr) {
        if (modalAddAddress) modalAddAddress.classList.add('input-error');
        renderDuplicateAddressHint(document.getElementById('modal-add-dup-hint'), dupModalAddr);
        return;
      }
      renderDuplicateAddressHint(document.getElementById('modal-add-dup-hint'), null);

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
            showCustomAlert(dupErrors.map((e) => (typeof e === 'string' ? e : e.message)).join('\n'));
            return;
          }
        }
      }

      // Add address to zone
      if (!zoneAccessData[zoneNum]) {
        zoneAccessData[zoneNum] = [];
      }

      const newEntry = {
        address: address,
        code: code || '',
        tkdEntries,
        audit: stampAddressAudit(null, { isNew: true })
      };
      zoneAccessData[zoneNum].push(newEntry);

      const savePromise = saveZoneAccessData([String(zoneNum)]);
      if (typeof window.syncNewAccessAddressToMap === 'function') {
        window.syncNewAccessAddressToMap(zoneNum, newEntry);
      }
      if (typeof accessAddressSearchQuery === 'string' && accessAddressSearchQuery.trim()) {
        renderAccessAddressSearchResults();
      }
      addAddressModal.style.display = 'none';
      savePromise.then((ok) => {
        if (ok) {
          showToast(`Адрес "${address}" добавлен в Зону ${zoneNum}`, 'success');
        }
      });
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

  // Add-person form is always visible above the employee list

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

    // Кнопки баннера обновления сайта
    const appUpdateBannerEl = document.getElementById('app-update-banner');
    const btnAppUpdateReload = document.getElementById('btn-app-update-reload');
    const btnAppUpdateDismiss = document.getElementById('btn-app-update-dismiss');
    let swRegistrationRef = null;

    if (btnAppUpdateDismiss && appUpdateBannerEl) {
      btnAppUpdateDismiss.addEventListener('click', () => {
        dismissedAppUpdateKey = appUpdateBannerEl.dataset.updateKey || 'dismissed';
        appUpdateBannerEl.style.display = 'none';
      });
    }

    if (btnAppUpdateReload) {
      btnAppUpdateReload.addEventListener('click', async () => {
        btnAppUpdateReload.disabled = true;
        btnAppUpdateReload.textContent = 'Обновляю...';
        try {
          if (swRegistrationRef && swRegistrationRef.waiting) {
            swRegistrationRef.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
          if ('caches' in window) {
            const keys = await caches.keys();
            await Promise.all(
              keys.filter((k) => k.startsWith('key-tracker-shell-')).map((k) => caches.delete(k))
            );
          }
          if (swRegistrationRef) {
            await swRegistrationRef.update().catch(() => {});
          }
        } catch (_) {}
        window.location.reload();
      });
    }

    // Register service worker for push notifications & offline cache
    if ('serviceWorker' in navigator) {
      const hadSwControllerAtBoot = Boolean(navigator.serviceWorker.controller);
      navigator.serviceWorker.register('/sw.js').then((reg) => {
        swRegistrationRef = reg;
        if (hadSwControllerAtBoot && reg.waiting) {
          showAppUpdateBanner('sw-waiting');
        }
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && hadSwControllerAtBoot) {
              showAppUpdateBanner('sw-installed');
            }
          });
        });
        reg.update().catch(() => {});
      }).catch((e) => {
        console.error('SW registration error:', e);
      });
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadSwControllerAtBoot) {
          showAppUpdateBanner('sw-controller');
        }
      });
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'OPEN_MY_KEYS') {
          openMyKeysCard();
        } else if (event.data && event.data.type === 'SW_UPDATED' && hadSwControllerAtBoot) {
          showAppUpdateBanner(event.data.cache || 'sw-updated');
        }
      });
    }

    // ===== Offline / Online banner & auto-sync =====
    const offlineBanner = document.getElementById('offline-banner');
    let offlineSyncedTimer = null;

    function updateOfflineBanner(justReconnected = false) {
      if (!offlineBanner) return;
      const textEl = offlineBanner.querySelector('.offline-banner__text');
      if (offlineSyncedTimer) {
        clearTimeout(offlineSyncedTimer);
        offlineSyncedTimer = null;
      }
      if (!navigator.onLine) {
        offlineBanner.classList.remove('offline-banner--synced');
        if (textEl) textEl.textContent = 'Офлайн-режим — база адресов и ключи доступны из кэша';
        offlineBanner.style.display = 'flex';
      } else if (justReconnected) {
        offlineBanner.classList.add('offline-banner--synced');
        if (textEl) textEl.textContent = 'Связь восстановлена — данные обновлены';
        offlineBanner.style.display = 'flex';
        offlineSyncedTimer = setTimeout(() => {
          offlineBanner.style.display = 'none';
          offlineBanner.classList.remove('offline-banner--synced');
        }, 3200);
      } else {
        offlineBanner.style.display = 'none';
      }
    }

    updateOfflineBanner(false);
    window.addEventListener('offline', () => updateOfflineBanner(false));
    window.addEventListener('online', async () => {
      updateOfflineBanner(true);
      checkServerAppVersion(true);
      if (swRegistrationRef) swRegistrationRef.update().catch(() => {});
      if (!authToken && localStorage.getItem('persistentToken')) {
        await tryAutoLogin();
      }
      if (authToken) {
        if (!eventSource || eventSource.readyState === EventSource.CLOSED) {
          connectSSE();
        }
        await load();
      }
    });
    document.addEventListener('visibilitychange', async () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        const now = Date.now();
        if (now - lastVisibilitySyncAt < 8000) return;
        lastVisibilitySyncAt = now;

        const healthInfo = await checkServerAppVersion(true);
        if (swRegistrationRef && now - lastSwUpdateCheckAt >= 60000) {
          lastSwUpdateCheckAt = now;
          swRegistrationRef.update().catch(() => {});
        }
        if (!authToken && localStorage.getItem('persistentToken')) {
          const ok = await tryAutoLogin();
          if (ok && authToken) {
            if (!eventSource || eventSource.readyState === EventSource.CLOSED) {
              connectSSE();
            }
            await load();
            return;
          }
        }
        if (authToken) {
          if (!eventSource || eventSource.readyState === EventSource.CLOSED) {
            connectSSE();
          }
          if (healthInfo && healthInfo.changedZoneAccess) {
            await loadZoneAccessDataFromServer({ silentIfUnchanged: true });
            lastKnownZoneAccessVersion = healthInfo.zoneAccessVersion;
          }
        }
      }
    });

    // ===== Interactive Cherkasy Access Map (Leaflet + Dark CartoDB + Nominatim cache) =====
    const accessMapModal = document.getElementById('access-map-modal');
    const btnOpenAccessMap = document.getElementById('btn-open-access-map');
    const btnCloseAccessMap = document.getElementById('close-access-map-modal');
    const btnAccessMapGps = document.getElementById('btn-access-map-gps');
    const accessMapZonesEl = document.getElementById('access-map-zones');
    const accessMapLayerFilterEl = document.getElementById('access-map-layer-filter');
    const accessMapStatusFilterEl = document.getElementById('access-map-status-filter');
    const accessMapStatsEl = document.getElementById('access-map-stats');
    const accessMapCanvasEl = document.getElementById('access-map-canvas');
    const accessMapCanvas3DEl = document.getElementById('access-map-canvas-3d');
    const accessMapLoadingEl = document.getElementById('access-map-loading');
    const btnAccessMap3D = document.getElementById('btn-access-map-3d');
    const btnAccessMapMyRoute = document.getElementById('btn-access-map-my-route');
    const btnAccessMapFullscreen = document.getElementById('btn-access-map-fullscreen');
    const accessMapSearchInput = document.getElementById('access-map-search');
    const accessMapSearchClear = document.getElementById('access-map-search-clear');
    const accessMapSearchResults = document.getElementById('access-map-search-results');

    const CHERKASY_CENTER = [49.4444, 32.0598];
    let leafletLoadPromise = null;
    let maplibreLoadPromise = null;
    let accessMapInstance = null;
    let accessMap3DInstance = null;
    let accessMap3DReady = false;
    let accessMapIs3D = false;
    let accessMap3DUserMarker = null;
    let accessMap3DPopup = null;
    let accessMapMarkersLayer = null;
    let accessMapZoneBoundaryLayer = null;
    let accessMapUserMarker = null;
    let accessMapSelectedZone = 'all';
    let accessMapLayerFilter = 'all';
    let accessMapStatusFilter = 'all';
    let accessMapGeocodeRunId = 0;
    let accessMapUserInteracted = false;
    let precomputedZoneBoundaries = null;
    let precomputedTkdHouses = null;
    let accessMapUserCoords = null;
    let tkdPolygonCache = {};
    try {
      tkdPolygonCache = JSON.parse(localStorage.getItem('tkdHousePolygonsV1') || '{}') || {};
    } catch (_) {
      tkdPolygonCache = {};
    }
    const failedGeocodeKeys = new Set();
    const checkedNoPolygonKeys = new Set();
    const activeMapLayersByKey = new Map();
    const activePopupTargetsByKey = new Map();

    async function ensureTkdHousesLoaded() {
      if (precomputedTkdHouses) return precomputedTkdHouses;
      try {
        const data = typeof window.__getCityTkdHouses === 'function'
          ? await window.__getCityTkdHouses()
          : await fetch('/js/tkd-houses.json').then((r) => (r.ok ? r.json() : []));
        precomputedTkdHouses = Array.isArray(data)
          ? data.filter((h) => h && h.lat !== null && h.lng !== null && Number.isFinite(Number(h.lat)) && Number.isFinite(Number(h.lng)))
          : [];
        precomputedTkdHouses.forEach((h) => {
          const k = `${String(h.zone)}::${h.address}`;
          if (Array.isArray(tkdPolygonCache[k]) && tkdPolygonCache[k].length >= 3) {
            h.polygon = tkdPolygonCache[k];
          }
        });
        return precomputedTkdHouses;
      } catch (_) {}
      precomputedTkdHouses = [];
      return precomputedTkdHouses;
    }

    function normalizeMapAddrKey(raw) {
      return String(raw || '')
        .toLowerCase()
        .replace(/\[[^\]]*\]/g, '')
        .replace(/^(вул\.?|ул\.?|бульв\.?|бул\.?|б-р|просп\.?|пр-т|пров\.?|пер\.?)\s*/g, '')
        .replace(/['’`ʼ".,]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function ensureMapLibreLoaded() {
      if (window.maplibregl && typeof window.maplibregl.Map === 'function') {
        return Promise.resolve(window.maplibregl);
      }
      if (maplibreLoadPromise) return maplibreLoadPromise;
      maplibreLoadPromise = new Promise((resolve, reject) => {
        if (!document.getElementById('maplibre-css-cdn')) {
          const link = document.createElement('link');
          link.id = 'maplibre-css-cdn';
          link.rel = 'stylesheet';
          link.href = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css';
          document.head.appendChild(link);
        }
        const script = document.createElement('script');
        script.id = 'maplibre-js-cdn';
        script.src = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js';
        script.async = true;
        script.onload = () => {
          if (window.maplibregl) resolve(window.maplibregl);
          else reject(new Error('MapLibre failed to initialize'));
        };
        script.onerror = () => {
          maplibreLoadPromise = null;
          reject(new Error('Нет подключения для загрузки 3D-карты'));
        };
        document.head.appendChild(script);
      });
      return maplibreLoadPromise;
    }

    function resolveMapVisualKind(hasAccess, isMine) {
      if (accessMapLayerFilter === 'access') return 'access';
      if (accessMapLayerFilter === 'tkd') return 'tkd';
      if (accessMapLayerFilter === 'my_keys') return 'mine';
      if (isMine) return 'mine';
      if (hasAccess) return 'access';
      return 'tkd';
    }

    function get3DStatusColor(kind) {
      switch (kind) {
        case 'mine': return { fill: '#38bdf8', stroke: '#bae6fd', height: 35 };
        case 'access': return { fill: '#10b981', stroke: '#6ee7b7', height: 32 };
        case 'tkd':
        default: return { fill: '#eab308', stroke: '#fef08a', height: 28 };
      }
    }

    function expandGeoRingMeters(ring, meters = 1.5) {
      if (!Array.isArray(ring) || ring.length < 4) return ring;
      const pts = ring.slice(0, -1);
      let cLng = 0;
      let cLat = 0;
      pts.forEach((p) => { cLng += p[0]; cLat += p[1]; });
      cLng /= pts.length;
      cLat /= pts.length;
      const padLng = meters / 72400;
      const padLat = meters / 111320;
      const out = pts.map((p) => {
        const dx = p[0] - cLng;
        const dy = p[1] - cLat;
        const len = Math.hypot(dx / padLng, dy / padLat) || 1;
        return [p[0] + dx / len, p[1] + dy / len];
      });
      out.push([out[0][0], out[0][1]]);
      return out;
    }

    function makeSmallSquareRing(lat, lng) {
      const dLat = 0.00009;
      const dLng = 0.00014;
      return [
        [lng - dLng, lat - dLat],
        [lng + dLng, lat - dLat],
        [lng + dLng, lat + dLat],
        [lng - dLng, lat + dLat],
        [lng - dLng, lat - dLat],
      ];
    }

    function build3DGeoJsonData() {
      const entries = getFilteredMapEntries();
      const buildingFeatures = [];
      const labelFeatures = [];

      entries.forEach((item) => {
        const lat = Number(item.addr.lat);
        const lng = Number(item.addr.lng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        const isMine = (item.mapStatus || getAddressMapStatus(item.addr).status) === 'mine';
        const kind = resolveMapVisualKind(item.hasAccess, isMine);
        const colors = get3DStatusColor(kind);
        const houseNum = extractHouseNumberForMap(item.addr.address);
        let ring;
        if (Array.isArray(item.addr.polygon) && item.addr.polygon.length >= 3) {
          ring = item.addr.polygon.map((p) => [Number(p[1]), Number(p[0])]);
          const first = ring[0];
          const last = ring[ring.length - 1];
          if (first[0] !== last[0] || first[1] !== last[1]) {
            ring.push([first[0], first[1]]);
          }
          ring = expandGeoRingMeters(ring, 1.6);
        } else {
          ring = makeSmallSquareRing(lat, lng);
        }

        buildingFeatures.push({
          type: 'Feature',
          properties: {
            zoneNum: String(item.zoneNum),
            addrIdx: item.addrIdx,
            isTkdOnly: item.isTkdOnly ? 1 : 0,
            rawAddress: String(item.addr.address || ''),
            fillColor: colors.fill,
            strokeColor: colors.stroke,
            height: colors.height || 26,
          },
          geometry: {
            type: 'Polygon',
            coordinates: [ring],
          },
        });

        if (houseNum) {
          labelFeatures.push({
            type: 'Feature',
            properties: { label: houseNum },
            geometry: { type: 'Point', coordinates: [lng, lat] },
          });
        }
      });

      const boundaryFeatures = [];
      if (accessMapSelectedZone !== 'all') {
        const hull = precomputedZoneBoundaries && Array.isArray(precomputedZoneBoundaries[String(accessMapSelectedZone)])
          ? precomputedZoneBoundaries[String(accessMapSelectedZone)]
          : null;
        if (hull && hull.length >= 3) {
          const ring = hull.map((p) => [Number(p[1]), Number(p[0])]);
          ring.push([ring[0][0], ring[0][1]]);
          boundaryFeatures.push({
            type: 'Feature',
            properties: {},
            geometry: { type: 'Polygon', coordinates: [ring] },
          });
        }
      }

      return {
        buildings: { type: 'FeatureCollection', features: buildingFeatures },
        labels: { type: 'FeatureCollection', features: labelFeatures },
        boundary: { type: 'FeatureCollection', features: boundaryFeatures },
      };
    }

    function sync3DMapData(fitToZone = false) {
      if (!accessMap3DInstance || !accessMap3DReady) return;
      const geo = build3DGeoJsonData();
      const bSrc = accessMap3DInstance.getSource('access-buildings-3d');
      const lSrc = accessMap3DInstance.getSource('access-labels-3d');
      const zSrc = accessMap3DInstance.getSource('zone-boundary-3d');
      if (bSrc) bSrc.setData(geo.buildings);
      if (lSrc) lSrc.setData(geo.labels);
      if (zSrc) zSrc.setData(geo.boundary);

      if (fitToZone && accessMapIs3D) {
        if (accessMapSelectedZone !== 'all' && geo.boundary.features.length) {
          const coords = geo.boundary.features[0].geometry.coordinates[0];
          const lngs = coords.map((c) => c[0]);
          const lats = coords.map((c) => c[1]);
          accessMap3DInstance.fitBounds(
            [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]],
            { padding: 48, pitch: 54, bearing: -16, maxZoom: 16.5, duration: 750 }
          );
        } else if (accessMapSelectedZone === 'all') {
          accessMap3DInstance.flyTo({
            center: [CHERKASY_CENTER[1], CHERKASY_CENTER[0]],
            zoom: 13.5,
            pitch: 52,
            bearing: -16,
            duration: 750,
          });
        }
      }
    }

    async function enable3DMapMode() {
      if (!accessMapCanvas3DEl || !accessMapCanvasEl) return;
      if (accessMapLoadingEl) {
        accessMapLoadingEl.textContent = 'Загрузка 3D-карты…';
        accessMapLoadingEl.style.display = 'flex';
      }
      try {
        const ml = await ensureMapLibreLoaded();
        accessMapIs3D = true;
        accessMapCanvas3DEl.style.display = 'block';
        accessMapCanvasEl.style.visibility = 'hidden';
        if (btnAccessMap3D) {
          btnAccessMap3D.classList.add('active');
          btnAccessMap3D.setAttribute('aria-pressed', 'true');
        }

        const c = accessMapInstance ? accessMapInstance.getCenter() : { lat: CHERKASY_CENTER[0], lng: CHERKASY_CENTER[1] };
        const z = accessMapInstance ? Math.max(accessMapInstance.getZoom(), 14.5) : 14.5;

        if (!accessMap3DInstance) {
          accessMap3DInstance = new ml.Map({
            container: accessMapCanvas3DEl,
            style: 'https://tiles.openfreemap.org/styles/dark',
            center: [c.lng, c.lat],
            zoom: z,
            pitch: 56,
            bearing: -18,
            antialias: true,
          });
          accessMap3DInstance.addControl(new ml.NavigationControl({ visualizePitch: true }), 'top-left');

          accessMap3DInstance.on('load', () => {
            accessMap3DReady = true;
            // 1. Extrude surrounding Cherkasy buildings in dark slate (capped at 22m so colored buildings cleanly encase them)
            if (accessMap3DInstance.getSource('openmaptiles')) {
              accessMap3DInstance.addLayer({
                id: 'cherkasy-3d-buildings',
                source: 'openmaptiles',
                'source-layer': 'building',
                type: 'fill-extrusion',
                minzoom: 13,
                paint: {
                  'fill-extrusion-color': '#1e293b',
                  'fill-extrusion-height': ['min', ['coalesce', ['get', 'render_height'], 11], 22],
                  'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
                  'fill-extrusion-opacity': 0.82,
                  'fill-extrusion-vertical-gradient': true,
                },
              });
            }

            // 2. Zone boundary layer on ground plane
            accessMap3DInstance.addSource('zone-boundary-3d', {
              type: 'geojson',
              data: { type: 'FeatureCollection', features: [] },
            });
            accessMap3DInstance.addLayer({
              id: 'zone-boundary-3d-fill',
              type: 'fill',
              source: 'zone-boundary-3d',
              paint: { 'fill-color': '#0ea5e9', 'fill-opacity': 0.1 },
            });
            accessMap3DInstance.addLayer({
              id: 'zone-boundary-3d-line',
              type: 'line',
              source: 'zone-boundary-3d',
              paint: {
                'line-color': '#38bdf8',
                'line-width': 2.5,
                'line-dasharray': [4, 3],
                'line-opacity': 0.9,
              },
            });

            // 3. Glowing 3D extruded buildings from our access DB
            accessMap3DInstance.addSource('access-buildings-3d', {
              type: 'geojson',
              data: { type: 'FeatureCollection', features: [] },
            });
            accessMap3DInstance.addLayer({
              id: 'access-buildings-3d-fill',
              type: 'fill-extrusion',
              source: 'access-buildings-3d',
              paint: {
                'fill-extrusion-color': ['get', 'fillColor'],
                'fill-extrusion-height': ['get', 'height'],
                'fill-extrusion-base': 0,
                'fill-extrusion-opacity': 1,
                'fill-extrusion-vertical-gradient': true,
              },
            });

            // 4. House number labels disabled (full address & number shown on click popup)
            accessMap3DInstance.addSource('access-labels-3d', {
              type: 'geojson',
              data: { type: 'FeatureCollection', features: [] },
            });

            accessMap3DInstance.on('mouseenter', 'access-buildings-3d-fill', () => {
              accessMap3DInstance.getCanvas().style.cursor = 'pointer';
            });
            accessMap3DInstance.on('mouseleave', 'access-buildings-3d-fill', () => {
              accessMap3DInstance.getCanvas().style.cursor = '';
            });
            accessMap3DInstance.on('click', 'access-buildings-3d-fill', (ev) => {
              const feat = ev.features && ev.features[0];
              if (!feat || !feat.properties) return;
              const zNum = String(feat.properties.zoneNum);
              const isTkdOnly = Number(feat.properties.isTkdOnly) === 1;
              let html = '';
              if (isTkdOnly) {
                const rawAddr = String(feat.properties.rawAddress || '');
                const tkdHouse = Array.isArray(precomputedTkdHouses)
                  ? precomputedTkdHouses.find((h) => String(h.zone) === zNum && h.address === rawAddr)
                  : null;
                const fakeAddr = tkdHouse || { address: rawAddr, tkdEntries: [] };
                html = buildAccessMapPopupHtml(zNum, -1, fakeAddr, getAddressMapStatus(fakeAddr), true);
              } else {
                const aIdx = Number(feat.properties.addrIdx);
                const list = Array.isArray(zoneAccessData[zNum]) ? zoneAccessData[zNum] : [];
                const addr = list[aIdx];
                if (!addr) return;
                html = buildAccessMapPopupHtml(zNum, aIdx, addr, getAddressMapStatus(addr), false);
              }
              if (accessMap3DPopup) accessMap3DPopup.remove();
              accessMap3DPopup = new ml.Popup({ maxWidth: '280px', offset: 12 })
                .setLngLat(ev.lngLat)
                .setHTML(html)
                .addTo(accessMap3DInstance);
            });

            sync3DMapData(false);
            accessMap3DInstance.resize();
            if (accessMapLoadingEl) accessMapLoadingEl.style.display = 'none';
          });
          accessMap3DInstance.on('error', (ev) => {
            console.error('MapLibre 3D error:', ev && ev.error);
          });
        } else {
          accessMap3DInstance.resize();
          accessMap3DInstance.easeTo({
            center: [c.lng, c.lat],
            zoom: z,
            pitch: 56,
            bearing: -18,
            duration: 600,
          });
          sync3DMapData(false);
          if (accessMapLoadingEl) accessMapLoadingEl.style.display = 'none';
        }
      } catch (err) {
        console.error('3D map init failed:', err);
        accessMapIs3D = false;
        if (accessMapCanvasEl) accessMapCanvasEl.style.visibility = 'visible';
        if (accessMapCanvas3DEl) accessMapCanvas3DEl.style.display = 'none';
        if (btnAccessMap3D) {
          btnAccessMap3D.classList.remove('active');
          btnAccessMap3D.setAttribute('aria-pressed', 'false');
        }
        if (accessMapLoadingEl) accessMapLoadingEl.style.display = 'none';
        showToast('Не удалось загрузить 3D-карту', 'info');
      }
    }

    function disable3DMapMode() {
      accessMapIs3D = false;
      if (btnAccessMap3D) {
        btnAccessMap3D.classList.remove('active');
        btnAccessMap3D.setAttribute('aria-pressed', 'false');
      }
      if (accessMap3DInstance && accessMapInstance) {
        const c = accessMap3DInstance.getCenter();
        const z = Math.round(accessMap3DInstance.getZoom());
        accessMapInstance.setView([c.lat, c.lng], Math.min(Math.max(z, 12), 18));
      }
      if (accessMapCanvas3DEl) accessMapCanvas3DEl.style.display = 'none';
      if (accessMapCanvasEl) accessMapCanvasEl.style.visibility = 'visible';
      if (accessMapInstance) {
        setTimeout(() => accessMapInstance.invalidateSize(), 50);
      }
    }

    async function ensureZoneBoundariesLoaded() {
      if (precomputedZoneBoundaries) return precomputedZoneBoundaries;
      try {
        const res = await fetch('/js/zone-boundaries.json?v=' + Date.now());
        if (res.ok) {
          precomputedZoneBoundaries = await res.json();
          return precomputedZoneBoundaries;
        }
      } catch (_) {}
      precomputedZoneBoundaries = {};
      return precomputedZoneBoundaries;
    }

    function syncAccessMapZoomClass() {
      if (!accessMapInstance || !accessMapCanvasEl) return;
      const z = accessMapInstance.getZoom();
      accessMapCanvasEl.classList.toggle('access-map-zoom-far', z < 14);
    }

    function hasRecordedAccess(addr) {
      return getAddressAccessItems(addr).length > 0;
    }

    function computePaddedZoneHull(rawPoints) {
      if (!Array.isArray(rawPoints) || rawPoints.length < 2) return null;
      const pts = rawPoints
        .map((p) => [Number(p[0]), Number(p[1])])
        .filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
      if (pts.length < 2) return null;

      // Deduplicate and sort by lng, then lat (Andrew's monotone chain)
      pts.sort((a, b) => (a[1] !== b[1] ? a[1] - b[1] : a[0] - b[0]));
      const cross = (o, a, b) => (a[1] - o[1]) * (b[0] - o[0]) - (a[0] - o[0]) * (b[1] - o[1]);
      let hull = [];
      if (pts.length === 2) {
        hull = pts;
      } else {
        const lower = [];
        for (const p of pts) {
          while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
            lower.pop();
          }
          lower.push(p);
        }
        const upper = [];
        for (let i = pts.length - 1; i >= 0; i -= 1) {
          const p = pts[i];
          while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
            upper.pop();
          }
          upper.push(p);
        }
        upper.pop();
        lower.pop();
        hull = lower.concat(upper);
      }
      if (hull.length < 2) return null;

      // Expand hull ~55m outward from centroid so the zone frame wraps cleanly outside buildings
      let cLat = 0;
      let cLng = 0;
      hull.forEach((p) => {
        cLat += p[0];
        cLng += p[1];
      });
      cLat /= hull.length;
      cLng /= hull.length;

      const padLat = 0.00055; // ~60m
      const padLng = 0.00085; // ~60m at 49.4°N
      if (hull.length === 2) {
        const minLat = Math.min(hull[0][0], hull[1][0]) - padLat;
        const maxLat = Math.max(hull[0][0], hull[1][0]) + padLat;
        const minLng = Math.min(hull[0][1], hull[1][1]) - padLng;
        const maxLng = Math.max(hull[0][1], hull[1][1]) + padLng;
        return [[minLat, minLng], [minLat, maxLng], [maxLat, maxLng], [maxLat, minLng]];
      }

      return hull.map((p) => {
        const dLat = p[0] - cLat;
        const dLng = p[1] - cLng;
        const dist = Math.hypot(dLat / padLat, dLng / padLng) || 1;
        return [p[0] + (dLat / dist) * 0.9, p[1] + (dLng / dist) * 0.9];
      });
    }

    function updateAccessMapZoneBoundary() {
      if (!accessMapInstance || !accessMapZoneBoundaryLayer || !window.L) return null;
      accessMapZoneBoundaryLayer.clearLayers();
      if (accessMapSelectedZone === 'all') return null;

      let hull = precomputedZoneBoundaries && Array.isArray(precomputedZoneBoundaries[String(accessMapSelectedZone)])
        ? precomputedZoneBoundaries[String(accessMapSelectedZone)]
        : null;

      if (!hull || hull.length < 3) {
        const zoneEntries = getZoneFilteredMapEntries();
        const pts = [];
        zoneEntries.forEach((item) => {
          if (Array.isArray(item.addr.polygon) && item.addr.polygon.length >= 3) {
            item.addr.polygon.forEach((p) => pts.push(p));
          } else if (Number.isFinite(Number(item.addr.lat)) && Number.isFinite(Number(item.addr.lng))) {
            pts.push([Number(item.addr.lat), Number(item.addr.lng)]);
          }
        });
        hull = computePaddedZoneHull(pts);
      }

      if (!hull || hull.length < 3) return null;

      const poly = window.L.polygon(hull, {
        color: '#38bdf8',
        weight: 2,
        opacity: 0.85,
        dashArray: '8 6',
        fillColor: '#0ea5e9',
        fillOpacity: 0.08,
        interactive: false,
        className: 'map-zone-boundary',
      }).addTo(accessMapZoneBoundaryLayer);
      return poly.getBounds();
    }

    function ensureLeafletLoaded() {
      if (window.L && typeof window.L.map === 'function') {
        return Promise.resolve(window.L);
      }
      if (leafletLoadPromise) return leafletLoadPromise;
      leafletLoadPromise = new Promise((resolve, reject) => {
        if (!document.getElementById('leaflet-css-cdn')) {
          const link = document.createElement('link');
          link.id = 'leaflet-css-cdn';
          link.rel = 'stylesheet';
          link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          document.head.appendChild(link);
        }
        const script = document.createElement('script');
        script.id = 'leaflet-js-cdn';
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.async = true;
        script.onload = () => {
          if (window.L) resolve(window.L);
          else reject(new Error('Leaflet failed to initialize'));
        };
        script.onerror = () => {
          leafletLoadPromise = null;
          reject(new Error('Нет подключения для загрузки карты'));
        };
        document.head.appendChild(script);
      });
      return leafletLoadPromise;
    }

    function extractHouseNumberForMap(address) {
      const str = String(address || '').trim();
      if (!str) return '';
      const match = str.match(/(\d+[а-яА-ЯіїєґІЇЄҐa-zA-Z]?(?:\s*\/\s*\d+[а-яА-ЯіїєґІЇЄҐa-zA-Z]?)?)\s*$/);
      if (match) return match[1].replace(/\s+/g, '');
      const anyNum = str.match(/\b(\d+[а-яА-ЯіїєґІЇЄҐa-zA-Z]?(?:\/\d+)?)\b/);
      return anyNum ? anyNum[1] : '';
    }

    function getAddressMapStatus(addr) {
      const tkdList = getDisplayTkdEntries(addr);
      if (!tkdList.length) return { status: 'none', tkdItems: [] };
      let hasMine = false;
      let hasTaken = false;
      let hasFree = false;
      const tkdItems = [];
      tkdList.forEach((entry) => {
        const code = String(entry && entry.tkd ? entry.tkd : '').trim();
        if (!code) return;
        const bInfo = findBundleForTkdCode(code);
        let stClass = 'none';
        let holder = '';
        if (bInfo && bInfo.bundleId) {
          const st = state && state[bInfo.bundleId];
          holder = st && st.personName ? String(st.personName).trim() : '';
          if (!holder) {
            stClass = 'free';
            hasFree = true;
          } else if (currentUser && holder === currentUser.name) {
            stClass = 'mine';
            hasMine = true;
          } else {
            stClass = 'taken';
            hasTaken = true;
          }
        }
        tkdItems.push({ code, stClass, holder, bundleId: bInfo ? bInfo.bundleId : '' });
      });
      if (hasMine) return { status: 'mine', tkdItems };
      if (hasTaken) return { status: 'taken', tkdItems };
      if (hasFree) return { status: 'free', tkdItems };
      return { status: 'none', tkdItems };
    }

    function getMapMarkerStyle(status, hasAccess = true) {
      if (!hasAccess) {
        return {
          color: '#94a3b8',
          fillColor: '#64748b',
          fillOpacity: 0.24,
          radius: 5.5,
          weight: 1.5,
          dashArray: '2 2',
        };
      }
      switch (status) {
        case 'mine':
          return { color: '#bae6fd', fillColor: '#38bdf8', fillOpacity: 0.95, radius: 8, weight: 2.2 };
        case 'taken':
          return { color: '#fed7aa', fillColor: '#fb923c', fillOpacity: 0.94, radius: 7.5, weight: 2.2 };
        case 'free':
          return { color: '#a7f3d0', fillColor: '#34d399', fillOpacity: 0.94, radius: 7.5, weight: 2.2 };
        default:
          return { color: '#e2e8f0', fillColor: '#cbd5e1', fillOpacity: 0.88, radius: 7, weight: 2 };
      }
    }

    function buildAccessMapPopupHtml(zoneNum, addrIdx, addr, statusInfo, isTkdOnly = false) {
      const displayAddr = formatDisplayAddress(addr && addr.address ? addr.address : '');
      const accessHtml = isTkdOnly ? '' : buildAddressCardAccessHtml(addr);
      const hasAccess = !isTkdOnly && hasRecordedAccess(addr);
      const tkdHtml = statusInfo.tkdItems.length
        ? `<div class="map-popup__tkds">${statusInfo.tkdItems.slice(0, 6).map((t) => `<span class="map-popup__tkd">${escapeHtml(t.code)}</span>`).join('')}</div>`
        : '';
      let primaryActionBtn = '';
      if (isTkdOnly) {
        primaryActionBtn = `<button type="button" class="map-popup__btn map-popup__btn--add" data-map-add-new-zone="${escapeHtml(String(zoneNum))}" data-map-add-new-addr="${escapeHtml(String(addr && addr.address ? addr.address : ''))}">+ Добавить доступ</button>`;
      } else if (hasAccess) {
        primaryActionBtn = `<button type="button" class="map-popup__btn map-popup__btn--primary" data-map-open-zone="${escapeHtml(String(zoneNum))}" data-map-open-idx="${escapeHtml(String(addrIdx))}">Схема дома</button>`;
      } else {
        primaryActionBtn = `<button type="button" class="map-popup__btn map-popup__btn--add" data-map-edit-zone="${escapeHtml(String(zoneNum))}" data-map-edit-idx="${escapeHtml(String(addrIdx))}">+ Добавить доступ</button>`;
      }
      const noAccessNote = isTkdOnly
        ? '<div class="map-popup__no-access">Оборудование ТКД установлено · доступ ещё не записан</div>'
        : '<div class="map-popup__no-access">Доступ пока не указан</div>';
      return `
        <div class="map-popup">
          <div class="map-popup__head">
            <span class="map-popup__street">${escapeHtml(displayAddr)}</span>
            <span class="map-popup__zone">Зона ${escapeHtml(String(zoneNum))}</span>
          </div>
          ${accessHtml ? `<div class="map-popup__access">${accessHtml}</div>` : noAccessNote}
          ${tkdHtml}
          <div class="map-popup__actions">
            ${primaryActionBtn}
            <button type="button" class="map-popup__btn" data-map-route="${escapeHtml(String(addr && addr.address ? addr.address : ''))}">Маршрут</button>
          </div>
        </div>
      `;
    }

    function getBuildingPolygonStyle(kind) {
      if (kind === 'mine') {
        return {
          color: '#7dd3fc',
          fillColor: '#0ea5e9',
          fillOpacity: 0.58,
          weight: 2.4,
          className: 'map-building-poly map-building-poly--mine',
        };
      }
      if (kind === 'access') {
        return {
          color: '#6ee7b7',
          fillColor: '#10b981',
          fillOpacity: 0.55,
          weight: 2.4,
          className: 'map-building-poly map-building-poly--free',
        };
      }
      return {
        color: '#fde047',
        fillColor: '#eab308',
        fillOpacity: 0.46,
        weight: 2.2,
        className: 'map-building-poly map-building-poly--tkd-mode',
      };
    }

    function addMarkerToAccessMap(zoneNum, addrIdx, addr, isTkdOnly = false) {
      if (!accessMapInstance || !accessMapMarkersLayer || !window.L) return null;
      const lat = Number(addr && addr.lat);
      const lng = Number(addr && addr.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

      const entryKey = `${zoneNum}::${addr.address}`;
      const existingLayer = activeMapLayersByKey.get(entryKey);
      if (existingLayer) {
        accessMapMarkersLayer.removeLayer(existingLayer);
        activeMapLayersByKey.delete(entryKey);
      }

      const statusInfo = getAddressMapStatus(addr);
      const hasAccess = !isTkdOnly && hasRecordedAccess(addr);
      const isMine = statusInfo.status === 'mine';
      const kind = resolveMapVisualKind(hasAccess, isMine);
      const popupFactory = () => buildAccessMapPopupHtml(
        zoneNum,
        addrIdx,
        addr,
        getAddressMapStatus(addr),
        isTkdOnly
      );
      const group = window.L.layerGroup();
      let popupTarget = null;

      if (Array.isArray(addr.polygon) && addr.polygon.length >= 3) {
        const polyStyle = getBuildingPolygonStyle(kind);
        const poly = window.L.polygon(addr.polygon, polyStyle);
        poly.bindPopup(popupFactory, {
          maxWidth: 280,
          className: 'access-map-dark-popup',
        });
        poly.addTo(group);
        popupTarget = poly;
      } else {
        const pinMod = kind === 'mine'
          ? 'map-house-pin--mine'
          : (kind === 'access' ? 'map-house-pin--free' : 'map-house-pin--tkd-mode');
        const icon = window.L.divIcon({
          className: 'map-house-pin-wrap',
          html: `<div class="map-house-pin map-house-pin--compact ${pinMod}"></div>`,
          iconSize: null,
        });
        const marker = window.L.marker([lat, lng], {
          icon,
          zIndexOffset: kind === 'mine' ? 320 : (kind === 'access' ? 220 : 120),
        });
        marker.bindPopup(popupFactory, {
          maxWidth: 280,
          className: 'access-map-dark-popup',
        });
        marker.addTo(group);
        popupTarget = marker;
      }

      group.addTo(accessMapMarkersLayer);
      activeMapLayersByKey.set(entryKey, group);
      if (popupTarget) activePopupTargetsByKey.set(entryKey, popupTarget);
      return group;
    }

    function getZoneFilteredMapEntries() {
      const entries = [];
      const tkdHouseByNorm = new Map();
      const tkdHouseByCode = new Map();
      if (Array.isArray(precomputedTkdHouses)) {
        precomputedTkdHouses.forEach((h) => {
          tkdHouseByNorm.set(`${String(h.zone)}::${normalizeMapAddrKey(h.address)}`, h);
          if (Array.isArray(h.tkdEntries)) {
            h.tkdEntries.forEach((t) => {
              const code = String(t && t.tkd ? t.tkd : '').trim();
              if (code) tkdHouseByCode.set(code, h);
            });
          }
        });
      }

      const seenAccessKeys = new Set();
      const seenTkdHouses = new Set();
      const seenAccessCoords = [];
      const zoneKeys = Object.keys(zoneAccessData || {}).sort((a, b) => Number(a) - Number(b));
      zoneKeys.forEach((zKey) => {
        if (accessMapSelectedZone !== 'all' && String(zKey) !== String(accessMapSelectedZone)) return;
        const list = Array.isArray(zoneAccessData[zKey]) ? zoneAccessData[zKey] : [];
        list.forEach((addr, idx) => {
          if (!addr || !String(addr.address || '').trim()) return;
          const normKey = `${String(zKey)}::${normalizeMapAddrKey(addr.address)}`;
          seenAccessKeys.add(normKey);

          let tkdMatch = tkdHouseByNorm.get(normKey) || null;
          if (!tkdMatch) {
            const addrTkds = getDisplayTkdEntries(addr);
            for (let i = 0; i < addrTkds.length; i += 1) {
              const code = String(addrTkds[i] && addrTkds[i].tkd ? addrTkds[i].tkd : '').trim();
              if (code && tkdHouseByCode.has(code)) {
                tkdMatch = tkdHouseByCode.get(code);
                break;
              }
            }
          }

          if (tkdMatch) {
            seenTkdHouses.add(tkdMatch);
            if ((!Array.isArray(addr.tkdEntries) || !addr.tkdEntries.length) && Array.isArray(tkdMatch.tkdEntries)) {
              addr.tkdEntries = tkdMatch.tkdEntries;
            }
            // Instant 0ms coordinates & cached polygon from tkd-houses.json if DB doesn't have them yet
            if (!Number.isFinite(Number(addr.lat)) || !Number.isFinite(Number(addr.lng))) {
              addr.lat = tkdMatch.lat;
              addr.lng = tkdMatch.lng;
            }
            if ((!Array.isArray(addr.polygon) || addr.polygon.length < 3) && Array.isArray(tkdMatch.polygon) && tkdMatch.polygon.length >= 3) {
              addr.polygon = tkdMatch.polygon;
            }
          }

          const aLat = Number(addr.lat);
          const aLng = Number(addr.lng);
          const hasTkd = getDisplayTkdEntries(addr).length > 0 || Boolean(tkdMatch);
          const entryObj = {
            zoneNum: String(zKey),
            addrIdx: idx,
            addr,
            hasAccess: hasRecordedAddressAccess(addr),
            hasTkd,
            isTkdOnly: false,
          };
          if (Number.isFinite(aLat) && Number.isFinite(aLng)) {
            seenAccessCoords.push({ lat: aLat, lng: aLng, entryObj });
          }
          entries.push(entryObj);
        });
      });

      if (Array.isArray(precomputedTkdHouses)) {
        precomputedTkdHouses.forEach((h) => {
          const zKey = String(h.zone);
          if (accessMapSelectedZone !== 'all' && zKey !== String(accessMapSelectedZone)) return;
          if (seenTkdHouses.has(h)) return;
          const normKey = `${zKey}::${normalizeMapAddrKey(h.address)}`;
          if (seenAccessKeys.has(normKey)) return;
          const hLat = Number(h.lat);
          const hLng = Number(h.lng);
          if (Number.isFinite(hLat) && Number.isFinite(hLng)) {
            const nearby = seenAccessCoords.find((c) => Math.abs(c.lat - hLat) < 0.00032 && Math.abs(c.lng - hLng) < 0.00048);
            if (nearby) {
              nearby.entryObj.hasTkd = true;
              if ((!Array.isArray(nearby.entryObj.addr.tkdEntries) || !nearby.entryObj.addr.tkdEntries.length) && Array.isArray(h.tkdEntries)) {
                nearby.entryObj.addr.tkdEntries = h.tkdEntries;
              }
              return;
            }
          }
          entries.push({
            zoneNum: zKey,
            addrIdx: -1,
            addr: h,
            hasAccess: false,
            hasTkd: true,
            isTkdOnly: true,
          });
        });
      }

      return entries;
    }

    function getFilteredMapEntries() {
      const zoneEntries = getZoneFilteredMapEntries();
      const statusCounts = { free: 0, mine: 0, taken: 0, none: 0, tkd_only: 0 };
      const layerCounts = { all: zoneEntries.length, access: 0, tkd: 0, my_keys: 0 };

      const enriched = zoneEntries.map((e) => {
        const stInfo = getAddressMapStatus(e.addr);
        const st = (e.isTkdOnly && stInfo.status === 'none') ? 'tkd_only' : stInfo.status;
        if (e.hasAccess) layerCounts.access += 1;
        if (e.hasTkd) layerCounts.tkd += 1;
        if (st === 'mine') layerCounts.my_keys += 1;
        return { ...e, mapStatus: st };
      });

      if (accessMapLayerFilterEl) {
        Object.keys(layerCounts).forEach((k) => {
          const el = accessMapLayerFilterEl.querySelector(`[data-layer-count="${k}"]`);
          if (el) el.textContent = String(layerCounts[k]);
        });
      }

      let afterLayer = enriched;
      if (accessMapLayerFilter === 'access') {
        afterLayer = enriched.filter((e) => e.hasAccess);
      } else if (accessMapLayerFilter === 'tkd') {
        afterLayer = enriched.filter((e) => e.hasTkd);
      } else if (accessMapLayerFilter === 'my_keys') {
        afterLayer = enriched.filter((e) => e.mapStatus === 'mine');
      }

      afterLayer.forEach((e) => {
        if (e.isTkdOnly) statusCounts.tkd_only += 1;
        if (statusCounts[e.mapStatus] !== undefined && e.mapStatus !== 'tkd_only') statusCounts[e.mapStatus] += 1;
      });

      if (accessMapStatusFilterEl) {
        accessMapStatusFilterEl.style.display = accessMapLayerFilter === 'tkd' ? 'none' : 'inline-flex';
        Object.keys(statusCounts).forEach((k) => {
          const el = accessMapStatusFilterEl.querySelector(`[data-status-count="${k}"]`);
          if (el) el.textContent = String(statusCounts[k]);
        });
      }

      if (btnAccessMapMyRoute) {
        const showRouteBtn = accessMapLayerFilter === 'my_keys' && afterLayer.length > 0;
        btnAccessMapMyRoute.style.display = showRouteBtn ? 'inline-flex' : 'none';
      }

      return afterLayer;
    }

    function updateAccessMapStats(mappedCount, totalCount, isGeocoding = false) {
      if (!accessMapStatsEl) return;
      if (!totalCount) {
        accessMapStatsEl.textContent = '0 адресов';
        return;
      }
      accessMapStatsEl.textContent = isGeocoding
        ? `${mappedCount} / ${totalCount} · поиск…`
        : `${mappedCount} / ${totalCount}`;
    }

    function renderAccessMapZoneChips() {
      if (!accessMapZonesEl) return;
      const zoneKeys = Object.keys(zoneAccessData || {})
        .filter((k) => Array.isArray(zoneAccessData[k]) && zoneAccessData[k].length > 0)
        .sort((a, b) => Number(a) - Number(b));
      const chips = [
        `<button type="button" class="access-map-zone-chip ${accessMapSelectedZone === 'all' ? 'active' : ''}" data-map-zone="all">Все</button>`,
        ...zoneKeys.map((z) => `<button type="button" class="access-map-zone-chip ${String(accessMapSelectedZone) === String(z) ? 'active' : ''}" data-map-zone="${escapeHtml(z)}" title="Зона ${escapeHtml(z)}">${escapeHtml(z)}</button>`),
      ];
      accessMapZonesEl.innerHTML = chips.join('');
    }

    async function renderAccessMapMarkers(preserveView = false) {
      if (!accessMapInstance || !accessMapMarkersLayer || !window.L) return;
      const runId = ++accessMapGeocodeRunId;
      accessMapMarkersLayer.clearLayers();
      activeMapLayersByKey.clear();
      activePopupTargetsByKey.clear();
      if (!preserveView) accessMapUserInteracted = false;

      const entries = getFilteredMapEntries();
      const missing = [];
      const boundsPoints = [];
      let mappedCount = 0;

      const mapBounds = accessMapInstance ? accessMapInstance.getBounds() : null;
      const missingVisible = [];
      const missingOther = [];

      entries.forEach((item) => {
        const lat = Number(item.addr.lat);
        const lng = Number(item.addr.lng);
        const hasPoly = Array.isArray(item.addr.polygon) && item.addr.polygon.length >= 3;
        const entryKey = `${item.zoneNum}::${item.addr.address}`;
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          addMarkerToAccessMap(item.zoneNum, item.addrIdx, item.addr, item.isTkdOnly);
          boundsPoints.push([lat, lng]);
          mappedCount += 1;
          if (!hasPoly && !checkedNoPolygonKeys.has(entryKey) && !failedGeocodeKeys.has(entryKey)) {
            const targetObj = { ...item, upgradePolygonOnly: true };
            if (mapBounds && mapBounds.contains([lat, lng])) {
              missingVisible.push(targetObj);
            } else if (!item.isTkdOnly || accessMapSelectedZone !== 'all' || accessMapLayerFilter === 'my_keys') {
              missingOther.push(targetObj);
            }
          }
        } else if (!item.isTkdOnly && !failedGeocodeKeys.has(entryKey)) {
          missingOther.push({ ...item, upgradePolygonOnly: false });
        }
      });

      missing.push(...missingVisible, ...missingOther);

      updateAccessMapStats(mappedCount, entries.length, missing.length > 0 && navigator.onLine);
      const zoneBounds = updateAccessMapZoneBoundary();

      if (!preserveView) {
        if (accessMapLayerFilter === 'my_keys' && boundsPoints.length > 0) {
          try {
            accessMapInstance.fitBounds(boundsPoints, { padding: [44, 44], maxZoom: 16 });
          } catch (_) {}
        } else if (accessMapSelectedZone !== 'all') {
          if (zoneBounds) {
            try {
              accessMapInstance.fitBounds(zoneBounds, { padding: [28, 28], maxZoom: 16 });
            } catch (_) {}
          } else if (boundsPoints.length > 0) {
            try {
              accessMapInstance.fitBounds(boundsPoints, { padding: [36, 36], maxZoom: 17 });
            } catch (_) {}
          }
        } else {
          accessMapInstance.setView(CHERKASY_CENTER, 13);
        }
      }
      syncAccessMapZoomClass();
      sync3DMapData(!preserveView);

      if (!missing.length || !navigator.onLine || !authToken) return;

      // Progressive background geocoding (Nominatim rate-limit friendly: ~1.1s between requests)
      // Coordinates and building polygons are permanently saved in PostgreSQL so each house is fetched once ever.
      const queue = missing;
      let savedAny = false;
      const hadInitialBounds = Boolean(zoneBounds || boundsPoints.length > 0);

      for (let i = 0; i < queue.length; i += 1) {
        if (runId !== accessMapGeocodeRunId) return;
        if (!accessMapModal || accessMapModal.style.display === 'none') return;
        const item = queue[i];
        const entryKey = `${item.zoneNum}::${item.addr.address}`;
        try {
          const res = await fetch(API_BASE + '/api/zone-access/geocode', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + authToken,
            },
            body: JSON.stringify({
              zoneNum: item.zoneNum,
              zone: item.zoneNum,
              address: item.addr.address,
              persist: !item.isTkdOnly,
            }),
          });
          if (runId !== accessMapGeocodeRunId) return;
          if (res.ok) {
            const data = await res.json();
            if (data && (data.ok || data.found) && Number.isFinite(Number(data.lat)) && Number.isFinite(Number(data.lng))) {
              item.addr.lat = Number(data.lat);
              item.addr.lng = Number(data.lng);
              if (Array.isArray(data.polygon) && data.polygon.length >= 3) {
                item.addr.polygon = data.polygon;
                if (item.isTkdOnly) {
                  tkdPolygonCache[entryKey] = data.polygon;
                  try { localStorage.setItem('tkdHousePolygonsV1', JSON.stringify(tkdPolygonCache)); } catch (_) {}
                }
              } else {
                checkedNoPolygonKeys.add(entryKey);
              }
              addMarkerToAccessMap(item.zoneNum, item.addrIdx, item.addr, item.isTkdOnly);
              const updatedBounds = updateAccessMapZoneBoundary();
              sync3DMapData(false);
              if (!item.upgradePolygonOnly) {
                mappedCount += 1;
              }
              if (!hadInitialBounds && !accessMapUserInteracted && accessMapSelectedZone !== 'all' && mappedCount <= 3) {
                if (updatedBounds) {
                  try { accessMapInstance.fitBounds(updatedBounds, { padding: [36, 36], maxZoom: 16 }); } catch (_) {}
                } else {
                  accessMapInstance.flyTo([item.addr.lat, item.addr.lng], 15, { duration: 0.5 });
                }
              }
              savedAny = true;
            } else {
              failedGeocodeKeys.add(entryKey);
            }
          }
        } catch (_) {
          break;
        }
        updateAccessMapStats(mappedCount, entries.length, i < queue.length - 1);
        if (i < queue.length - 1) {
          await new Promise((r) => setTimeout(r, 1100));
        }
      }

      if (savedAny) {
        try {
          localStorage.setItem('zoneAccessData', JSON.stringify(zoneAccessData));
        } catch (_) {}
      }
      if (runId === accessMapGeocodeRunId) {
        updateAccessMapStats(mappedCount, entries.length, false);
      }
    }

    async function openAccessMapModal() {
      if (!accessMapModal || !accessMapCanvasEl) return;
      accessMapModal.style.display = 'flex';
      renderAccessMapZoneChips();
      if (accessMapLoadingEl) {
        accessMapLoadingEl.textContent = 'Загрузка карты…';
        accessMapLoadingEl.style.display = 'flex';
      }

      try {
        const [L] = await Promise.all([ensureLeafletLoaded(), ensureZoneBoundariesLoaded(), ensureTkdHousesLoaded()]);
        if (!accessMapInstance) {
          accessMapInstance = L.map(accessMapCanvasEl, {
            center: CHERKASY_CENTER,
            zoom: 13,
            zoomControl: true,
          });
          L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap',
            maxZoom: 19,
          }).addTo(accessMapInstance);
          accessMapZoneBoundaryLayer = L.layerGroup().addTo(accessMapInstance);
          accessMapMarkersLayer = L.layerGroup().addTo(accessMapInstance);
          accessMapInstance.on('zoomend', syncAccessMapZoomClass);
          accessMapInstance.on('dragstart', () => { accessMapUserInteracted = true; });
          let mapMoveContourTimer = null;
          accessMapInstance.on('moveend', () => {
            if (mapMoveContourTimer) clearTimeout(mapMoveContourTimer);
            mapMoveContourTimer = setTimeout(() => {
              if (!accessMapModal || accessMapModal.style.display === 'none') return;
              if (accessMapInstance && accessMapInstance.getZoom() >= 14) {
                renderAccessMapMarkers(true);
              }
            }, 450);
          });
        }
        if (accessMapLoadingEl) accessMapLoadingEl.style.display = 'none';
        setTimeout(() => {
          if (accessMapInstance) accessMapInstance.invalidateSize();
        }, 80);
        renderAccessMapMarkers();
      } catch (err) {
        if (accessMapLoadingEl) {
          accessMapLoadingEl.textContent = navigator.onLine
            ? 'Не удалось загрузить карту'
            : 'Карта требует подключения к интернету';
        }
      }
    }

    function closeAccessMapModal() {
      accessMapGeocodeRunId += 1;
      if (accessMapModal) accessMapModal.style.display = 'none';
    }

    window.syncNewAccessAddressToMap = async (zoneNum, addrObj) => {
      if (!addrObj || !addrObj.address) return;
      const zKey = String(zoneNum || '').trim();
      const entryKey = `${zKey}::${addrObj.address}`;
      failedGeocodeKeys.delete(entryKey);
      checkedNoPolygonKeys.delete(entryKey);

      // Immediately refresh map if already open/initialized
      if (accessMapInstance) {
        renderAccessMapMarkers(true);
      }

      // If no polygon yet, geocode in background and persist to DB so it lights up green immediately
      if ((!Array.isArray(addrObj.polygon) || addrObj.polygon.length < 3) && navigator.onLine && authToken) {
        try {
          const res = await fetch(API_BASE + '/api/zone-access/geocode', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + authToken,
            },
            body: JSON.stringify({
              zoneNum: zKey,
              zone: zKey,
              address: addrObj.address,
              persist: true,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data && (data.ok || data.found) && Number.isFinite(Number(data.lat)) && Number.isFinite(Number(data.lng))) {
              addrObj.lat = Number(data.lat);
              addrObj.lng = Number(data.lng);
              if (Array.isArray(data.polygon) && data.polygon.length >= 3) {
                addrObj.polygon = data.polygon;
              }
              try {
                localStorage.setItem('zoneAccessData', JSON.stringify(zoneAccessData));
              } catch (_) {}
              if (accessMapInstance) {
                renderAccessMapMarkers(true);
              }
            }
          }
        } catch (_) {}
      }
    };

    if (btnOpenAccessMap) {
      btnOpenAccessMap.addEventListener('click', () => {
        openAccessMapModal();
      });
    }

    if (btnCloseAccessMap) {
      btnCloseAccessMap.addEventListener('click', closeAccessMapModal);
    }

    if (accessMapModal) {
      accessMapModal.addEventListener('click', (e) => {
        if (e.target === accessMapModal) {
          closeAccessMapModal();
          return;
        }
        const openBtn = e.target.closest('[data-map-open-zone]');
        if (openBtn) {
          const zNum = parseInt(openBtn.dataset.mapOpenZone, 10);
          const aIdx = parseInt(openBtn.dataset.mapOpenIdx, 10);
          closeAccessMapModal();
          if (Number.isFinite(zNum)) {
            currentZoneNum = zNum;
            showZoneAccessView();
            if (Number.isFinite(aIdx)) {
              requestAnimationFrame(() => {
                const targetCard = document.querySelector(`#zone-addresses .address-card[data-idx="${aIdx}"]`);
                if (targetCard) {
                  targetCard.classList.add('expanded');
                  targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  scrollHouseSchemaToFirstTkd(targetCard);
                }
              });
            }
          }
          return;
        }
        const editBtn = e.target.closest('[data-map-edit-zone]');
        if (editBtn) {
          const zNum = parseInt(editBtn.dataset.mapEditZone, 10);
          const aIdx = parseInt(editBtn.dataset.mapEditIdx, 10);
          closeAccessMapModal();
          if (Number.isFinite(zNum) && Number.isFinite(aIdx)) {
            currentZoneNum = zNum;
            showZoneAccessView();
            requestAnimationFrame(() => {
              showZoneAccessEdit(false, aIdx);
            });
          }
          return;
        }
        const addNewBtn = e.target.closest('[data-map-add-new-zone]');
        if (addNewBtn) {
          const zNum = String(addNewBtn.dataset.mapAddNewZone || '').trim();
          const addrText = String(addNewBtn.dataset.mapAddNewAddr || '').trim();
          closeAccessMapModal();
          const btnGlobalAdd = document.getElementById('btn-add-address-all-zones');
          if (btnGlobalAdd) btnGlobalAdd.click();
          setTimeout(() => {
            const zoneSel = document.getElementById('modal-add-zone');
            const addrInp = document.getElementById('modal-add-address');
            if (zoneSel && zNum) {
              zoneSel.value = zNum;
              zoneSel.dispatchEvent(new Event('change', { bubbles: true }));
            }
            if (addrInp && addrText) {
              addrInp.value = addrText;
              addrInp.dispatchEvent(new Event('input', { bubbles: true }));
              const codeInp = document.getElementById('modal-add-code');
              if (codeInp) codeInp.focus();
            }
          }, 60);
          return;
        }
        const routeBtn = e.target.closest('[data-map-route]');
        if (routeBtn) {
          const addrText = routeBtn.dataset.mapRoute || '';
          if (addrText) openAddressMap(addrText);
          return;
        }
        const multiPhoneBtn = e.target.closest('.address-card__access-item--multi-phone');
        if (multiPhoneBtn) {
          try {
            const phones = JSON.parse(multiPhoneBtn.dataset.phones || '[]');
            openPhonePickerModal(multiPhoneBtn.dataset.raw || '', phones);
          } catch (_) {}
          return;
        }
        const codeBtn = e.target.closest('.address-card__access-item--code');
        if (codeBtn) {
          const codeVal = codeBtn.dataset.code || '';
          if (codeVal && navigator.clipboard) {
            navigator.clipboard.writeText(codeVal).then(() => {
              showToast('Скопировано: ' + codeVal, 'success');
            }).catch(() => {});
          }
          return;
        }
        const takeBundleBtn = e.target.closest('[data-map-take-bundle]');
        if (takeBundleBtn && currentUser && authToken) {
          const bundleId = takeBundleBtn.dataset.mapTakeBundle;
          if (!bundleId) return;
          takeBundleBtn.disabled = true;
          fetch(API_BASE + '/api/take', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + authToken },
            body: JSON.stringify({ personName: currentUser.name, bundleIds: [bundleId] }),
          }).then((r) => r.json()).then(async (res) => {
            if (res && res.ok) {
              showToast('Связка взята', 'success');
              await load();
              renderAccessMapMarkers(true);
            } else {
              takeBundleBtn.disabled = false;
              showToast((res && res.error) || 'Не удалось взять связку', 'error');
            }
          }).catch(() => { takeBundleBtn.disabled = false; });
          return;
        }
        const returnBundleBtn = e.target.closest('[data-map-return-bundle]');
        if (returnBundleBtn && currentUser && authToken) {
          const bundleId = returnBundleBtn.dataset.mapReturnBundle;
          if (!bundleId) return;
          returnBundleBtn.disabled = true;
          fetch(API_BASE + '/api/return', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + authToken },
            body: JSON.stringify({ personName: currentUser.name, bundleIds: [bundleId] }),
          }).then((r) => r.json()).then(async (res) => {
            if (res && res.ok) {
              showToast('Связка возвращена', 'success');
              await load();
              renderAccessMapMarkers(true);
            } else {
              returnBundleBtn.disabled = false;
              showToast((res && res.error) || 'Не удалось вернуть связку', 'error');
            }
          }).catch(() => { returnBundleBtn.disabled = false; });
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && accessMapModal && accessMapModal.style.display !== 'none') {
        closeAccessMapModal();
      }
    });

    if (btnAccessMapMyRoute) {
      btnAccessMapMyRoute.addEventListener('click', () => {
        const entries = getFilteredMapEntries().filter(
          (e) => Number.isFinite(Number(e.addr.lat)) && Number.isFinite(Number(e.addr.lng))
        );
        if (!entries.length) {
          showToast('Нет домов с координатами для маршрута', 'info');
          return;
        }
        // Order stops by nearest-neighbor starting from user GPS (if available) or first house
        const remaining = entries.map((e) => ({
          lat: Number(e.addr.lat),
          lng: Number(e.addr.lng),
        }));
        const ordered = [];
        let curr = accessMapUserCoords || remaining.shift();
        if (!accessMapUserCoords) ordered.push(curr);
        while (remaining.length && ordered.length < 10) {
          let bestIdx = 0;
          let bestD = Infinity;
          for (let i = 0; i < remaining.length; i += 1) {
            const d = Math.hypot(remaining[i].lat - curr.lat, remaining[i].lng - curr.lng);
            if (d < bestD) {
              bestD = d;
              bestIdx = i;
            }
          }
          curr = remaining.splice(bestIdx, 1)[0];
          ordered.push(curr);
        }
        const parts = [];
        if (accessMapUserCoords) {
          parts.push(`${accessMapUserCoords.lat},${accessMapUserCoords.lng}`);
        }
        ordered.forEach((p) => parts.push(`${p.lat},${p.lng}`));
        const url = 'https://www.google.com/maps/dir/' + parts.join('/');
        window.open(url, '_blank', 'noopener');
      });
    }

    if (btnAccessMap3D) {
      btnAccessMap3D.addEventListener('click', () => {
        if (accessMapIs3D) disable3DMapMode();
        else enable3DMapMode();
      });
    }

    if (btnAccessMapFullscreen && accessMapModal) {
      btnAccessMapFullscreen.addEventListener('click', () => {
        const dialog = accessMapModal.querySelector('.access-map-modal');
        if (!dialog) return;
        const isFs = dialog.classList.toggle('access-map-modal--fullscreen');
        const expIcon = btnAccessMapFullscreen.querySelector('.icon-fs-expand');
        const colIcon = btnAccessMapFullscreen.querySelector('.icon-fs-collapse');
        if (expIcon) expIcon.style.display = isFs ? 'none' : '';
        if (colIcon) colIcon.style.display = isFs ? '' : 'none';
        setTimeout(() => {
          if (accessMapInstance) accessMapInstance.invalidateSize();
          if (accessMap3DInstance) accessMap3DInstance.resize();
        }, 80);
      });
    }

    async function flyToMapSearchItem(zoneNum, addrIdx, tkdRawAddr = '') {
      let addr = null;
      let isTkdOnly = false;
      if (addrIdx >= 0) {
        const list = Array.isArray(zoneAccessData[zoneNum]) ? zoneAccessData[zoneNum] : [];
        addr = list[addrIdx];
      } else if (tkdRawAddr && Array.isArray(precomputedTkdHouses)) {
        addr = precomputedTkdHouses.find((h) => String(h.zone) === String(zoneNum) && h.address === tkdRawAddr);
        isTkdOnly = true;
      }
      if (!addr || !accessMapInstance) return;
      if (accessMapSearchResults) accessMapSearchResults.style.display = 'none';

      if (accessMapSelectedZone !== 'all' && String(accessMapSelectedZone) !== String(zoneNum)) {
        accessMapSelectedZone = String(zoneNum);
        renderAccessMapZoneChips();
        renderAccessMapMarkers(true);
      }

      if (!Number.isFinite(Number(addr.lat)) || !Number.isFinite(Number(addr.lng))) {
        try {
          const res = await fetch(API_BASE + '/api/zone-access/geocode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + authToken },
            body: JSON.stringify({ zoneNum, zone: zoneNum, address: addr.address, persist: !isTkdOnly }),
          });
          const data = await res.json();
          if (data && (data.ok || data.found) && Number.isFinite(Number(data.lat)) && Number.isFinite(Number(data.lng))) {
            addr.lat = Number(data.lat);
            addr.lng = Number(data.lng);
            if (Array.isArray(data.polygon) && data.polygon.length >= 3) addr.polygon = data.polygon;
            addMarkerToAccessMap(zoneNum, addrIdx, addr, isTkdOnly);
          } else {
            showToast('Адрес не найден на карте', 'info');
            return;
          }
        } catch (_) {
          showToast('Не удалось найти адрес', 'info');
          return;
        }
      }

      const entryKey = `${zoneNum}::${addr.address}`;
      if (!activePopupTargetsByKey.has(entryKey)) {
        addMarkerToAccessMap(zoneNum, addrIdx, addr, isTkdOnly);
      }
      if (accessMapIs3D && accessMap3DInstance && accessMap3DReady) {
        sync3DMapData(false);
        accessMap3DInstance.flyTo({
          center: [Number(addr.lng), Number(addr.lat)],
          zoom: 17,
          pitch: 58,
          duration: 700,
        });
        setTimeout(() => {
          if (!window.maplibregl) return;
          if (accessMap3DPopup) accessMap3DPopup.remove();
          accessMap3DPopup = new window.maplibregl.Popup({ maxWidth: '280px', offset: 12 })
            .setLngLat([Number(addr.lng), Number(addr.lat)])
            .setHTML(buildAccessMapPopupHtml(zoneNum, addrIdx, addr, getAddressMapStatus(addr), isTkdOnly))
            .addTo(accessMap3DInstance);
        }, 720);
      } else {
        accessMapInstance.flyTo([Number(addr.lat), Number(addr.lng)], 17, { duration: 0.65 });
        setTimeout(() => {
          const target = activePopupTargetsByKey.get(entryKey);
          if (target && typeof target.openPopup === 'function') {
            target.openPopup();
          }
        }, 680);
      }
    }

    if (accessMapSearchInput && accessMapSearchResults) {
      const renderMapSearchDropdown = () => {
        const q = String(accessMapSearchInput.value || '').trim().toLowerCase();
        if (accessMapSearchClear) accessMapSearchClear.style.display = q ? '' : 'none';
        if (q.length < 2) {
          accessMapSearchResults.style.display = 'none';
          accessMapSearchResults.innerHTML = '';
          return;
        }
        const matches = [];
        const seen = new Set();
        Object.keys(zoneAccessData || {}).sort((a, b) => Number(a) - Number(b)).forEach((zKey) => {
          const list = Array.isArray(zoneAccessData[zKey]) ? zoneAccessData[zKey] : [];
          list.forEach((addr, idx) => {
            if (!addr || !addr.address) return;
            const tkdHit = getDisplayTkdEntries(addr).some((t) => tkdCodeMatchesQuery(t && t.tkd, q));
            if (addr.address.toLowerCase().includes(q) || tkdHit) {
              seen.add(`${zKey}::${normalizeMapAddrKey(addr.address)}`);
              matches.push({ zoneNum: zKey, addrIdx: idx, addr, isTkdOnly: false });
            }
          });
        });
        if (Array.isArray(precomputedTkdHouses)) {
          precomputedTkdHouses.forEach((h) => {
            const zKey = String(h.zone);
            const normKey = `${zKey}::${normalizeMapAddrKey(h.address)}`;
            if (seen.has(normKey)) return;
            const tkdHit = Array.isArray(h.tkdEntries) && h.tkdEntries.some((t) => tkdCodeMatchesQuery(t && t.tkd, q));
            if (String(h.address || '').toLowerCase().includes(q) || tkdHit) {
              seen.add(normKey);
              matches.push({ zoneNum: zKey, addrIdx: -1, addr: h, isTkdOnly: true });
            }
          });
        }
        if (!matches.length) {
          accessMapSearchResults.innerHTML = '<div class="access-map-search-item" style="color:#64748b;cursor:default;">Ничего не найдено</div>';
          accessMapSearchResults.style.display = 'block';
          return;
        }
        matches.sort((a, b) => compareAddressesSmart(a.addr && a.addr.address, b.addr && b.addr.address));
        accessMapSearchResults.innerHTML = matches.slice(0, 14).map((m) => `
          <button type="button" class="access-map-search-item" data-search-zone="${escapeHtml(String(m.zoneNum))}" data-search-idx="${escapeHtml(String(m.addrIdx))}" data-search-tkd-addr="${m.isTkdOnly ? escapeHtml(String(m.addr.address)) : ''}">
            <span>${escapeHtml(formatDisplayAddress(m.addr.address))}</span>
            <span class="access-map-search-item__zone">Зона ${escapeHtml(String(m.zoneNum))}${m.isTkdOnly ? ' · ТКД' : ''}</span>
          </button>
        `).join('');
        accessMapSearchResults.style.display = 'block';
      };

      accessMapSearchInput.addEventListener('input', renderMapSearchDropdown);
      accessMapSearchInput.addEventListener('focus', renderMapSearchDropdown);
      if (accessMapSearchClear) {
        accessMapSearchClear.addEventListener('click', () => {
          accessMapSearchInput.value = '';
          accessMapSearchClear.style.display = 'none';
          accessMapSearchResults.style.display = 'none';
          accessMapSearchInput.focus();
        });
      }
      accessMapSearchResults.addEventListener('click', (e) => {
        const item = e.target.closest('[data-search-zone]');
        if (!item) return;
        const z = item.dataset.searchZone;
        const idx = parseInt(item.dataset.searchIdx, 10);
        const tkdAddr = item.dataset.searchTkdAddr || '';
        if (z && Number.isFinite(idx)) {
          flyToMapSearchItem(z, idx, tkdAddr);
        }
      });
    }

    if (accessMapLayerFilterEl) {
      accessMapLayerFilterEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.map-layer-btn');
        if (!btn) return;
        const nextLayer = btn.dataset.layerFilter || 'all';
        accessMapLayerFilter = nextLayer;
        // Reset conflicting status filter when switching layer mode
        accessMapStatusFilter = 'all';
        accessMapLayerFilterEl.querySelectorAll('.map-layer-btn').forEach((el) => {
          el.classList.toggle('active', el.dataset.layerFilter === accessMapLayerFilter);
        });
        if (accessMapStatusFilterEl) {
          accessMapStatusFilterEl.querySelectorAll('.map-legend-item--btn').forEach((el) => {
            el.classList.remove('active');
          });
        }
        renderAccessMapMarkers();
      });
    }

    if (accessMapStatusFilterEl) {
      accessMapStatusFilterEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.map-legend-item--btn');
        if (!btn) return;
        const clicked = btn.dataset.statusFilter || 'all';
        accessMapStatusFilter = accessMapStatusFilter === clicked ? 'all' : clicked;
        // If user clicked a status while in 'my_keys', switch layer back to 'all' so filter actually works
        if (accessMapLayerFilter === 'my_keys' && accessMapStatusFilter !== 'all' && accessMapStatusFilter !== 'mine') {
          accessMapLayerFilter = 'all';
          if (accessMapLayerFilterEl) {
            accessMapLayerFilterEl.querySelectorAll('.map-layer-btn').forEach((el) => {
              el.classList.toggle('active', el.dataset.layerFilter === 'all');
            });
          }
        }
        accessMapStatusFilterEl.querySelectorAll('.map-legend-item--btn').forEach((el) => {
          el.classList.toggle('active', el.dataset.statusFilter === accessMapStatusFilter);
        });
        renderAccessMapMarkers();
      });
    }

    if (accessMapZonesEl) {
      accessMapZonesEl.addEventListener('click', (e) => {
        const chip = e.target.closest('.access-map-zone-chip');
        if (!chip) return;
        const zoneVal = chip.dataset.mapZone || 'all';
        if (zoneVal === accessMapSelectedZone) return;
        accessMapSelectedZone = zoneVal;
        renderAccessMapZoneChips();
        renderAccessMapMarkers();
      });
    }

    if (btnAccessMapGps) {
      btnAccessMapGps.addEventListener('click', () => {
        if (!navigator.geolocation) {
          showToast('Геолокация не поддерживается на этом устройстве', 'info');
          return;
        }
        btnAccessMapGps.classList.add('is-locating');
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            btnAccessMapGps.classList.remove('is-locating');
            if (!accessMapInstance || !window.L) return;
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            accessMapUserCoords = { lat, lng };
            if (accessMapUserMarker) {
              accessMapUserMarker.setLatLng([lat, lng]);
            } else {
              const userIcon = window.L.divIcon({
                className: 'map-user-location-wrap',
                html: '<div class="map-user-location-pin"></div>',
                iconSize: [16, 16],
                iconAnchor: [8, 8],
              });
              accessMapUserMarker = window.L.marker([lat, lng], { icon: userIcon, zIndexOffset: 1000 })
                .addTo(accessMapInstance)
                .bindPopup('<div class="map-popup"><span class="map-popup__street">Вы здесь</span></div>');
            }
            accessMapInstance.flyTo([lat, lng], 16, { duration: 0.7 });
            if (accessMapIs3D && accessMap3DInstance && window.maplibregl) {
              if (accessMap3DUserMarker) {
                accessMap3DUserMarker.setLngLat([lng, lat]);
              } else {
                const el = document.createElement('div');
                el.className = 'map-user-location-pin';
                accessMap3DUserMarker = new window.maplibregl.Marker({ element: el })
                  .setLngLat([lng, lat])
                  .addTo(accessMap3DInstance);
              }
              accessMap3DInstance.flyTo({ center: [lng, lat], zoom: 16.5, pitch: 56, duration: 700 });
            }
          },
          () => {
            btnAccessMapGps.classList.remove('is-locating');
            showToast('Не удалось определить местоположение', 'info');
          },
          { enableHighAccuracy: true, timeout: 8000 }
        );
      });
    }
    // === Интерактивная инструкция (Гид по сайту) ===
    const guideModal = document.getElementById('guide-modal');
    const btnOpenGuide = document.getElementById('btn-open-guide');
    const btnCloseGuide = document.getElementById('close-guide-modal');

    if (guideModal && btnOpenGuide) {
      const setGuideTab = (tabName) => {
        guideModal.querySelectorAll('.guide-tab').forEach((btn) => {
          btn.classList.toggle('active', btn.dataset.guideTab === tabName);
        });
        guideModal.querySelectorAll('.guide-panel').forEach((panel) => {
          panel.classList.toggle('active', panel.dataset.guidePanel === tabName);
        });
        const body = guideModal.querySelector('.guide-modal-body');
        if (body) body.scrollTop = 0;
      };

      const openGuideModal = () => {
        const accessSection = document.getElementById('access-section');
        const isInAccess = accessSection && accessSection.style.display !== 'none';
        setGuideTab(isInAccess ? 'access' : 'keys');
        guideModal.style.display = 'flex';
      };

      const closeGuideModal = () => {
        guideModal.style.display = 'none';
      };

      btnOpenGuide.addEventListener('click', openGuideModal);
      if (btnCloseGuide) btnCloseGuide.addEventListener('click', closeGuideModal);
      guideModal.addEventListener('click', (e) => {
        if (e.target === guideModal) closeGuideModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && guideModal.style.display !== 'none') {
          closeGuideModal();
        }
      });

      guideModal.querySelectorAll('.guide-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.dataset.guideTab) setGuideTab(btn.dataset.guideTab);
        });
      });

      guideModal.querySelectorAll('[data-guide-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const action = btn.dataset.guideAction;
          closeGuideModal();
          if (action === 'goto-keys') {
            document.querySelector('.header-tab-btn[data-activity="keys"]')?.click();
          } else if (action === 'goto-access') {
            document.querySelector('.header-tab-btn[data-activity="access"]')?.click();
          } else if (action === 'open-map') {
            document.querySelector('.header-tab-btn[data-activity="access"]')?.click();
            setTimeout(() => {
              document.getElementById('btn-open-access-map')?.click();
            }, 80);
          }
        });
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
