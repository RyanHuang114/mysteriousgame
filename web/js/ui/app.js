/* UI layer: status / brief / current-event / radar / choices.
 * Engine stays host-agnostic via io.out / io.ask / io.status / io.storage.
 */

import { io } from '../engine/io.js';
import * as engine from '../engine/main.js';
import { session } from '../engine/session.js';
import { ResultException } from '../engine/input.js';
import { findresult } from '../engine/result.js';
import { createMoodFx } from './moodFx.js';
import { createMoodLab } from './moodLab.js';

const SAVE_KEY = 'mysteriousgame.save';
const MAX_OPTION_BUTTONS = 6;
const MAX_BRIEF = 14;
const URL_QS = new URLSearchParams(window.location.search);
const FAST_UI = URL_QS.has('fast');
const TYPE_DELAY_MS = FAST_UI ? 0 : 18;

const appEl = document.getElementById('app');
const fxRoot = document.getElementById('fxRoot');
const eventEl = document.getElementById('event');
const briefEl = document.getElementById('brief');
const choicesEl = document.getElementById('choices');
const answerEl = document.getElementById('answer');
const sendBtn = document.getElementById('sendBtn');
const saveFileBtn = document.getElementById('saveFileBtn');
const loadFileBtn = document.getElementById('loadFileBtn');
const loadFileInput = document.getElementById('loadFileInput');
const clearBtn = document.getElementById('clearBtn');
const reloadBtn = document.getElementById('reloadBtn');
const saveStatusEl = document.getElementById('saveStatus');
const statusBarEl = document.getElementById('statusbar');
const statusDateEl = document.getElementById('statusDate');
const statusLiveEl = document.getElementById('statusLive');
const statusMoodEl = document.getElementById('statusMood');
const statusGpaEl = document.getElementById('statusGpa');
const statusIdEl = document.getElementById('statusId');
const statusMoneyEl = document.getElementById('statusMoney');
const statusEnergyEl = document.getElementById('statusEnergy');
const energyChipEl = document.getElementById('energyChip');
const meterLiveEl = document.getElementById('meterLive');
const meterMoodEl = document.getElementById('meterMood');
const radarEl = document.getElementById('radar');
const dueListEl = document.getElementById('duelist');
const classmatesBtn = document.getElementById('classmatesBtn');
const socialModal = document.getElementById('socialModal');
const socialRosterEl = document.getElementById('socialRoster');
const socialDetailEl = document.getElementById('socialDetail');
const socialDetailNameEl = document.getElementById('socialDetailName');
const socialDetailMetaEl = document.getElementById('socialDetailMeta');
const socialDetailNoteEl = document.getElementById('socialDetailNote');
let classmatesCache = [];
let socialSelectedIdx = -1;

let climaxHold = false;
let climaxBuffer = [];
let pendingReject = null;
let suppressMoodGlitch = false;
let moodFx = null;
let moodLab = null;

const storage = {
  loadSave() {
    return window.localStorage.getItem(SAVE_KEY);
  },
  writeSave(json) {
    window.localStorage.setItem(SAVE_KEY, json);
    return true;
  },
  clearSave() {
    window.localStorage.removeItem(SAVE_KEY);
  },
};
io.storage = storage;

let currentLines = [];
let pendingLines = [];
let eventBlock = [];
let pendingResolve = null;
let currentRequest = null;
let askCount = 0;
let gameFinished = false;
let autoAnswerOnce = null;
let outputChain = Promise.resolve();
let typeGeneration = 0;
let currentTypedLine = null;
let textContinueResolve = null;
/** True when the current narrative block has typed text the player hasn't acknowledged. */
let blockNeedsContinue = false;
let lastChoiceRequest = null;
let lastChoiceOptions = null;
let lastChoiceYN = false;
let lastHud = null;

function pct(n, max) {
  if (!max || max <= 0) return 0;
  const v = (100 * n) / max;
  if (v < 0) return 0;
  if (v > 100) return 100;
  return v;
}

function setStatus(text, kind) {
  saveStatusEl.textContent = text;
  saveStatusEl.className = 'status' + (kind ? ' ' + kind : '');
}

function canDistort() {
  return !suppressMoodGlitch && !!moodFx && moodFx.glyphsActive && moodFx.glyphsActive();
}

function maybeGlitchText(text) {
  if (!canDistort()) return { text: String(text ?? ''), glitched: false };
  return moodFx.cookText(text);
}

function flushClimaxBuffer() {
  const pending = climaxBuffer.slice();
  climaxBuffer = [];
  for (let i = 0; i < pending.length; i++) {
    const item = pending[i];
    outputChain = outputChain.then(() => appendOutputLine(item.text, item.kind));
  }
  return outputChain;
}

function scrollEventBottom() {
  eventEl.scrollTop = eventEl.scrollHeight;
}

function summarizeBlock(lines) {
  const clean = lines.map((l) => String(l).trim()).filter((l) => l && !/^-+$/.test(l) && !l.startsWith('生命值:'));
  if (clean.length === 0) return '';
  let pick = clean[0];
  for (let i = 0; i < clean.length; i++) {
    if (/年.*月.*日/.test(clean[i])) {
      pick = clean[i];
      break;
    }
  }
  if (pick.length > 42) pick = pick.slice(0, 40) + '…';
  return pick;
}

