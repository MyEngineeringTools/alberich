/**
 * SPDX-FileCopyrightText: 2026 Christian Peter Kaiser
 * SPDX-License-Identifier: AGPL-3.0-only
 * Alberich Mail Companion – einfache UI
 *
 * Verschlüsseln: Schreiben-Fenster → Crypto → zurück
 * Entschlüsseln:
 *   - Schreiben-Fenster → zurück, oder
 *   - gelesene Mail (read-only) → Klartext-Tab
 */

import {
  createBrowserStorage,
  createKeyManager,
} from '../shared/key-manager.js';
import { decryptModern, encryptModern } from '../shared/modern-ops.js';
import { ReplayCache } from '../shared/crypto/modern-v3.js';
import {
  decryptTimebookOnce,
  encryptTimebookOnce,
} from '../shared/timebook/timebook-ops.js';
import {
  getLocale,
  loadLocale,
  saveLocale,
  t,
} from '../shared/i18n.js';
import {
  findComposeTab,
  readComposeBody,
  writeComposeBody,
} from './compose-io.js';
import {
  findDisplayedMessage,
  openDecryptResultTab,
  readDisplayedMessageBody,
} from './mail-io.js';
import {
  MAX_CIPHER_LETTERS,
  cipherLettersFromField,
  courierFit,
  formatGroupedOutput,
  lettersFromInput,
} from '../shared/courier-qr.js';
import {
  dismissMonthMismatch,
  renderSheetChrome,
} from '../shared/sheet-status-ui.js';
import {
  loadCourierDraft,
  loadCourierOn,
  saveCourierDraft,
  saveCourierIntent,
  saveCourierOn,
} from '../shared/courier-store.js';
import {
  UI_LEVEL,
  UI_LEVEL_KEY,
  errorKeyForLevel,
  loadUiLevel,
  monthLabel,
  parseUiLevel,
  saveUiLevel,
  simpleSheetStatus,
} from '../shared/ui-level.js';
import { getAlberichDateTime } from '../shared/timebook/alberich-key-time.js';

const api = globalThis.browser ?? globalThis.chrome;
const storage = createBrowserStorage();
const keys = createKeyManager(storage);

const els = {
  keyStatus: document.getElementById('keyStatus'),
  tafelwortLine: document.getElementById('tafelwortLine'),
  hardenedLive: document.getElementById('hardenedLive'),
  monthBanner: document.getElementById('monthBanner'),
  monthBannerText: document.getElementById('monthBannerText'),
  btnMonthBannerKeep: document.getElementById('btnMonthBannerKeep'),
  daySelect: document.getElementById('daySelect'),
  btnLoadSheet: document.getElementById('btnLoadSheet'),
  btnClearSheet: document.getElementById('btnClearSheet'),
  btnInfo: document.getElementById('btnInfo'),
  infoPanel: document.getElementById('infoPanel'),
  btnLoadDemo: document.getElementById('btnLoadDemo'),
  btnLangDe: document.getElementById('btnLangDe'),
  btnLangEn: document.getElementById('btnLangEn'),
  composeStatus: document.getElementById('composeStatus'),
  btnEncrypt: document.getElementById('btnEncrypt'),
  btnDecrypt: document.getElementById('btnDecrypt'),
  lastOp: document.getElementById('lastOp'),
  sessionKey: document.getElementById('sessionKey'),
  sessionHeader: document.getElementById('sessionHeader'),
  sessionStamp: document.getElementById('sessionStamp'),
  sessionMid: document.getElementById('sessionMid'),
  sessionPruef: document.getElementById('sessionPruef'),
  hint: document.getElementById('hint'),
  replayInfo: document.getElementById('replayInfo'),
  toast: document.getElementById('toast'),
  tagline: document.getElementById('tagline'),
  footerText: document.getElementById('footerText'),
  btnCourierOff: document.getElementById('btnCourierOff'),
  btnCourierOn: document.getElementById('btnCourierOn'),
  courierHint: document.getElementById('courierHint'),
  machineWorkspace: document.getElementById('machineWorkspace'),
  courierBridge: document.getElementById('courierBridge'),
  courierSheetWarn: document.getElementById('courierSheetWarn'),
  btnCourierClearSheet: document.getElementById('btnCourierClearSheet'),
  courierSourceStatus: document.getElementById('courierSourceStatus'),
  courierLengthWarn: document.getElementById('courierLengthWarn'),
  courierLetters: document.getElementById('courierLetters'),
  courierLetterCount: document.getElementById('courierLetterCount'),
  btnCourierFromMail: document.getElementById('btnCourierFromMail'),
  btnCourierToMail: document.getElementById('btnCourierToMail'),
  btnCourierScan: document.getElementById('btnCourierScan'),
  btnCourierPickImage: document.getElementById('btnCourierPickImage'),
  btnCourierOpenQr: document.getElementById('btnCourierOpenQr'),
  courierHintMsg: document.getElementById('courierHintMsg'),
  courierToast: document.getElementById('courierToast'),
  courierConfirm: document.getElementById('courierConfirm'),
  courierConfirmText: document.getElementById('courierConfirmText'),
  btnCourierConfirmYes: document.getElementById('btnCourierConfirmYes'),
  btnCourierConfirmNo: document.getElementById('btnCourierConfirmNo'),
  btnUiLevel: document.getElementById('btnUiLevel'),
  levelAnnounce: document.getElementById('levelAnnounce'),
  simpleStatus: document.getElementById('simpleStatus'),
  simpleStatusTitle: document.getElementById('simpleStatusTitle'),
  simpleStatusDetail: document.getElementById('simpleStatusDetail'),
  simpleCheck: document.getElementById('simpleCheck'),
  simpleCheckWord: document.getElementById('simpleCheckWord'),
  btnSimpleSheet: document.getElementById('btnSimpleSheet'),
  simpleWhere: document.getElementById('simpleWhere'),
  linkManual: document.getElementById('linkManual'),
};

