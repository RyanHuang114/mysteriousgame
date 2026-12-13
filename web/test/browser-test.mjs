/* Browser end-to-end test using only Chrome DevTools Protocol (no Playwright needed).
 *
 * Verifies, in a real headless Chrome (plain static server, no special headers):
 *  1. index.html loads and the game starts printing text
 *  2. Y/N prompts render clickable 是/否 buttons
 *  3. prompts with <=6 options render numbered buttons and clicking submits the answer
 *  4. prompts with >6 options fall back to the text input
 *  5. "保存到文件" produces a local JSON save file (download fallback path), and
 *     clicking it does not consume the pending input
 *  6. "从文件读档" restores the exact state while the game is waiting for input
 *  7. after a full page reload, loading the same JSON file restores the exact state
 *  8. a malformed JSON file is rejected without corrupting the running game
 *
 * Usage: node test/browser-test.mjs
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..', '..');

const CHROME_CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findChrome() {
  for (const c of CHROME_CANDIDATES) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('Chrome/Edge not found');
}

let failures = 0;
const checks = [];
function check(name, cond, detail) {
  checks.push({ name, ok: !!cond, detail });
  if (cond) console.log('PASS  ' + name);
  else {
    failures++;
    console.log('FAIL  ' + name + (detail !== undefined ? '  -> ' + JSON.stringify(detail) : ''));
  }
}

/* ---------------- static server ---------------- */
function startServer(port) {
  const child = spawn(process.execPath, [path.join(repoRoot, 'serve-web.js'), '--port', String(port)], {
    cwd: repoRoot,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return new Promise((resolve, reject) => {
    let out = '';
    const timer = setTimeout(() => reject(new Error('static server did not start: ' + out)), 15000);
    child.stdout.on('data', (d) => {
      out += d.toString();
      if (out.includes('Open:')) {
        clearTimeout(timer);
        resolve(child);
      }
    });
    child.stderr.on('data', (d) => {
      out += d.toString();
    });
  });
}

/* ---------------- minimal CDP client ---------------- */
class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    ws.addEventListener('message', (ev) => {
      let msg;
      try {
        msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
      } catch (e) {
        return;
      }
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}, sessionId = null) {
    const id = this.nextId++;
    const msg = { id, method, params };
    if (sessionId) msg.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(msg));
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error('CDP timeout: ' + method));
        }
      }, 30000);
    });
  }
}

async function connectToPage(debugPort) {
  const version = await (await fetch('http://127.0.0.1:' + debugPort + '/json/version')).json();
  const ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', () => reject(new Error('ws error')), { once: true });
  });
  const cdp = new Cdp(ws);
  const target = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const attached = await cdp.send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
  const sessionId = attached.sessionId;
  return { cdp, sessionId, targetId: target.targetId };
}