function pushBrief(summary) {
  if (!summary || !briefEl) return;
  const div = document.createElement('div');
  div.className = 'brief-item';
  div.dataset.raw = summary;
  if (canDistort() && moodFx && moodFx.bindGlyph) {
    moodFx.bindGlyph(div, summary, 'text');
    div.classList.add('glitch');
  } else {
    const cooked = maybeGlitchText(summary);
    div.textContent = cooked.text;
    if (cooked.glitched) div.classList.add('glitch');
  }
  briefEl.appendChild(div);
  while (briefEl.children.length > MAX_BRIEF) {
    briefEl.removeChild(briefEl.firstChild);
  }
  briefEl.scrollTop = briefEl.scrollHeight;
}

/** Rebuild visible narrative/status/choices for the current mood tier (clean → recook). */
function rebuildTextsForMood() {
  if (eventEl) {
    eventEl.innerHTML = '';
    for (let i = 0; i < eventBlock.length; i++) {
      appendEventDom(eventBlock[i]);
    }
  }
  if (briefEl) {
    const items = Array.from(briefEl.children);
    for (let i = 0; i < items.length; i++) {
      const div = items[i];
      const raw = div.dataset.raw || div.textContent || '';
      div.dataset.raw = raw;
      div.classList.remove('glitch');
      if (canDistort() && moodFx && moodFx.bindGlyph) {
        moodFx.bindGlyph(div, raw, 'text');
        div.classList.add('glitch');
      } else {
        if (moodFx && moodFx.freezeGlyph) moodFx.freezeGlyph(div);
        div.textContent = raw;
      }
    }
  }
  if (currentRequest && pendingResolve) renderChoices(currentRequest);
}

function archiveEventBlock() {
  const summary = summarizeBlock(eventBlock);
  if (summary) pushBrief(summary);
  eventBlock = [];
  if (eventEl) eventEl.innerHTML = '';
}

const LIVE_EVENT_GLYPHS = 8;

function freezeOldEventGlyphs() {
  if (!eventEl || !moodFx || !moodFx.freezeGlyph) return;
  const lines = eventEl.querySelectorAll('.line');
  const keepFrom = Math.max(0, lines.length - LIVE_EVENT_GLYPHS);
  for (let i = 0; i < keepFrom; i++) moodFx.freezeGlyph(lines[i]);
}

function appendEventDom(text, cssClass) {
  const cooked = maybeGlitchText(text);
  const div = document.createElement('div');
  div.className = 'line'
    + (cssClass ? ' ' + cssClass : '')
    + (cooked.glitched ? ' glitch' : '');
  const display = cooked.text === '' ? '\u00a0' : cooked.text;
  if (canDistort()) {
    moodFx.bindGlyph(div, display === '\u00a0' ? String(text ?? '') : display, 'text');
  } else {
    div.textContent = display;
  }
  div.classList.add('line-enter');
  eventEl.appendChild(div);
  freezeOldEventGlyphs();
  scrollEventBottom();
}

function appendLine(text, cssClass) {
  const raw = text === undefined || text === null ? '' : String(text);
  currentLines.push(raw);
  pendingLines.push(raw);
  mdebug.lines = currentLines;

  if (/^-+$/.test(raw.trim()) || (/^\d{4}年\d{1,2}月\d{1,2}日/.test(raw.trim()) && eventBlock.length > 2)) {
    archiveEventBlock();
  }
  eventBlock.push(raw);
  appendEventDom(raw, cssClass);
}

function abortTextContinue() {
  if (textContinueResolve) textContinueResolve();
}

function clearBlockContinueUi() {
  if (eventEl) eventEl.classList.remove('await-block');
}

/**
 * Pause at block boundaries (before archive / new day) so a typed scene
 * can be read. Choices already wait for input — no extra gate there.
 */
function waitForBlockContinue() {
  if (FAST_UI || !blockNeedsContinue) return Promise.resolve();
  const gen = typeGeneration;
  return new Promise((resolve) => {
    if (gen !== typeGeneration) {
      blockNeedsContinue = false;
      resolve();
      return;
    }
    if (eventEl) eventEl.classList.add('await-block');
    scrollEventBottom();

    const finish = () => {
      if (textContinueResolve !== finish) return;
      textContinueResolve = null;
      window.removeEventListener('keydown', onKey, true);
      clearBlockContinueUi();
      blockNeedsContinue = false;
      resolve();
    };
    const onKey = (e) => {
      if (currentTypedLine) return;
      if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
      e.preventDefault();
      e.stopPropagation();
      finish();
    };
    textContinueResolve = finish;
    window.addEventListener('keydown', onKey, true);
  });
}

function appendTypedLine(text, cssClass) {
  const raw = text === undefined || text === null ? '' : String(text);
  currentLines.push(raw);
  pendingLines.push(raw);
  mdebug.lines = currentLines;
  eventBlock.push(raw);

  const cooked = maybeGlitchText(raw);
  const display = cooked.text === '' ? '\u00a0' : cooked.text;
  const div = document.createElement('div');
  div.className = 'line line-enter'
    + (cssClass ? ' ' + cssClass : '')
    + (cooked.glitched ? ' glitch' : '');
  eventEl.appendChild(div);
  const gen = typeGeneration;
  scrollEventBottom();
  if (display === '\u00a0') {
    div.textContent = display;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let finished = false;
    let i = 0;
    function finish() {
      if (finished) return;
      finished = true;
      if (canDistort()) {
        moodFx.bindGlyph(div, display, 'text');
      } else {
        div.textContent = display;
      }
      freezeOldEventGlyphs();
      if (currentTypedLine && currentTypedLine.div === div) currentTypedLine = null;
      scrollEventBottom();
      resolve();
    }
    currentTypedLine = { div, finish };
    function tick() {
      if (finished) return;
      if (gen !== typeGeneration || i >= display.length) {
        finish();
        return;
      }
      div.textContent += display.charAt(i);
      i++;
      scrollEventBottom();
      setTimeout(tick, TYPE_DELAY_MS);
    }
    tick();
  }).then(() => {
    if (gen === typeGeneration && raw.trim()) blockNeedsContinue = true;
  });
}

