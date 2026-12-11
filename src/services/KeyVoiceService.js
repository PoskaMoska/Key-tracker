const fs = require('fs');
const path = require('path');
const ZoneAccessService = require('./ZoneAccessService');
const KeyService = require('./KeyService');
const User = require('../db/models/User');

const OPENAI_API_URL = 'https://api.openai.com/v1/responses';
const DEFAULT_OPENAI_MODEL = process.env.OPENAI_VOICE_MODEL || 'gpt-4o-mini';
const DEFAULT_GEMINI_MODEL = process.env.GEMINI_VOICE_MODEL || 'gemini-2.5-flash';

const KEY_VOICE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['intent', 'bundleIds', 'targetPersonName', 'searchQuery', 'confidence', 'explanation'],
  properties: {
    intent: {
      type: 'string',
      enum: ['take', 'return', 'return_all', 'transfer', 'find_holder', 'search'],
    },
    bundleIds: {
      type: 'array',
      items: { type: 'string' },
    },
    targetPersonName: { type: 'string' },
    searchQuery: { type: 'string' },
    confidence: {
      type: 'integer',
      minimum: 0,
      maximum: 100,
    },
    explanation: { type: 'string' },
  },
};

const NUM_WORDS = {
  'ноль': 0, 'нуль': 0,
  'один': 1, 'одна': 1, 'одно': 1, 'одну': 1,
  'два': 2, 'две': 2, 'дві': 2,
  'три': 3,
  'четыре': 4, 'чотири': 4,
  'пять': 5, 'пʼять': 5, "п'ять": 5, 'п’ять': 5,
  'шесть': 6, 'шість': 6,
  'семь': 7, 'сім': 7,
  'восемь': 8, 'вісім': 8,
  'девять': 9, 'девʼять': 9, "дев'ять": 9, 'дев’ять': 9,
  'десять': 10,
  'одиннадцать': 11, 'одинадцять': 11,
  'двенадцать': 12, 'дванадцять': 12,
  'тринадцать': 13, 'тринадцять': 13,
  'четырнадцать': 14, 'чотирнадцать': 14,
  'пятнадцать': 15, 'пʼятнадцать': 15, "п'ятнадцать": 15, 'п’ятнадцать': 15,
  'шестнадцать': 16, 'шістнадцать': 16,
  'семнадцать': 17, 'сімнадцать': 17,
  'восемнадцать': 18, 'вісімнадцать': 18, 'вісімнадцять': 18,
  'девятнадцать': 19, 'девʼятнадцать': 19, "дев'ятнадцать": 19, 'дев’ятнадцать': 19,
  'двадцать': 20, 'двадцять': 20,
  'тридцать': 30, 'тридцять': 30,
  'сорок': 40,
  'пятьдесят': 50, 'пʼятдесят': 50, "п'ятдесят": 50, 'п’ятдесят': 50,
  'шестьдесят': 60, 'шістдесят': 60,
  'семьдесят': 70, 'сімдесят': 70,
  'восемьдесят': 80, 'вісімдесят': 80,
  'девяносто': 90, 'девʼяносто': 90, "дев'яносто": 90, 'дев’яносто': 90,
  'сто': 100,
  'двести': 200, 'двісті': 200,
  'триста': 300,
  'четыреста': 400, 'чотириста': 400,
  'пятьсот': 500, 'пʼятсот': 500, "п'ятсот": 500, 'п’ятсот': 500,
  'шестьсот': 600, 'шістсот': 600,
  'семьсот': 700, 'сімсот': 700,
  'восемьсот': 800, 'вісімсот': 800,
  'девятьсот': 900, 'девʼятсот': 900, "дев'ятсот": 900, 'дев’ятсот': 900,
  'тысяча': 1000, 'тысячи': 1000, 'тысяч': 1000, 'тисяча': 1000, 'тисячі': 1000, 'тисяч': 1000,
};

