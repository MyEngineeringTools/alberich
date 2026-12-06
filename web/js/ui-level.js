/**
 * SPDX-FileCopyrightText: 2026 Christian Peter Kaiser
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Oberflächen-Ebene „Einfach | Profi“ (Web Revision 69).
 * Reine Hilfsfunktionen ohne DOM — die Chiffre bleibt unberührt.
 */

export const UI_LEVEL = Object.freeze({ SIMPLE: 'simple', PRO: 'pro' });

/**
 * @param {unknown} raw
 * @returns {'simple' | 'pro' | null}
 */
export function parseUiLevel(raw) {
  if (raw === UI_LEVEL.SIMPLE || raw === UI_LEVEL.PRO) return raw;
  return null;
}

/**
 * Ebene aus der Adresse: `?simple`, `?pro` oder `?level=simple|pro`.
 * @param {string} search location.search
 * @returns {'simple' | 'pro' | null}
 */
export function uiLevelFromSearch(search) {
  if (typeof search !== 'string' || !search) return null;
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const explicit = parseUiLevel(params.get('level'));
  if (explicit) return explicit;
  if (params.has('simple') || params.has('einfach')) return UI_LEVEL.SIMPLE;
  if (params.has('pro') || params.has('profi')) return UI_LEVEL.PRO;
  return null;
}

/**
 * Startebene.
 * - Adresse (`?simple`/`?pro`) gewinnt.
 * - Sonst die gespeicherte Wahl.
 * - Sonst: Erstbesuch → Einfach; vorhandene Einstellungen ohne Wahl → Profi
 *   (Entscheidung 6.12.2026: bestehende Nutzer verlieren nichts).
 * @param {{ urlLevel?: unknown, storedLevel?: unknown, hasStoredSettings?: boolean }} input
 * @returns {{ level: 'simple' | 'pro', announce: boolean }}
 *   announce = einmaliger Hinweis auf den neuen Regler (wiederkehrender Nutzer ohne Wahl)
 */
export function resolveInitialUiLevel({ urlLevel, storedLevel, hasStoredSettings } = {}) {
  const fromUrl = parseUiLevel(urlLevel);
  const stored = parseUiLevel(storedLevel);
  if (fromUrl) return { level: fromUrl, announce: false };
  if (stored) return { level: stored, announce: false };
  if (hasStoredSettings) return { level: UI_LEVEL.PRO, announce: true };
  return { level: UI_LEVEL.SIMPLE, announce: false };
}

/** Felder, die einen vollständigen Maschinenschlüssel ausmachen. */
export const KEY_IDENTITY_FIELDS = Object.freeze([
  'reflectorId',
  'rotorThin',
  'rotorLeft',
  'rotorMiddle',
  'rotorRight',
  'ringCode',
  'keyCode',
  'plugboard',
  'endwalzeWiring',
]);

function normPairs(value) {
  return String(value ?? '')
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p.split('').sort().join(''))
    .sort()
    .join(' ');
}

function normNotches(lf) {
  if (!lf || typeof lf !== 'object') return '';
  return ['left', 'middle', 'right'].map((k) => String(lf[k] ?? '')).join('|');
}

/**
 * true, wenn `state` denselben Schlüssel wie `reference` trägt (z. B. den öffentlichen Demo-Schlüssel).
 * @param {Record<string, unknown>} state
 * @param {Record<string, unknown>} reference
 */
export function isSameMachineKey(state, reference) {
  if (!state || !reference) return false;
  for (const f of KEY_IDENTITY_FIELDS) {
    if (f === 'plugboard') {
      if (normPairs(state[f]) !== normPairs(reference[f])) return false;
      continue;
    }
    if (String(state[f] ?? '').toUpperCase() !== String(reference[f] ?? '').toUpperCase()) return false;
  }
  return normNotches(state.lueckenfueller) === normNotches(reference.lueckenfueller);
}

/**
 * Was die Einfach-Statuszeile zeigt.
 * @param {{ keySource: string, hasSheet: boolean, sheetIsModern: boolean, sheetMonthCurrent: boolean, isDemoKey: boolean }} s
 * @returns {'sheet' | 'sheetOtherMonth' | 'demo' | 'private'}
 *   sheet = eigene Tafel aktiv · sheetOtherMonth = Tafel aktiv, aber nicht für diesen Monat
 *   demo = öffentlicher Demo-Schlüssel · private = Hand-/Zufallsschlüssel nur in diesem Browser
 */
export function simpleKeyStatus({ keySource, hasSheet, sheetIsModern, sheetMonthCurrent, isDemoKey }) {
  if (keySource === 'codebook' && hasSheet && sheetIsModern) {
    return sheetMonthCurrent ? 'sheet' : 'sheetOtherMonth';
  }
  return isDemoKey ? 'demo' : 'private';
}

/** Fehlerschlüssel, die in Einfach einen Alltagstext bekommen. */
const SIMPLE_ERROR_KEYS = Object.freeze({
  'modern.decryptFailed': 'simple.error.decryptFailed',
  'modern.decryptIncomplete': 'simple.error.decryptIncomplete',
  'modern.tooShortForHeader': 'simple.error.decryptIncomplete',
  'modern.noCodebook': 'simple.error.noCodebook',
  'modern.ambiguousKey': 'simple.error.decryptFailed',
  'modern.macFailed': 'simple.error.decryptFailed',
  'modern.noKeyMatch': 'simple.error.decryptFailed',
  'modern.notV3': 'simple.error.notV3',
  'modern.replay': 'simple.error.replay',
});

/**
 * @param {string} key i18n-Schlüssel der Profi-Meldung
 * @param {'simple' | 'pro'} level
 */
export function errorKeyForLevel(key, level) {
  if (level !== UI_LEVEL.SIMPLE) return key;
  return SIMPLE_ERROR_KEYS[key] || key;
}