async function appendOutputLine(text, kind) {
  if (kind === 'typed') {
    await appendTypedLine(text);
    return;
  }
  const raw = text === undefined || text === null ? '' : String(text);
  const trim = raw.trim();
  const isRule = /^-+$/.test(trim);
  const isNewDay = /^\d{4}年\d{1,2}月\d{1,2}日/.test(trim) && eventBlock.length > 2;
  if ((isRule || isNewDay) && blockNeedsContinue) {
    await waitForBlockContinue();
  }
  appendLine(raw, kind === 'instant' && raw.startsWith('---') ? 'rule' : undefined);
}

function drawRadar(subjects) {
  if (!radarEl || !radarEl.getContext) return;
  const ctx = radarEl.getContext('2d');
  const w = radarEl.width;
  const h = radarEl.height;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2 + 4;
  const R = Math.min(w, h) * 0.34;
  const axes = subjects && subjects.length ? subjects.slice(0, 12) : [];
  const n = Math.max(axes.length, 3);
  const maxV = 100;
  const distort = (moodFx && moodFx.getRadarDistort) ? moodFx.getRadarDistort() : { jitter: 0, phase: 0, glitchNames: false };
  const jitter = canDistort() ? (distort.jitter || 0) : 0;
  const phase = distort.phase || 0;

  function axisAngle(i) {
    let ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    if (jitter > 0) {
      ang += Math.sin(phase * 1.7 + i * 1.3) * jitter * 0.55
        + Math.cos(phase * 0.9 + i * 0.7) * jitter * 0.25;
    }
    return ang;
  }

  ctx.strokeStyle = '#2a333d';
  ctx.fillStyle = 'rgba(111,168,220,0.08)';
  for (let ring = 1; ring <= 4; ring++) {
    const r = (R * ring) / 4;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const ang = axisAngle(i);
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }

  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const v = axes[i] ? axes[i].value : 0;
    // Visual-only radius wobble — underlying subject value unchanged
    let t = Math.max(0, Math.min(1, v / maxV));
    if (jitter > 0) {
      t = Math.max(0.02, Math.min(1, t * (1 + Math.sin(phase * 2.1 + i) * jitter * 0.35)));
    }
    const ang = axisAngle(i);
    const x = cx + Math.cos(ang) * R * t;
    const y = cy + Math.sin(ang) * R * t;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = jitter > 0.3 ? 'rgba(200,80,90,0.28)' : 'rgba(111,168,220,0.28)';
  ctx.fill();
  ctx.strokeStyle = jitter > 0.3 ? '#d07080' : '#6fa8dc';
  ctx.stroke();

  ctx.fillStyle = jitter > 0 ? '#c09090' : '#8b97a5';
  ctx.font = '11px "IBM Plex Sans", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < n; i++) {
    const ang = axisAngle(i);
    const x = cx + Math.cos(ang) * (R + 16);
    const y = cy + Math.sin(ang) * (R + 16);
    let name = axes[i] ? axes[i].name : '';
    if (distort.glitchNames && canDistort() && name) {
      name = maybeGlitchText(name).text;
    }
    ctx.fillText(name, x, y);
  }
}

function renderDues(dues) {
  if (!dueListEl) return;
  dueListEl.innerHTML = '';
  if (!dues || !dues.length) return;
  for (let i = 0; i < dues.length; i++) {
    const li = document.createElement('li');
    const when = document.createElement('span');
    when.className = 'when';
    const label = document.createElement('span');
    const whenRaw = String(dues[i].when ?? '');
    const labelRaw = String(dues[i].label ?? '');
    if (canDistort() && moodFx && moodFx.bindGlyph) {
      moodFx.bindGlyph(when, whenRaw, 'text');
      moodFx.bindGlyph(label, labelRaw, 'text');
    } else {
      when.textContent = whenRaw;
      label.textContent = labelRaw;
    }
    li.appendChild(when);
    li.appendChild(label);
    dueListEl.appendChild(li);
  }
}

function relationNote(c) {
  const rel = c.relation || '陌生';
  if (rel === '陌生') return '几乎还没对上过话。名字记不牢。';
  if (rel === '认识') return '能认出彼此。偶尔点头。';
  if (rel === '朋友') return '会互相照应。心情不好时偶尔想到对方。';
  if (rel === '好友') return '可以交底。走廊里会停一下。';
  if (rel === '暧昧') return '说话时多停半拍。记忆有些发黏。';
  if (rel === '交往') return '靠近时呼吸会乱。不想弄丢。';
  return '关系说不清——像隔着一层雾。';
}

