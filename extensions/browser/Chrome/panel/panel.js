/**
 * SPDX-FileCopyrightText: 2026 Christian Peter Kaiser
 * SPDX-License-Identifier: AGPL-3.0-only
 * Alberich Companion – Side Panel UI (DE|EN)
 */

import {
  createChromeStorage,
  createKeyManager,
} from '../shared/key-manager.js';
import { decryptModern, encryptModern } from '../shared/modern-ops.js';
import { ReplayCache } from '../shared/crypto/modern-v3.js';
import { randomMessageKey4 } from '../shared/crypto/modern-crypto.js';
import { createModernSession } from '../shared/timebook/modern-session.js';
import {
  beginTimebookSendSession,
  externalizePinnedSlot,
} from '../shared/timebook/timebook-session.js';
import {
  decryptTimebookOnce,
  timebookKeyToConfig,
} from '../shared/timebook/timebook-ops.js';
import {
  getLocale,
  loadLocale,
  saveLocale,
  t,
} from '../shared/i18n.js';
import {
  MAX_CIPHER_LETTERS,
  canShowCourierQr,
  cipherLettersFromField,
  courierFit,
  formatGroupedOutput,
  isCourierScanTarget,
  lettersFromInput,
  buildCourierPayload,
} from '../shared/courier-qr.js';
import {
  loadCourierDraft,
  loadCourierOn,
  saveCourierDraft,
  saveCourierOn,
} from '../shared/courier-store.js';
import { courierPayloadToDataUrl } from '../shared/courier-render.js';
import {
  decodeQrTextFromBlob,
  decodeQrTextFromVideoFrame,
} from '../shared/courier-scan.js';
import {
  dismissMonthMismatch,
  renderSheetChrome,
} from '../shared/sheet-status-ui.js';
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

/** Ergebnis eines Rechtsklicks (Service Worker → storage.session). */
const MENU_EVENT_KEY = 'alberichCompanion.menuEvent';

const storage = createChromeStorage();
const keys = createKeyManager(storage);
const modernSession = createModernSession();
let slotTickTimer = 0;

