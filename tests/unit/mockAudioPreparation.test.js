import test from 'node:test';
import assert from 'node:assert/strict';
import { mockSpeechBounds, mockSpeechGain, mockSpeechWav, prepareMockAudio } from '../../src/utils/mockAudioPreparation.js';

const buffer = channels => ({ numberOfChannels: channels.length, length: channels[0].length,
  sampleRate: 1000, getChannelData: i => channels[i] });

test('outer silence is removed while quiet consonants and internal speech pauses remain', async () => {
  const samples = new Float32Array(6000);
  samples.fill(0.002, 2000, 2100); // a quiet consonant, above -60 dB
  samples.fill(0.7, 2200, 2500);
  samples.fill(-0.2, 3500, 4000); // preserve the internal one-second pause
  const speech = buffer([samples]);
  assert.deepEqual(mockSpeechBounds(speech), { start: 1985, end: 4030 });
  const wav = new DataView(await mockSpeechWav(speech).arrayBuffer());
  assert.equal(wav.getUint32(40, true), 2045 * 2);
  assert.equal(wav.getInt16(44 + 15 * 2, true), 66);
  assert.equal(wav.getInt16(44 + (3000 - 1985) * 2, true), 0);
  assert.equal(wav.getInt16(44 + (3500 - 1985) * 2, true), -6554);
});

test('sound in either stereo channel counts and a fully silent recording fails closed', () => {
  const left = new Float32Array(1000), right = new Float32Array(1000);
  right[500] = 0.1;
  assert.deepEqual(mockSpeechBounds(buffer([left, right])), { start: 485, end: 531 });
  assert.throws(() => mockSpeechBounds(buffer([left])), /no audible sound/);
});

test('speech reaching clip boundaries is preserved without extending the buffer', () => {
  assert.deepEqual(mockSpeechBounds(buffer([new Float32Array([0.4, -0.3])])), { start: 0, end: 2 });
});

test('preparation resolves offline sources once, reports failed media and releases every temporary URL', async t => {
  const original = { fetch: globalThis.fetch, OfflineAudioContext: globalThis.OfflineAudioContext };
  const resolved = [], revoked = [], signal = [];
  const originalCreate = URL.createObjectURL, originalRevoke = URL.revokeObjectURL;
  globalThis.OfflineAudioContext = class { async decodeAudioData() { return buffer([new Float32Array([0.2, 0.3])]); } };
  globalThis.fetch = async (path, options) => { resolved.push(path); signal.push(options.signal); return {
    ok: path !== 'offline:/broken', status: 404, arrayBuffer: async () => new ArrayBuffer(1) }; };
  URL.createObjectURL = () => 'blob:test-prepared'; URL.revokeObjectURL = url => revoked.push(url);
  t.after(() => { Object.assign(globalThis, original); URL.createObjectURL = originalCreate; URL.revokeObjectURL = originalRevoke; });
  const preparation = prepareMockAudio([{ path: '/word' }, { path: '/word' }, { path: '/broken' }], path => `offline:${path}`);
  const sources = await preparation.ready;
  assert.deepEqual(resolved, ['offline:/word', 'offline:/broken']);
  assert.equal(sources.get('/word').src, 'blob:test-prepared#%2Fword');
  assert.ok(sources.get('/broken').error);
  preparation.dispose(); preparation.dispose();
  assert.deepEqual(revoked, ['blob:test-prepared']);
  assert.ok(signal.every(value => value.aborted));
});

test('offline audio is decoded from retained bytes without a CSP-blocked blob fetch', async t => {
  const original = { fetch: globalThis.fetch, OfflineAudioContext: globalThis.OfflineAudioContext };
  let decoded = false;
  globalThis.fetch = async () => { throw new Error('No network/blob fetch is allowed'); };
  globalThis.OfflineAudioContext = class { async decodeAudioData(bytes) { decoded = bytes.byteLength === 3; return buffer([new Float32Array([0.2])]); } };
  t.after(() => Object.assign(globalThis, original));
  const resolve = () => 'blob:cached-audio';
  resolve.readBlob = () => new Blob([new Uint8Array([1, 2, 3])]);
  const preparation = prepareMockAudio([{ path: '/cached.mp3' }], resolve);
  const sources = await preparation.ready;
  assert.equal(decoded, true); assert.ok(sources.get('/cached.mp3').src.startsWith('blob:'));
  preparation.dispose();
});


test('quiet speech is audible in the prepared WAV including consonants below the original trim threshold', async () => {
  const samples = new Float32Array(1000);
  samples.fill(0.0002, 100, 180);
  samples.fill(-0.002, 200, 450);
  samples.fill(0.003, 650, 850);
  const speech = buffer([samples]);
  const gain = mockSpeechGain(speech);
  assert.ok(gain > 35);
  const { start } = mockSpeechBounds(speech, gain);
  assert.equal(start, 85);
  const wav = new DataView(await mockSpeechWav(speech).arrayBuffer());
  const sample = at => wav.getInt16(44 + 2 * (at - start), true) / 32768;
  assert.ok(sample(120) > 0.005);
  assert.ok(sample(300) < -0.07);
  assert.equal(sample(500), 0);
  assert.ok(sample(700) > 0.1);
});

test('gain uses shared stereo headroom and ignores the length of internal silence', () => {
  const samples = new Float32Array(1000).fill(0.01);
  samples[900] = 0.8;
  const gain = mockSpeechGain(buffer([samples, samples.map(x => x * 0.5)]));
  assert.ok(gain >= 1 && gain * samples[900] <= 0.891);
  const padded = Float32Array.from([...samples, ...new Float32Array(1000)]);
  assert.equal(mockSpeechGain(buffer([samples])), mockSpeechGain(buffer([padded])));
});

test('online assessment playback fetches the clearer recording but keeps the published receipt path', async t => {
  const original = { fetch: globalThis.fetch, OfflineAudioContext: globalThis.OfflineAudioContext };
  const fetched = [];
  t.after(() => Object.assign(globalThis, original));
  globalThis.OfflineAudioContext = class { async decodeAudioData() { return buffer([new Float32Array([0.15, 0.3])]); } };
  globalThis.fetch = async path => {
    fetched.push(path);
    return new Response(new Uint8Array([1, 2]));
  };
  const published = '/audio/production/en-US/isolated_word/fit-1257b065e3.mp3';
  const audio = prepareMockAudio([{ path: published }]);
  try {
    const sources = await audio.ready;
    assert.deepEqual(fetched, ['/audio/production/en-US/isolated_word/fit-77a429110b.mp3']);
    assert.deepEqual([...sources.keys()], [published]);
    assert.ok(sources.get(published).src.endsWith('#' + encodeURIComponent(published)));
  } finally {
    audio.dispose();
  }
});