function paintSocialDetail(idx) {
  if (!socialDetailEl) return;
  const c = classmatesCache[idx];
  if (!c) {
    socialDetailEl.hidden = true;
    return;
  }
  socialSelectedIdx = idx;
  socialDetailEl.hidden = false;
  if (socialDetailNameEl) socialDetailNameEl.textContent = c.name || '？';
  if (socialDetailMetaEl) {
    socialDetailMetaEl.innerHTML = '';
    const rows = [
      ['性别', c.gender || '？'],
      ['关系', c.relation || '陌生'],
      ['好感', String(c.favor ?? 0)],
      ['标签', (c.tags && c.tags.length) ? c.tags.join(' / ') : '—'],
    ];
    for (let i = 0; i < rows.length; i++) {
      const dt = document.createElement('dt');
      dt.textContent = rows[i][0];
      const dd = document.createElement('dd');
      if (canDistort() && moodFx && moodFx.bindGlyph && i === 1) {
        moodFx.bindGlyph(dd, rows[i][1], 'text');
      } else {
        dd.textContent = rows[i][1];
      }
      socialDetailMetaEl.appendChild(dt);
      socialDetailMetaEl.appendChild(dd);
    }
  }
  if (socialDetailNoteEl) {
    const note = relationNote(c);
    if (canDistort() && moodFx && moodFx.bindGlyph) {
      moodFx.bindGlyph(socialDetailNoteEl, note, 'text');
    } else {
      socialDetailNoteEl.textContent = note;
    }
  }
  if (socialRosterEl) {
    const buttons = socialRosterEl.querySelectorAll('button');
    for (let i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-current', i === idx ? 'true' : 'false');
    }
  }
}

function renderSocialRoster(classmates) {
  classmatesCache = Array.isArray(classmates) ? classmates.slice() : [];
  if (classmatesBtn) {
    classmatesBtn.hidden = !(classmatesCache.length > 0);
    classmatesBtn.textContent = classmatesCache.length
      ? ('同学档案（' + classmatesCache.length + '）')
      : '同学档案';
  }
  if (!socialRosterEl) return;
  socialRosterEl.innerHTML = '';
  for (let i = 0; i < classmatesCache.length; i++) {
    const c = classmatesCache[i];
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    const name = document.createElement('span');
    name.className = 'social-name';
    name.textContent = c.name || '？';
    const favor = document.createElement('span');
    favor.className = 'social-favor';
    favor.textContent = String(c.favor ?? 0);
    const meta = document.createElement('span');
    meta.className = 'social-meta';
    const tagStr = (c.tags && c.tags.length) ? ' · ' + c.tags.join('/') : '';
    meta.textContent = (c.gender || '？') + ' · ' + (c.relation || '陌生') + tagStr;
    btn.appendChild(name);
    btn.appendChild(favor);
    btn.appendChild(meta);
    btn.addEventListener('click', () => paintSocialDetail(i));
    li.appendChild(btn);
    socialRosterEl.appendChild(li);
  }
  if (socialSelectedIdx >= 0 && socialSelectedIdx < classmatesCache.length) {
    paintSocialDetail(socialSelectedIdx);
  } else if (socialDetailEl) {
    socialDetailEl.hidden = true;
    socialSelectedIdx = -1;
  }
}

function openSocialModal() {
  if (!socialModal) return;
  renderSocialRoster(classmatesCache);
  socialModal.hidden = false;
  socialModal.setAttribute('aria-hidden', 'false');
  if (classmatesCache.length && socialSelectedIdx < 0) paintSocialDetail(0);
}

function closeSocialModal() {
  if (!socialModal) return;
  socialModal.hidden = true;
  socialModal.setAttribute('aria-hidden', 'true');
}

function renderStatusBar(snap) {
  if (!snap || !statusBarEl) return;
  lastHud = snap;
  statusBarEl.hidden = false;
  const date = (snap.year || '') + '年' + (snap.month || '') + '月' + (snap.day || '') + '日'
    + (snap.weekday ? ' ' + snap.weekday : '')
    + ' · ' + (snap.grade || '') + '年级第' + (snap.semester || '') + '学期';
  const paintStatus = (el, value) => {
    if (!el) return;
    const raw = String(value ?? '');
    // Live glyph flicker on HUD when mood is low (dynamic, not one-shot)
    if (canDistort() && moodFx && moodFx.bindGlyph) {
      moodFx.bindGlyph(el, raw, 'text');
    } else {
      el.textContent = raw;
    }
  };
  // Update moodFx first so glyphsActive reflects the new ratio
  if (moodFx) moodFx.update(snap.mood, snap.moodMax);
  paintStatus(statusDateEl, date);
  paintStatus(statusLiveEl, snap.live + '/' + snap.liveMax);
  paintStatus(statusMoodEl, snap.mood + '/' + snap.moodMax);
  meterLiveEl.style.width = pct(snap.live, snap.liveMax) + '%';
  meterMoodEl.style.width = pct(snap.mood, snap.moodMax) + '%';
  if (energyChipEl) energyChipEl.hidden = false;
  if (statusEnergyEl) {
    const nextEnergy = String(snap.energy ?? '—');
    const prevEnergy = statusEnergyEl.textContent;
    paintStatus(statusEnergyEl, nextEnergy);
    if (energyChipEl && prevEnergy !== nextEnergy && prevEnergy !== '—') {
      energyChipEl.classList.remove('energy-flash');
      void energyChipEl.offsetWidth;
      energyChipEl.classList.add('energy-flash');
    }
  }
  const gpa = typeof snap.gpa === 'number' ? snap.gpa.toFixed(2) : '0.00';
  paintStatus(statusGpaEl, 'GPA ' + gpa);
  paintStatus(statusIdEl, snap.nationality || '—');
  paintStatus(statusMoneyEl, '金钱 ' + (snap.money ?? '—'));
  drawRadar(snap.subjects || []);
  renderDues(snap.dues || []);
  renderSocialRoster(snap.classmates || []);
}