/** @type {boolean} */
let hasCompose = false;
/** @type {boolean} */
let hasMessage = false;
/** @type {boolean} */
let courierOn = false;
/** @type {string} */
let courierLetters = '';
/** @type {boolean|null} */
let pendingCourier = null;
/** @type {'simple'|'pro'} */
let uiLevel = UI_LEVEL.SIMPLE;

function isSimple() {
  return uiLevel === UI_LEVEL.SIMPLE;
}

/** Text je Ebene: in Einfach der Alltagstext, sonst der bisherige. */
function tl(simpleKey, proKey, vars) {
  return t(isSimple() ? simpleKey : proKey, vars);
}

function applyLevelUi() {
  document.body.dataset.level = uiLevel;
  if (els.btnUiLevel) {
    els.btnUiLevel.setAttribute('aria-checked', isSimple() ? 'false' : 'true');
  }
  els.btnEncrypt.textContent = tl('simple.encrypt', 'ui.encrypt');
  els.btnDecrypt.textContent = tl('simple.decrypt', 'ui.decrypt');
  if (els.footerText && !courierOn) {
    els.footerText.textContent = tl('ui.footerSimple', 'ui.footer');
  }
  if (els.linkManual) {
    els.linkManual.href = getLocale() === 'en'
      ? 'https://alberich.pro/manual/en/#step-by-step'
      : 'https://alberich.pro/manual/de/#schritte';
  }
}

/**
 * Einfach: kein Kurier; Tagesschlüssel folgt dem heutigen Tag (Alberich-Schlüsselzeit).
 */
async function enforceSimpleState() {
  if (!isSimple()) return;
  if (courierOn) {
    courierOn = false;
    hideCourierConfirm();
    await saveCourierOn(storage, false);
    applyCourierUi();
  }
  const state = keys.getState();
  if (state.sheet && !state.timebook) {
    const alb = getAlberichDateTime(Date.now());
    if (Number(state.sheet.year) === alb.year
      && Number(state.sheet.month) === alb.month
      && state.selectedDay !== alb.day) {
      await keys.setDay(alb.day);
    }
  }
}

async function setUiLevel(level) {
  const next = parseUiLevel(level) || UI_LEVEL.SIMPLE;
  if (next === uiLevel) return;
  uiLevel = await saveUiLevel(storage, next);
  if (els.levelAnnounce) els.levelAnnounce.hidden = true;
  await enforceSimpleState();
  applyLevelUi();
  refreshStatus();
  await refreshContext();
  showToast(t(isSimple() ? 'level.nowSimple' : 'level.nowPro'));
}