const els = {
  keyStatus: document.getElementById('keyStatus'),
  tafelwortLine: document.getElementById('tafelwortLine'),
  monthBanner: document.getElementById('monthBanner'),
  monthBannerText: document.getElementById('monthBannerText'),
  btnMonthBannerKeep: document.getElementById('btnMonthBannerKeep'),
  settingsFold: document.getElementById('settingsFold'),
  settingsBody: document.getElementById('settingsBody'),
  daySelect: document.getElementById('daySelect'),
  fileInput: document.getElementById('fileInput'),
  fileInputAlb3cb2: document.getElementById('fileInputAlb3cb2'),
  hardenedLive: document.getElementById('hardenedLive'),
  btnClearSheet: document.getElementById('btnClearSheet'),
  btnInfo: document.getElementById('btnInfo'),
  infoPanel: document.getElementById('infoPanel'),
  btnLoadDemo: document.getElementById('btnLoadDemo'),
  btnLangDe: document.getElementById('btnLangDe'),
  btnLangEn: document.getElementById('btnLangEn'),
  roleSend: document.getElementById('roleSend'),
  roleRecv: document.getElementById('roleRecv'),
  sessionFold: document.getElementById('sessionFold'),
  sessionSummary: document.getElementById('sessionSummary'),
  sessionKey: document.getElementById('sessionKey'),
  sessionHeader: document.getElementById('sessionHeader'),
  sessionStamp: document.getElementById('sessionStamp'),
  sessionMid: document.getElementById('sessionMid'),
  sessionPruef: document.getElementById('sessionPruef'),
  fieldLabel: document.getElementById('fieldLabel'),
  mainText: document.getElementById('mainText'),
  btnEncrypt: document.getElementById('btnEncrypt'),
  btnDecrypt: document.getElementById('btnDecrypt'),
  btnCopy: document.getElementById('btnCopy'),
  btnPaste: document.getElementById('btnPaste'),
  btnClear: document.getElementById('btnClear'),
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
  courierLengthWarn: document.getElementById('courierLengthWarn'),
  btnCourierScan: document.getElementById('btnCourierScan'),
  btnCourierPickImage: document.getElementById('btnCourierPickImage'),
  courierQrFile: document.getElementById('courierQrFile'),
  courierScanBox: document.getElementById('courierScanBox'),
  courierVideo: document.getElementById('courierVideo'),
  btnCourierStopScan: document.getElementById('btnCourierStopScan'),
  courierLetters: document.getElementById('courierLetters'),
  courierLetterCount: document.getElementById('courierLetterCount'),
  btnCourierShowQr: document.getElementById('btnCourierShowQr'),
  courierQrBox: document.getElementById('courierQrBox'),
  courierQrImg: document.getElementById('courierQrImg'),
  courierQrMeta: document.getElementById('courierQrMeta'),
  btnCourierHideQr: document.getElementById('btnCourierHideQr'),
  btnCourierCopy: document.getElementById('btnCourierCopy'),
  btnCourierPaste: document.getElementById('btnCourierPaste'),
  btnCourierClear: document.getElementById('btnCourierClear'),
  courierHintMsg: document.getElementById('courierHintMsg'),
  courierToast: document.getElementById('courierToast'),
  btnUiLevel: document.getElementById('btnUiLevel'),
  levelAnnounce: document.getElementById('levelAnnounce'),
  menuNotice: document.getElementById('menuNotice'),
  linkManual: document.getElementById('linkManual'),
  simpleStatus: document.getElementById('simpleStatus'),
  simpleStatusTitle: document.getElementById('simpleStatusTitle'),
  simpleStatusDetail: document.getElementById('simpleStatusDetail'),
  simpleCheck: document.getElementById('simpleCheck'),
  simpleCheckWord: document.getElementById('simpleCheckWord'),
  fileInputSimple: document.getElementById('fileInputSimple'),
  btnSimpleClear: document.getElementById('btnSimpleClear'),
};

/** Bereits entschlüsselte Nachrichten, solange die Seitenleiste offen ist (nur im Speicher). */
const replayCache = new ReplayCache(512);

/** @type {'simple'|'pro'} */
let uiLevel = UI_LEVEL.SIMPLE;
/** Einfach: was gerade im Textfeld steht ('' | 'cipher' | 'plain'). */
let simpleField = '';
let menuNoticeTimer = 0;

function isSimple() {
  return uiLevel === UI_LEVEL.SIMPLE;
}

function tl(simpleKey, proKey, vars) {
  return t(isSimple() ? simpleKey : proKey, vars);
}

/** @type {'send'|'recv'} */
let role = 'send';

/** @type {{ messageKey: string, header: string, messageId: string, pruefgruppe: string }} */
let lastSession = { messageKey: '', header: '', messageId: '', pruefgruppe: '' };

/** @type {boolean} */
let courierOn = false;
/** @type {string} */
let courierLetters = '';
/** @type {MediaStream|null} */
let courierStream = null;
/** @type {number} */
let courierScanTimer = 0;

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
    }, 2000);
  }
}

function hasSheet() {
  return !!keys.getStatusSummary().loaded;
}

