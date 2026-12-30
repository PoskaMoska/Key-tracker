const ZoneAccess = require('../db/models/ZoneAccess');
const ZoneAddressService = require('./ZoneAddressService');
const User = require('../db/models/User');

const ACCESS_AUDIT_SCOPE = 'access-admin-log-v2';

class ZoneAccessService {
  static async getAll() {
    return ZoneAccess.getAll();
  }

  static async getAllMerged() {
    const savedData = await ZoneAccess.getAll();
    const hasSavedEntries = Object.values(savedData || {}).some(
      (entries) => Array.isArray(entries) && entries.length > 0
    );

    if (hasSavedEntries) {
      return this.deduplicateAllZones(savedData);
    }

    let importedData = {};

    try {
      importedData = await ZoneAddressService.getZoneAccessData();
    } catch (error) {
      console.error('Failed to load imported zone access data, using saved database data only:', error);
      importedData = {};
    }

    return this.deduplicateAllZones(this.mergeZoneAccessData(importedData, savedData));
  }

  static async replaceAll(data, user = null) {
    if (data && typeof data === 'object' && data.partial === true && data.zones && typeof data.zones === 'object') {
      const deduplicated = this.deduplicateAllZones(data.zones);
      const withAudit = await this.applyAuditMetadata(deduplicated, user);
      return ZoneAccess.upsertZones(withAudit);
    }

    const deduplicated = this.deduplicateAllZones(data);
    const withAudit = await this.applyAuditMetadata(deduplicated, user);
    return ZoneAccess.replaceAll(withAudit);
  }

  static mergeZoneAccessData(importedData, savedData) {
    const result = {};
    const zoneNumbers = new Set([
      ...Object.keys(importedData || {}),
      ...Object.keys(savedData || {})
    ]);

    zoneNumbers.forEach((zoneNum) => {
      const importedAddresses = Array.isArray(importedData?.[zoneNum]) ? importedData[zoneNum] : [];
      const savedAddresses = Array.isArray(savedData?.[zoneNum]) ? savedData[zoneNum] : [];
      const merged = [];
      const byAddress = new Map();

      importedAddresses.forEach((entry) => {
        const normalized = this.normalizeEntry(entry);
        const key = this.getAddressKey(normalized.address);
        byAddress.set(key, normalized);
        merged.push(normalized);
      });

      savedAddresses.forEach((entry) => {
        const normalized = this.normalizeEntry(entry);
        const key = this.getAddressKey(normalized.address);
        const existing = byAddress.get(key);

        if (!existing) {
          byAddress.set(key, normalized);
          merged.push(normalized);
          return;
        }

        existing.code = normalized.code || existing.code;
        existing.notes = this.mergeStringLists(existing.notes, normalized.notes);
        existing.tkdEntries = this.mergeTkdLists(existing.tkdEntries, normalized.tkdEntries);
        existing.audit = this.normalizeAudit(normalized.audit);
        if (Number.isFinite(normalized.lat) && Number.isFinite(normalized.lng)) {
          existing.lat = normalized.lat;
          existing.lng = normalized.lng;
        }
        if (Array.isArray(normalized.polygon) && normalized.polygon.length >= 3) {
          existing.polygon = normalized.polygon;
        }
      });

      result[zoneNum] = merged;
    });

    return result;
  }

  static normalizePolygon(rawPolygon) {
    if (!Array.isArray(rawPolygon) || rawPolygon.length < 3 || rawPolygon.length > 200) {
      return null;
    }
    const pts = [];
    for (let i = 0; i < rawPolygon.length; i += 1) {
      const pair = rawPolygon[i];
      if (!Array.isArray(pair) || pair.length < 2) return null;
      const lat = Number(pair[0]);
      const lng = Number(pair[1]);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      pts.push([Math.round(lat * 1e6) / 1e6, Math.round(lng * 1e6) / 1e6]);
    }
    return pts.length >= 3 ? pts : null;
  }