const ORDINAL_FORMS = {
  'первый': 1, 'первая': 1, 'первое': 1, 'первую': 1, 'первой': 1, 'первом': 1,
  'перший': 1, 'перша': 1, 'перше': 1, 'першу': 1, 'першої': 1, 'першому': 1,
  'второй': 2, 'вторая': 2, 'второе': 2, 'вторую': 2, 'втором': 2,
  'другий': 2, 'друга': 2, 'друге': 2, 'другу': 2, 'другої': 2, 'другому': 2,
  'третий': 3, 'третья': 3, 'третье': 3, 'третью': 3, 'третьей': 3, 'третьем': 3,
  'третій': 3, 'третя': 3, 'третє': 3, 'третю': 3, 'третьої': 3, 'третьому': 3,
  'четвертый': 4, 'четвертая': 4, 'четвертое': 4, 'четвертую': 4, 'четвертой': 4,
  'четвертий': 4, 'четверта': 4, 'четверте': 4, 'четверту': 4, 'четвертої': 4,
  'пятый': 5, 'пятая': 5, 'пятое': 5, 'пятую': 5, 'пятой': 5,
  "п'ятий": 5, "п'ята": 5, "п'яте": 5, "п'яту": 5, "п'ятої": 5,
  'пята': 5, 'пяте': 5, 'пяту': 5,
  'шестой': 6, 'шестая': 6, 'шестое': 6, 'шестую': 6,
  'шостий': 6, 'шоста': 6, 'шосте': 6, 'шосту': 6, 'шостої': 6,
  'седьмой': 7, 'седьмая': 7, 'седьмое': 7, 'седьмую': 7, 'седьмой': 7,
  'сьомий': 7, 'сьома': 7, 'сьоме': 7, 'сьому': 7, 'сьомої': 7,
  'восьмой': 8, 'восьмая': 8, 'восьмое': 8, 'восьмую': 8, 'восьмой': 8,
  'восьмий': 8, 'восьма': 8, 'восьме': 8, 'восьму': 8, 'восьмої': 8,
  'девятый': 9, 'девятая': 9, 'девятое': 9, 'девятую': 9, 'девятой': 9,
  "дев'ятий": 9, "дев'ята": 9, "дев'яте": 9, "дев'яту": 9, "дев'ятої": 9,
  'десятый': 10, 'десятая': 10, 'десятое': 10, 'десятую': 10, 'десятой': 10,
  'десятий': 10, 'десята': 10, 'десяте': 10, 'десяту': 10, 'десятої': 10,
  'одиннадцатый': 11, 'одиннадцатая': 11, 'одиннадцатую': 11, 'одинадцятий': 11, 'одинадцята': 11,
  'двенадцатый': 12, 'двенадцатая': 12, 'двенадцатую': 12, 'дванадцятий': 12, 'дванадцята': 12,
  'пятнадцатый': 15, 'пятнадцатая': 15, 'пятнадцатую': 15, "п'ятнадцятий": 15, "п'ятнадцята": 15,
  'шестнадцатый': 16, 'шестнадцатая': 16, 'шестнадцатую': 16, 'шістнадцятий': 16, 'шістнадцята': 16,
  'семнадцатый': 17, 'семнадцатая': 17, 'семнадцатую': 17, 'сімнадцятий': 17, 'сімнадцята': 17,
  'восемнадцатый': 18, 'восемнадцатая': 18, 'восемнадцатую': 18, 'вісімнадцятий': 18, 'вісімнадцята': 18,
};

function loadDefaultZones() {
  const dataPath = path.join(__dirname, '../../data.json');
  try {
    const raw = fs.readFileSync(dataPath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.zones) ? parsed.zones : [];
  } catch (err) {
    return [];
  }
}

function getZoneNum(zoneId) {
  const m = String(zoneId || '').match(/^zone_(\d+)$/i);
  return m ? m[1] : '';
}

function getShortZoneLabel(zone) {
  const num = getZoneNum(zone && zone.id);
  return num ? `Зона ${num}` : String((zone && zone.name) || '');
}

function parseBundleRange(range) {
  const [start = '', end = ''] = String(range || '').split('-');
  return {
    start,
    end,
    startNum: Number.parseInt(start, 10),
    endNum: Number.parseInt(end, 10),
  };
}

function bundleContainsKey(range, keyValue) {
  const key = String(keyValue || '').trim();
  if (!/^\d+$/.test(key)) return false;

  const keyVariants = [key];
  if (key.length >= 4 && key[1] === '0') {
    keyVariants.push(key[0] + key.slice(2));
  }

  const { start, end, startNum, endNum } = parseBundleRange(range);
  if (!start) return false;
  if (!end) return key === start;
  if (!Number.isFinite(startNum) || !Number.isFinite(endNum)) return false;

  return keyVariants.some((candidate) => {
    const candidateNum = Number.parseInt(candidate, 10);
    if (start.length === end.length) {
      return Number.isFinite(candidateNum) && candidateNum >= startNum && candidateNum <= endNum;
    }
    if (end.length === start.length + 1 && end.startsWith(start)) {
      const basePrefix = start.slice(0, -1);
      const startLastDigit = Number.parseInt(start.slice(-1), 10);
      const endSuffix = Number.parseInt(end.slice(start.length), 10);
      if (!Number.isFinite(startLastDigit) || !Number.isFinite(endSuffix)) return false;
      if (candidate.length === start.length && basePrefix && candidate.startsWith(basePrefix)) {
        const last = Number.parseInt(candidate.slice(-1), 10);
        return Number.isFinite(last) && last >= startLastDigit && last <= 9;
      }
      if (candidate.length === end.length && candidate.startsWith(start)) {
        const suf = Number.parseInt(candidate.slice(start.length), 10);
        return Number.isFinite(suf) && suf >= 0 && suf <= endSuffix;
      }
      return false;
    }
    return Number.isFinite(candidateNum) && candidateNum >= startNum && candidateNum <= endNum;
  });
}