function paintCleanStatusFromHud(snap) {
  if (!snap || !statusBarEl) return;
  const date = (snap.year || '') + '年' + (snap.month || '') + '月' + (snap.day || '') + '日'
    + (snap.weekday ? ' ' + snap.weekday : '')
    + ' · ' + (snap.grade || '') + '年级第' + (snap.semester || '') + '学期';
  const set = (el, v) => { if (el) el.textContent = v; };
  set(statusDateEl, date);
  set(statusLiveEl, snap.live + '/' + snap.liveMax);
  set(statusMoodEl, snap.mood + '/' + snap.moodMax);
  set(statusEnergyEl, String(snap.energy ?? '—'));
  const gpa = typeof snap.gpa === 'number' ? snap.gpa.toFixed(2) : '0.00';
  set(statusGpaEl, 'GPA ' + gpa);
  set(statusIdEl, snap.nationality || '—');
  set(statusMoneyEl, '金钱 ' + (snap.money ?? '—'));
  meterLiveEl.style.width = pct(snap.live, snap.liveMax) + '%';
  meterMoodEl.style.width = pct(Math.max(0, snap.mood), snap.moodMax) + '%';
  drawRadar(snap.subjects || []);
  renderSocialRoster(snap.classmates || []);
  // dues: rewrite clean labels
  if (dueListEl && snap.dues) {
    dueListEl.innerHTML = '';
    for (let i = 0; i < snap.dues.length; i++) {
      const li = document.createElement('li');
      const when = document.createElement('span');
      when.className = 'when';
      when.textContent = snap.dues[i].when;
      const label = document.createElement('span');
      label.textContent = snap.dues[i].label;
      li.appendChild(when);
      li.appendChild(label);
      dueListEl.appendChild(li);
    }
  }
}

io.status = (snap) => {
  renderStatusBar(snap);
};

io.out = (text, kind = 'instant') => {
  const line = String(text);
  if (climaxHold || (moodFx && moodFx.isClimaxing())) {
    climaxBuffer.push({ text: line, kind });
    return outputChain;
  }
  outputChain = outputChain.then(async () => {
    if (moodFx) await moodFx.awaitClimax();
    if (climaxHold) {
      climaxBuffer.push({ text: line, kind });
      return;
    }
    return appendOutputLine(line, kind);
  });
  return outputChain;
};

io.clear = () => {
  typeGeneration++;
  abortTextContinue();
  blockNeedsContinue = false;
  clearBlockContinueUi();
  outputChain = Promise.resolve();
  currentTypedLine = null;
  lastChoiceRequest = null;
  lastChoiceOptions = null;
  lastChoiceYN = false;
  climaxHold = false;
  climaxBuffer = [];
  pendingReject = null;
  suppressMoodGlitch = false;
  gameFinished = false;
  lastHud = null;
  session.abortToResult = false;
  session.uiPrintedResult = false;
  if (eventEl) eventEl.innerHTML = '';
  if (briefEl) briefEl.innerHTML = '';
  eventBlock = [];
  currentLines = [];
  pendingLines = [];
  if (statusBarEl) statusBarEl.hidden = true;
  if (energyChipEl) energyChipEl.hidden = true;
  if (radarEl && radarEl.getContext) {
    const ctx = radarEl.getContext('2d');
    ctx.clearRect(0, 0, radarEl.width, radarEl.height);
  }
  if (dueListEl) dueListEl.innerHTML = '';
  classmatesCache = [];
  socialSelectedIdx = -1;
  if (classmatesBtn) classmatesBtn.hidden = true;
  if (socialRosterEl) socialRosterEl.innerHTML = '';
  if (socialDetailEl) socialDetailEl.hidden = true;
  closeSocialModal();
  if (moodFx) moodFx.reset();
  if (moodLab) moodLab.refresh();
};

io.onSave = ({ auto, ok, savedAt }) => {
  if (ok) {
    setStatus((auto ? '已自动备份到浏览器 ' : '已保存 ') + formatTime(savedAt), 'ok');
  } else {
    setStatus('自动备份失败（localStorage 不可用或空间不足）', 'warn');
  }
};

eventEl.addEventListener('click', () => {
  if (currentTypedLine) {
    currentTypedLine.finish();
    return;
  }
  if (textContinueResolve) {
    textContinueResolve();
    return;
  }
  if (!answerEl.disabled) answerEl.focus();
});

function formatTime(iso) {
  try {
    const d = iso ? new Date(iso) : new Date();
    return d.toLocaleTimeString('zh-CN', { hour12: false });
  } catch (e) {
    return '';
  }
}

function saveFileTimestamp(iso) {
  const d = iso ? new Date(iso) : new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + pad(d.getHours()) + pad(d.getMinutes());
}

function nonEmptyLines(lines) {
  return lines.map((l) => String(l).trim()).filter((l) => l !== '');
}

function lastNonEmpty(lines) {
  for (let i = lines.length - 1; i >= 0; i--) {
    if (String(lines[i]).trim() !== '') return String(lines[i]).trim();
  }
  return '';
}

