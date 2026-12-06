/**
 * SPDX-FileCopyrightText: 2026 Christian Peter Kaiser
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Selbsttest Ansicht Einfach | Profi (Browser Companion 1.0.26).
 * Aufruf: node shared/tests/ui-level-selftest.mjs   (shared/tests/ kommt nicht ins ZIP)
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const TB = new URL('../../', import.meta.url); // alberich-browser/
const L = await import(new URL('shared/ui-level.js', TB));
const { STRINGS } = await import(new URL('shared/i18n.js', TB));
const { createKeyManager, createMemoryStorage } = await import(new URL('shared/key-manager.js', TB));

// Startebene
assert.deepEqual(L.resolveInitialUiLevel({}), { level: 'simple', announce: false });
assert.deepEqual(L.resolveInitialUiLevel({ hasStoredSettings: true }), { level: 'pro', announce: true });
assert.deepEqual(L.resolveInitialUiLevel({ storedLevel: 'simple', hasStoredSettings: true }), { level: 'simple', announce: false });
assert.deepEqual(L.resolveInitialUiLevel({ storedLevel: 'quatsch' }), { level: 'simple', announce: false });

// loadUiLevel: Erstinstallation, Update mit Tafel, Update mit Kurier, Hinweis nur einmal
{
  const s = createMemoryStorage();
  assert.deepEqual(await L.loadUiLevel(s), { level: 'simple', announce: false });
  // Erstnutzer lädt danach eine Tafel: bleibt in Einfach, kein Update-Hinweis
  await s.set({ 'alberichCompanion.v1': { sheet: { days: [] }, timebook: null } });
  assert.deepEqual(await L.loadUiLevel(s), { level: 'simple', announce: false });
}
{
  const s = createMemoryStorage({ 'alberichCompanion.v1': { sheet: { days: [] }, timebook: null } });
  assert.deepEqual(await L.loadUiLevel(s), { level: 'pro', announce: true });
  assert.deepEqual(await L.loadUiLevel(s), { level: 'pro', announce: false });
}
{
  const s = createMemoryStorage({ 'alberichCompanion.courierOn': true });
  assert.equal((await L.loadUiLevel(s)).level, 'pro');
}
{
  const s = createMemoryStorage({ 'alberichCompanion.locale': 'en' });
  assert.equal((await L.loadUiLevel(s)).level, 'simple', 'nur Sprache gewählt = Erstnutzer');
}

// Demo-Tafel wird erkannt
{
  const demo = readFileSync(fileURLToPath(new URL('shared/samples/demo-codebook-v3.json', TB)), 'utf8');
  const keys = createKeyManager(createMemoryStorage());
  assert.equal((await keys.importSheet(demo)).ok, true);
  const st = keys.getStatusSummary();
  assert.equal(st.tafelwort, L.DEMO_TAFELWORT);
  assert.equal(L.simpleSheetStatus(st), 'demo');
}
assert.equal(L.simpleSheetStatus({ loaded: false }), 'none');
assert.equal(L.simpleSheetStatus({ loaded: true, hardened: true, year: 2026, month: 12, albYear: 2026, albMonth: 12 }), 'ok');
assert.equal(L.simpleSheetStatus({ loaded: true, hardened: true, outOfMonth: true }), 'otherMonth');
assert.equal(L.simpleSheetStatus({ loaded: true, tafelwort: 'ABCD EFG', year: 2026, month: 11, albYear: 2026, albMonth: 12 }), 'otherMonth');

// Fehlertexte
assert.equal(L.errorKeyForLevel('modern.noKeyMatch', 'simple'), 'simple.error.decryptFailed');
assert.equal(L.errorKeyForLevel('modern.noKeyMatch', 'pro'), 'modern.noKeyMatch');
assert.equal(L.errorKeyForLevel('ui.noSource', 'simple'), 'ui.noSource');

// Prüfwort gehärteter Tafeln wie im Web
{
  const { shortFingerprint } = await import(new URL('shared/timebook/timebook-ops.js', TB));
  assert.equal(shortFingerprint('c149d1b3d508aa77ff00'), 'C149-D1B3-D508');
}

// Einfach: Tafel-Fehler ein Satz, abgeschnittener Text, Profi unverändert
assert.equal(L.errorKeyForLevel('timebook.err.month', 'simple'), 'simple.error.badSheet');
assert.equal(L.errorKeyForLevel('cbqr2.err.magic', 'simple'), 'simple.error.badSheet');
assert.equal(L.errorKeyForLevel('modern.notchesMissing', 'simple'), 'simple.error.badSheet');
assert.equal(L.errorKeyForLevel('modern.v3TooShort', 'simple'), 'simple.error.decryptIncomplete');
assert.equal(L.errorKeyForLevel('timebook.err.month', 'pro'), 'timebook.err.month');

// Monatsname
assert.equal(L.monthLabel(2026, 12, 'de'), 'Dezember 2026');
assert.equal(L.monthLabel(2026, 12, 'en'), 'December 2026');

// i18n: DE/EN gleich, alle Ziel-Schlüssel vorhanden, keine Fachbegriffe in Einfach-Texten
const de = Object.keys(STRINGS.de);
const en = Object.keys(STRINGS.en);
assert.deepEqual([...de].sort(), [...en].sort(), 'DE/EN-Schlüssel gleich');
for (const k of ['simple.error.decryptFailed', 'simple.error.decryptIncomplete', 'simple.error.notV3',
  'simple.error.replay', 'simple.error.noCodebook', 'simple.error.otherMonth',
  'limits.plaintext', 'limits.base26', 'simple.error.badSheet', 'timebook.err.month', 'menu.failed', 'menu.clipFailed']) {
  assert.ok(STRINGS.de[k] && STRINGS.en[k], `fehlt: ${k}`);
}
const simpleKeys = de.filter((k) => /^(simple\.|menu\.|level\.|ui\.help|ui\.footerSimple|import\.readFailed)/.test(k));
for (const lang of ['de', 'en']) {
  for (const k of simpleKeys) {
    const text = STRINGS[lang][k].replace(/\{[a-z]+\}/gi, '');
    for (const term of L.SIMPLE_FORBIDDEN_TERMS) {
      assert.ok(!text.toLowerCase().includes(term.toLowerCase()), `${lang} ${k}: „${term}“`);
    }
  }
}

// Jeder Text-Schlüssel aus HTML (data-i18n*) und JS (t('…'), tl('…','…')) muss in DE und EN existieren
{
  const { readdirSync, statSync } = await import('node:fs');
  const { join } = await import('node:path');
  const root = fileURLToPath(TB);
  const files = [];
  (function walk(d) {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) { if (!['vendor', 'tests', 'dist', 'Edge'].includes(f)) walk(p); } else if (/\.(html|js)$/.test(f)) files.push(p);
    }
  })(root);
  const missing = [];
  for (const p of files) {
    const src = readFileSync(p, 'utf8');
    const keys = [...src.matchAll(/data-i18n(?:-[a-z]+)?="([^"]+)"/g)].map((m) => m[1])
      .concat([...src.matchAll(/\bt\(\s*'([a-zA-Z][\w.]+)'/g)].map((m) => m[1]))
      .concat([...src.matchAll(/\btl\(\s*'([\w.]+)',\s*'([\w.]+)'/g)].flatMap((m) => [m[1], m[2]]))
      .concat([...src.matchAll(/\b(?:(?:msgKey|error):\s*|fail\()'([a-zA-Z]\w*\.[\w.]+)'/g)].map((m) => m[1]));
    for (const k of keys) for (const l of ['de', 'en']) if (!(k in STRINGS[l])) missing.push(`${l} ${k} (${p.slice(root.length)})`);
  }
  assert.deepEqual(missing, [], `fehlende Texte: ${missing.join(', ')}`);
}

console.log(`ui-level-selftest ok (${simpleKeys.length} Einfach-Texte je Sprache geprüft)`);