function normalizeCyrillic(str) {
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

function replaceNumberWordsInSpeech(rawText) {
  let text = String(rawText || '').trim();
  if (!text) return '';

  text = text
    .replace(/\s+(?:подч[её]ркивание|нижнее\s+подч[её]ркивание|підкреслення|тире|дефис)\s+/giu, '_')
    .replace(/\s+(?:дробь|дробом|слеш|слэш)\s+/giu, '/');

  // Split preserving separators so "один сто один" stays "1 101" (a small <10 digit before >=100 never merges into it)
  const parts = text.split(/(\s+|[^\p{L}\p{N}'’ʼ]+)/u);
  const converted = [];
  let current = null;
  let total = 0;

  const flushNum = (addSpace = false) => {
    if (current !== null || total > 0) {
      if (converted.length && !/[\s_\-/]$/u.test(converted[converted.length - 1])) {
        converted.push(' ');
      }
      converted.push(String(total + (current || 0)));
      if (addSpace) converted.push(' ');
      current = null;
      total = 0;
    }
  };

  for (let i = 0; i < parts.length; i++) {
    const token = parts[i];
    if (!token) continue;

    if (/^\s+$/u.test(token)) {
      if (current === null && total === 0) {
        converted.push(token);
      }
      continue;
    }

    const low = token.toLowerCase();
    if (ORDINAL_FORMS[low] !== undefined) {
      flushNum(true);
      converted.push(String(ORDINAL_FORMS[low]));
      converted.push(' ');
      continue;
    }

    const val = NUM_WORDS[low];
    if (val !== undefined) {
      if (val >= 1000) {
        const mult = current !== null && current > 0 ? current : 1;
        total += mult * val;
        current = 0;
      } else if (val >= 100) {
        // Guard: "один сто один" -> flush "1" before "101"
        if (current !== null && current > 0 && current < 100) {
          flushNum(true);
        }
        if (current !== null && current >= 100) {
          flushNum(true);
        }
        current = (current || 0) + val;
      } else if (val >= 10) {
        // Guard: two 2-digit numbers in a row like "десять двадцать"
        if (current !== null && (current % 100) >= 10) {
          flushNum(true);
        }
        current = (current || 0) + val;
      } else {
        // Single digit 0..9: only combines after tens/hundreds/thousands (e.g. "тридцать один", "сто один"),
        // never combines after another single digit ("один один" -> "1 1")
        if (current !== null && current > 0 && current < 20) {
          flushNum(true);
        }
        current = (current || 0) + val;
      }
      continue;
    }

    flushNum();
    if (converted.length && !/\s$/u.test(converted[converted.length - 1])) {
      // ensure whitespace when flushed before non-space symbol/word
      if (/^[\p{L}\p{N}]/u.test(token)) {
        converted.push(' ');
      }
    }
    converted.push(token);
  }
  flushNum();

  return converted.join('').replace(/\s+/g, ' ').trim();
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

function tokenMatchesTarget(queryToken, targetTokens) {
  if (!queryToken) return false;
  if (/^\d+(?:\/\d+)?$/.test(queryToken)) {
    return targetTokens.some((t) => {
      if (t === queryToken) return true;
      if (t.startsWith(queryToken + '/')) return true;
      const numStrip = t.replace(/[^\d/]/g, '');
      return numStrip === queryToken;
    });
  }

  // Cyrillic word stem tolerance (handles Russian/Ukrainian case endings like майдану/майдана/майдане, сумгаитской/сумгаитская)
  const qStem = queryToken.length >= 5 ? queryToken.slice(0, queryToken.length - 2) : queryToken;
  return targetTokens.some((t) => {
    if (t.includes(queryToken) || queryToken.includes(t)) return true;
    if (qStem.length >= 4 && t.startsWith(qStem)) return true;
    if (queryToken.length >= 5 && t.length >= 5) {
      const maxDist = queryToken.length >= 8 ? 2 : 1;
      if (levenshtein(queryToken, t) <= maxDist) return true;
      if (levenshtein(qStem, t.slice(0, qStem.length)) <= 1) return true;
    }
    return false;
  });
}

function findBundleByZoneAndKey(zones, zoneNum, keyTerm) {
  if (!keyTerm) return [];
  const matches = [];
  const targetZones = zoneNum ? zones.filter((z) => getZoneNum(z.id) === String(zoneNum)) : zones;
  for (const zone of targetZones) {
    const zNum = getZoneNum(zone.id);
    for (const range of zone.bundles || []) {
      const { start } = parseBundleRange(range);
      if (
        range === keyTerm ||
        bundleContainsKey(range, keyTerm) ||
        (keyTerm.length >= 2 && start.startsWith(keyTerm) && zoneNum)
      ) {
        matches.push({
          bundleId: `${zone.id}_${range}`,
          zoneNum: zNum,
          zoneName: getShortZoneLabel(zone),
          tkdRange: range,
        });
      }
    }
  }
  return matches;
}

function resolveTkdReferencesFromText(normalizedSpeech, zones, houseTokensSet = new Set()) {
  const found = [];
  const seen = new Set();
  const addBundle = (info) => {
    if (!info || !info.bundleId || seen.has(info.bundleId)) return;
    seen.add(info.bundleId);
    found.push(info);
  };

  // 1. Explicit "<zone>_<key>" or "<zone>-<key>" (not range like 101-1010)
  const prefixedRe = /\b(\d{1,2})\s*[_]\s*(\d+(?:-\d+)?)\b/g;
  let m;
  const consumedSpans = [];
  while ((m = prefixedRe.exec(normalizedSpeech)) !== null) {
    consumedSpans.push([m.index, m.index + m[0].length]);
    findBundleByZoneAndKey(zones, m[1], m[2]).forEach(addBundle);
  }

  // 2. Active zone context ("зона 1 ... 101 и 131" / "1 зона 101 131" / "1 101")
  const tokens = normalizedSpeech.match(/\d+(?:-\d+)?|[\p{L}]+|[/.,]/gu) || [];
  let activeZone = '';
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const next = tokens[i + 1];
    const prev = tokens[i - 1];

    // "<N> зона" or "зона <N>"
    if (/^\d{1,2}$/.test(tok) && next && /^зон/i.test(next)) {
      activeZone = tok;
      continue;
    }
    if (/^зон/i.test(tok) && next && /^\d{1,2}$/.test(next)) {
      activeZone = next;
      i++;
      continue;
    }

    // "<N> <3-4 digit TKD>" without "зона" word (e.g., "1 101" or "1 11")
    if (/^\d{1,2}$/.test(tok) && next && /^\d{2,4}(?:-\d+)?$/.test(next) && !houseTokensSet.has(next)) {
      if (tok !== next) {
        const directMatches = findBundleByZoneAndKey(zones, tok, next);
        if (directMatches.length) {
          directMatches.forEach(addBundle);
          activeZone = tok;
          i++;
          continue;
        }
      }
    }

    // Subsequent numbers while zone is active (or standalone 3-4 digit TKD)
    if (/^\d{3,4}(?:-\d+)?$/.test(tok) && !houseTokensSet.has(tok) && prev !== '/') {
      const zoneHint = activeZone || '1';
      const zonedMatches = findBundleByZoneAndKey(zones, zoneHint, tok);
      if (zonedMatches.length) {
        zonedMatches.forEach(addBundle);
      } else if (!activeZone) {
        findBundleByZoneAndKey(zones, '', tok).forEach(addBundle);
      }
    } else if (/^\d{2}$/.test(tok) && activeZone && !houseTokensSet.has(tok) && prev !== '/') {
      findBundleByZoneAndKey(zones, activeZone, tok).forEach(addBundle);
    }
  }

  return found;
}

const STOP_WORDS = new Set([
  'возьми', 'взять', 'візьми', 'взяти', 'бери', 'дай', 'нужна', 'нужен', 'нужны', 'треба',
  'верни', 'вернуть', 'поверни', 'повернути', 'сдай', 'сдать', 'здай', 'здати',
  'передай', 'передать', 'передати', 'отдай', 'отдать', 'віддай',
  'у', 'кого', 'кто', 'хто', 'взял', 'взяв', 'на', 'руках', 'чьи', 'чиї', 'покажи', 'найди', 'знайди', 'поиск', 'пошук',
  'все', 'всі', 'всех', 'всіх', 'мои', 'мої', 'мой', 'мій', 'свои', 'свої',
  'ключ', 'ключи', 'ключі', 'связка', 'связку', 'связки', 'связок', 'звязку', 'звязка', 'звязки', 'звязок',
  'зона', 'зону', 'зони', 'зоны', 'зоне', 'адрес', 'адресу', 'адреса', 'улица', 'улице', 'вулиця', 'вулиці',
  'пожалуйста', 'будь', 'ласка', 'мне', 'мені', 'для', 'к', 'до', 'от', 'від', 'по', 'в', 'с', 'со', 'и', 'і', 'та', 'или', 'або', 'а', 'на', 'дом', 'дома', 'буд',
  'коллеге', 'сотруднику', 'кому',
]);

function matchColleague(normalizedSpeech, users) {
  const words = normalizeCyrillic(normalizedSpeech)
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));
  let bestUser = null;
  let bestScore = 0;

  for (const user of users) {
    const userName = String(user && user.name ? user.name : '').trim();
    if (!userName) continue;
    const normUserWords = normalizeCyrillic(userName).split(/\s+/).filter((w) => w.length >= 3);

    for (const uWord of normUserWords) {
      const uStem = uWord.length >= 5 ? uWord.slice(0, uWord.length - 1) : uWord;
      for (const sWord of words) {
        const sStem = sWord.length >= 5 ? sWord.slice(0, sWord.length - 1) : sWord;
        if (sWord === uWord) {
          if (bestScore < 100) {
            bestScore = 100;
            bestUser = user;
          }
        } else if (sStem.length >= 4 && uWord.startsWith(sStem)) {
          if (bestScore < 85) {
            bestScore = 85;
            bestUser = user;
          }
        } else if (uStem.length >= 4 && sWord.startsWith(uStem)) {
          if (bestScore < 80) {
            bestScore = 80;
            bestUser = user;
          }
        } else if (sWord.length >= 5 && uWord.length >= 5 && levenshtein(sWord, uWord) <= 1) {
          if (bestScore < 75) {
            bestScore = 75;
            bestUser = user;
          }
        }
      }
    }
  }

  return bestUser ? bestUser.name : '';
}

function matchAddressesInSpeech(normalizedSpeech, zoneAccessData, zones, colleagueName) {
  const normSpeech = normalizeCyrillic(normalizedSpeech);
  const colleagueWords = new Set(
    normalizeCyrillic(colleagueName)
      .split(/\s+/)
      .map((w) => (w.length >= 5 ? w.slice(0, w.length - 1) : w))
      .filter((w) => w.length >= 3)
  );

  const tokens = normSpeech
    .split(/\s+/)
    .filter(Boolean)
    .filter((t) => {
      if (STOP_WORDS.has(t)) return false;
      if (/^\d+$/.test(t)) return t.length <= 3; // house numbers typically 1-3 digits
      if (t.length < 3) return false;
      const tStem = t.length >= 5 ? t.slice(0, t.length - 1) : t;
      for (const cw of colleagueWords) {
        if (t.startsWith(cw) || cw.startsWith(tStem)) return false;
      }
      return true;
    });

  const letterTokens = tokens.filter((t) => /\p{L}/u.test(t));
  if (!letterTokens.length) return [];

  const results = [];
  Object.entries(zoneAccessData || {}).forEach(([zoneNum, addresses]) => {
    if (!Array.isArray(addresses)) return;
    addresses.forEach((addr) => {
      const addrStr = String((addr && addr.address) || '').trim();
      if (!addrStr) return;
      const addrTokens = normalizeCyrillic(addrStr).split(/\s+/).filter(Boolean);

      let matchedLetters = 0;
      let matchedHouse = 0;
      const matchedHouseTokens = [];

      for (const lt of letterTokens) {
        if (tokenMatchesTarget(lt, addrTokens)) matchedLetters++;
      }
      if (matchedLetters === 0) return;

      for (const tok of tokens) {
        if (/^\d+(?:\/\d+)?$/.test(tok)) {
          if (tokenMatchesTarget(tok, addrTokens)) {
            matchedHouse++;
            matchedHouseTokens.push(tok);
          }
        }
      }

      // Collect TKDs on this address
      const tkds = [];
      if (Array.isArray(addr.tkdEntries)) {
        addr.tkdEntries.forEach((e) => {
          const t = String((e && e.tkd) || '').trim();
          if (t) tkds.push(t);
        });
      }
      const fallbackTexts = [addr.code, ...(Array.isArray(addr.notes) ? addr.notes : [])].filter(Boolean).join(' ');
      const tkdMatches = fallbackTexts.match(/\b\d+\s*[_-]\s*\d+\b/g) || [];
      tkdMatches.forEach((t) => tkds.push(t.replace(/\s+/g, '')));

      const bundleIds = [];
      const seenB = new Set();
      tkds.forEach((tkd) => {
        const m = tkd.match(/^(\d+)[_-](\d+)(?:(?:\.\.|-|–)(\d+))?/);
        if (!m) return;
        const zoneStr = m[1];
        const keyParts = [m[2]];
        if (m[3]) keyParts.push(m[3]);
        keyParts.forEach((kp) => {
          findBundleByZoneAndKey(zones, zoneStr, kp).forEach((b) => {
            if (!seenB.has(b.bundleId)) {
              seenB.add(b.bundleId);
              bundleIds.push(b.bundleId);
            }
          });
        });
      });

      const score = matchedLetters * 10 + matchedHouse * 15 - (addrTokens.length - matchedLetters - matchedHouse);
      results.push({
        zoneNum,
        address: addrStr,
        tkds: [...new Set(tkds)],
        bundleIds,
        matchedHouseTokens,
        score,
      });
    });
  });

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, 12);
}

function detectIntent(rawSpeech, colleagueName) {
  const norm = normalizeCyrillic(rawSpeech);
  if (/(?:^|\s)(?:верни|вернут|поверни|повернути|сдаи|сдат|здаи|здати)\s+(?:все|всех|вси|всих|мои)(?:\s|$)/i.test(norm)) {
    return 'return_all';
  }
  if (/(?:^|\s)(?:передаи|передат|передати|отдаи|отдат|отдати|виддаи|виддати)(?:\s|$)/i.test(norm)) {
    return 'transfer';
  }
  if (/(?:^|\s)(?:верни|вернут|поверни|повернути|сдаи|сдат|здаи|здати)(?:\s|$)/i.test(norm)) {
    return 'return';
  }
  if (/(?:^|\s)(?:у\s+кого|кто\s+взял|хто\s+взяв|чии|позвони|набери)(?:\s|$)/i.test(norm)) {
    return 'find_holder';
  }
  if (/(?:^|\s)(?:возми|взят|визми|взяти|бери|беру|даи|нужн[аои]?|нужен|треба)(?:\s|$)/i.test(norm)) {
    return 'take';
  }
  if (colleagueName && /(?:ключи|ключ|связки|звязки)\s+/.test(norm)) {
    return 'find_holder';
  }
  return 'search';
}

function parseVoiceLocally({ transcript, zones, zoneAccessData, users, currentState }) {
  const normalizedSpeech = replaceNumberWordsInSpeech(transcript);
  const colleagueName = matchColleague(normalizedSpeech, users);
  const intent = detectIntent(normalizedSpeech, colleagueName);

  const addressCandidates = matchAddressesInSpeech(normalizedSpeech, zoneAccessData, zones, colleagueName);
  const bestAddressScore = addressCandidates.length ? addressCandidates[0].score : -999;
  const topAddresses = addressCandidates.filter((a) => a.score >= Math.max(10, bestAddressScore - 3));
  const houseTokensSet = new Set();
  topAddresses.forEach((a) => a.matchedHouseTokens.forEach((t) => houseTokensSet.add(t)));

  const directBundles = resolveTkdReferencesFromText(normalizedSpeech, zones, houseTokensSet);

  const bundleIdSet = new Set(directBundles.map((b) => b.bundleId));
  topAddresses.forEach((a) => a.bundleIds.forEach((id) => bundleIdSet.add(id)));
  const bundleIds = Array.from(bundleIdSet);

  let searchQuery = '';
  if (bundleIds.length === 1) {
    const parts = bundleIds[0].split('_');
    searchQuery = `${parts[1]}_${parts.slice(2).join('_')}`;
  } else if (topAddresses.length && !directBundles.length) {
    searchQuery = topAddresses[0].address;
  } else {
    const m = normalizedSpeech.match(/\b(\d{1,2}[_-]\d+)\b/);
    if (m) searchQuery = m[1];
  }

  // If find_holder mentioned only a colleague name and no bundles, populate from state
  if (intent === 'find_holder' && colleagueName && !bundleIds.length && currentState) {
    Object.entries(currentState).forEach(([id, entry]) => {
      if (entry && entry.personName === colleagueName) {
        bundleIds.push(id);
      }
    });
  }

  let explanation = '';
  if (intent === 'return_all') {
    explanation = 'Вернуть все твои связки';
  } else if (intent === 'transfer') {
    explanation = colleagueName ? `Передать → ${colleagueName}` : 'Выбери сотрудника для передачи';
  } else if (intent === 'take' && bundleIds.length) {
    explanation = topAddresses.length
      ? `Взять по адресу: ${topAddresses[0].address}`
      : `Взять: ${bundleIds.length} связ.`;
  } else if (intent === 'return' && bundleIds.length) {
    explanation = `Вернуть: ${bundleIds.length} связ.`;
  } else if (intent === 'find_holder') {
    explanation = colleagueName ? `Ключи у: ${colleagueName}` : 'Показать владельца связки';
  } else if (topAddresses.length) {
    explanation = `По адресу: ${topAddresses[0].address}`;
  } else if (bundleIds.length) {
    explanation = `Найдено связок: ${bundleIds.length}`;
  } else {
    explanation = normalizedSpeech;
  }

  const confidence = (bundleIds.length > 0 || intent === 'return_all' || (intent === 'find_holder' && colleagueName))
    ? 86
    : (searchQuery ? 65 : 35);

  return {
    intent,
    bundleIds,
    targetPersonName: colleagueName,
    searchQuery,
    confidence,
    explanation,
    normalizedSpeech,
    addressCandidates,
    source: 'local',
  };
}

function buildAIInstructions({ zones, addressCandidates, users, currentState, currentUserName }) {
  const zonesCatalog = zones
    .map((z) => `${z.id}:[${(z.bundles || []).join(',')}]`)
    .join('\n');

  const validUsers = users.map((u) => u.name).filter(Boolean);

  const takenSummary = Object.entries(currentState || {})
    .filter(([, v]) => v && v.personName)
    .slice(0, 35)
    .map(([bundleId, v]) => `${bundleId}=>${v.personName}`)
    .join('; ');

  const addrHints = (addressCandidates || [])
    .slice(0, 12)
    .map((a) => `"${a.address}" (Zone ${a.zoneNum}, TKD: ${a.tkds.join(',') || 'none'}, bundles: ${a.bundleIds.join(',') || 'none'})`)
    .join('; ');

  return [
    'You are an intelligent voice command & search assistant for a telecom key-tracking app ("Учёт ключей" and "Доступ").',
    'Speech comes from Ukrainian/Russian field technicians via Chrome Web Speech API and often contains phonetically misheard numbers ("1_11" -> "111" or "1 11", "один сто один" -> Zone 1 key 101), Russian/Ukrainian street names with case endings ("на Героев Майдана 8" -> "Героїв Майдану, 8"), or colloquial phrases.',
    'Return ONLY valid JSON matching the requested schema.',
    '',
    'INTENTS:',
    '- "take": user wants to take key bundle(s) ("возьми", "взять", "візьми", "бери", "дай").',
    '- "return": user wants to return specific key bundle(s) ("верни 121", "сдай майдану 8").',
    '- "return_all": user wants to return ALL their currently held keys ("верни все", "поверни всі", "сдай все мои ключи").',
    '- "transfer": user wants to transfer key bundle(s) to a colleague ("передай 121 Богдану", "отдай все Назару").',
    '- "find_holder": user asks who holds a key/address OR asks to show a colleague\'s keys ("у кого 141", "кто взял майдану 8", "ключи Богдана").',
    '- "search": user only mentions a zone/key/address without an action verb ("майдану 8", "1 121", "первая зона 131").',
    '',
    'STRICT GROUNDING RULES:',
    '1. Every ID in "bundleIds" MUST be chosen verbatim from the catalog below (`zone_<N>_<range>`). Never invent bundle IDs!',
    '2. "targetPersonName" MUST be chosen verbatim from the Employees list below (or "" if none/uncertain). Match declined names like "Богдану" -> "Богдан".',
    '3. If the user speaks a street address or house, match it to the Candidate Addresses (which already list the exact bundleIds!) and include those bundleIds.',
    '4. For "1_101" or "первая зона 101" -> zone_1 key 101 -> bundle "zone_1_101-1010". For "1 11" -> zone_1 starts with 11 -> "zone_1_111-119".',
    '5. "searchQuery" should be a short clean query like "1_101" or "Героїв Майдану, 8" if searching, or "".',
    '6. "explanation" should be a short friendly Russian summary (max 60 chars) in informal "ты" style.',
    currentUserName ? `Current logged-in user: "${currentUserName}".` : '',
    `Employees: ${JSON.stringify(validUsers)}`,
    takenSummary ? `Currently taken bundles: ${takenSummary}` : 'Currently taken bundles: none',
    addrHints ? `Candidate street addresses matching words in transcript: ${addrHints}` : '',
    `Valid bundle catalog:\n${zonesCatalog}`,
  ].filter(Boolean).join('\n');
}

async function callOpenAI(instructions, transcript) {
  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    signal: AbortSignal.timeout(5500),
    body: JSON.stringify({
      model: DEFAULT_OPENAI_MODEL,
      instructions,
      input: transcript,
      text: {
        format: {
          type: 'json_schema',
          name: 'keys_voice_parse',
          strict: true,
          schema: KEY_VOICE_SCHEMA,
        },
      },
    }),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error((payload && payload.error && payload.error.message) || 'OpenAI request failed');
  }

  if (typeof (payload && payload.output_text) === 'string' && payload.output_text.trim()) {
    return JSON.parse(payload.output_text);
  }
  const output = Array.isArray(payload && payload.output) ? payload.output : [];
  for (const item of output) {
    if (item && item.type === 'message' && Array.isArray(item.content)) {
      const textPart = item.content.find((c) => c && c.type === 'output_text' && c.text);
      if (textPart) return JSON.parse(textPart.text);
    }
  }
  throw new Error('OpenAI returned empty output');
}