function detectOptions(lines, request) {
  const clean = nonEmptyLines(lines);
  if (clean.length === 0) return [];
  let i = clean.length - 1;
  let skipped = 0;
  while (i >= 0 && !/^\d+\.\s*\S/.test(clean[i]) && skipped < 2) {
    i--;
    skipped++;
  }
  const run = [];
  while (i >= 0) {
    const m = clean[i].match(/^(\d+)\.\s*(.*)$/);
    if (!m) break;
    run.unshift({ num: parseInt(m[1], 10), text: clean[i] });
    i--;
  }
  if (run.length < 2) return [];
  if (request && request.min !== undefined && request.max !== undefined) {
    for (const opt of run) {
      if (opt.num < request.min || opt.num > request.max) return [];
    }
  }
  return run;
}

function clearChoices() {
  choicesEl.innerHTML = '';
}

function sameRequest(a, b) {
  return !!a && !!b && a.type === b.type && a.min === b.min && a.max === b.max;
}

function inputRetry() {
  return pendingLines.some((l) => /输入不能为空|输入无效|请输入 Y 或 N/.test(String(l)));
}

function rememberChoices(request, options, isYN) {
  lastChoiceRequest = { type: request.type, min: request.min, max: request.max };
  lastChoiceOptions = options && options.length >= 2 ? options : null;
  lastChoiceYN = isYN;
}

function renderLastChoices(request) {
  if (!sameRequest(lastChoiceRequest, request)) return false;
  if (lastChoiceYN) {
    addChoiceButton('是 (Y)', 'Y', 'quick');
    addChoiceButton('否 (N)', 'N', 'quick');
    answerEl.placeholder = '可输入 Y / N，或其他内容（如 skip）';
    return true;
  }
  if (request.type === 'number' && lastChoiceOptions && lastChoiceOptions.length >= 2) {
    if (lastChoiceOptions.length <= MAX_OPTION_BUTTONS) {
      for (const opt of lastChoiceOptions) addChoiceButton(opt.text, String(opt.num));
      answerEl.placeholder = '点击上方选项，或在输入框输入序号';
    } else {
      answerEl.placeholder = request.min !== undefined
        ? `请输入 ${request.min}-${request.max} 之间的序号`
        : '请输入序号';
    }
    return true;
  }
  return false;
}

function addChoiceButton(label, value, cssClass) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'choice' + (cssClass ? ' ' + cssClass : '');
  btn.textContent = label;
  btn.dataset.value = value;
  btn.style.setProperty('--enter-i', String(choicesEl.children.length));
  btn.addEventListener('click', () => submitAnswer(value));
  choicesEl.appendChild(btn);
}

function renderChoices(request) {
  clearChoices();
  if (moodFx && moodFx.isClimaxing()) {
    answerEl.disabled = true;
    answerEl.placeholder = '……';
    return;
  }
  const lastLine = lastNonEmpty(pendingLines);
  const isYN = (request.type === 'yn')
    || /Y\/N|y\/n|Y 或 N|y 或 n/.test(lastLine);

  if (inputRetry() && renderLastChoices(request)) {
    if (moodFx) moodFx.afterRenderChoices(choicesEl);
    return;
  }

  if (isYN) {
    addChoiceButton('是 (Y)', 'Y', 'quick');
    addChoiceButton('否 (N)', 'N', 'quick');
    answerEl.placeholder = '可输入 Y / N，或其他内容（如 skip）';
    rememberChoices(request, [], true);
    if (moodFx) moodFx.afterRenderChoices(choicesEl);
    return;
  }

  const options = detectOptions(pendingLines, request);
  rememberChoices(request, options, false);
  if (request.type === 'number' && options.length >= 2) {
    if (options.length <= MAX_OPTION_BUTTONS) {
      for (const opt of options) addChoiceButton(opt.text, String(opt.num));
      answerEl.placeholder = '点击上方选项，或在输入框输入序号';
    } else {
      answerEl.placeholder = request.min !== undefined
        ? `请输入 ${request.min}-${request.max} 之间的序号`
        : '请输入序号';
    }
    if (moodFx) moodFx.afterRenderChoices(choicesEl);
    return;
  }

  if (request.type === 'number') {
    answerEl.placeholder = (request.min !== undefined && request.max !== undefined)
      ? `请输入 ${request.min}-${request.max} 之间的数字`
      : '请输入数字';
  } else if (request.type === 'yn') {
    answerEl.placeholder = '可输入 Y / N';
  } else {
    answerEl.placeholder = '输入内容后按回车';
  }
}

function submitAnswer(value) {
  if (!pendingResolve) return;
  if (moodFx && moodFx.isClimaxing()) return;
  if (value === '__hallucination__') return;
  const resolve = pendingResolve;
  pendingResolve = null;
  pendingReject = null;
  currentRequest = null;
  mdebug.pending = null;
  const echo = String(value);
  appendLine('> ' + echo, 'echo');
  pendingLines = [];
  answerEl.value = '';
  answerEl.disabled = false;
  clearChoices();
  answerEl.focus();
  resolve(echo);
}

function abortAskForResult() {
  session.abortToResult = true;
  if (!pendingReject && !pendingResolve) return;
  const rej = pendingReject;
  pendingResolve = null;
  pendingReject = null;
  currentRequest = null;
  mdebug.pending = null;
  clearChoices();
  if (rej) rej(new ResultException());
}

