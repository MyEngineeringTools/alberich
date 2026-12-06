/**
 * SPDX-FileCopyrightText: 2026 Christian Peter Kaiser
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Ansicht „Einfach | Profi“ für den Companion (wie Web Revision 69).
 * Reine Hilfsfunktionen ohne DOM — die Chiffre bleibt unberührt.
 */

import { COURIER_ON_KEY } from './courier-store.js';

export const UI_LEVEL = Object.freeze({ SIMPLE: 'simple', PRO: 'pro' });
export const UI_LEVEL_KEY = 'alberichCompanion.uiLevel';
const SHEET_KEY = 'alberichCompanion.v1';

/** Tafelwort der öffentlichen Demo-Tafel `shared/samples/demo-codebook-v3.json`. */
export const DEMO_TAFELWORT = 'CPTZ YYH';

/**
 * @param {unknown} raw
 * @returns {'simple' | 'pro' | null}
 */
export function parseUiLevel(raw) {
  if (raw === UI_LEVEL.SIMPLE || raw === UI_LEVEL.PRO) return raw;
  return null;
}

/**
 * Startebene (Entscheidung 6.12.2026, wie im Web):
 * gespeicherte Wahl gewinnt; sonst Erstinstallation → Einfach;
 * vorhandene Tafel oder Kurier ohne Wahl → Profi mit einmaligem Hinweis.
 * @param {{ storedLevel?: unknown, hasStoredSettings?: boolean }} input
 * @returns {{ level: 'simple' | 'pro', announce: boolean }}
 */
export function resolveInitialUiLevel({ storedLevel, hasStoredSettings } = {}) {
  const stored = parseUiLevel(storedLevel);
  if (stored) return { level: stored, announce: false };
  if (hasStoredSettings) return { level: UI_LEVEL.PRO, announce: true };
  return { level: UI_LEVEL.SIMPLE, announce: false };
}

async function readKey(storage, key) {
  const data = await storage.get(key);
  return data?.[key];
}

/**
 * Liest die Ebene und speichert die erste Entscheidung.
 * @param {{ get: Function, set: Function }} storage
 */
export async function loadUiLevel(storage) {
  const storedLevel = await readKey(storage, UI_LEVEL_KEY);
  const sheet = await readKey(storage, SHEET_KEY);
  const courierOn = (await readKey(storage, COURIER_ON_KEY)) === true;
  const hasStoredSettings = Boolean(sheet?.sheet || sheet?.timebook) || courierOn;
  const resolved = resolveInitialUiLevel({ storedLevel, hasStoredSettings });
  // Erste Entscheidung sofort festhalten: Wer als Erstnutzer in Einfach eine Tafel lädt,
  // bleibt in Einfach; der Update-Hinweis erscheint nur einmal.
  if (!parseUiLevel(storedLevel)) await saveUiLevel(storage, resolved.level);
  return resolved;
}

/**
 * @param {{ set: Function }} storage
 * @param {'simple' | 'pro'} level
 */
export async function saveUiLevel(storage, level) {
  const parsed = parseUiLevel(level) || UI_LEVEL.SIMPLE;
  await storage.set({ [UI_LEVEL_KEY]: parsed });
  return parsed;
}

/**
 * Was die Einfach-Statuszeile zeigt.
 * @param {object} st  keys.getStatusSummary()
 * @returns {'none' | 'demo' | 'otherMonth' | 'ok'}
 */
export function simpleSheetStatus(st) {
  if (!st?.loaded) return 'none';
  if (!st.hardened && st.tafelwort === DEMO_TAFELWORT) return 'demo';
  if (st.outOfMonth) return 'otherMonth';
  const y = Number(st.albYear);
  const m = Number(st.albMonth);
  if (Number.isInteger(y) && Number.isInteger(m)
    && (Number(st.year) !== y || Number(st.month) !== m)) {
    return 'otherMonth';
  }
  return 'ok';
}

/** Fehlerschlüssel, die in Einfach einen Alltagstext bekommen. */
const SIMPLE_ERROR_KEYS = Object.freeze({
  'modern.decryptFailed': 'simple.error.decryptFailed',
  'modern.decryptIncomplete': 'simple.error.decryptIncomplete',
  'modern.tooShortForHeader': 'simple.error.decryptIncomplete',
  'modern.noCodebook': 'simple.error.noCodebook',
  'modern.noKey': 'simple.error.noCodebook',
  'modern.ambiguousKey': 'simple.error.decryptFailed',
  'modern.macFailed': 'simple.error.decryptFailed',
  'modern.noKeyMatch': 'simple.error.decryptFailed',
  'modern.notV3': 'simple.error.notV3',
  'modern.replay': 'simple.error.replay',
  'modern.v3TooShort': 'simple.error.decryptIncomplete',
  'modern.base26InvalidLength': 'simple.error.decryptFailed',
  'modern.base26Range': 'simple.error.decryptFailed',
  'modern.base26Utf8': 'simple.error.decryptFailed',
  'modern.headerFailed': 'simple.error.decryptFailed',
  'modern.messageKeyInvalid': 'simple.error.decryptFailed',
  'limits.cipher': 'limits.plaintext',
  'timebook.err.outOfMonth': 'simple.error.otherMonth',
  'timebook.err.slotMissing': 'simple.error.otherMonth',
  'ui.encryptNeedsCompose': 'simple.encryptNeedsCompose',
});

/** Fehler beim Laden oder in der Tafel selbst: in Einfach ein Satz. */
const SIMPLE_SHEET_ERROR = /^(codebook\.err\.|timebook\.err\.|cbqr2\.err\.|modern\.(notches|endwalze|needPermutation|groundIncomplete))/;

/**
 * @param {string} key i18n-Schlüssel der Profi-Meldung
 * @param {'simple' | 'pro'} level
 */
export function errorKeyForLevel(key, level) {
  if (level !== UI_LEVEL.SIMPLE) return key;
  if (SIMPLE_ERROR_KEYS[key]) return SIMPLE_ERROR_KEYS[key];
  if (SIMPLE_SHEET_ERROR.test(String(key)) && key !== 'timebook.err.clockSelects') return 'simple.error.badSheet';
  return key;
}

/**
 * Monatsname für die Anzeige, z. B. „Dezember 2026“.
 * @param {number} year
 * @param {number} month 1–12
 * @param {'de' | 'en'} locale
 */
export function monthLabel(year, month, locale = 'de') {
  const y = Number(year);
  const m = Number(month);
  if (!Number.isInteger(y) || !Number.isInteger(m) || m < 1 || m > 12) return '';
  const tag = locale === 'en' ? 'en-GB' : 'de-DE';
  return new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString(tag, {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Wörter, die in der Ansicht Einfach nicht sichtbar sein sollen. */
export const SIMPLE_FORBIDDEN_TERMS = Object.freeze([
  'ALBV-Stempel', 'Base-26', 'HMAC', 'HKDF', 'Slot', 'Codebook', 'JSON', 'CBQR', 'Spruchschlüssel',
  'Kopfgruppe', 'Message-ID', 'Prüfgruppe', 'Endwalze', 'message key', 'header group', 'check group',
]);
