/* UI layer: DOM rendering, choice buttons, text input, JSON file save/load.
 *
 * This file is the only place that touches the DOM / browser APIs.  The game
 * engine (js/engine/*) stays completely host-agnostic: it only calls io.out /
 * io.ask / io.storage.
 *
 * Manual save/load uses local JSON files as the primary mechanism:
 *   - save: File System Access API showSaveFilePicker() when available
 *           (Chrome/Edge, HTTPS or localhost), otherwise Blob + <a download>.
 *   - load: showOpenFilePicker() when available, otherwise <input type=file>.
 * localStorage is kept only as an automatic daily crash-protection backup.
 */

import { io } from '../engine/io.js';
import * as engine from '../engine/main.js';

const SAVE_KEY = 'mysteriousgame.save';
const MAX_OPTION_BUTTONS = 6;
const TYPE_DELAY_MS = new URLSearchParams(window.location.search).has('fast') ? 0 : 25;

const logEl = document.getElementById('log');
const choicesEl = document.getElementById('choices');
const answerEl = document.getElementById('answer');
const sendBtn = document.getElementById('sendBtn');
const saveFileBtn = document.getElementById('saveFileBtn');
const loadFileBtn = document.getElementById('loadFileBtn');
const loadFileInput = document.getElementById('loadFileInput');
const clearBtn = document.getElementById('clearBtn');
const reloadBtn = document.getElementById('reloadBtn');
const saveStatusEl = document.getElementById('saveStatus');

/* ==================== storage adapter (localStorage backup) ==================== */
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

/* ==================== log rendering ==================== */
let currentLines = [];
let pendingLines = [];
let pendingResolve = null;
let currentRequest = null;
let askCount = 0;
let gameFinished = false;
let autoAnswerOnce = null;
let outputChain = Promise.resolve();
let typeGeneration = 0;
let currentTypedLine = null;
let lastChoiceRequest = null;
let lastChoiceOptions = null;
let lastChoiceYN = false;

function isNearBottom() {
  return logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight < 80;
}

function scrollToBottom() {
  logEl.scrollTop = logEl.scrollHeight;
}

function appendLine(text, cssClass) {
  const div = document.createElement('div');
  div.className = 'line' + (cssClass ? ' ' + cssClass : '');
  div.textContent = text === '' ? '\u00a0' : text;
  logEl.appendChild(div);
  currentLines.push(text);
  pendingLines.push(text);
  mdebug.lines = currentLines;
  if (isNearBottom()) scrollToBottom();
}

/* main.print() lines are typed character-by-character like the desktop build.
 * printline()/printoptions() lines are emitted as instant lines. */
function appendTypedLine(text, cssClass) {
  const display = text === '' ? '\u00a0' : text;
  const div = document.createElement('div');
  div.className = 'line' + (cssClass ? ' ' + cssClass : '');
  logEl.appendChild(div);
  currentLines.push(text);
  pendingLines.push(text);
  mdebug.lines = currentLines;
  const gen = typeGeneration;
  if (isNearBottom()) scrollToBottom();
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
      div.textContent = display;
      if (currentTypedLine && currentTypedLine.div === div) currentTypedLine = null;
      if (isNearBottom()) scrollToBottom();
      resolve();
    }
    currentTypedLine = { div, finish };
    function tick() {
      if (finished) return;
      if (gen !== typeGeneration || i >= display.length) { finish(); return; }
      div.textContent += display.charAt(i);
      i++;
      if (isNearBottom()) scrollToBottom();
      setTimeout(tick, TYPE_DELAY_MS);
    }
    tick();
  });
}

function appendOutputLine(text, kind) {
  if (kind === 'typed') {
    return appendTypedLine(text);
  }
  appendLine(text);
  return Promise.resolve();
}

function setStatus(text, kind) {
  saveStatusEl.textContent = text;
  saveStatusEl.className = 'status' + (kind ? ' ' + kind : '');
}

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

io.out = (text, kind = 'instant') => {
  const line = String(text);
  outputChain = outputChain.then(() => appendOutputLine(line, kind));
  return outputChain;
};
io.clear = () => {
  typeGeneration++;
  outputChain = Promise.resolve();
  currentTypedLine = null;
  lastChoiceRequest = null;
  lastChoiceOptions = null;
  lastChoiceYN = false;
  logEl.innerHTML = '';
  currentLines = [];
  pendingLines = [];
};
io.onSave = ({ auto, ok, savedAt }) => {
  if (ok) {
    setStatus((auto ? '已自动备份到浏览器 ' : '已保存 ') + formatTime(savedAt), 'ok');
  } else {
    setStatus('自动备份失败（localStorage 不可用或空间不足）', 'warn');
  }
};

