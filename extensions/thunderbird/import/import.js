/**
 * SPDX-FileCopyrightText: 2026 Christian Peter Kaiser
 * SPDX-License-Identifier: AGPL-3.0-only
 * Eigenes Fenster für Codebook-Import.
 * Warum: Das Compose/Action-Popup schließt beim nativen Dateidialog —
 * die change-Events und storage.set laufen dann nicht zu Ende.
 */
/**
 * Eigenes Fenster für Codebook-Import.
 * Warum: Das Compose/Action-Popup schließt beim nativen Dateidialog —
 * die change-Events und storage.set laufen dann nicht zu Ende.
 */

import {
  createBrowserStorage,
  createKeyManager,
} from '../shared/key-manager.js';
import {
  getLocale,
  loadLocale,
  t,
} from '../shared/i18n.js';
import { loadCourierOn } from '../shared/courier-store.js';
import {
  UI_LEVEL,
  errorKeyForLevel,
  UI_LEVEL_KEY,
  loadUiLevel,
  monthLabel,
  parseUiLevel,
  simpleSheetStatus,
} from '../shared/ui-level.js';

const storage = createBrowserStorage();
const keys = createKeyManager(storage);

const els = {
  fileInput: document.getElementById('fileInput'),
  fileInputAlb3cb2: document.getElementById('fileInputAlb3cb2'),
  fileName: document.getElementById('fileName'),
  pasteArea: document.getElementById('pasteArea'),
  btnImportPaste: document.getElementById('btnImportPaste'),
  btnClose: document.getElementById('btnClose'),
  hint: document.getElementById('hint'),
  toast: document.getElementById('toast'),
  fileInputSimple: document.getElementById('fileInputSimple'),
  currentSheet: document.getElementById('currentSheet'),
  currentTitle: document.getElementById('currentTitle'),
  currentCheck: document.getElementById('currentCheck'),
  btnClearSimple: document.getElementById('btnClearSimple'),
  btnDone: document.getElementById('btnDone'),
};

/** @type {'simple'|'pro'} */
let uiLevel = UI_LEVEL.SIMPLE;

function applyLevel() {
  document.body.dataset.level = uiLevel;
  document.title = t(uiLevel === UI_LEVEL.SIMPLE ? 'import.simple.title' : 'import.title');
}

function closeSoon() {
  setTimeout(() => {
    try {
      window.close();
    } catch {
      /* manuell schließen */
    }
  }, 900);
}

/** Einfach: geladene Tafel mit Monat und Prüfwort zeigen (zum Vergleichen mit dem Partner). */
function renderCurrentSheet() {
  if (!els.currentSheet) return;
  const st = keys.getStatusSummary();
  const status = simpleSheetStatus(st);
  if (!st.loaded) {
    els.currentSheet.hidden = true;
    return;
  }
  els.currentSheet.hidden = false;
  els.currentSheet.classList.toggle('demo', status === 'demo');
  els.currentTitle.textContent = status === 'demo'
    ? t('simple.status.demo')
    : t('import.simple.current', { month: monthLabel(st.year, st.month, getLocale()) });
  const word = status === 'demo' ? '' : (st.hardened ? st.fingerprintShort : st.tafelwort) || '';
  els.currentCheck.textContent = word ? t('simple.checkWord', { word }) : '';
  els.currentCheck.hidden = !word;
}

function showHint(msg) {
  els.hint.hidden = !msg;
  els.hint.textContent = msg || '';
  if (msg) els.toast.hidden = true;
}

function showToast(msg) {
  els.toast.hidden = !msg;
  els.toast.textContent = msg || '';
  if (msg) els.hint.hidden = true;
}

function applyI18n() {
  document.documentElement.lang = getLocale();
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.placeholder = t(key);
  });
  document.title = t('import.title');
}

/**
 * @param {File} file
 * @returns {Promise<string>}
 */
function readFileAsText(file) {
  if (typeof file.text === 'function') {
    return file.text();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error || new Error('read'));
    reader.readAsText(file, 'UTF-8');
  });
}

/**
 * @param {string} raw
 */