  static normalizeEntry(entry) {
    const safeEntry = entry && typeof entry === 'object' ? entry : {};
    const tkdEntries = Array.isArray(safeEntry.tkdEntries) ? safeEntry.tkdEntries : [];
    const notes = Array.isArray(safeEntry.notes) ? safeEntry.notes : [];
    const lat = Number(safeEntry.lat);
    const lng = Number(safeEntry.lng);
    const polygon = this.normalizePolygon(safeEntry.polygon);

    const result = {
      address: String(safeEntry.address || '').trim(),
      code: String(safeEntry.code || '').trim(),
      notes: this.mergeStringLists([], notes),
      tkdEntries: this.mergeTkdLists([], tkdEntries),
      audit: this.normalizeAudit(safeEntry.audit)
    };
    if (Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0) {
      result.lat = lat;
      result.lng = lng;
    }
    if (polygon) {
      result.polygon = polygon;
    }
    return result;
  }

  static async saveCoordinate(zoneNum, address, lat, lng, polygon = null) {
    const zKey = String(zoneNum || '').trim();
    const targetKey = this.getAddressKey(address);
    const targetCanon = this.getCanonicalAddressKeyForDedup(address);
    const numLat = Number(lat);
    const numLng = Number(lng);
    const cleanPoly = this.normalizePolygon(polygon);
    if (!zKey || !targetKey || !Number.isFinite(numLat) || !Number.isFinite(numLng)) {
      return false;
    }
    const saved = await ZoneAccess.getAll();
    const list = Array.isArray(saved[zKey]) ? [...saved[zKey]] : [];
    const idx = list.findIndex((e) => {
      if (!e || !e.address) return false;
      if (this.getAddressKey(e.address) === targetKey) return true;
      return Boolean(targetCanon && this.getCanonicalAddressKeyForDedup(e.address) === targetCanon);
    });
    if (idx < 0) {
      // Never insert empty phantom stub entries when geocoding addresses not stored in zone_access
      return false;
    }
    const geoFields = cleanPoly
      ? { lat: numLat, lng: numLng, polygon: cleanPoly }
      : { lat: numLat, lng: numLng };
    list[idx] = { ...list[idx], ...geoFields };
    await ZoneAccess.upsertZones({ [zKey]: list });
    return true;
  }