function applyCourierUi() {
  const on = courierOn;
  document.body.classList.toggle('courier-on', on);
  if (els.machineWorkspace) els.machineWorkspace.hidden = on;
  if (els.courierBridge) els.courierBridge.hidden = !on;
  els.btnCourierOff?.classList.toggle('active', !on);
  els.btnCourierOn?.classList.toggle('active', on);
  if (els.courierHint) els.courierHint.hidden = !on;
  if (els.tagline) {
    els.tagline.textContent = on ? t('ui.taglineCourier') : tl('ui.taglineSimple', 'ui.tagline');
  }
  if (els.footerText) {
    els.footerText.textContent = on
      ? t('ui.footerCourier')
      : tl('ui.footerSimple', 'ui.footer');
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
  if (els.btnCourierShowQr) {
    els.btnCourierShowQr.disabled = !canShowCourierQr(courierLetters);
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
}

function setCourierLetters(raw, persist = true) {
  courierLetters = formatGroupedOutput(lettersFromInput(raw));
  refreshCourierBridge();
  if (persist) void saveCourierDraft(storage, courierLetters);
}

function stopCourierScan() {
  if (courierScanTimer) {
    clearInterval(courierScanTimer);
    courierScanTimer = 0;
  }
  if (courierStream) {
    for (const track of courierStream.getTracks()) track.stop();
    courierStream = null;
  }
  if (els.courierVideo) els.courierVideo.srcObject = null;
  if (els.courierScanBox) els.courierScanBox.hidden = true;
}

async function startCourierScan() {
  showHint('');
  hideCourierQr();
  if (!navigator.mediaDevices?.getUserMedia) {
    showHint(t('courier.camDenied'));
    return;
  }
  try {
    stopCourierScan();
    const attempts = [
      { audio: false, video: { facingMode: { ideal: 'environment' } } },
      { audio: false, video: true },
      { audio: false, video: { facingMode: 'user' } },
    ];
    let lastError;
    for (const constraints of attempts) {
      try {
        courierStream = await navigator.mediaDevices.getUserMedia(constraints);
        lastError = null;
        break;
      } catch (err) {
        lastError = err;
        const name = err?.name || '';
        if (
          name === 'NotAllowedError'
          || name === 'SecurityError'
          || name === 'NotFoundError'
          || name === 'NotSupportedError'
        ) {
          throw err;
        }
      }
    }
    if (!courierStream) throw lastError || new Error('camera');
    els.courierScanBox.hidden = false;
    els.courierVideo.srcObject = courierStream;
    await els.courierVideo.play?.();
    courierScanTimer = window.setInterval(async () => {
      if (!els.courierVideo) return;
      const raw = await decodeQrTextFromVideoFrame(els.courierVideo);
      if (!raw) return;
      if (!isCourierScanTarget(raw)) {
        showHint(t('courier.qrNotFound'));
        return;
      }
      setCourierLetters(raw);
      stopCourierScan();
      showToast(t('pasted'));
      showHint('');
    }, 280);
  } catch {
    stopCourierScan();
    showHint(t('courier.camDenied'));
  }
}

function hideCourierQr() {
  if (els.courierQrBox) els.courierQrBox.hidden = true;
  if (els.courierQrImg) els.courierQrImg.removeAttribute('src');
}

function showCourierQr() {
  showHint('');
  if (!canShowCourierQr(courierLetters)) {
    showHint(t('courier.qrTooLong'));
    return;
  }
  try {
    const payload = buildCourierPayload(courierLetters);
    const url = courierPayloadToDataUrl(payload);
    els.courierQrImg.src = url;
    els.courierQrImg.alt = t('courier.qrTitle');
    els.courierQrMeta.textContent = t('courier.qrMeta', {
      count: String(cipherLettersFromField(courierLetters)),
    });
    els.courierQrBox.hidden = false;
    stopCourierScan();
  } catch {
    showHint(t('courier.qrFailed'));
  }
}

async function setCourier(on) {
  if (Boolean(courierOn) === Boolean(on)) return;
  let msg = t(on ? 'courier.confirmOn' : 'courier.confirmOff');
  if (on && hasSheet()) msg += `\n\n${t('courier.confirmOnSheet')}`;
  if (!window.confirm(msg)) return;
  courierOn = on;
  await saveCourierOn(storage, on);
  if (!on) {
    stopCourierScan();
    hideCourierQr();
  } else {
    setCourierLetters(await loadCourierDraft(storage), false);
  }
  applyCourierUi();
  showToast(t(on ? 'toast.courierOn' : 'toast.courierOff'));
}

function errorText(result) {
  if (!result?.error) return t('modern.configureFailed');
  if (result.error === 'modern.needMinPlugs') {
    return t(result.error, { count: result.plugCount ?? 0 });
  }
  return t(errorKeyForLevel(result.error, uiLevel));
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
  if (els.tagline && !courierOn) {
    els.tagline.textContent = tl('ui.taglineSimple', 'ui.tagline');
  }
  if (els.linkManual) {
    els.linkManual.href = getLocale() === 'en'
      ? 'https://alberich.pro/manual/en/#step-by-step'
      : 'https://alberich.pro/manual/de/#schritte';
  }
  applyRole();
}

/** Einfach: Kurier aus, Tagesschlüssel = heute (Alberich-Schlüsselzeit). */
async function enforceSimpleState() {
  if (!isSimple()) return;
  if (courierOn) {
    courierOn = false;
    stopCourierScan();
    hideCourierQr();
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
  if (els.btnSimpleClear) els.btnSimpleClear.hidden = !st.loaded;
}

/** Rechtsklick-Ergebnis aus dem Service Worker anzeigen (Befund 2, 1.0.26). */
function showMenuEvent(ev) {
  if (!els.menuNotice || !ev || typeof ev !== 'object') return;
  if (Date.now() - Number(ev.at || 0) > 5 * 60 * 1000) return;
  let msg = '';
  if (ev.msgKey) msg = t(ev.msgKey);
  else if (ev.error) msg = t('menu.failed', { msg: errorText({ error: ev.error }) });
  if (!msg) return;
  els.menuNotice.textContent = msg;
  els.menuNotice.hidden = false;
  els.menuNotice.classList.toggle('ok', ev.ok === true);
  if (menuNoticeTimer) clearTimeout(menuNoticeTimer);
  menuNoticeTimer = window.setTimeout(() => {
    els.menuNotice.hidden = true;
  }, ev.ok ? 6000 : 20000);
  void sessionArea()?.remove?.(MENU_EVENT_KEY);
}

function sessionArea() {
  const api = globalThis.browser?.storage?.session ? globalThis.browser : globalThis.chrome;
  return api?.storage?.session || null;
}

/** Statische UI-Strings aus data-i18n* anwenden */
function applyStaticI18n() {
  document.documentElement.lang = getLocale();

  // Nur textContent/title — kein innerHTML (AMO/Linter-Sicherheit)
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
}

/**
 * @param {{ messageKey?: string, header?: string } | null} session
 */
function updateSessionFold(session) {
  if (session?.messageKey || session?.header) {
    lastSession = {
      messageKey: session.messageKey || lastSession.messageKey,
      header: session.header || lastSession.header,
      messageId: session.messageId || lastSession.messageId,
      pruefgruppe: session.pruefgruppe || lastSession.pruefgruppe,
    };
  }

  const mk = lastSession.messageKey || '';
  const hd = lastSession.header || '';
  const mid = lastSession.messageId || '';
  const pruef = lastSession.pruefgruppe || '';
  const mkShow = mk || '————';
  const hdShow = hd || '————';
  const midShow = mid || '————————';
  const pruefShow = pruef
    ? (pruef.match(/.{1,4}/g) || [pruef]).join(' ')
    : '———— ———— ———— ———— ————';

  if (els.sessionStamp) els.sessionStamp.textContent = 'ALBV';
  els.sessionKey.textContent = mkShow;
  els.sessionHeader.textContent = hdShow;
  if (els.sessionMid) {
    els.sessionMid.textContent = midShow;
    els.sessionMid.classList.toggle('warn', !mid);
  }
  if (els.sessionPruef) {
    els.sessionPruef.textContent = pruefShow;
    els.sessionPruef.classList.toggle('warn', !pruef);
  }
  els.sessionKey.classList.toggle('warn', !mk);
  els.sessionHeader.classList.toggle('warn', !hd);

  if (mk && hd) {
    els.sessionSummary.textContent = t('session.summaryBoth', { mk, hd });
  } else if (mk) {
    els.sessionSummary.textContent = mk;
  } else {
    els.sessionSummary.textContent = t('ui.sessionAuto');
  }

  els.sessionFold.open = false;
}

function clearSessionFold() {
  lastSession = { messageKey: '', header: '', messageId: '', pruefgruppe: '' };
  updateSessionFold(null);
}

function applyRole() {
  const send = role === 'send';
  els.roleSend.classList.toggle('active', send);
  els.roleRecv.classList.toggle('active', !send);
  if (isSimple()) {
    els.fieldLabel.textContent = t(
      simpleField === 'cipher' ? 'simple.fieldCipher'
        : simpleField === 'plain' ? 'simple.fieldPlain' : 'simple.field',
    );
    els.mainText.placeholder = t('simple.placeholder');
  } else {
    els.fieldLabel.textContent = t(send ? 'ui.plain' : 'ui.cipher');
    els.mainText.placeholder = t(
      send ? 'ui.placeholderPlain' : 'ui.placeholderCipher',
    );
  }
  els.mainText.classList.toggle('cipher-mode', !send);
  els.mainText.spellcheck = send && !/^\s*ALBV\b/.test(els.mainText.value);
}

/**
 * @param {ReturnType<typeof keys.getStatusSummary>} st
 */
function formatSettingsBody(st) {
  if (!st.loaded) return '';
  return (st.tooltip || st.detail || '').split('\n').filter(Boolean).join('\n');
}

function refreshStatus() {
  const pin = modernSession.pinnedSlot();
  const st = keys.getStatusSummary({
    pin: els.mainText.value && pin ? pin : null,
    timestampMs: Date.now(),
  });
  renderSheetChrome(els, st, t, getLocale());
  renderSimpleStatus(st);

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

  if (st.loaded) {
    els.settingsFold.hidden = false;
    if (els.settingsFold.querySelector('summary')) {
      els.settingsFold.querySelector('summary').textContent = st.hardened
        ? t('ui.settingsSummaryHardened')
        : t('ui.settingsSummary');
    }
    els.settingsBody.textContent = formatSettingsBody(st);
  } else {
    els.settingsFold.hidden = true;
    els.settingsFold.open = false;
    els.settingsBody.textContent = '';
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
    return;
  }
  if (!st.loaded || !st.dayOptions?.length) {
    els.daySelect.disabled = true;
    els.daySelect.title = t('ui.dayTitleEmpty');
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = t('ui.dayPlaceholder');
    els.daySelect.appendChild(opt);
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
}

/**
 * @param {string|object} raw
 */
async function importRaw(raw) {
  showHint('');
  if (courierOn) {
    showHint(t('toast.courierNoKeys'));
    return;
  }
  const result = await keys.importSheet(raw);
  if (!result.ok) {
    showHint(errorText(result));
    return;
  }
  await afterImport();
  const word = keys.getStatusSummary().tafelwort;
  showToast(word ? t('sheetLoadedWord', { word }) : t('sheetLoaded'));
}

async function importAlb3cb2(bytes) {
  showHint('');
  if (courierOn) {
    showHint(t('toast.courierNoKeys'));
    return;
  }
  const result = await keys.importTimebookBytes(bytes);
  if (!result.ok) {
    showHint(errorText(result));
    return;
  }
  await afterImport();
  const fp = keys.getStatusSummary().fingerprintShort;
  showToast(fp ? t('sheetLoadedHardened', { fp }) : t('sheetLoaded'));
}

async function afterImport() {
  modernSession.invalidate();
  clearSessionFold();
  await enforceSimpleState();
  refreshStatus();
}

/** Einfach: ein Knopf für .alb3cb2 und JSON, Art am Inhalt erkannt. */
async function importSimpleFile(bytes) {
  showHint('');
  const result = await keys.importFile(bytes);
  if (!result.ok) {
    showHint(errorText(result));
    return;
  }
  await afterImport();
  showToast(t('simple.sheetLoaded'));
}

function ensureSlotTick() {
  if (slotTickTimer) return;
  slotTickTimer = window.setInterval(() => {
    if (keys.isHardened()) refreshStatus();
  }, 1000);
}

async function readClipboard() {
  try {
    return await navigator.clipboard.readText();
  } catch {
    return new Promise((resolve, reject) => {
      const ta = document.createElement('textarea');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta);
      ta.focus();
      const ok = document.execCommand('paste');
      const v = ta.value;
      ta.remove();
      if (ok && v) resolve(v);
      else reject(new Error('clipboard'));
    });
  }
}

async function writeClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

async function setLanguage(locale) {
  await saveLocale(storage, locale);
  applyStaticI18n();
  applyLevelUi();
  updateSessionFold(null);
  refreshStatus();
  // Menü-Titel im SW aktualisieren (storage.onChanged macht dasselbe —
  // SW serialisiert; Fehler bei lastError unterdrücken)
  try {
    chrome.runtime.sendMessage({ type: 'localeChanged', locale: getLocale() }, () => {
      void chrome.runtime.lastError;
    });
  } catch {
    /* ignore */
  }
}

async function init() {
  await loadLocale(storage);
  await keys.load();
  courierOn = await loadCourierOn(storage);
  courierLetters = await loadCourierDraft(storage);
  const level = await loadUiLevel(storage);
  uiLevel = level.level;
  if (els.levelAnnounce) els.levelAnnounce.hidden = !level.announce;
  await enforceSimpleState();
  applyStaticI18n();
  applyLevelUi();
  refreshStatus();
  applyRole();
  clearSessionFold();
  applyCourierUi();
  ensureSlotTick();

  try {
    const session = sessionArea();
    if (session) {
      const got = await session.get(MENU_EVENT_KEY);
      showMenuEvent(got?.[MENU_EVENT_KEY]);
    }
  } catch {
    /* storage.session fehlt: kein Hinweis */
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'session') {
      if (changes[MENU_EVENT_KEY]?.newValue) showMenuEvent(changes[MENU_EVENT_KEY].newValue);
      return;
    }
    if (area !== 'local') return;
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
    if (changes['alberichCompanion.v1']) {
      keys.load().then(() => {
        refreshStatus();
        refreshCourierBridge();
      });
    }
    if (changes['alberichCompanion.locale']) {
      loadLocale(storage).then(() => {
        applyStaticI18n();
        applyLevelUi();
        updateSessionFold(null);
        refreshStatus();
      });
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

  els.btnUiLevel?.addEventListener('click', () => {
    void setUiLevel(isSimple() ? UI_LEVEL.PRO : UI_LEVEL.SIMPLE);
  });
  els.fileInputSimple?.addEventListener('change', async () => {
    const file = els.fileInputSimple.files?.[0];
    els.fileInputSimple.value = '';
    if (!file) return;
    try {
      await importSimpleFile(new Uint8Array(await file.arrayBuffer()));
    } catch {
      showHint(t('import.readFailed'));
    }
  });
  els.btnSimpleClear?.addEventListener('click', async () => {
    await keys.clearSheet();
    modernSession.invalidate();
    clearSessionFold();
    refreshStatus();
    showToast(t('sheetCleared'));
  });
  els.mainText.addEventListener('input', () => {
    showReplayInfo(false);
    // Geheimtext nicht rot unterstreichen
    els.mainText.spellcheck = !/^\s*ALBV\b/.test(els.mainText.value);
    if (isSimple() && simpleField) {
      simpleField = '';
      applyRole();
    }
  });
  els.menuNotice?.addEventListener('click', () => {
    els.menuNotice.hidden = true;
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
      const url = chrome.runtime.getURL('shared/samples/demo-codebook-v3.json');
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      const text = await res.text();
      const result = await keys.importSheet(text);
      if (!result.ok) {
        showHint(errorText(result));
        return;
      }
      clearSessionFold();
      refreshStatus();
      showToast(t('ui.demoLoaded'));
      // Info zu, damit man Status/Tag sieht
      els.infoPanel.hidden = true;
      els.btnInfo.setAttribute('aria-expanded', 'false');
    } catch {
      showHint(t('ui.demoFailed'));
    }
  });

  els.roleSend.addEventListener('click', () => {
    role = 'send';
    applyRole();
  });
  els.roleRecv.addEventListener('click', () => {
    role = 'recv';
    applyRole();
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
    clearSessionFold();
    refreshStatus();
  });

  els.fileInput.addEventListener('change', async () => {
    const file = els.fileInput.files?.[0];
    els.fileInput.value = '';
    if (!file) return;
    try {
      await importRaw(await file.text());
    } catch {
      showHint(t('codebook.err.invalidJson'));
    }
  });

  els.fileInputAlb3cb2?.addEventListener('change', async () => {
    const file = els.fileInputAlb3cb2.files?.[0];
    els.fileInputAlb3cb2.value = '';
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      await importAlb3cb2(new Uint8Array(buf));
    } catch {
      showHint(t('cbqr2.err.magic'));
    }
  });

  els.btnClearSheet.addEventListener('click', async () => {
    await keys.clearSheet();
    modernSession.invalidate();
    clearSessionFold();
    refreshStatus();
    showToast(t('sheetCleared'));
  });

  els.btnCourierOff.addEventListener('click', () => setCourier(false));
  els.btnCourierOn.addEventListener('click', () => setCourier(true));
  els.btnCourierClearSheet?.addEventListener('click', async () => {
    await keys.clearSheet();
    modernSession.invalidate();
    clearSessionFold();
    refreshStatus();
    refreshCourierBridge();
    showToast(t('sheetCleared'));
  });
  els.btnCourierScan?.addEventListener('click', () => startCourierScan());
  els.btnCourierStopScan?.addEventListener('click', () => stopCourierScan());
  els.btnCourierPickImage?.addEventListener('click', () => els.courierQrFile?.click());
  els.courierQrFile?.addEventListener('change', async () => {
    const file = els.courierQrFile.files?.[0];
    els.courierQrFile.value = '';
    if (!file) return;
    showHint('');
    try {
      const raw = await decodeQrTextFromBlob(file);
      if (!isCourierScanTarget(raw)) {
        showHint(t('courier.qrNotFound'));
        return;
      }
      setCourierLetters(raw);
      showToast(t('pasted'));
    } catch {
      showHint(t('courier.qrNotFound'));
    }
  });
  els.courierLetters?.addEventListener('input', () => {
    setCourierLetters(els.courierLetters.value, true);
  });
  els.courierLetters?.addEventListener('blur', () => {
    refreshCourierBridge();
  });
  els.btnCourierShowQr?.addEventListener('click', () => showCourierQr());
  els.btnCourierHideQr?.addEventListener('click', () => hideCourierQr());
  els.btnCourierCopy?.addEventListener('click', async () => {
    if (!courierLetters) {
      showHint(t('emptyInput'));
      return;
    }
    if (await writeClipboard(courierLetters)) {
      showToast(t('copied'));
      showHint('');
    } else {
      showHint(t('ui.clipboardUnavailable'));
    }
  });
  els.btnCourierPaste?.addEventListener('click', async () => {
    try {
      const text = await readClipboard();
      if (!text) {
        showHint(t('ui.clipboardEmpty'));
        return;
      }
      setCourierLetters(text);
      showToast(t('pasted'));
      showHint('');
    } catch {
      showHint(t('ui.clipboardBlocked'));
    }
  });
  els.btnCourierClear?.addEventListener('click', () => {
    setCourierLetters('');
    hideCourierQr();
    showHint('');
    showToast(t('cleared'));
  });

  els.btnEncrypt.addEventListener('click', async () => {
    showHint('');
    showReplayInfo(false);
    if (courierOn) {
      showHint(t('toast.courierNoKeys'));
      return;
    }
    const plain = els.mainText.value;
    if (!plain) {
      showHint(t('emptyInput'));
      return;
    }
    let result;
    const book = keys.getTimebook();
    if (book) {
      result = await encryptHardened(book, plain);
    } else {
      const config = keys.getDayConfig();
      if (!config) {
        showHint(errorText({ error: 'modern.noKey' }));
        return;
      }
      result = await encryptModern(config, plain);
    }
    if (!result.ok) {
      showHint(errorText(result));
      return;
    }
    els.mainText.value = result.cipherGrouped || result.cipher;
    updateSessionFold({
      messageKey: result.messageKey,
      header: result.header,
      messageId: result.messageId,
      pruefgruppe: result.pruefgruppe,
    });
    role = 'recv';
    simpleField = 'cipher';
    applyRole();
    refreshStatus();
    showToast(tl('simple.encryptDone', 'encryptOk'));
  });

  els.btnDecrypt.addEventListener('click', async () => {
    showHint('');
    showReplayInfo(false);
    if (courierOn) {
      showHint(t('toast.courierNoKeys'));
      return;
    }
    const cipher = els.mainText.value;
    if (!cipher.trim()) {
      showHint(t('emptyInput'));
      return;
    }
    let result;
    const book = keys.getTimebook();
    if (book) {
      result = await decryptTimebookOnce(book, cipher, { replayCache });
    } else {
      const config = keys.getDayConfig();
      if (!config) {
        showHint(errorText({ error: 'modern.noKey' }));
        return;
      }
      result = await decryptModern(config, cipher, { replayCache });
    }
    if (!result.ok) {
      showHint(errorText(result));
      return;
    }
    els.mainText.value = result.plainText;
    updateSessionFold({
      messageKey: result.messageKey,
      header: result.header,
      messageId: result.messageId,
      pruefgruppe: result.pruefgruppe,
    });
    role = 'send';
    simpleField = 'plain';
    applyRole();
    showToast(tl('simple.decryptDone', 'decryptOk'));
    showReplayInfo(result.replayed === true);
  });

  els.btnCopy.addEventListener('click', async () => {
    const text = els.mainText.value;
    if (!text) {
      showHint(t('emptyInput'));
      return;
    }
    const pin = modernSession.pinnedSlot();
    if (pin?.codebookFingerprint) {
      const ext = await externalizePinnedSlot(pin);
      if (!ext.ok) {
        showHint(t(ext.error || 'modern.externalizeFailed'));
        return;
      }
      modernSession.markExposed(text);
    }
    if (await writeClipboard(text)) {
      showToast(t('copied'));
      showHint('');
    } else {
      showHint(t('ui.clipboardUnavailable'));
    }
  });

  els.btnPaste.addEventListener('click', async () => {
    try {
      const text = await readClipboard();
      if (!text) {
        showHint(t('ui.clipboardEmpty'));
        return;
      }
      els.mainText.value = text;
      showToast(t('pasted'));
      showHint('');
    } catch {
      showHint(t('ui.clipboardBlocked'));
    }
  });

  els.btnClear.addEventListener('click', () => {
    els.mainText.value = '';
    simpleField = '';
    applyRole();
    modernSession.invalidate();
    clearSessionFold();
    refreshStatus();
    showHint('');
    showToast(t('cleared'));
  });
}

async function encryptHardened(book, plain) {
  let pin = modernSession.pinnedSlot();
  let mk = modernSession.reservedMessageKey();
  if (!pin?.fullKey || modernSession.shouldRotateForPlain(plain)) {
    modernSession.invalidate();
    const started = await beginTimebookSendSession({
      timebook: book,
      timestampMs: Date.now(),
      nextMessageKey: randomMessageKey4,
    });
    if (!started.ok) return started;
    modernSession.noteAuthorized({
      ...started.pin,
      messageKey: started.messageKey,
    });
    pin = modernSession.pinnedSlot();
    mk = started.messageKey;
  }
  const config = timebookKeyToConfig(pin.fullKey, book, pin.epoch);
  return encryptModern(config, plain, mk);
}

init();