io.ask = (request) => {
  askCount++;
  return new Promise((resolve, reject) => {
    pendingResolve = resolve;
    pendingReject = reject;
    outputChain.then(() => {
      if (pendingResolve !== resolve) return;
      if (session.abortToResult) {
        pendingResolve = null;
        pendingReject = null;
        reject(new ResultException());
        return;
      }
      // Choices already wait for input — clear block gate without an extra pause.
      blockNeedsContinue = false;
      clearBlockContinueUi();
      if (autoAnswerOnce !== null) {
        const value = autoAnswerOnce;
        autoAnswerOnce = null;
        submitAnswer(value);
        return;
      }
      currentRequest = request;
      mdebug.pending = request;
      mdebug.askCount = askCount;
      renderChoices(request);
      answerEl.disabled = false;
      answerEl.focus();
    });
  });
};

function sendFromInput() {
  const raw = String(answerEl.value || '').trim();
  if (moodLab && moodLab.tryCommand(raw)) {
    answerEl.value = '';
    return;
  }
  if (!pendingResolve || answerEl.disabled) return;
  submitAnswer(answerEl.value);
}

sendBtn.addEventListener('click', sendFromInput);
answerEl.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter') {
    ev.preventDefault();
    sendFromInput();
  }
});

if (classmatesBtn) {
  classmatesBtn.addEventListener('click', () => openSocialModal());
}
if (socialModal) {
  socialModal.addEventListener('click', (ev) => {
    const t = ev.target;
    if (t && t.closest && t.closest('[data-close-social]')) closeSocialModal();
  });
}
window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && socialModal && !socialModal.hidden) {
    closeSocialModal();
  }
});

async function saveToFile() {
  let parsed;
  let pretty;
  try {
    const snapshot = engine.snapshotJSON();
    parsed = JSON.parse(snapshot);
    if (!parsed.player) {
      setStatus('游戏尚未开始（或尚未创建角色），无法保存', 'warn');
      return;
    }
    pretty = JSON.stringify(parsed, null, 2);
  } catch (e) {
    setStatus('保存失败：' + e.message, 'warn');
    return;
  }
  const filename = 'mysteriousgame-save-' + saveFileTimestamp(parsed.savedAt) + '.json';

  if (typeof window.showSaveFilePicker === 'function') {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [{ description: 'Mysterious Game 存档 (JSON)', accept: { 'application/json': ['.json'] } }],
      });
      const writable = await handle.createWritable();
      await writable.write(pretty);
      await writable.close();
      setStatus('已保存到文件：' + (handle.name || filename), 'ok');
      return;
    } catch (e) {
      if (e && (e.name === 'AbortError' || e.code === 20)) {
        setStatus('已取消保存', 'warn');
        return;
      }
    }
  }

  try {
    const blob = new Blob([pretty], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    setStatus('已保存到文件（浏览器下载）：' + filename, 'ok');
  } catch (e) {
    setStatus('保存到文件失败：' + e.message, 'warn');
  }
}

function resetPendingInputUiForRestart() {
  pendingResolve = null;
  pendingReject = null;
  currentRequest = null;
  pendingLines = [];
  mdebug.pending = null;
  answerEl.value = '';
  answerEl.disabled = true;
  clearChoices();
  climaxHold = false;
  climaxBuffer = [];
  suppressMoodGlitch = false;
  lastHud = null;
  session.abortToResult = false;
  session.uiPrintedResult = false;
  if (moodFx) moodFx.reset();
}

async function runEngine() {
  try {
    await engine.start();
    gameFinished = true;
    setStatus('游戏已结束。可点击“刷新页面”重新开始，或从文件读档。', 'ok');
  } catch (e) {
    console.error(e);
    appendLine('[界面错误] 游戏运行出现异常：' + (e && e.message ? e.message : String(e)), 'rule');
    setStatus('游戏运行出现异常，请查看控制台。', 'warn');
  }
}

async function applyLoadedSave(text, filename) {
  const validation = engine.validateSaveJSON(text);
  if (!validation.ok) {
    setStatus('读档失败（文件无效）：' + validation.error, 'warn');
    return;
  }
  engine.queueFileLoad(text);
  autoAnswerOnce = 'Y';
  gameFinished = false;
  resetPendingInputUiForRestart();
  const s = validation.summary;
  setStatus('正在从文件读档：' + filename + '（' + s.date + '，' + s.playerName + '）…', 'ok');
  await runEngine();
}

async function handleFile(file) {
  if (!file) return;
  try {
    const text = await file.text();
    await applyLoadedSave(text, file.name);
  } catch (e) {
    setStatus('读取文件失败：' + e.message, 'warn');
  }
}

async function loadFromFile() {
  if (typeof window.showOpenFilePicker === 'function') {
    try {
      const handles = await window.showOpenFilePicker({
        multiple: false,
        types: [{ description: 'Mysterious Game 存档 (JSON)', accept: { 'application/json': ['.json'] } }],
      });
      const file = await handles[0].getFile();
      await handleFile(file);
      return;
    } catch (e) {
      if (e && (e.name === 'AbortError' || e.code === 20)) {
        setStatus('已取消读档', 'warn');
        return;
      }
    }
  }
  loadFileInput.click();
}