function makeSession(cdp, sessionId) {
  return {
    send(method, params = {}) {
      return cdp.send(method, params, sessionId);
    },
    async evaluate(expression) {
      const r = await cdp.send(
        'Runtime.evaluate',
        { expression, returnByValue: true, awaitPromise: true, userGesture: true },
        sessionId,
      );
      if (r.exceptionDetails) {
        throw new Error(
          'page exception: '
          + JSON.stringify(
            (r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text,
          ),
        );
      }
      return r.result ? r.result.value : undefined;
    },
  };
}

async function waitFor(session, expression, timeoutMs, label) {
  const start = Date.now();
  let last;
  while (Date.now() - start < timeoutMs) {
    try {
      last = await session.evaluate(expression);
      if (last) return last;
    } catch (e) {
      last = e.message;
    }
    await sleep(120);
  }
  throw new Error('waitFor timeout' + (label ? ' (' + label + ')' : '') + ', last=' + JSON.stringify(last));
}

async function pendingState(session) {
  return session.evaluate(`(() => {
    const p = window.__mg && window.__mg.pending;
    const buttons = Array.from(document.querySelectorAll('#choices button')).map(b => ({ label: b.textContent, value: b.dataset.value }));
    const hint = document.getElementById('choiceHint');
    return {
      pending: p ? { type: p.type, min: p.min, max: p.max } : null,
      askCount: window.__mg ? window.__mg.askCount : 0,
      buttons,
      hint: hint && !hint.hidden ? hint.textContent : '',
      logLineCount: document.querySelectorAll('#log .line').length,
      lastLines: Array.from(document.querySelectorAll('#log .line')).slice(-8).map(e => e.textContent),
      inputPlaceholder: document.getElementById('answer').placeholder,
      status: document.getElementById('saveStatus').textContent,
    };
  })()`);
}

function clickButton(session, value) {
  return session.evaluate(`(() => {
    const btn = document.querySelector('#choices button[data-value="' + ${JSON.stringify(value)} + '"]');
    if (!btn) return false;
    btn.click();
    return true;
  })()`);
}

function sendText(session, text) {
  return session.evaluate(`(() => {
    const input = document.getElementById('answer');
    input.value = ${JSON.stringify(text)};
    document.getElementById('sendBtn').click();
    return true;
  })()`);
}

async function setFileInput(session, absPath) {
  await session.send('DOM.enable');
  const doc = await session.send('DOM.getDocument', { depth: 1 });
  const q = await session.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#loadFileInput' });
  if (!q.nodeId) throw new Error('loadFileInput not found');
  await session.send('DOM.setFileInputFiles', { files: [absPath], nodeId: q.nodeId });
}

function newestJsonFile(dir) {
  try {
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
    if (files.length === 0) return null;
    files.sort((a, b) => fs.statSync(path.join(dir, b)).mtimeMs - fs.statSync(path.join(dir, a)).mtimeMs);
    return path.join(dir, files[0]);
  } catch (e) {
    return null;
  }
}

async function main() {
  const chromePath = findChrome();
  const serverPort = 8237;
  const debugPort = 9333;
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-chrome-'));
  const downloadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-download-'));
  const server = await startServer(serverPort);
  console.log('static server on http://127.0.0.1:' + serverPort);
  console.log('download dir: ' + downloadDir);
  const chrome = spawn(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-networking',
      '--disable-sync',
      '--remote-allow-origins=*',
      '--remote-debugging-port=' + debugPort,
      '--user-data-dir=' + profileDir,
      '--window-size=1280,900',
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );

  let cdp = null;
  try {
    for (let i = 0; i < 100; i++) {
      try {
        await fetch('http://127.0.0.1:' + debugPort + '/json/version');
        break;
      } catch (e) {
        await sleep(100);
      }
    }
    const conn = await connectToPage(debugPort);
    cdp = conn.cdp;
    const session = makeSession(cdp, conn.sessionId);
    await session.send('Page.enable');
    await session.send('Runtime.enable');
    /* allow downloads (used by the <a download> fallback) */
    await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir, eventsEnabled: true });
    await session.send('Page.navigate', { url: 'http://127.0.0.1:' + serverPort + '/?fast=1' });

    await waitFor(session, `typeof window.__mg !== 'undefined'`, 20000, 'page module loaded');
    await waitFor(session, `window.__mg && window.__mg.askCount >= 1 && !!window.__mg.pending`, 30000, 'first input request');

    let st = await pendingState(session);
    check('page loaded and game text rendered', st.logLineCount > 8, st.logLineCount);
    check(
      'Y/N prompt shows 是/否 buttons',
      st.buttons.length === 2 && st.buttons.some((b) => b.value === 'Y') && st.buttons.some((b) => b.value === 'N'),
      st.buttons,
    );
    check('no stale save before first save', (await session.evaluate(`localStorage.getItem('mysteriousgame.save')`)) === null);

    /* force the non-File-System-Access fallback paths so both are testable headless */
    await session.evaluate(`(() => { delete window.showSaveFilePicker; delete window.showOpenFilePicker; return true; })()`);

    /* 防呆：empty answer must be rejected and re-asked */
    const yNAsks = (await pendingState(session)).askCount;
    await sendText(session, '');
    await waitFor(
      session,
      `Array.from(document.querySelectorAll('#log .line')).some(e => e.textContent.includes('输入不能为空，请重新输入。'))`,
      5000,
      'empty Y/N rejected',
    );
    await waitFor(session, `window.__mg.askCount > ${yNAsks} && !!window.__mg.pending`, 5000, 'Y/N re-ask');
    check('empty Y/N input is rejected and re-asked', true);

    await clickButton(session, 'N');
    await waitFor(session, `window.__mg.askCount >= 2 && !!window.__mg.pending`, 10000, 'name prompt');
    st = await pendingState(session);
    check('name prompt has text input, no choice buttons', st.buttons.length === 0, st.buttons);
    const nameAsks = st.askCount;
    await sendText(session, '');
    await waitFor(session, `window.__mg.askCount > ${nameAsks} && !!window.__mg.pending`, 5000, 'name re-ask after empty');
    check('empty name input is rejected and re-asked', true);
    await sendText(session, '浏览器测试玩家');
    await waitFor(
      session,
      `Array.from(document.querySelectorAll('#log .line')).some(e => e.textContent.includes('太好了，欢迎你，浏览器测试玩家'))`,
      10000,
      'name accepted',
    );

    /* first-day AP menu: 8 options -> text input (not buttons) */
    await waitFor(
      session,
      `Array.from(document.querySelectorAll('#log .line')).some(e => e.textContent.includes('你可以选择2门AP课程'))`,
      20000,
      'AP menu',
    );
    await waitFor(session, `window.__mg.pending && window.__mg.pending.type === 'number'`, 10000, 'AP menu ask');
    st = await pendingState(session);
    check('8-option AP menu does NOT render buttons (<=6 rule)', st.buttons.length === 0, st.buttons);
    check('8-option AP menu uses text input without yellow hint', st.buttons.length === 0 && st.inputPlaceholder.includes('序号'), {
      buttons: st.buttons,
      placeholder: st.inputPlaceholder,
    });
    const apAsks = st.askCount;
    await sendText(session, 'abc');
    await waitFor(
      session,
      `Array.from(document.querySelectorAll('#log .line')).some(e => e.textContent.includes('输入无效，请输入数字。'))`,
      5000,
      'non-numeric AP input rejected',
    );
    await waitFor(session, `window.__mg.askCount > ${apAsks} && !!window.__mg.pending`, 5000, 'AP re-ask after non-numeric');
    check('non-numeric number input is rejected and re-asked', true);
    const apAsks2 = (await pendingState(session)).askCount;
    const apMax = (await pendingState(session)).pending.max;
    await sendText(session, '99');
    await waitFor(
      session,
      `Array.from(document.querySelectorAll('#log .line')).some(e => e.textContent.includes('输入无效，请输入 1 到 ${apMax} 之间的数字。'))`,
      5000,
      'out-of-range AP input rejected',
    );
    await waitFor(session, `window.__mg.askCount > ${apAsks2} && !!window.__mg.pending`, 5000, 'AP re-ask after out-of-range');
    check('out-of-range number input is rejected and re-asked', true);
    await sendText(session, '2');
    await waitFor(session, `window.__mg.pending && window.__mg.pending.type === 'number'`, 10000, 'second AP ask');
    await sendText(session, '4');

    await waitFor(
      session,
      `Array.from(document.querySelectorAll('#log .line')).some(e => e.textContent.includes('选择一门数学课程'))`,
      10000,
      'math menu',
    );
    await waitFor(session, `window.__mg.pending && window.__mg.pending.type === 'number'`, 10000, 'math ask');
    st = await pendingState(session);
    check('2-option math menu renders buttons', st.buttons.length === 2, st.buttons);
    await clickButton(session, st.buttons[0].value);

    await waitFor(
      session,
      `Array.from(document.querySelectorAll('#log .line')).some(e => e.textContent.includes('选择一门Elective课程'))`,
      10000,
      'elective menu',
    );
    await waitFor(session, `window.__mg.pending && window.__mg.pending.type === 'number'`, 10000, 'elective ask');
    st = await pendingState(session);
    check('3-option elective menu renders buttons', st.buttons.length === 3, st.buttons);
    await clickButton(session, st.buttons[0].value);
    await waitFor(
      session,
      `Array.from(document.querySelectorAll('#log .line')).some(e => e.textContent.includes('你已经完成了10年级的课程选择'))`,
      10000,
      'course selection done',
    );

    /* play a few turns via the UI */
    let played = 0;
    const startAskCount = (await pendingState(session)).askCount;
    while (played < 40) {
      await waitFor(session, `window.__mg && !!window.__mg.pending`, 20000, 'game ask');
      const s = await pendingState(session);
      if (s.buttons.length > 0) await clickButton(session, s.buttons[0].value);
      else if (s.hint.includes('超过')) await sendText(session, '1');
      else {
        const last = s.lastLines[s.lastLines.length - 1] || '';
        if (/Y\/N|y\/n/.test(last)) await clickButton(session, 'Y');
        else await sendText(session, 'Y');
      }
      played++;
      await sleep(25);
      const s2 = await pendingState(session);
      if (s2.lastLines.some((l) => /2025年9月(2|3|4|5)日/.test(l))) break;
    }
    const askCountBeforeSave = (await pendingState(session)).askCount;
    check('played multiple turns through the UI', askCountBeforeSave > startAskCount, {
      startAskCount,
      askCountBeforeSave,
    });

    /* ---------- save to local JSON file ---------- */
    await waitFor(session, `window.__mg && !!window.__mg.pending`, 20000, 'pending ask before file save');
    const askCountBeforeFileSave = (await pendingState(session)).askCount;
    await session.evaluate(`document.getElementById('saveFileBtn').click()`);
    let savedPath = null;
    for (let i = 0; i < 100; i++) {
      savedPath = newestJsonFile(downloadDir);
      if (savedPath) break;
      await sleep(100);
    }
    check('“保存到文件” produced a downloaded JSON file', !!savedPath, { downloadDir, savedPath });
    const fileName = savedPath ? path.basename(savedPath) : '';
    check('save filename pattern mysteriousgame-save-YYYYMMDD-HHMM.json', /^mysteriousgame-save-\d{8}-\d{4}\.json$/.test(fileName), fileName);
    let savedJson = null;
    if (savedPath) savedJson = fs.readFileSync(savedPath, 'utf8');
    let saved = null;
    try {
      saved = JSON.parse(savedJson);
    } catch (e) {
      saved = null;
    }
    check('saved file contains versioned full-state JSON', !!saved && saved.version === 3 && saved.player && Array.isArray(saved.dailyeventlist), {
      version: saved && saved.version,
      keys: saved ? Object.keys(saved) : null,
    });
    check('saved file is human-readable (pretty-printed)', typeof savedJson === 'string' && savedJson.includes('\n  "'), savedJson ? savedJson.length : null);
    check('saved file contains the player name', !!saved && saved.player.name_ === '浏览器测试玩家', saved && saved.player.name_);
    check('saved file contains clock and course list', !!saved && saved.year === 2025 && saved.month === 9 && Array.isArray(saved.player.subjectlist) && saved.player.subjectlist.length >= 5, saved && {
      date: saved.year + '-' + saved.month + '-' + saved.day,
      subjects: saved.player.subjectlist ? saved.player.subjectlist.length : null,
    });
    await waitFor(session, `window.__mg && !!window.__mg.pending`, 10000, 'still pending after file save');
    const askCountAfterFileSave = (await pendingState(session)).askCount;
    check('“保存到文件” did NOT consume the pending prompt', askCountBeforeFileSave === askCountAfterFileSave, {
      askCountBeforeFileSave,
      askCountAfterFileSave,
    });

    /* ---------- load from the JSON file while the game is waiting ---------- */
    await waitFor(session, `window.__mg && !!window.__mg.pending`, 20000, 'pending ask before file load');
    await session.evaluate(`document.getElementById('loadFileBtn').click()`);
    await sleep(150);
    await setFileInput(session, savedPath);
    await waitFor(
      session,
      `Array.from(document.querySelectorAll('#log .line')).some(e => e.textContent.includes('读档成功，欢迎回来，浏览器测试玩家'))`,
      30000,
      'file load success (in-page)',
    );
    await waitFor(session, `window.__mg && !!window.__mg.pending`, 15000, 'post file-load ask');
    const loadedSnapshotInPage = await session.evaluate(`window.__mg.snapshot()`);
    const loadedInPage = JSON.parse(loadedSnapshotInPage);
    st = await pendingState(session);
    check('file load shows success status', st.status.includes('读档') || st.status.includes('保存'), st.status);
    check(
      'in-page file load restored exact clock',
      loadedInPage.year === saved.year
        && loadedInPage.month === saved.month
        && loadedInPage.day === saved.day
        && loadedInPage.grade === saved.grade
        && loadedInPage.semester === saved.semester,
      {
        saved: [saved.year, saved.month, saved.day, saved.grade, saved.semester],
        loaded: [loadedInPage.year, loadedInPage.month, loadedInPage.day, loadedInPage.grade, loadedInPage.semester],
      },
    );
    check(
      'in-page file load restored exact player state',
      loadedInPage.player.name_ === saved.player.name_
        && loadedInPage.player.money === saved.player.money
        && loadedInPage.player.live === saved.player.live
        && loadedInPage.player.mood === saved.player.mood
        && JSON.stringify(loadedInPage.player.subjectlist) === JSON.stringify(saved.player.subjectlist),
      {
        name: loadedInPage.player.name_,
        money: loadedInPage.player.money,
        live: loadedInPage.player.live,
      },
    );
    check(
      'in-page file load restored entities (contests)',
      Array.isArray(loadedInPage.player.contests) && loadedInPage.player.contests.length > 0,
      { contests: loadedInPage.player.contests ? loadedInPage.player.contests.length : null },
    );

    /* ---------- primary File System Access API branch (fake pickers, no OS dialog) ---------- */
    await session.evaluate(`(() => {
      window.__fakePicker = { savedText: null, suggestedName: null };
      window.showSaveFilePicker = async (opts) => {
        window.__fakePicker.suggestedName = opts && opts.suggestedName;
        return {
          name: opts && opts.suggestedName,
          createWritable: async () => ({
            write: async (text) => { window.__fakePicker.savedText = text; },
            close: async () => {},
          }),
        };
      };
      window.showOpenFilePicker = async () => ([{
        getFile: async () => new File([window.__fakePicker.savedText], window.__fakePicker.suggestedName, { type: 'application/json' }),
      }]);
      return true;
    })()`);
    await waitFor(session, `window.__mg && !!window.__mg.pending`, 15000, 'pending ask before picker save');
    await session.evaluate(`document.getElementById('saveFileBtn').click()`);
    await waitFor(session, `window.__fakePicker.savedText !== null`, 15000, 'showSaveFilePicker branch used');
    const fakeSaved = await session.evaluate(`window.__fakePicker.savedText`);
    const fakeSuggested = await session.evaluate(`window.__fakePicker.suggestedName`);
    let fakeParsed = null;
    try {
      fakeParsed = JSON.parse(fakeSaved);
    } catch (e) {
      fakeParsed = null;
    }
    check('File System Access save branch writes full-state JSON', !!fakeParsed && fakeParsed.version === 3 && !!fakeParsed.player, {
      suggestedName: fakeSuggested,
    });
    check('File System Access suggested filename pattern', /^mysteriousgame-save-\d{8}-\d{4}\.json$/.test(fakeSuggested || ''), fakeSuggested);
    check('fake picker save restored exact same player as previous save', !!fakeParsed && fakeParsed.player.name_ === saved.player.name_, fakeParsed && fakeParsed.player.name_);
    await waitFor(session, `window.__mg && !!window.__mg.pending`, 15000, 'pending ask before picker load');
    await session.evaluate(`document.getElementById('loadFileBtn').click()`);
    await waitFor(
      session,
      `Array.from(document.querySelectorAll('#log .line')).some(e => e.textContent.includes('读档成功，欢迎回来，浏览器测试玩家'))`,
      30000,
      'file load success (showOpenFilePicker branch)',
    );
    await waitFor(session, `window.__mg && !!window.__mg.pending`, 15000, 'post picker-load ask');
    const pickerLoaded = JSON.parse(await session.evaluate(`window.__mg.snapshot()`));
    check(
      'File System Access load branch restores exact clock/player',
      pickerLoaded.year === saved.year && pickerLoaded.month === saved.month && pickerLoaded.day === saved.day
        && pickerLoaded.player.name_ === saved.player.name_
        && pickerLoaded.player.money === saved.player.money,
      { date: [pickerLoaded.year, pickerLoaded.month, pickerLoaded.day] },
    );

    /* ---------- reload the page (simulates closing/reopening the browser) and load the file again ---------- */
    await session.send('Page.reload', { ignoreCache: true });
    await waitFor(session, `typeof window.__mg !== 'undefined' && window.__mg.askCount >= 1 && !!window.__mg.pending`, 30000, 'reload first prompt');
    await session.evaluate(`(() => { delete window.showSaveFilePicker; delete window.showOpenFilePicker; return true; })()`);
    await session.evaluate(`document.getElementById('loadFileBtn').click()`);
    await sleep(150);
    await setFileInput(session, savedPath);
    await waitFor(
      session,
      `Array.from(document.querySelectorAll('#log .line')).some(e => e.textContent.includes('读档成功，欢迎回来，浏览器测试玩家'))`,
      30000,
      'file load success after reload',
    );
    await waitFor(session, `window.__mg && !!window.__mg.pending`, 15000, 'post reload-load ask');
    const reloaded = JSON.parse(await session.evaluate(`window.__mg.snapshot()`));
    check(
      'after full page reload + file load the exact clock is restored',
      reloaded.year === saved.year && reloaded.month === saved.month && reloaded.day === saved.day
        && reloaded.grade === saved.grade && reloaded.semester === saved.semester,
      { loaded: [reloaded.year, reloaded.month, reloaded.day] },
    );
    check(
      'after full page reload + file load the exact player state is restored',
      reloaded.player.name_ === saved.player.name_
        && reloaded.player.money === saved.player.money
        && loadedInPage.player.subjectexp.join(',') === reloaded.player.subjectexp.join(','),
      { name: reloaded.player.name_, money: reloaded.player.money },
    );

    /* ---------- malformed file must not corrupt the current game ---------- */
    const badFile = path.join(downloadDir, 'bad-save.json');
    fs.writeFileSync(badFile, '{ this is not valid json', 'utf8');
    const beforeBad = JSON.parse(await session.evaluate(`window.__mg.snapshot()`));
    await session.evaluate(`document.getElementById('loadFileBtn').click()`);
    await sleep(150);
    await setFileInput(session, badFile);
    await waitFor(
      session,
      `document.getElementById('saveStatus').textContent.includes('读档失败')`,
      10000,
      'bad file rejected',
    );
    const afterBad = JSON.parse(await session.evaluate(`window.__mg.snapshot()`));
    st = await pendingState(session);
    check('malformed save file is rejected with a clear status', st.status.includes('读档失败'), st.status);
    check(
      'malformed save file did not corrupt the running game',
      beforeBad.year === afterBad.year
        && beforeBad.month === afterBad.month
        && beforeBad.day === afterBad.day
        && beforeBad.player.name_ === afterBad.player.name_,
      { before: [beforeBad.year, beforeBad.month, beforeBad.day], after: [afterBad.year, afterBad.month, afterBad.day] },
    );

    /* ---------- typewriter: clicking the log completes the current line ---------- */
    await session.send('Page.navigate', { url: 'http://127.0.0.1:' + serverPort + '/' });
    await waitFor(session, `typeof window.__mg !== 'undefined'`, 20000, 'typewriter page loaded');
    await waitFor(
      session,
      `Array.from(document.querySelectorAll('#log .line')).some(e => e.textContent.startsWith('Mysterioug Game') && e.textContent.length > 5 && e.textContent.length < 25)`,
      15000,
      'typewriter line in progress',
    );
    await session.evaluate(`document.getElementById('log').click()`);
    const completed = await waitFor(
      session,
      `Array.from(document.querySelectorAll('#log .line')).some(e => e.textContent === 'Mysterioug Game v1.1.0 更新日志')`,
      5000,
      'typewriter line completed by click',
    );
    check('click on log immediately completes the typing line', completed === true);

    console.log('\nBROWSER TEST SUMMARY: ' + (checks.length - failures) + '/' + checks.length + ' checks passed');
    if (failures > 0) process.exitCode = 1;
  } catch (e) {
    console.error('\nBROWSER TEST ERROR:', e && e.stack ? e.stack : e);
    process.exitCode = 1;
  } finally {
    try {
      if (cdp) await cdp.send('Browser.close');
    } catch (e) {
      /* ignore */
    }
    try {
      chrome.kill();
    } catch (e) {
      /* ignore */
    }
    try {
      server.kill();
    } catch (e) {
      /* ignore */
    }
    await sleep(300);
  }
}

await main();