async function importRaw(raw) {
  showHint('');
  if (await loadCourierOn(storage)) {
    showHint(t('toast.courierNoKeys'));
    return false;
  }
  const text = String(raw ?? '').trim();
  if (!text) {
    showHint(t('emptyInput'));
    return false;
  }
  const result = await keys.importSheet(text);
  if (!result.ok) {
    showHint(t(errorKeyForLevel(result.error, uiLevel)));
    return false;
  }
  showToast(t('import.success'));
  closeSoon();
  return true;
}

async function init() {
  await loadLocale(storage);
  uiLevel = (await loadUiLevel(storage)).level;
  await keys.load();
  applyI18n();
  applyLevel();
  renderCurrentSheet();

  const api = globalThis.browser ?? globalThis.chrome;
  api?.storage?.onChanged?.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes[UI_LEVEL_KEY]) {
      uiLevel = parseUiLevel(changes[UI_LEVEL_KEY].newValue) || UI_LEVEL.SIMPLE;
      applyLevel();
    }
    if (changes['alberichCompanion.v1']) {
      keys.load().then(() => renderCurrentSheet());
    }
  });

  // Einfach: ein Knopf für beide Arten; die Art wird am Inhalt erkannt.
  // Das Fenster bleibt offen, damit Monat und Prüfwort verglichen werden können.
  els.fileInputSimple?.addEventListener('change', async () => {
    const file = els.fileInputSimple.files?.[0];
    if (!file) return;
    showHint('');
    if (await loadCourierOn(storage)) {
      els.fileInputSimple.value = '';
      showHint(t('toast.courierNoKeys'));
      return;
    }
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      els.fileInputSimple.value = '';
      const result = await keys.importFile(bytes);
      if (!result.ok) {
        showHint(t(errorKeyForLevel(result.error, uiLevel)));
        return;
      }
      renderCurrentSheet();
      showToast(t('import.simple.success'));
    } catch (err) {
      els.fileInputSimple.value = '';
      console.error('Alberich import failed', err);
      showHint(t('import.readFailed'));
    }
  });

  els.btnClearSimple?.addEventListener('click', async () => {
    await keys.clearSheet();
    renderCurrentSheet();
    showToast(t('import.simple.cleared'));
  });

  els.btnDone?.addEventListener('click', () => {
    try {
      window.close();
    } catch {
      /* ignore */
    }
  });

  els.fileInput.addEventListener('change', async () => {
    const file = els.fileInput.files?.[0];
    // Wert erst NACH dem Lesen leeren — sonst kann der File-Handle weg sein
    if (!file) return;

    els.fileName.hidden = false;
    els.fileName.textContent = file.name;
    showHint('');

    try {
      const text = await readFileAsText(file);
      els.fileInput.value = '';
      await importRaw(text);
    } catch (err) {
      els.fileInput.value = '';
      console.error('Alberich import read failed', err);
      showHint(t('import.readFailed'));
    }
  });

  els.fileInputAlb3cb2?.addEventListener('change', async () => {
    const file = els.fileInputAlb3cb2.files?.[0];
    if (!file) return;
    els.fileName.hidden = false;
    els.fileName.textContent = file.name;
    showHint('');
    if (await loadCourierOn(storage)) {
      els.fileInputAlb3cb2.value = '';
      showHint(t('toast.courierNoKeys'));
      return;
    }
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      els.fileInputAlb3cb2.value = '';
      const result = await keys.importTimebookBytes(buf);
      if (!result.ok) {
        showHint(t(errorKeyForLevel(result.error, uiLevel)));
        return;
      }
      showToast(t('import.success'));
      closeSoon();
    } catch (err) {
      els.fileInputAlb3cb2.value = '';
      console.error('Alberich alb3cb2 import failed', err);
      showHint(t('import.readFailed'));
    }
  });

  els.btnImportPaste.addEventListener('click', async () => {
    await importRaw(els.pasteArea.value);
  });

  els.btnClose.addEventListener('click', () => {
    try {
      window.close();
    } catch {
      /* ignore */
    }
  });
}

init();