saveFileBtn.addEventListener('click', () => { saveToFile(); });
loadFileBtn.addEventListener('click', () => { loadFromFile(); });
loadFileInput.addEventListener('change', async () => {
  const file = loadFileInput.files && loadFileInput.files[0];
  loadFileInput.value = '';
  await handleFile(file);
});

clearBtn.addEventListener('click', () => {
  if (window.confirm('确定要删除浏览器中的自动备份吗？（本地 JSON 存档文件不受影响）')) {
    engine.clearSave();
    setStatus('已清除浏览器自动备份', 'ok');
  }
});

reloadBtn.addEventListener('click', () => {
  window.location.reload();
});

function applyLabMoodToUi(mood, moodMax) {
  if (mood > 0) {
    climaxHold = false;
    climaxBuffer = [];
    session.abortToResult = false;
    session.uiPrintedResult = false;
    suppressMoodGlitch = false;
  }
  if (lastHud) {
    lastHud.mood = mood;
    lastHud.moodMax = moodMax;
    renderStatusBar(lastHud);
  } else if (moodFx) {
    moodFx.update(mood, moodMax);
  }
  rebuildTextsForMood();
  if (moodLab) moodLab.refresh();
}

async function settleAfterClimax() {
  const c = engine.main.character;
  if (!c) {
    answerEl.disabled = false;
    return;
  }
  // Only settle when still at/below zero (lab may have raised mood mid-sequence)
  if (c.getMood() > 0) {
    suppressMoodGlitch = false;
    answerEl.disabled = false;
    answerEl.placeholder = '输入后回车，或点上方选项';
    rebuildTextsForMood();
    if (moodLab) moodLab.refresh();
    return;
  }
  if (c.getMood() >= 0) c.setMood(-1);

  // Settlement must be readable — wipe all negative FX and freeze until next run.
  suppressMoodGlitch = true;
  clearChoices();
  if (moodFx) moodFx.clearEffects();
  if (lastHud) paintCleanStatusFromHud(lastHud);
  rebuildTextsForMood();

  const already = currentLines.some((l) => String(l).includes('你已触发结局判定'));
  if (!already && !session.uiPrintedResult) {
    session.uiPrintedResult = true;
    archiveEventBlock();
    await appendOutputLine(c.getName() + '，你已触发结局判定', 'instant');
    await appendOutputLine('----------------------------------------------------------', 'instant');
    await appendOutputLine(findresult(c), 'instant');
  }

  abortAskForResult();
  answerEl.disabled = false;
  answerEl.placeholder = '输入 Y 重新开始 / N 结束';
  setStatus('已进入结局结算', 'ok');
  if (moodLab) moodLab.refresh();
}

const mdebug = {
  pending: null,
  askCount: 0,
  lines: [],
  saveKey: SAVE_KEY,
  snapshot() {
    try { return engine.snapshotJSON(); } catch (e) { return null; }
  },
  hasSave() {
    try { return engine.hasSave(); } catch (e) { return false; }
  },
  send(value) { submitAnswer(value); },
  isFinished() { return gameFinished; },
  isWaiting() { return pendingResolve !== null; },
  hud() { return lastHud; },
  moodFx() { return moodFx; },
  lab() { if (moodLab) moodLab.show(); },
  mood(value) {
    if (!moodLab) return null;
    if (typeof value === 'string' && value.endsWith('%')) {
      moodLab.setMoodRatio(parseFloat(value) / 100);
    } else {
      moodLab.setMood(Number(value));
    }
    return engine.main.character ? engine.main.character.getMood() : null;
  },
  moodRatio(r) {
    if (moodLab) moodLab.setMoodRatio(r);
  },
};
window.__mg = mdebug;

moodFx = createMoodFx({
  appEl,
  fxRoot,
  submitAnswer,
  onAnimFrame() {
    if (!lastHud || !canDistort()) return;
    const distort = moodFx && moodFx.getRadarDistort && moodFx.getRadarDistort();
    if (!distort || !distort.jitter) return;
    drawRadar(lastHud.subjects || []);
  },
  onClimaxStart() {
    climaxHold = true;
    clearChoices();
    answerEl.disabled = true;
    answerEl.placeholder = '……';
    // mood==0 is not suicide in engine; nudge to <0 so settlement text matches
    try {
      const c = engine.main.character;
      if (c && c.getMood() === 0) c.setMood(-1);
    } catch (e) { /* ignore */ }
  },
  onClimaxDone() {
    climaxHold = false;
    const chain = flushClimaxBuffer();
    Promise.resolve(chain)
      .then(() => settleAfterClimax())
      .catch((e) => console.error(e));
  },
});

moodLab = createMoodLab({
  getCharacter: () => engine.main.character || null,
  getMoodFx: () => moodFx,
  onMoodChanged: applyLabMoodToUi,
  setStatus,
});

async function boot() {
  if (engine.hasSave()) {
    try {
      const parsed = JSON.parse(storage.loadSave());
      setStatus('检测到浏览器自动备份（保存于 ' + new Date(parsed.savedAt).toLocaleString('zh-CN', { hour12: false }) + '）。可在读档提示中选择“是”，或使用“从文件读档”。', 'ok');
    } catch (e) {
      setStatus('检测到浏览器自动备份。可在读档提示中选择“是”，或使用“从文件读档”。', 'ok');
    }
  } else {
    setStatus('尚无存档。每天结束时会自动备份到浏览器；“保存到文件”可保存为本地 JSON。');
  }
  await runEngine();
}

boot();