function renderSimpleStatus(st) {
  if (!els.simpleStatus) return;
  const status = simpleSheetStatus(st);
  const locale = getLocale();
  els.simpleStatus.dataset.status = status;
  const month = st.loaded ? monthLabel(st.year, st.month, locale) : '';
  let title = '';
  let detail = '';
  if (status === 'none') {
    title = t('simple.status.none');
    detail = t('simple.status.noneDetail');
  } else if (status === 'demo') {
    title = t('simple.status.demo');
    detail = t('simple.status.demoDetail');
  } else if (status === 'otherMonth') {
    title = t('simple.status.otherMonth', { month });
    detail = t('simple.status.otherMonthDetail', {
      today: monthLabel(st.albYear, st.albMonth, locale),
    });
  } else {
    title = t('simple.status.ok', { month });
    detail = st.hardened
      ? t('simple.status.okHardened', { remain: st.remain || '' })
      : t('simple.status.okDaily', { day: st.day ?? '' });
  }
  els.simpleStatusTitle.textContent = title;
  els.simpleStatusDetail.textContent = detail;
  const word = st.loaded && status !== 'demo'
    ? (st.hardened ? st.fingerprintShort : st.tafelwort) || ''
    : '';
  els.simpleCheck.hidden = !word;
  els.simpleCheckWord.textContent = word ? t('simple.checkWord', { word }) : '';
  els.btnSimpleSheet.textContent = status === 'ok'
    ? t('simple.btnSheet')
    : t('simple.btnLoad');
  els.btnSimpleSheet.classList.toggle('btn-primary', status !== 'ok');
  els.btnSimpleSheet.classList.toggle('btn-secondary', status === 'ok');
}

function hintTargets() {
  return [els.hint, els.courierHintMsg].filter(Boolean);
}

function toastTargets() {
  return [els.toast, els.courierToast].filter(Boolean);
}

/**
 * Replay wie Web 70: eine in dieser Sitzung schon entschlüsselte Nachricht
 * ist kein Fehler, sondern ein Hinweis; der Klartext wird angezeigt.
 */
function showReplayInfo(on) {
  if (!els.replayInfo) return;
  els.replayInfo.hidden = !on;
  els.replayInfo.textContent = on ? t(errorKeyForLevel('modern.replay', uiLevel)) : '';
}

/**
 * Das Popup lebt nur kurz; die Liste bereits entschlüsselter Nachrichten
 * hält das Hintergrundskript im Speicher, solange Thunderbird läuft.
 */
async function loadReplayCache() {
  const cache = new ReplayCache(512);
  try {
    const res = await api.runtime.sendMessage({ type: 'replayKeysGet' });
    for (const k of Array.isArray(res?.keys) ? res.keys : []) {
      if (typeof k !== 'string' || cache.set.has(k)) continue;
      cache.set.add(k);
      cache.order.push(k);
    }
  } catch {
    /* ohne Hintergrund: Hinweis nur innerhalb dieses Popups */
  }
  return cache;
}

async function saveReplayCache(cache) {
  try {
    await api.runtime.sendMessage({ type: 'replayKeysPut', keys: cache.order.slice() });
  } catch {
    /* nicht kritisch */
  }
}

function showHint(msg) {
  for (const el of hintTargets()) {
    el.hidden = !msg;
    el.textContent = msg || '';
  }
}

function showToast(msg) {
  for (const el of toastTargets()) {
    el.hidden = !msg;
    el.textContent = msg || '';
  }
  if (msg) {
    setTimeout(() => {
      for (const el of toastTargets()) {
        if (el.textContent === msg) el.hidden = true;
      }
    }, 2800);
  }
}

function hasSheet() {
  return !!keys.getStatusSummary().loaded;
}

function applyCourierUi() {
  const on = courierOn;
  if (els.machineWorkspace) els.machineWorkspace.hidden = on;
  if (els.courierBridge) els.courierBridge.hidden = !on;
  els.btnCourierOff?.classList.toggle('active', !on);
  els.btnCourierOn?.classList.toggle('active', on);
  if (els.courierHint) els.courierHint.hidden = !on;
  if (els.tagline) els.tagline.textContent = t(on ? 'ui.taglineCourier' : 'ui.tagline');
  if (els.footerText) {
    els.footerText.textContent = t(on ? 'ui.footerCourier' : isSimple() ? 'ui.footerSimple' : 'ui.footer');
  }
  refreshCourierBridge();
}

