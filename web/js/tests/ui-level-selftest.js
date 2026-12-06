/**
 * SPDX-FileCopyrightText: 2026 Christian Peter Kaiser
 * SPDX-License-Identifier: AGPL-3.0-only
 * Selbsttest: Oberflächen-Ebene „Einfach | Profi“ (Revision 69).
 */
import assert from 'node:assert/strict';
import {
  UI_LEVEL,
  errorKeyForLevel,
  isSameMachineKey,
  parseUiLevel,
  resolveInitialUiLevel,
  simpleKeyStatus,
  uiLevelFromSearch,
} from '../ui-level.js';
import de from '../i18n/de.js';
import en from '../i18n/en.js';

// parse
assert.equal(parseUiLevel('simple'), 'simple');
assert.equal(parseUiLevel('pro'), 'pro');
assert.equal(parseUiLevel('Profi'), null);
assert.equal(parseUiLevel(undefined), null);

// URL
assert.equal(uiLevelFromSearch('?simple'), 'simple');
assert.equal(uiLevelFromSearch('?pro'), 'pro');
assert.equal(uiLevelFromSearch('?level=pro'), 'pro');
assert.equal(uiLevelFromSearch('?einfach'), 'simple');
assert.equal(uiLevelFromSearch('?codebook'), null);
assert.equal(uiLevelFromSearch(''), null);

// Startebene (Entscheidung 6.12.2026)
assert.deepEqual(resolveInitialUiLevel({ hasStoredSettings: false }), { level: 'simple', announce: false });
assert.deepEqual(resolveInitialUiLevel({ hasStoredSettings: true }), { level: 'pro', announce: true });
assert.deepEqual(resolveInitialUiLevel({ hasStoredSettings: true, storedLevel: 'simple' }), { level: 'simple', announce: false });
assert.deepEqual(resolveInitialUiLevel({ hasStoredSettings: true, storedLevel: 'pro' }), { level: 'pro', announce: false });
assert.deepEqual(resolveInitialUiLevel({ hasStoredSettings: true, storedLevel: 'pro', urlLevel: 'simple' }), { level: 'simple', announce: false });
assert.deepEqual(resolveInitialUiLevel({ hasStoredSettings: false, urlLevel: 'pro' }), { level: 'pro', announce: false });
assert.deepEqual(resolveInitialUiLevel({ hasStoredSettings: true, storedLevel: 'bogus' }), { level: 'pro', announce: true });

// Demo-Schlüssel erkennen
const demo = {
  reflectorId: 'C', rotorThin: 'Beta', rotorLeft: 'II', rotorMiddle: 'VI', rotorRight: 'VIII',
  ringCode: 'EPEL', keyCode: 'CDSZ', plugboard: 'AE BF CM DQ HU JN LX PR SZ VW',
  endwalzeWiring: 'QWERTYUIOPASDFGHJKLZXCVBNM',
  lueckenfueller: { left: 'AFLRX', middle: 'BEIMQUY', right: 'CDHKNPSVZ' },
};
assert.equal(isSameMachineKey({ ...demo }, demo), true);
assert.equal(isSameMachineKey({ ...demo, plugboard: 'VW SZ PR XL NJ UH QD MC FB EA' }, demo), true, 'Steckerpaare ungeordnet');
assert.equal(isSameMachineKey({ ...demo, keyCode: 'CDSA' }, demo), false);
assert.equal(isSameMachineKey({ ...demo, plugboard: 'AE BF CM' }, demo), false);
assert.equal(isSameMachineKey({ ...demo, lueckenfueller: { left: 'AFLRX', middle: 'BEIMQUY', right: 'CDHKNPSV' } }, demo), false);
assert.equal(isSameMachineKey({ ...demo, endwalzeWiring: 'ZWERTYUIOPASDFGHJKLQXCVBNM' }, demo), false);
assert.equal(isSameMachineKey(null, demo), false);

// Statuszeile
const base = { keySource: 'codebook', hasSheet: true, sheetIsModern: true, sheetMonthCurrent: true, isDemoKey: false };
assert.equal(simpleKeyStatus(base), 'sheet');
assert.equal(simpleKeyStatus({ ...base, sheetMonthCurrent: false }), 'sheetOtherMonth');
assert.equal(simpleKeyStatus({ ...base, keySource: 'manual', isDemoKey: true }), 'demo');
assert.equal(simpleKeyStatus({ ...base, keySource: 'manual' }), 'private');
assert.equal(simpleKeyStatus({ ...base, hasSheet: false, isDemoKey: true }), 'demo');
assert.equal(simpleKeyStatus({ ...base, sheetIsModern: false }), 'private');

// Fehlermeldungen
assert.equal(errorKeyForLevel('modern.decryptFailed', 'simple'), 'simple.error.decryptFailed');
assert.equal(errorKeyForLevel('modern.macFailed', 'simple'), 'simple.error.decryptFailed');
assert.equal(errorKeyForLevel('modern.decryptFailed', 'pro'), 'modern.decryptFailed');
assert.equal(errorKeyForLevel('modern.securityStateFailed', 'simple'), 'modern.securityStateFailed');
for (const k of ['modern.decryptFailed', 'modern.decryptIncomplete', 'modern.tooShortForHeader', 'modern.noCodebook',
  'modern.ambiguousKey', 'modern.macFailed', 'modern.noKeyMatch', 'modern.notV3', 'modern.replay']) {
  const mapped = errorKeyForLevel(k, UI_LEVEL.SIMPLE);
  assert.ok(de.default?.[mapped] ?? de[mapped], `DE fehlt ${mapped}`);
  assert.ok(en.default?.[mapped] ?? en[mapped], `EN fehlt ${mapped}`);
}

// Einfach-Texte ohne Enigma-Fachbegriffe (Abnahme 7)
const banned = /Walze|Spruchschl|Kopfgruppe|Prüfgruppe|Endwalze|Base-26|Kurier|Netz\b|Netze\b/;
const bannedEn = /rotor|message key|header group|check group|reflector|Base-26|courier|network\b/i;
const allowedCourier = new Set(['simple.guide.pro', 'level.title', 'level.toastSimpleChanged']);
for (const [k, v] of Object.entries(de)) {
  if (!k.startsWith('simple.') || allowedCourier.has(k)) continue;
  assert.ok(!banned.test(v.replace(/\{[a-zA-Z]+\}/g, '')), `DE Fachbegriff in ${k}: ${v}`);
}
for (const [k, v] of Object.entries(en)) {
  if (!k.startsWith('simple.') || allowedCourier.has(k)) continue;
  assert.ok(!bannedEn.test(v.replace(/\{[a-zA-Z]+\}/g, '')), `EN technical term in ${k}: ${v}`);
}

console.log('ui-level selftest OK');
