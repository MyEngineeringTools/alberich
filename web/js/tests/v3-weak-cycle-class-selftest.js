/**
 * SPDX-FileCopyrightText: 2026 Christian Peter Kaiser
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * V3_WEAK_CYCLE_CLASS_V1 — generator rule V1, no protocol change.
 * Vectors (vectors-2000.txt), reference examples, fail-closed abort, generator
 * hooks, manual notches unchecked, old WEAK tables still import and decrypt.
 * Run: node js/tests/v3-weak-cycle-class-selftest.js
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CipherEngine } from '../cipher-engine.js';
import { TIME_PROFILE } from '../alberich-key-time.js';
import { fullKeyFingerprint } from '../full-key-fingerprint.js';
import { generateTimebook, generateIndependentV3Key } from '../timebook-generate.js';
import { generateMonthSheet } from '../codebook-generate.js';
import { parseCodebookJson } from '../codebook.js';
import { listTimebookSlots, timebookFingerprint, validateTimebook } from '../timebook.js';
import { decodeCbqr2, encodeCbqr2 } from '../cbqr2-binary.js';
import {
  generateLueckenfueller,
  modernV3DecryptPayload,
  modernV3EncryptPayload,
  validateLueckenfueller,
} from '../modern-v3.js';
import {
  V3_WEAK_CYCLE_EXHAUSTED,
  V3_WEAK_CYCLE_MAX_ATTEMPTS,
  V3_WEAK_CYCLE_MAX_PERIOD,
  V3_WEAK_CYCLE_RULE_ID,
  classifyV3WeakCycleV1,
  generateCheckedLueckenfueller,
  v3MinFullPeriod,
} from '../v3-weak-cycle-class.js';

const FIX = join(dirname(fileURLToPath(import.meta.url)), 'fixtures/v3-weak-cycle-class-v1');
const VECTORS_SHA256 = 'ca54dda2c753e5e40e076cee79feb9c436197c8aa5e89c599cc0eff8ad5461c0';

let failed = 0;
function assert(cond, msg) {
  if (!cond) {
    failed += 1;
    console.error('FAIL:', msg);
  } else {
    console.log('OK  ', msg);
  }
}

function lcg(seed) {
  let s = seed >>> 0;
  return (max) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s % max;
  };
}

/** Deterministic SHA-256 counter stream of Laboratory product-notch-population.mjs ("seeded"). */
function seededStream(label = 'EXP-P0-V3-WEAK-CYCLE-CLASSIFIER-V1-VALIDATION-082') {
  let block = 0;
  let buf = Buffer.alloc(0);
  let off = 0;
  function u32() {
    if (off + 4 > buf.length) {
      buf = createHash('sha256').update(label + ':product-notch-population:' + block).digest();
      block += 1;
      off = 0;
    }
    const v = buf.readUInt32BE(off);
    off += 4;
    return v;
  }
  return (max) => {
    if (max <= 1) return 0;
    const limit = Math.floor(0x100000000 / max) * max;
    let x;
    do { x = u32(); } while (x >= limit);
    return x % max;
  };
}

const tripleOf = (n) => n.left + ' ' + n.middle + ' ' + n.right;

assert(V3_WEAK_CYCLE_RULE_ID === 'V3_WEAK_CYCLE_CLASS_V1', 'rule id');
assert(V3_WEAK_CYCLE_MAX_PERIOD === 4096, 'limit 4096');
assert(V3_WEAK_CYCLE_MAX_ATTEMPTS === 64, 'upper bound 64 attempts');

// --- 1. vectors-2000.txt (verdict and minFullPeriod) ---
const vectorText = readFileSync(join(FIX, 'vectors-2000.txt'), 'utf8');
assert(createHash('sha256').update(vectorText).digest('hex') === VECTORS_SHA256, 'vectors-2000.txt SHA-256 matches Laboratory');
const rows = vectorText.split('\n').filter((l) => l.trim()).map((l) => l.trim().split(/\s+/));
let mismatches = 0;
let weak = 0;
const t0 = performance.now();
for (const [left, middle, right, verdict, minFull] of rows) {
  const n = { left, middle, right };
  const f = v3MinFullPeriod(n);
  const v = classifyV3WeakCycleV1(n);
  if (v === 'WEAK') weak++;
  if (f !== Number(minFull) || v !== verdict) {
    mismatches++;
    if (mismatches <= 5) console.error('  mismatch', left, middle, right, verdict, minFull, '->', v, f);
  }
}
const ms = performance.now() - t0;
assert(rows.length === 2000, 'vectors: 2000 rows');
assert(mismatches === 0, 'vectors: 0 mismatches (' + weak + ' WEAK, ' + (ms / rows.length).toFixed(2) + ' ms per check)');
assert(weak === 133, 'vectors: 133 WEAK');