function refreshCourierBridge() {
  const sheet = hasSheet();
  if (els.courierSheetWarn) els.courierSheetWarn.hidden = !sheet;
  if (els.btnCourierClearSheet) els.btnCourierClearSheet.hidden = !sheet;
  const grouped = formatGroupedOutput(courierLetters);
  if (els.courierLetters && els.courierLetters !== document.activeElement) {
    els.courierLetters.value = grouped;
  }
  const n = cipherLettersFromField(courierLetters);
  if (els.courierLetterCount) {
    els.courierLetterCount.textContent = t('courier.letterCount', {
      count: n,
      max: MAX_CIPHER_LETTERS,
    });
  }
  if (els.courierLengthWarn) {
    const fit = courierFit(n);
    if (!n || fit === 'ok') {
      els.courierLengthWarn.hidden = true;
      els.courierLengthWarn.textContent = '';
    } else {
      els.courierLengthWarn.hidden = false;
      els.courierLengthWarn.classList.toggle('over', fit === 'over');
      els.courierLengthWarn.textContent = t(
        fit === 'over' ? 'courier.warnOver' : 'courier.warnApproaching',
        { count: n, max: MAX_CIPHER_LETTERS },
      );
    }
  }
  if (els.courierSourceStatus) {
    els.courierSourceStatus.textContent = els.composeStatus?.textContent || '';
    els.courierSourceStatus.className = els.composeStatus?.className || 'compose-status empty';
  }
  if (els.btnCourierToMail) els.btnCourierToMail.disabled = !(hasCompose && n);
  if (els.btnCourierFromMail) els.btnCourierFromMail.disabled = !(hasCompose || hasMessage);
}

function setCourierLetters(raw, persist = true) {
  courierLetters = formatGroupedOutput(lettersFromInput(raw));
  refreshCourierBridge();
  if (persist) void saveCourierDraft(storage, courierLetters);
}

function hideCourierConfirm() {
  pendingCourier = null;
  if (els.courierConfirm) els.courierConfirm.hidden = true;
}

function askCourierConfirm(on) {
  pendingCourier = on;
  let msg = t(on ? 'courier.confirmOn' : 'courier.confirmOff');
  if (on && hasSheet()) msg += `\n\n${t('courier.confirmOnSheet')}`;
  if (els.courierConfirmText) els.courierConfirmText.textContent = msg;
  if (els.courierConfirm) els.courierConfirm.hidden = false;
}

async function setCourier(on) {
  if (Boolean(courierOn) === Boolean(on)) {
    hideCourierConfirm();
    return;
  }
  // Kein window.confirm: der native Dialog klaut den Fokus und
  // Thunderbird schließt das Action-Popup, bevor gespeichert wird.
  askCourierConfirm(on);
}

async function commitCourier() {
  if (pendingCourier == null) return;
  const on = pendingCourier;
  hideCourierConfirm();
  courierOn = on;
  await saveCourierOn(storage, on);
  if (on) setCourierLetters(await loadCourierDraft(storage), false);
  applyCourierUi();
  showToast(t(on ? 'toast.courierOn' : 'toast.courierOff'));
}

/**
 * @param {'show'|'scan'|'pick'} [intent]
 */
async function openCourierWindow(intent = 'show') {
  showHint('');
  try {
    await saveCourierDraft(storage, courierLetters);
    await saveCourierIntent(storage, intent);
    await api.runtime.sendMessage({ type: 'openCourier' });
  } catch {
    showHint(t('courier.windowOpenFailed'));
  }
}

async function courierFromMail() {
  showHint('');
  const compose = await readComposeBody();
  if (compose.ok && String(compose.text || '').trim()) {
    setCourierLetters(compose.text);
    showToast(t('courier.fromComposeDone'));
    return;
  }
  const mail = await readDisplayedMessageBody();
  if (!mail.ok) {
    showHint(t(mail.error || 'ui.noSource'));
    await refreshContext();
    return;
  }
  setCourierLetters(mail.text);
  showToast(t('courier.fromComposeDone'));
}

async function courierToMail() {
  showHint('');
  if (!courierLetters) {
    showHint(t('emptyInput'));
    return;
  }
  if (!(await writeBackCompose(courierLetters))) return;
  showToast(t('courier.toComposeDone'));
}

function errorText(result) {
  if (!result?.error) return t('modern.configureFailed');
  if (result.error === 'modern.needMinPlugs') {
    return t(result.error, { count: result.plugCount ?? 0 });
  }
  return t(errorKeyForLevel(result.error, uiLevel));
}

