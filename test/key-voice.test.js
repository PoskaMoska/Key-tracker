const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer, stopServer } = require('../src/server');
const User = require('../src/db/models/User');
const ZoneAccessService = require('../src/services/ZoneAccessService');
const {
  parseKeyVoiceCommand,
  parseVoiceLocally,
  replaceNumberWordsInSpeech,
} = require('../src/services/KeyVoiceService');

const SAMPLE_ZONES = [
  { id: 'zone_1', bundles: ['101-1010', '111-119', '121-1211', '131-1311', '141-1410', '171-179'] },
  { id: 'zone_2', bundles: ['201-209', '211-219'] },
];

const SAMPLE_USERS = [
  { name: 'Богдан', phone: '0501112233' },
  { name: 'Назар', phone: '0502223344' },
];

const SAMPLE_ACCESS = {
  '1': [
    {
      address: 'Героїв Майдану, 8',
      code: '*123#',
      notes: '',
      tkdEntries: [{ entrance: '1', tkd: '1_1074..1077', place: 'чердак' }],
    },
    {
      address: 'Сумгаїтська, 24/1',
      code: '',
      notes: '',
      tkdEntries: [{ entrance: '1', tkd: '1_101', place: 'щитовая' }],
    },
  ],
};

test('replaceNumberWordsInSpeech converts spoken ordinals and cardinals without merging zone + key', () => {
  assert.equal(
    replaceNumberWordsInSpeech('Возьми первую зону сто один и сто тридцать один'),
    'Возьми 1 зону 101 и 131'
  );
  assert.equal(replaceNumberWordsInSpeech('один сто один'), '1 101');
  assert.equal(replaceNumberWordsInSpeech('зона два двести один'), 'зона 2 201');
});

test('parseVoiceLocally parses take, transfer, return_all, find_holder, and address queries', () => {
  const takeResult = parseVoiceLocally({
    transcript: 'Возьми первую зону сто один и сто тридцать один',
    zones: SAMPLE_ZONES,
    zoneAccessData: SAMPLE_ACCESS,
    users: SAMPLE_USERS,
  });
  assert.equal(takeResult.intent, 'take');
  assert.deepEqual(takeResult.bundleIds, ['zone_1_101-1010', 'zone_1_131-1311']);

  const transferResult = parseVoiceLocally({
    transcript: 'Передай 1_121 Богдану',
    zones: SAMPLE_ZONES,
    zoneAccessData: SAMPLE_ACCESS,
    users: SAMPLE_USERS,
  });
  assert.equal(transferResult.intent, 'transfer');
  assert.deepEqual(transferResult.bundleIds, ['zone_1_121-1211']);
  assert.equal(transferResult.targetPersonName, 'Богдан');

  const returnAllResult = parseVoiceLocally({
    transcript: 'Верни все мои ключи',
    zones: SAMPLE_ZONES,
    zoneAccessData: SAMPLE_ACCESS,
    users: SAMPLE_USERS,
  });
  assert.equal(returnAllResult.intent, 'return_all');

  const findHolderResult = parseVoiceLocally({
    transcript: 'У кого 1_141?',
    zones: SAMPLE_ZONES,
    zoneAccessData: SAMPLE_ACCESS,
    users: SAMPLE_USERS,
  });
  assert.equal(findHolderResult.intent, 'find_holder');
  assert.deepEqual(findHolderResult.bundleIds, ['zone_1_141-1410']);

  const addrResult = parseVoiceLocally({
    transcript: 'возьми связку на Героев Майдана 8',
    zones: SAMPLE_ZONES,
    zoneAccessData: SAMPLE_ACCESS,
    users: SAMPLE_USERS,
  });
  assert.equal(addrResult.intent, 'take');
  assert.ok(addrResult.bundleIds.includes('zone_1_171-179'));

  const pairResult = parseVoiceLocally({
    transcript: '1 11',
    zones: SAMPLE_ZONES,
    zoneAccessData: SAMPLE_ACCESS,
    users: SAMPLE_USERS,
  });
  assert.equal(pairResult.intent, 'search');
  assert.deepEqual(pairResult.bundleIds, ['zone_1_111-119']);
});

test('parseKeyVoiceCommand uses mocked OpenAI/Gemini responses and validates against whitelist', async () => {
  const prevFetch = global.fetch;
  const prevOpenAI = process.env.OPENAI_API_KEY;
  const prevGemini = process.env.GEMINI_API_KEY;

  try {
    delete process.env.GEMINI_API_KEY;
    process.env.OPENAI_API_KEY = 'test-openai-key';
    global.fetch = async () => ({
      ok: true,
      async json() {
        return {
          output_text: JSON.stringify({
            intent: 'transfer',
            bundleIds: ['zone_1_121-1211', 'zone_99_fake'],
            targetPersonName: 'богдан',
            searchQuery: '1_121',
            confidence: 94,
            explanation: 'Передать 1_121 сотруднику Богдан',
          }),
        };
      },
    });

    const openaiRes = await parseKeyVoiceCommand({
      transcript: 'Передай 1_121 Богдану',
      currentUserName: 'Назар',
    });
    assert.equal(openaiRes.source, 'openai');
    assert.equal(openaiRes.intent, 'transfer');
    assert.deepEqual(openaiRes.bundleIds, ['zone_1_121-1211']);

    delete process.env.OPENAI_API_KEY;
    process.env.GEMINI_API_KEY = 'test-gemini-key';
    global.fetch = async () => ({
      ok: true,
      async json() {
        return {
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      intent: 'take',
                      bundleIds: ['zone_1_101-1010'],
                      targetPersonName: '',
                      searchQuery: '1_101',
                      confidence: 92,
                      explanation: 'Взять Зона 1 · 101-1010',
                    }),
                  },
                ],
              },
            },
          ],
        };
      },
    });

    const geminiRes = await parseKeyVoiceCommand({
      transcript: 'Возьми первую зону сто один',
      currentUserName: 'Назар',
    });
    assert.equal(geminiRes.source, 'gemini');
    assert.equal(geminiRes.intent, 'take');
    assert.deepEqual(geminiRes.bundleIds, ['zone_1_101-1010']);
  } finally {
    global.fetch = prevFetch;
    if (prevOpenAI === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = prevOpenAI;
    if (prevGemini === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevGemini;
  }
});

test('POST /api/voice/keys-parse enforces auth, validates transcript, and returns parsed payload', async () => {
  await ZoneAccessService.getAllMerged();
  const server = await startServer(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const testUserName = `Voice Test ${suffix}`;

  try {
    await User.create(testUserName, '', false, 'voice-pass');
    const loginRes = await fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: testUserName, password: 'voice-pass' }),
    });
    const loginData = await loginRes.json();
    assert.equal(loginRes.status, 200);
    const token = loginData.token;

    const unauth = await fetch(`${baseUrl}/api/voice/keys-parse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript: 'Возьми 1_101' }),
    });
    assert.equal(unauth.status, 401);

    const empty = await fetch(`${baseUrl}/api/voice/keys-parse`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ transcript: '   ' }),
    });
    assert.equal(empty.status, 400);

    const ok = await fetch(`${baseUrl}/api/voice/keys-parse`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ transcript: 'Возьми первую зону сто один и сто тридцать один' }),
    });
    assert.equal(ok.status, 200);
    const body = await ok.json();
    assert.equal(body.intent, 'take');
    assert.ok(Array.isArray(body.bundleIds));
    assert.ok(body.bundleIds.includes('zone_1_101-1010'));
    assert.ok(body.bundleIds.includes('zone_1_131-1311'));
  } finally {
    await stopServer(server);
  }
});