// --- 2. Product generator parity with the Laboratory stream ---
{
  const rnd = seededStream();
  let same = 0;
  for (const r of rows) if (tripleOf(generateLueckenfueller(rnd)) === r.slice(0, 3).join(' ')) same++;
  assert(same === 2000, 'generateLueckenfueller reproduces the 2000 Laboratory triples');
}

// --- 3. Reference examples ---
{
  const ref = JSON.parse(readFileSync(join(FIX, 'reference-examples.json'), 'utf8'));
  assert(ref.rule === V3_WEAK_CYCLE_RULE_ID && ref.maxWeakPeriod === 4096, 'reference file header');
  for (const ex of ref.examples) {
    const f = v3MinFullPeriod(ex.notches);
    assert(f === ex.minFullPeriod && classifyV3WeakCycleV1(ex.notches) === ex.verdict,
      'reference ' + ex.id + ' ' + ex.verdict + ' ' + ex.minFullPeriod);
  }
  assert(ref.examples.length === 10, 'reference: 10 examples');
}

// --- 4. Invalid input is an error, not a verdict ---
for (const [bad, why] of [
  [{ left: '', middle: 'BEIMQUY', right: 'CDHKNPSVZ' }, 'empty'],
  [{ left: 'afLRX', middle: 'BEIMQUY', right: 'CDHKNPSVZ' }, 'lower case'],
  [{ left: 'AFLRA', middle: 'BEIMQUY', right: 'CDHKNPSVZ' }, 'duplicate'],
  [{ left: 'AF1RX', middle: 'BEIMQUY', right: 'CDHKNPSVZ' }, 'digit'],
]) {
  let threw = false;
  try { classifyV3WeakCycleV1(bad); } catch { threw = true; }
  assert(threw, 'invalid input throws: ' + why);
}

// --- 5. Redraw and fail-closed abort ---
const W1 = { left: 'ABDEGHJOQ', middle: 'CEIMQTVWZ', right: 'ABDELORUX' };
const O2 = { left: 'BDGHNPQRX', middle: 'GLRXY', right: 'FJLORSZ' };
{
  let calls = 0;
  let threw = null;
  try {
    generateCheckedLueckenfueller(() => 0, { generate: () => { calls++; return W1; } });
  } catch (err) { threw = err; }
  assert(threw && threw.message === V3_WEAK_CYCLE_EXHAUSTED, 'always WEAK: throws ' + V3_WEAK_CYCLE_EXHAUSTED);
  assert(calls === 64, 'always WEAK: exactly 64 attempts, no WEAK returned');

  calls = 0;
  const seq = [W1, W1, O2];
  const got = generateCheckedLueckenfueller(() => 0, { generate: () => seq[calls++] });
  assert(calls === 3 && tripleOf(got) === tripleOf(O2), 'WEAK, WEAK, OK: third triple taken');

  calls = 0;
  let threw2 = null;
  const seq2 = [W1, W1, O2];
  try { generateCheckedLueckenfueller(() => 0, { generate: () => seq2[calls++], maxAttempts: 2 }); } catch (err) { threw2 = err; }
  assert(threw2 && threw2.message === V3_WEAK_CYCLE_EXHAUSTED && calls === 2, 'bound reached before OK: fail-closed');
}
{
  // Redraw of the whole triple from the same stream: the checked generator
  // returns exactly the OK triples of the plain product stream, in order.
  const expectedOk = rows.filter((r) => r[3] === 'OK').map((r) => r.slice(0, 3).join(' '));
  const rnd = seededStream();
  const got = [];
  for (let i = 0; i < expectedOk.length; i++) got.push(tripleOf(generateCheckedLueckenfueller(rnd)));
  assert(got.length === 1867 && got.every((x, i) => x === expectedOk[i]), 'checked stream = plain stream without its 133 WEAK triples');
}
{
  let weakOut = 0;
  for (let i = 0; i < 300; i++) if (classifyV3WeakCycleV1(generateCheckedLueckenfueller()) === 'WEAK') weakOut++;
  assert(weakOut === 0, 'CSPRNG: 300 checked triples, 0 WEAK');
}