function applyStaticI18n() {
  document.documentElement.lang = getLocale();
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const key = el.getAttribute('data-i18n-title');
    if (key) el.title = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.placeholder = t(key);
  });
  els.btnLangDe.classList.toggle('active', getLocale() === 'de');
  els.btnLangEn.classList.toggle('active', getLocale() === 'en');
  applyCourierUi();
  applyLevelUi();
}

function showSession(messageKey, header, messageId, pruefgruppe) {
  if (els.sessionStamp) els.sessionStamp.textContent = 'ALBV';
  els.sessionKey.textContent = messageKey || '—';
  els.sessionHeader.textContent = header || '—';
  if (els.sessionMid) els.sessionMid.textContent = messageId || '—';
  if (els.sessionPruef) {
    els.sessionPruef.textContent = pruefgruppe
      ? (String(pruefgruppe).match(/.{1,4}/g) || [pruefgruppe]).join(' ')
      : '—';
  }
  els.lastOp.hidden = false;
}

function refreshStatus() {
  renderSimpleStatus(keys.getStatusSummary());
  refreshProStatus();
}

function refreshProStatus() {
  const st = keys.getStatusSummary();
  renderSheetChrome(els, st, t, getLocale());
  if (els.hardenedLive) {
    if (st.loaded && st.hardened && !st.outOfMonth) {
      els.hardenedLive.hidden = false;
      els.hardenedLive.textContent = t('status.hardenedLive', {
        slot: st.slotId || '',
        remain: st.remain || '',
        source: st.source === 'pin' ? t('status.pinned') : t('status.clock'),
      });
    } else {
      els.hardenedLive.hidden = true;
      els.hardenedLive.textContent = '';
    }
  }

  while (els.daySelect.firstChild) {
    els.daySelect.removeChild(els.daySelect.firstChild);
  }
  if (st.hardened) {
    els.daySelect.disabled = true;
    els.daySelect.title = t('ui.dayTitleHardened');
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = st.day ? t('status.dayLabel', { day: st.day }) : t('ui.dayPlaceholder');
    els.daySelect.appendChild(opt);
    updateActionButtons(!!keys.getDayConfig());
    return;
  }
  if (!st.loaded || !st.dayOptions?.length) {
    els.daySelect.disabled = true;
    els.daySelect.title = t('ui.dayTitleEmpty');
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = t('ui.dayPlaceholder');
    els.daySelect.appendChild(opt);
    updateActionButtons(false);
    return;
  }

  els.daySelect.disabled = false;
  els.daySelect.title = t('ui.dayTitle');
  for (const { day, tooltip } of st.dayOptions) {
    const opt = document.createElement('option');
    opt.value = String(day);
    opt.textContent = t('status.dayLabel', { day });
    opt.title = tooltip;
    if (day === st.selectedDay) opt.selected = true;
    els.daySelect.appendChild(opt);
  }
  updateActionButtons(true);
}

function updateActionButtons(keyOk) {
  const key = !!keyOk;
  els.btnEncrypt.disabled = !(key && hasCompose);
  els.btnDecrypt.disabled = !(key && (hasCompose || hasMessage));
}

function updateSourceStatus() {
  if (hasCompose) {
    els.composeStatus.textContent = t('ui.composeStatusOk');
    els.composeStatus.classList.toggle('empty', false);
  } else if (hasMessage) {
    els.composeStatus.textContent = t('ui.messageStatusOk');
    els.composeStatus.classList.toggle('empty', false);
  } else {
    els.composeStatus.textContent = t('ui.sourceStatusNo');
    els.composeStatus.classList.toggle('empty', true);
  }
  if (els.simpleWhere) {
    els.simpleWhere.textContent = t(hasCompose
      ? 'simple.where.compose'
      : hasMessage ? 'simple.where.message' : 'simple.where.none');
  }
  updateActionButtons(!!keys.getDayConfig());
}

async function refreshContext() {
  const tab = await findComposeTab();
  hasCompose = !!tab;
  if (!hasCompose) {
    const msg = await findDisplayedMessage();
    hasMessage = !!msg;
  } else {
    hasMessage = false;
  }
  updateSourceStatus();
  refreshCourierBridge();
  return { hasCompose, hasMessage };
}

/**
 * @param {string} text
 */
async function writeBackCompose(text) {
  const w = await writeComposeBody(text);
  if (!w.ok) {
    showHint(t(w.error || 'ui.noCompose'));
    return false;
  }
  return true;
}