async function callGemini(instructions, transcript) {
  const apiKey = process.env.GEMINI_API_KEY;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(DEFAULT_GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(5500),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: instructions }] },
      contents: [{ role: 'user', parts: [{ text: transcript }] }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseSchema: KEY_VOICE_SCHEMA,
      },
    }),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error((payload && payload.error && payload.error.message) || 'Gemini request failed');
  }
  const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned empty output');
  return JSON.parse(text);
}

function validateAndSanitizeAIResult(aiPayload, { validBundleSet, validUserNames, localResult }) {
  const allowedIntents = new Set(['take', 'return', 'return_all', 'transfer', 'find_holder', 'search']);
  const intent = allowedIntents.has(aiPayload && aiPayload.intent)
    ? aiPayload.intent
    : localResult.intent;

  const rawBundleIds = Array.isArray(aiPayload && aiPayload.bundleIds) ? aiPayload.bundleIds : [];
  const cleanBundles = [...new Set(rawBundleIds.filter((id) => validBundleSet.has(id)))];

  const userMatch = validUserNames.find(
    (name) => name.toLowerCase() === String((aiPayload && aiPayload.targetPersonName) || '').trim().toLowerCase()
  ) || '';

  return {
    intent,
    bundleIds: cleanBundles.length ? cleanBundles : localResult.bundleIds,
    targetPersonName: userMatch || localResult.targetPersonName,
    searchQuery: typeof (aiPayload && aiPayload.searchQuery) === 'string' && aiPayload.searchQuery.trim()
      ? aiPayload.searchQuery.trim()
      : localResult.searchQuery,
    confidence: Number.isFinite(aiPayload && aiPayload.confidence)
      ? Math.max(0, Math.min(100, Math.round(aiPayload.confidence)))
      : localResult.confidence,
    explanation: typeof (aiPayload && aiPayload.explanation) === 'string' && aiPayload.explanation.trim()
      ? aiPayload.explanation.trim()
      : localResult.explanation,
  };
}