/* Original Swing behavior: clicking the text area immediately prints the
 * remainder of the currently typing line (the next line still types). */
logEl.addEventListener('click', () => {
  if (currentTypedLine) currentTypedLine.finish();
  if (!answerEl.disabled) answerEl.focus();
});

/* ==================== option detection ==================== */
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
  /* allow up to 2 trailing non-option prompt lines (e.g. "专业序号：") */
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
  /* The engine re-asks the same question after rejecting invalid input, but it
   * does not re-print the options/prompt.  Detect that case. */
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
  btn.addEventListener('click', () => submitAnswer(value));
  choicesEl.appendChild(btn);
}

function renderChoices(request) {
  clearChoices();
  const lastLine = lastNonEmpty(pendingLines);
  const isYN = (request.type === 'yn')
    || /Y\/N|y\/n|Y 或 N|y 或 n/.test(lastLine);

  if (inputRetry() && renderLastChoices(request)) return;

  if (isYN) {
    addChoiceButton('是 (Y)', 'Y', 'quick');
    addChoiceButton('否 (N)', 'N', 'quick');
    answerEl.placeholder = '可输入 Y / N，或其他内容（如 skip）';
    rememberChoices(request, [], true);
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

/* ==================== input plumbing ==================== */
function submitAnswer(value) {
  if (!pendingResolve) return;
  const resolve = pendingResolve;
  pendingResolve = null;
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

io.ask = (request) => {
  askCount++;
  return new Promise((resolve) => {
    pendingResolve = resolve;
    /* Wait for the typewriter to finish the preceding output before showing
     * the pending input (and its choice buttons). */
    outputChain.then(() => {
      if (pendingResolve !== resolve) return;
      if (autoAnswerOnce !== null) {
        const value = autoAnswerOnce;
        autoAnswerOnce = null;
        /* Auto-answer is used by the "load from file" flow to pick Y at the
         * 读档 prompt without requiring an extra click. */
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
  if (!pendingResolve || answerEl.disabled) return;
  /* Empty input is deliberately allowed: the game prints "输入不能为空，请重新输入。"
   * exactly like the Java implementation. */
  submitAnswer(answerEl.value);
}

sendBtn.addEventListener('click', sendFromInput);
answerEl.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter') {
    ev.preventDefault();
    sendFromInput();
  }
});

/* ==================== save to local JSON file ==================== */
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
      /* any other failure: fall back to a normal download */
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

/* ==================== load from local JSON file ==================== */
function resetPendingInputUiForRestart() {
  pendingResolve = null;
  currentRequest = null;
  pendingLines = [];
  pendingLines.length = 0;
  mdebug.pending = null;
  answerEl.value = '';
  answerEl.disabled = true;
  clearChoices();
}

async function runEngine(reason) {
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
  /* Queue the file content and soft-restart the engine session; the startup
   * 读档 prompt is answered automatically with Y. */
  engine.queueFileLoad(text);
  autoAnswerOnce = 'Y';
  gameFinished = false;
  resetPendingInputUiForRestart();
  const s = validation.summary;
  setStatus('正在从文件读档：' + filename + '（' + s.date + '，' + s.playerName + '）…', 'ok');
  await runEngine('file-load');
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
      /* fall through to the file-input fallback */
    }
  }
  loadFileInput.click();
}

saveFileBtn.addEventListener('click', () => {
  saveToFile();
});
loadFileBtn.addEventListener('click', () => {
  loadFromFile();
});
loadFileInput.addEventListener('change', async () => {
  const file = loadFileInput.files && loadFileInput.files[0];
  loadFileInput.value = '';
  await handleFile(file);
});

/* ==================== localStorage backup / reload ==================== */
clearBtn.addEventListener('click', () => {
  if (window.confirm('确定要删除浏览器中的自动备份吗？（本地 JSON 存档文件不受影响）')) {
    engine.clearSave();
    setStatus('已清除浏览器自动备份', 'ok');
  }
});

reloadBtn.addEventListener('click', () => {
  window.location.reload();
});

/* ==================== debug hook for automated browser tests ==================== */
const mdebug = {
  pending: null,
  askCount: 0,
  lines: [],
  saveKey: SAVE_KEY,
  snapshot() {
    try {
      return engine.snapshotJSON();
    } catch (e) {
      return null;
    }
  },
  hasSave() {
    try {
      return engine.hasSave();
    } catch (e) {
      return false;
    }
  },
  send(value) {
    submitAnswer(value);
  },
  isFinished() {
    return gameFinished;
  },
  isWaiting() {
    return pendingResolve !== null;
  },
};
window.__mg = mdebug;

/* ==================== boot ==================== */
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
  await runEngine('boot');
}

boot();