async function onEncrypt() {
  showHint('');
  showReplayInfo(false);
  if (courierOn) {
    showHint(t('toast.courierNoKeys'));
    return;
  }
  const body = await readComposeBody();
  if (!body.ok) {
    showHint(errorText({ error: 'ui.encryptNeedsCompose' }));
    await refreshContext();
    return;
  }
  if (!String(body.text || '').trim()) {
    showHint(t('emptyInput'));
    return;
  }

  const book = keys.getTimebook();
  let result;
  if (book) {
    result = await encryptTimebookOnce(book, body.text);
  } else {
    const config = keys.getDayConfig();
    if (!config) {
      showHint(errorText({ error: 'modern.noKey' }));
      return;
    }
    result = await encryptModern(config, body.text);
  }
  if (!result.ok) {
    showHint(errorText(result));
    return;
  }

  const cipher = result.cipherGrouped || result.cipher;
  if (!(await writeBackCompose(cipher))) return;

  showSession(result.messageKey, result.header, result.messageId, result.pruefgruppe);
  showToast(tl('simple.encryptDone', 'ui.encryptDone'));
}

async function onDecrypt() {
  showHint('');
  showReplayInfo(false);
  if (courierOn) {
    showHint(t('toast.courierNoKeys'));
    return;
  }
  const book = keys.getTimebook();
  const config = book ? null : keys.getDayConfig();
  if (!book && !config) {
    showHint(errorText({ error: 'modern.noKey' }));
    return;
  }

  const replayCache = await loadReplayCache();
  const decrypt = async (text) => {
    const r = book
      ? await decryptTimebookOnce(book, text, { replayCache })
      : await decryptModern(config, text, { replayCache });
    if (r.ok) await saveReplayCache(replayCache);
    return r;
  };

  // 1) Schreiben-Fenster (editierbar → Ergebnis zurück)
  const compose = await readComposeBody();
  if (compose.ok && String(compose.text || '').trim()) {
    const result = await decrypt(compose.text);
    if (!result.ok) {
      showHint(errorText(result));
      return;
    }
    if (!(await writeBackCompose(result.plainText))) return;
    showSession(result.messageKey, result.header, result.messageId, result.pruefgruppe);
    showToast(tl('simple.decryptDone', 'ui.decryptDone'));
    showReplayInfo(result.replayed === true);
    return;
  }

  // 2) Gelesene Mail (read-only → neuer Tab)
  const mail = await readDisplayedMessageBody();
  if (!mail.ok) {
    showHint(t(mail.error || 'ui.noSource'));
    await refreshContext();
    return;
  }

  const result = await decrypt(mail.text);
  if (!result.ok) {
    showHint(errorText(result));
    return;
  }

  try {
    await openDecryptResultTab({
      plainText: result.plainText,
      messageKey: result.messageKey,
      header: result.header,
      subject: mail.subject,
    });
  } catch (err) {
    console.error(err);
    showHint(t('ui.resultTabFailed'));
    return;
  }

  showSession(result.messageKey, result.header, result.messageId, result.pruefgruppe);
  showToast(tl('simple.decryptOpenedTab', 'ui.decryptOpenedTab'));
  showReplayInfo(result.replayed === true);
}

async function openImportWindow() {
  showHint('');
  if (courierOn) {
    showHint(t('toast.courierNoKeys'));
    return;
  }
  try {
    await api.runtime.sendMessage({ type: 'openImport' });
  } catch {
    try {
      await api.windows.create({
        url: api.runtime.getURL('import/import.html'),
        type: 'popup',
        width: 460,
        height: 520,
      });
    } catch {
      showHint(t('import.openFailed'));
    }
  }
}

async function setLanguage(locale) {
  await saveLocale(storage, locale);
  applyStaticI18n();
  refreshStatus();
  await refreshContext();
}

