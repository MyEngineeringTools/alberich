/**
 * SPDX-FileCopyrightText: 2026 Christian Peter Kaiser
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * V3_WEAK_CYCLE_CLASS_V1 — generator rule V1, no protocol change.
 * Approved 12.12.2026. Specification: Laboratory
 * classifiers/v3_weak_cycle_class_v1/V3_WEAK_CYCLE_CLASS_V1_EN.md (frozen
 * 2026-12-12, validation EXP-P0-V3-WEAK-CYCLE-CLASSIFIER-V1-VALIDATION-082).
 *
 * Input: only the Lueckenfueller triple { left, middle, right }. Rotors,
 * rings, plugboard, Endwalze, ground setting and message key do not enter.
 * Rule: WEAK iff the smallest four-wheel cycle period of the LMR stepping
 * graph over all 26^3 positions is <= 4096; otherwise OK.
 *
 * Use only where a new triple is drawn at random (month sheet, V3 hardened
 * timebook, manual random key). Never on import, load, decrypt, encrypt or
 * on manually entered notches. Existing tables stay valid and readable.
 * The stepping rule (modern-v3.js / cipher-engine.js) is only read, never
 * changed; the telegram format is unchanged.
 */

import { generateLueckenfueller } from './modern-v3.js';
import { cryptoRandomInt } from './secure-random.js';

export const V3_WEAK_CYCLE_RULE_ID = 'V3_WEAK_CYCLE_CLASS_V1';
export const V3_WEAK_CYCLE_MAX_PERIOD = 4096;
/** Upper bound of triple draws (spec section 5.5); fail-closed beyond. */
export const V3_WEAK_CYCLE_MAX_ATTEMPTS = 64;
/** Error message (i18n key) when the bound is reached. */
export const V3_WEAK_CYCLE_EXHAUSTED = 'modern.weakCycleExhausted';

const STATES = 17576;

function notchMask(letters) {
  if (typeof letters !== 'string' || letters.length === 0) throw new Error('notch set must be non-empty');
  let mask = 0;
  for (let i = 0; i < letters.length; i++) {
    const p = letters.charCodeAt(i) - 65;
    if (p < 0 || p > 25) throw new Error('notch letters must be A-Z');
    if ((mask >>> p) & 1) throw new Error('duplicate notch letter');
    mask |= 1 << p;
  }
  return mask;
}

function gcd(a, b) {
  while (b) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a;
}

/**
 * Smallest four-wheel cycle period over all 26^3 LMR starts (spec section 4).
 * @param {{ left: string, middle: string, right: string }} notches
 * @returns {number}
 */
export function v3MinFullPeriod({ left, middle, right }) {
  const ml = notchMask(left);
  const mm = notchMask(middle);
  const mr = notchMask(right);
  const nxt = new Int32Array(STATES);
  const thin = new Uint8Array(STATES);
  for (let s = 0; s < STATES; s++) {
    const l = (s / 676) | 0;
    const m = ((s / 26) | 0) % 26;
    const r = s % 26;
    const la = (ml >>> l) & 1;
    const ma = (mm >>> m) & 1;
    const ra = (mr >>> r) & 1;
    nxt[s] = ((l + (la | ma)) % 26) * 676 + ((m + (ma | ra)) % 26) * 26 + ((r + 1) % 26);
    thin[s] = la;
  }
  const color = new Uint8Array(STATES); // 0 new, 1 on current path, 2 done
  const path = new Int32Array(STATES);
  let best = Infinity;
  for (let s0 = 0; s0 < STATES; s0++) {
    if (color[s0]) continue;
    let len = 0;
    let x = s0;
    while (color[x] === 0) {
      color[x] = 1;
      path[len++] = x;
      x = nxt[x];
    }
    if (color[x] === 1) {
      let p = 0;
      let t = 0;
      let y = x;
      do {
        t += thin[y];
        p++;
        y = nxt[y];
      } while (y !== x);
      const full = p * (26 / gcd(26, t % 26));
      if (full < best) best = full;
    }
    for (let i = 0; i < len; i++) color[path[i]] = 2;
  }
  return best;
}

/**
 * Normative decision: 'WEAK' iff v3MinFullPeriod <= 4096, else 'OK'.
 * Invalid input throws (an error, not a verdict).
 * @returns {'WEAK' | 'OK'}
 */
export function classifyV3WeakCycleV1(notches) {
  return v3MinFullPeriod(notches) <= V3_WEAK_CYCLE_MAX_PERIOD ? 'WEAK' : 'OK';
}

/**
 * Draw a Lueckenfueller triple with the product generator and redraw the
 * whole triple (all three notch sets, same random source) while it is WEAK.
 * Fail-closed: after V3_WEAK_CYCLE_MAX_ATTEMPTS WEAK draws an Error with
 * message V3_WEAK_CYCLE_EXHAUSTED is thrown; a WEAK triple is never returned.
 *
 * @param {(maxExclusive: number) => number} [nextInt]
 * @param {{ generate?: Function, maxAttempts?: number }} [opts] test hooks
 */
export function generateCheckedLueckenfueller(nextInt = cryptoRandomInt, opts = {}) {
  const generate = typeof opts.generate === 'function' ? opts.generate : generateLueckenfueller;
  const maxAttempts = Number.isInteger(opts.maxAttempts) && opts.maxAttempts > 0
    ? opts.maxAttempts
    : V3_WEAK_CYCLE_MAX_ATTEMPTS;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const triple = generate(nextInt);
    if (classifyV3WeakCycleV1(triple) === 'OK') return triple;
  }
  throw new Error(V3_WEAK_CYCLE_EXHAUSTED);
}