  static normalizeAudit(audit) {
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

  static stripAuditData(data) {
    const source = data && typeof data === 'object' ? data : {};
    const sanitized = {};

    Object.entries(source).forEach(([zoneNum, entries]) => {
      if (!Array.isArray(entries)) {
        return;
      }

      sanitized[zoneNum] = entries.map((entry) => {
        const normalized = this.normalizeEntry(entry);
        const { audit, ...rest } = normalized;
        void audit;
        if (Array.isArray(rest.notes) && rest.notes.length === 0) {
          delete rest.notes;
        }
        return rest;
      });
    });

    return sanitized;
  }

  static async applyAuditMetadata(data, user = null) {
    const normalized = ZoneAccess.normalizeAll(data);
    const currentData = await ZoneAccess.getAll();
    const actor = await this.resolveAuditActorName(user);
    const now = Date.now();

    Object.entries(normalized).forEach(([zoneNum, entries]) => {
      const currentEntries = Array.isArray(currentData[zoneNum]) ? currentData[zoneNum] : [];
      const currentByAddress = new Map();
      const currentByCanon = new Map();

      currentEntries.forEach((entry) => {
        const normalizedCurrent = this.normalizeEntry(entry);
        currentByAddress.set(this.getAddressKey(normalizedCurrent.address), normalizedCurrent);
        const canonKey = this.getCanonicalAddressKeyForDedup(normalizedCurrent.address);
        if (canonKey && !currentByCanon.has(canonKey)) {
          currentByCanon.set(canonKey, normalizedCurrent);
        }
      });

      normalized[zoneNum] = entries.map((entry) => {
        const existingByAddress =
          currentByAddress.get(this.getAddressKey(entry.address))
          || currentByCanon.get(this.getCanonicalAddressKeyForDedup(entry.address));
        const existingAudit = this.normalizeAudit(existingByAddress && existingByAddress.audit);
        const payloadAudit = this.normalizeAudit(entry.audit);
        const baseAudit = existingAudit.createdAt ? existingAudit : payloadAudit;
        const unchanged = existingByAddress && this.entriesEqual(existingByAddress, entry);
        const fallbackActor = actor || baseAudit.updatedBy || baseAudit.createdBy || 'Unknown';

        if (unchanged) {
          return {
            ...entry,
            audit: baseAudit
          };
        }

        if (baseAudit.createdAt) {
          return {
            ...entry,
            audit: {
              scope: baseAudit.scope || ACCESS_AUDIT_SCOPE,
              createdBy: baseAudit.createdBy || fallbackActor,
              createdAt: baseAudit.createdAt,
              updatedBy: fallbackActor,
              updatedAt: actor ? now : (baseAudit.updatedAt || baseAudit.createdAt)
            }
          };
        }

        return {
          ...entry,
          audit: {
            scope: ACCESS_AUDIT_SCOPE,
            createdBy: fallbackActor,
            createdAt: now,
            updatedBy: fallbackActor,
            updatedAt: now
          }
        };
      });
    });

    return normalized;
  }

  static async resolveAuditActorName(user) {
    const directName = String(user && user.name ? user.name : '').trim();
    if (directName) {
      return directName;
    }

    const userId = Number(user && user.id);
    if (!Number.isFinite(userId) || userId <= 0) {
      return '';
    }

    try {
      const resolvedUser = await User.findById(userId, user && user.source);
      return String(resolvedUser && resolvedUser.name ? resolvedUser.name : '').trim();
    } catch (error) {
      console.error('Failed to resolve audit actor name:', error);
      return '';
    }
  }

  static entriesEqual(left, right) {
    const a = this.normalizeEntry(left);
    const b = this.normalizeEntry(right);

    return a.address === b.address &&
      a.code === b.code &&
      JSON.stringify(a.notes) === JSON.stringify(b.notes) &&
      JSON.stringify(a.tkdEntries) === JSON.stringify(b.tkdEntries);
  }

  static mergeStringLists(base, extra) {
    const result = Array.isArray(base) ? [...base] : [];
    (Array.isArray(extra) ? extra : []).forEach((item) => {
      const value = String(item || '').trim();
      if (value && !result.includes(value)) {
        result.push(value);
      }
    });
    return result;
  }

  static mergeTkdLists(base, extra) {
    const result = Array.isArray(base) ? [...base] : [];
    (Array.isArray(extra) ? extra : []).forEach((item) => {
      const normalized = {
        entrance: String((item && item.entrance) || '').trim(),
        tkd: String((item && item.tkd) || '').trim(),
        place: String((item && item.place) || '').trim()
      };

      if (!normalized.entrance && !normalized.tkd && !normalized.place) {
        return;
      }

      const existsIdx = result.findIndex((current) => {
        const curEnt = String(current.entrance || '').trim();
        const curTkd = String(current.tkd || '').trim().toLowerCase();
        const curPlace = String(current.place || '').trim().toLowerCase();
        const normTkd = normalized.tkd.toLowerCase();
        const normPlace = normalized.place.toLowerCase();

        if (curTkd && normTkd && curTkd === normTkd && curEnt === normalized.entrance) {
          return true;
        }
        return curEnt === normalized.entrance && curTkd === normTkd && curPlace === normPlace;
      });

      if (existsIdx < 0) {
        result.push(normalized);
      } else {
        const cur = result[existsIdx];
        const curPlace = String(cur.place || '').trim();
        if ((!curPlace || curPlace.includes('\ufffd')) && normalized.place && !normalized.place.includes('\ufffd')) {
          cur.place = normalized.place;
        }
      }
    });
    return result;
  }

  static getAddressKey(address) {
    return String(address || '').trim().toLowerCase();
  }

  static normalizeCyrillicText(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[іїйы]/g, 'и')
      .replace(/[єёэ]/g, 'е')
      .replace(/ґ/g, 'г')
      .replace(/[ьъ'’ʼ`"\ufffd]/g, '')
      .replace(/[-–—]/g, ' ')
      .replace(/[,.;:!?()]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  static getCanonicalAddressKeyForDedup(rawAddress) {
    const cleaned = String(rawAddress || '')
      .trim()
      .replace(/\[[^\]]*\]/g, '')
      .replace(/^(?:вул\.?|ул\.?|улица|вулиця|проспект|просп\.?|пр-т\.?|пр\.?|бульвар|бульв\.?|бул\.?|б-р\.?|б\.|провулок|пров\.?|пер\.?|переулок|площа|площадь|пл\.?)\s+/i, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleaned) return '';
    // Do not auto-merge multi-house labels on save unless identical; check single-house match
    const multiMatch = cleaned.match(/^(.*?)[,\s]+(\d+(?:\s*\/\s*\d+)?[а-яА-ЯіїєґІЇЄҐa-zA-Z]*(?:\s*,\s*\d+(?:\s*\/\s*\d+)?[а-яА-ЯіїєґІЇЄҐa-zA-Z]*)+)$/);
    if (multiMatch) {
      return `multi::${this.normalizeCyrillicText(cleaned)}`;
    }

    const m = cleaned.match(/^(.*?)[,\s]+(\d+)\s*(?:\/\s*(\d+))?\s*([а-яА-ЯіїєґІЇЄҐa-zA-Z]*)$/);
    if (!m || !m[1].trim()) {
      return this.normalizeCyrillicText(cleaned);
    }

    let streetBase = this.normalizeCyrillicText(m[1])
      .replace(/^(?:б|в|г|к|м|с|о|ю|ул|вул|пр|бул|бульвар|проспект|пров|провулок)\s+/, '')
      .replace(/^30\s*(?:рокив|риччя|лет)\s+/, '')
      .replace(/^(?:вячеслава|в ячеслава|героев|героив|богдана|максима|тараса|михайла|михаила|академика|прикордонника|генерала|сержанта|гетмана|гетьмана|петра|олени|виталия|володимира|владимира|юрия|сергия|сергея|олександра|александра|евгена|евгения|самиила|анатолия|ивана|праведници|маршала|капитана)\s+/, '')
      .replace(/\s+(?:маршала|олександра|александра|ивана|академика|капитана|гетмана)$/u, '')
      .replace(/(^|\s)днепр([ау]?)(?=\s|$)/g, '$1днипр$2')
      .replace(/(^|\s)иленк([ао]?)(?=\s|$)/g, '$1илленк$2')
      .replace(/([а-яa-z]{4,})[ао]$/u, '$1')
      .trim();

    if (STREET_ALIAS_CANON_MAP.has(streetBase)) {
      streetBase = STREET_ALIAS_CANON_MAP.get(streetBase);
    }

    const num = parseInt(m[2], 10);
    const sub = m[3] ? parseInt(m[3], 10) : 0;
    const suffix = this.normalizeCyrillicText(m[4] || '');
    return `${streetBase}::${num}::${sub}::${suffix}`;
  }

  static mergeCodes(leftCode, rightCode) {
    const a = String(leftCode || '').trim();
    const b = String(rightCode || '').trim();
    if (!a) return b;
    if (!b) return a;
    if (a.toLowerCase() === b.toLowerCase() || a.toLowerCase().includes(b.toLowerCase())) return a;
    if (b.toLowerCase().includes(a.toLowerCase())) return b;
    return `${a}; ${b}`;
  }

  static scoreAddressCleanliness(entry) {
    const addr = String((entry && entry.address) || '');
    let score = 0;
    if (!addr.includes('\ufffd')) score += 100;
    if (/[іїєґІЇЄҐ]/.test(addr)) score += 5;
    if (Array.isArray(entry && entry.tkdEntries) && entry.tkdEntries.length > 0) score += 2;
    return score;
  }

  static deduplicateZoneList(entries) {
    const list = Array.isArray(entries) ? entries : [];
    const result = [];
    const byCanon = new Map();

    list.forEach((raw) => {
      const normalized = this.normalizeEntry(raw);
      if (!normalized.address) return;

      let canonKey = this.getCanonicalAddressKeyForDedup(normalized.address) || this.getAddressKey(normalized.address);
      let existing = byCanon.get(canonKey);

      // Если в адресе есть битый символ UTF-8 (\ufffd), пробуем сопоставить по общим ТКД в этой же зоне
      if (!existing && normalized.address.includes('\ufffd') && normalized.tkdEntries.length) {
        const normTkds = new Set(normalized.tkdEntries.map((t) => String(t.tkd || '').trim().toLowerCase()).filter(Boolean));
        existing = result.find((cand) => !cand.address.includes('\ufffd') && (cand.tkdEntries || []).some((t) => normTkds.has(String(t.tkd || '').trim().toLowerCase())));
      }
      if (!existing && !normalized.address.includes('\ufffd') && normalized.tkdEntries.length) {
        const normTkds = new Set(normalized.tkdEntries.map((t) => String(t.tkd || '').trim().toLowerCase()).filter(Boolean));
        const brokenMatch = result.find((cand) => cand.address.includes('\ufffd') && (cand.tkdEntries || []).some((t) => normTkds.has(String(t.tkd || '').trim().toLowerCase())));
        if (brokenMatch) {
          byCanon.set(canonKey, brokenMatch);
          existing = brokenMatch;
        }
      }

      if (!existing) {
        byCanon.set(canonKey, normalized);
        result.push(normalized);
        return;
      }

      if (this.scoreAddressCleanliness(normalized) > this.scoreAddressCleanliness(existing)) {
        existing.address = normalized.address;
      }
      existing.code = this.mergeCodes(existing.code, normalized.code);
      existing.notes = this.mergeStringLists(existing.notes, normalized.notes);
      existing.tkdEntries = this.mergeTkdLists(existing.tkdEntries, normalized.tkdEntries);
      if (!Number.isFinite(existing.lat) && Number.isFinite(normalized.lat) && Number.isFinite(normalized.lng)) {
        existing.lat = normalized.lat;
        existing.lng = normalized.lng;
      }
      if (!Array.isArray(existing.polygon) && Array.isArray(normalized.polygon) && normalized.polygon.length >= 3) {
        existing.polygon = normalized.polygon;
      }
    });

    return result;
  }

  static deduplicateAllZones(data) {
    const source = data && typeof data === 'object' ? data : {};
    const out = {};
    Object.entries(source).forEach(([zoneNum, entries]) => {
      if (!Array.isArray(entries)) return;
      out[String(zoneNum)] = this.deduplicateZoneList(entries);
    });
    return out;
  }
}

const STREET_ALIAS_CANON_MAP = (() => {
  const norm = (s) => ZoneAccessService.normalizeCyrillicText(s)
    .replace(/^(?:б|в|г|к|м|с|о|ю|ул|вул|пр|бул|бульвар|проспект|пров|провулок)\s+/, '')
    .replace(/^30\s*(?:рокив|риччя|лет)\s+/, '')
    .replace(/^(?:вячеслава|в ячеслава|героев|героив|богдана|максима|тараса|михайла|михаила|академика|прикордонника|генерала|сержанта|гетмана|гетьмана|петра|олени|виталия|володимира|владимира|юрия|сергия|сергея|олександра|александра|евгена|евгения|самиила|анатолия|ивана|праведници|маршала|капитана)\s+/, '')
    .replace(/\s+(?:маршала|олександра|александра|ивана|академика|капитана|гетмана)$/u, '')
    .replace(/([а-яa-z]{4,})[ао]$/u, '$1')
    .trim();

  const uniquePairs = [
    ['перемоги', '30-річчя перемоги'],
    ['героїв майдану', 'гайдара'],
    ['прикордонника лазаренка', 'ярославська'],
    ['припортова', 'героїв сталінграда'],
    ['нижня горова', 'калініна'],
    ['кривалівська', 'паризької комуни'],
    ['олени теліги', 'конєва'],
    ['віталія вергая', 'батицького маршала'],
    ['володимира великого', 'гагаріна'],
    ['митницька', 'піонерська'],
    ['надпільна', 'ільїна'],
    ['небесної сотні', 'леніна'],
    ['верхня горова', 'фрунзе'],
    ['новопречистенська', 'сєдова'],
    ['юрія іллєнка', 'горького'],
    ['захисників україни', 'гостромогильна', 'волкова'],
    ['сергія амброса', 'орджонікідзе'],
    ['олександра маламужа', 'невського олександра'],
    ['максима залізняка', 'громова'],
    ['євгена кухарця', 'красовського маршала'],
    ['кобзарська', 'вербовецького'],
    ['сінна', 'добровольського'],
    ["солом'янська", 'толстого'],
    ['нарбутівська', 'петровського'],
    ['гетьмана сагайдачного', 'ватутіна'],
    ['петра дорошенка', 'пацаєва'],
    ['симиренківська', 'рябоконя'],
    ['грушевського', 'котовського'],
    ['праведниці шулежко', 'пушкіна'],
    ['анатолія лупиноса', 'радянська'],
    ['мазепи івана', 'чайковського'],
    ["в'ячеслава галви", 'руднєва'],
    ['корольова', 'к. академіка'],
  ];
  const map = new Map();
  uniquePairs.forEach((group) => {
    const keys = group.map(norm).filter(Boolean);
    const canon = keys[0];
    if (!canon) return;
    keys.forEach((k) => map.set(k, canon));
  });
  return map;
})();

module.exports = ZoneAccessService;