async function init() {
  await loadLocale(storage);
  await keys.load();
  courierOn = await loadCourierOn(storage);
  courierLetters = await loadCourierDraft(storage);
  const level = await loadUiLevel(storage);
  uiLevel = level.level;
  await enforceSimpleState();
  applyStaticI18n();
  if (level.announce && els.levelAnnounce) {
    els.levelAnnounce.textContent = t('level.announce');
    els.levelAnnounce.hidden = false;
  }
  refreshStatus();
  await refreshContext();
  applyCourierUi();
  window.setInterval(() => {
    if (keys.isHardened()) refreshStatus();
  }, 1000);

  api.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    if (changes['alberichCompanion.v1']) {
      keys.load().then(async () => {
        await enforceSimpleState();
        refreshStatus();
        refreshContext();
      });
    }
    if (changes['alberichCompanion.locale']) {
      loadLocale(storage).then(async () => {
        applyStaticI18n();
        refreshStatus();
        await refreshContext();
      });
    }
    if (changes[UI_LEVEL_KEY]) {
      const next = parseUiLevel(changes[UI_LEVEL_KEY].newValue);
      if (next && next !== uiLevel) {
        uiLevel = next;
        enforceSimpleState().then(() => {
          applyLevelUi();
          refreshStatus();
        });
      }
    }
    if (changes['alberichCompanion.courierOn']) {
      courierOn = changes['alberichCompanion.courierOn'].newValue === true;
      applyCourierUi();
    }
    if (changes['alberichCompanion.courierDraft'] && courierOn) {
      const next = changes['alberichCompanion.courierDraft'].newValue;
      if (typeof next === 'string' && next !== courierLetters) {
        courierLetters = next;
        refreshCourierBridge();
      }
    }
  });

  els.btnLangDe.addEventListener('click', () => setLanguage('de'));
  els.btnLangEn.addEventListener('click', () => setLanguage('en'));

  els.btnInfo.addEventListener('click', () => {
    const open = els.infoPanel.hidden;
    els.infoPanel.hidden = !open;
    els.btnInfo.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  els.btnLoadDemo?.addEventListener('click', async () => {
    showHint('');
    if (courierOn) {
      showHint(t('toast.courierNoKeys'));
      return;
    }
    try {
      const url = api.runtime.getURL('shared/samples/demo-codebook-v3.json');
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      const result = await keys.importSheet(await res.text());
      if (!result.ok) {
        showHint(errorText(result));
        return;
      }
      refreshStatus();
      await refreshContext();
      showToast(t('ui.demoLoaded'));
      els.infoPanel.hidden = true;
      els.btnInfo.setAttribute('aria-expanded', 'false');
    } catch {
      showHint(t('ui.demoFailed'));
    }
  });

  els.btnMonthBannerKeep?.addEventListener('click', () => {
    dismissMonthMismatch(keys.getStatusSummary());
    refreshStatus();
  });

  els.daySelect.addEventListener('change', async () => {
    const day = Number(els.daySelect.value);
    if (!day) return;
    const r = await keys.setDay(day);
    if (!r.ok) showHint(errorText(r));
    refreshStatus();
    await refreshContext();
  });

  els.btnUiLevel?.addEventListener('click', () => {
    setUiLevel(isSimple() ? UI_LEVEL.PRO : UI_LEVEL.SIMPLE);
  });
  els.btnSimpleSheet?.addEventListener('click', () => openImportWindow());
  els.btnLoadSheet.addEventListener('click', () => openImportWindow());

  els.btnClearSheet.addEventListener('click', async () => {
    await keys.clearSheet();
    els.lastOp.hidden = true;
    refreshStatus();
    await refreshContext();
    showToast(t('sheetCleared'));
  });

  els.btnCourierOff.addEventListener('click', () => setCourier(false));
  els.btnCourierOn.addEventListener('click', () => setCourier(true));
  els.btnCourierConfirmYes?.addEventListener('click', () => commitCourier());
  els.btnCourierConfirmNo?.addEventListener('click', () => hideCourierConfirm());
  els.btnCourierClearSheet?.addEventListener('click', async () => {
    await keys.clearSheet();
    els.lastOp.hidden = true;
    refreshStatus();
    await refreshContext();
    showToast(t('sheetCleared'));
  });
  els.courierLetters?.addEventListener('input', () => {
    setCourierLetters(els.courierLetters.value, true);
  });
  els.btnCourierFromMail?.addEventListener('click', () => courierFromMail());
  els.btnCourierToMail?.addEventListener('click', () => courierToMail());
  els.btnCourierScan?.addEventListener('click', () => openCourierWindow('scan'));
  els.btnCourierPickImage?.addEventListener('click', () => openCourierWindow('pick'));
  els.btnCourierOpenQr?.addEventListener('click', () => openCourierWindow('show'));

  els.btnEncrypt.addEventListener('click', () => onEncrypt());
  els.btnDecrypt.addEventListener('click', () => onDecrypt());
}

init();