// --- 6. Generator hooks (month sheet, V3 hardened, independent keys) ---
{
  const { timebook } = await generateTimebook(2026, 2, TIME_PROFILE.DAY_24H, { rng: lcg(42) });
  const slots = listTimebookSlots(timebook);
  assert(slots.every((s) => classifyV3WeakCycleV1(s.key.lueckenfueller) === 'OK'), 'V3 hardened 24h Feb lcg42: all slots OK');
  const { timebook: tb1 } = await generateTimebook(2026, 2, TIME_PROFILE.HOUR_1, { rng: lcg(44) });
  const s1 = listTimebookSlots(tb1);
  assert(s1.length === 672 && s1.every((s) => classifyV3WeakCycleV1(s.key.lueckenfueller) === 'OK'), 'V3 hardened 1h Feb lcg44: 672 slots OK');
  const sheet = await generateMonthSheet(2026, 9, 'de', { endwalzePolicy: 'permutation', rng: lcg(5) });
  assert(sheet.days.every((d) => classifyV3WeakCycleV1(d.lueckenfueller) === 'OK'), 'month sheet (permutation): all days OK');
  // Without the rule a WEAK triple would occur in this many independent keys.
  const rnd = lcg(7);
  let weakKeys = 0;
  for (let i = 0; i < 200; i++) {
    const draw = {
      nextInt: rnd,
      pick: (items) => items[rnd(items.length)],
      shuffle(items) {
        const arr = [...items];
        for (let k = arr.length - 1; k > 0; k--) { const j = rnd(k + 1); [arr[k], arr[j]] = [arr[j], arr[k]]; }
        return arr;
      },
      fourLetters: () => Array.from({ length: 4 }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[rnd(26)]).join(''),
    };
    if (classifyV3WeakCycleV1(generateIndependentV3Key(draw).lueckenfueller) === 'WEAK') weakKeys++;
  }
  assert(weakKeys === 0, 'generateIndependentV3Key: 200 keys, 0 WEAK');
}

// --- 7. Manually entered notches stay unchecked ---
{
  const v = validateLueckenfueller(W1);
  assert(classifyV3WeakCycleV1(W1) === 'WEAK' && v.ok, 'manual WEAK triple still passes validateLueckenfueller');
}

// --- 8. Old WEAK tables still import, encode and decrypt ---
{
  const v3day = {
    day: 1, date: '2026-08-01', rotorThin: 'Beta', rotorLeft: 'I', rotorMiddle: 'II', rotorRight: 'III',
    ringCode: 'ABCD', keyCode: 'WXYZ', plugboard: 'AB CD EF GH IJ KL MN OP QR ST',
    endwalzeWiring: 'QWERTYUIOPASDFGHJKLZXCVBNM', lueckenfueller: W1,
  };
  const parsed = parseCodebookJson({
    format: 'alberich-codebook', formatVersion: 3, endwalzePolicy: 'permutation', year: 2026, month: 8, days: [v3day],
  });
  assert(parsed.ok, 'month sheet with WEAK notches parses (no import check)');

  const { timebook } = await generateTimebook(2026, 2, TIME_PROFILE.DAY_24H, { rng: lcg(42) });
  const slot = timebook.days[0].slots[0];
  slot.key = { ...slot.key, lueckenfueller: { ...W1 } };
  slot.fullKeyFingerprint = await fullKeyFingerprint(slot.key);
  timebook.codebookFingerprint = await timebookFingerprint(timebook);
  assert(validateTimebook(timebook).ok, 'timebook with WEAK slot validates');
  const enc = await encodeCbqr2(timebook);
  const dec = enc.ok ? await decodeCbqr2(enc.bytes) : { ok: false };
  assert(enc.ok && dec.ok, 'timebook with WEAK slot: CBQR2 encode + import ok');
  const key = dec.ok ? dec.timebook.days[0].slots[0].key : slot.key;
  assert(tripleOf(key.lueckenfueller) === tripleOf(W1), 'WEAK notches survive import unchanged');

  const engine = new CipherEngine();
  const configure = (code) => {
    const pos = [...code];
    const rings = [...key.ringCode];
    engine.setCryptoMode('modern');
    engine.setModernProtocol('v3');
    engine.setRotors(key.rotorLeft, key.rotorMiddle, key.rotorRight, key.rotorThin,
      pos[1], pos[2], pos[3], pos[0], rings[1], rings[2], rings[3]);
    engine.setThinRing(rings[0]);
    engine.setPlugboard(key.plugboard);
    engine.setEndwalze(key.endwalzeWiring);
    engine.setLueckenfuellerNotches(key.lueckenfueller);
    return true;
  };
  const dayConfig = { ...key, notches: key.lueckenfueller, networkContext: 'ALB', epoch: '2026-02-01' };
  const plainText = 'Alte Tafel mit WEAK-Lückenfüllern bleibt lesbar.';
  const e = await modernV3EncryptPayload({
    engine, configure, groundKey: key.keyCode, plainText, messageKey: 'LDNQ', messageId: 'WEAKOLDT', dayConfig,
  });
  const d = e.ok
    ? await modernV3DecryptPayload({ engine, configure, groundKey: key.keyCode, cipherLetters: e.cipher, dayConfig })
    : { ok: false };
  assert(e.ok && d.ok && d.plainText === plainText, 'WEAK slot: V3 encrypt + decrypt round-trip');
}

if (failed > 0) {
  console.error('\n' + failed + ' V3_WEAK_CYCLE_CLASS_V1 test(s) failed');
  process.exit(1);
}
console.log('\nAll V3_WEAK_CYCLE_CLASS_V1 tests passed.');