async function parseKeyVoiceCommand({ transcript, currentUserName = '' }) {
  const rawTranscript = String(transcript || '').trim();
  if (!rawTranscript) {
    const err = new Error('Transcript is required');
    err.statusCode = 400;
    err.exposeMessage = 'Пустой голосовой запрос';
    throw err;
  }

  const zones = loadDefaultZones();
  const validBundleSet = new Set();
  zones.forEach((z) => {
    (z.bundles || []).forEach((range) => validBundleSet.add(`${z.id}_${range}`));
  });

  const [zoneAccessData, users, currentState] = await Promise.all([
    ZoneAccessService.getAllMerged().catch(() => ({})),
    User.getAll().catch(() => []),
    KeyService.getState().catch(() => ({})),
  ]);

  const localResult = parseVoiceLocally({
    transcript: rawTranscript,
    zones,
    zoneAccessData,
    users,
    currentState,
  });

  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);

  if (hasOpenAI || hasGemini) {
    try {
      const instructions = buildAIInstructions({
        zones,
        addressCandidates: localResult.addressCandidates,
        users,
        currentState,
        currentUserName,
      });

      const aiRaw = hasOpenAI
        ? await callOpenAI(instructions, `${rawTranscript}\n(Normalized numbers: ${localResult.normalizedSpeech})`)
        : await callGemini(instructions, `${rawTranscript}\n(Normalized numbers: ${localResult.normalizedSpeech})`);

      const sanitized = validateAndSanitizeAIResult(aiRaw, {
        validBundleSet,
        validUserNames: users.map((u) => u.name).filter(Boolean),
        localResult,
      });

      return {
        ...sanitized,
        transcript: rawTranscript,
        source: hasOpenAI ? 'openai' : 'gemini',
      };
    } catch (aiError) {
      console.warn('[KeyVoiceService] AI fallback to local parser:', aiError.message);
    }
  }

  return {
    intent: localResult.intent,
    bundleIds: localResult.bundleIds,
    targetPersonName: localResult.targetPersonName,
    searchQuery: localResult.searchQuery,
    confidence: localResult.confidence,
    explanation: localResult.explanation,
    transcript: rawTranscript,
    source: 'local',
  };
}

module.exports = {
  parseKeyVoiceCommand,
  parseVoiceLocally,
  replaceNumberWordsInSpeech,
  bundleContainsKey,
  normalizeCyrillic,
};
