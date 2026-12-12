/* Full-state save/load.  The complete JS game state is serialised with
 * JSON.stringify into localStorage (managed by the UI through io.storage).
 * Nothing is replayed: every field is restored directly.
 */

import { io, loadSaveJson, writeSaveJson, clearSaveJson } from './io.js';
import { exposeRngState, restoreRngState, ensureReady } from './rng.js';
import { player } from './player.js';
import {
  Classmate, College, Contest, ResearchCooldown, ResearchProject, ResearchSubmission,
  SchoolActivityState,
} from './entities.js';
import { main } from './main.js';

/* Version 3 = complete state (clock + event queues + full player object graph
 * + RNG state), matching the desktop savegame's "full state" version 3.
 * Version 2 saves (clock + player only) are still accepted on load. */
export const SAVE_VERSION = 3;
export const SUPPORTED_SAVE_VERSIONS = [2, 3];

/* One-shot JSON queued by the UI for "load from file": the startup 读档 flow
 * consumes it instead of the localStorage save. */
let queuedLoadJson = null;

export function queueLoadFromJSON(json) {
  queuedLoadJson = typeof json === 'string' ? json : null;
}

export function hasQueuedLoad() {
  return queuedLoadJson !== null;
}

const ENTITY_TYPES = {
  contest: Contest,
  college: College,
  classmate: Classmate,
  researchproject: ResearchProject,
  researchsubmission: ResearchSubmission,
  researchcooldown: ResearchCooldown,
  schoolactivitystate: SchoolActivityState,
};

const ENTITY_TAGS = new Map(Object.entries(ENTITY_TYPES).map(([tag, cls]) => [cls, tag]));
/* The Java class was named researchproject but our JS export is ResearchProject;
 * the tag stays stable for save compatibility. */

function serializeValue(v) {
  if (v === null || v === undefined) return null;
  if (Array.isArray(v)) return v.map(serializeValue);
  if (typeof v === 'object') {
    const tag = ENTITY_TAGS.get(v.constructor);
    const out = {};
    if (tag) out.__t = tag;
    for (const k of Object.keys(v)) out[k] = serializeValue(v[k]);
    return out;
  }
  return v;
}

function deserializeValue(v) {
  if (v === null || v === undefined) return v;
  if (Array.isArray(v)) return v.map(deserializeValue);
  if (typeof v === 'object') {
    const cls = Object.prototype.hasOwnProperty.call(v, '__t') ? ENTITY_TYPES[v.__t] : null;
    const out = cls ? new cls() : {};
    for (const k of Object.keys(v)) {
      if (k === '__t') continue;
      out[k] = deserializeValue(v[k]);
    }
    return out;
  }
  return v;
}

function isEmptySaveArray(v) {
  return !Array.isArray(v) || v.length === 0;
}

export function snapshotObject() {
  return {
    version: SAVE_VERSION,
    year: main.year,
    month: main.month,
    day: main.day,
    grade: main.grade,
    semester: main.semester,
    dailyeventlist: main.dailyeventlist.slice(),
    futureeventlist: main.futureeventlist.slice(),
    futureeventtime: main.futureeventtime.slice(),
    startskipdate: main.startskipdate,
    loadedgame: main.loadedgame,
    rng: exposeRngState(),
    player: main.character ? serializeValue(main.character) : null,
    savedAt: new Date().toISOString(),
  };
}

export function snapshotJSON() {
  return JSON.stringify(snapshotObject());
}

/* Called by the game loop at the end of every day (the Java savegame.save). */
export function saveGame(character) {
  if (character) main.character = character;
  let ok = false;
  try {
    ok = writeSaveJson(snapshotJSON());
  } catch (e) {
    ok = false;
  }
  if (io.onSave) io.onSave({ auto: true, ok, savedAt: new Date().toISOString() });
  return ok;
}

export function loadGame() {
  let json;
  if (queuedLoadJson !== null) {
    json = queuedLoadJson;
    queuedLoadJson = null;
  } else {
    json = loadSaveJson();
  }
  if (!json) return null;
  try {
    const root = JSON.parse(json);
    if (!root || !SUPPORTED_SAVE_VERSIONS.includes(root.version) || !root.player) return null;
    main.year = Number(root.year) || 0;
    main.month = Number(root.month) || 0;
    main.day = Number(root.day) || 0;
    main.grade = Number(root.grade) || 0;
    main.semester = Number(root.semester) || 0;
    main.dailyeventlist = isEmptySaveArray(root.dailyeventlist) ? [] : root.dailyeventlist.slice();
    main.futureeventlist = isEmptySaveArray(root.futureeventlist) ? [] : root.futureeventlist.slice();
    main.futureeventtime = isEmptySaveArray(root.futureeventtime) ? [] : root.futureeventtime.slice();
    main.startskipdate = Number(root.startskipdate) || 0;
    main.loadedgame = true;

    const p = deserializePlayer(root.player);
    normalize(p);
    ensureReady();
    if (root.rng) restoreRngState(root.rng);
    main.character = p;
    return p;
  } catch (e) {
    return null;
  }
}

export function hasSave() {
  try {
    return loadSaveJson() !== null;
  } catch (e) {
    return false;
  }
}

export function clearSave() {
  clearSaveJson();
}

function deserializePlayer(pdata) {
  if (!pdata || typeof pdata !== 'object') return null;
  const p = Object.create(player.prototype);
  for (const k of Object.keys(pdata)) p[k] = deserializeValue(pdata[k]);
  /* Basic shape check: the game absolutely needs these fields. */
  if (!Array.isArray(p.subjectlist) || !Array.isArray(p.subjectexp) || typeof p.money !== 'number') {
    return null;
  }
  return p;
}

/**
 * Validate a JSON save (used before replacing a running game, so a broken file
 * can never corrupt the current state).  Returns {ok, error?, summary?}.
 */
export function validateJSON(json) {
  let root;
  try {
    root = JSON.parse(json);
  } catch (e) {
    return { ok: false, error: '不是有效的 JSON 文件' };
  }
  if (!root || typeof root !== 'object') return { ok: false, error: '存档内容为空' };
  if (!SUPPORTED_SAVE_VERSIONS.includes(root.version)) {
    return { ok: false, error: '不支持的存档版本（需要 version ' + SAVE_VERSION + ' 或兼容的 version 2，实际 ' + String(root.version) + '）' };
  }
  const clock = [root.year, root.month, root.day, root.grade, root.semester];
  if (!clock.every((v) => typeof v === 'number' && Number.isFinite(v))) {
    return { ok: false, error: '存档缺少日期/年级数据' };
  }
  if (!root.player || typeof root.player !== 'object') return { ok: false, error: '存档缺少玩家数据' };
  const p = deserializePlayer(root.player);
  if (!p) return { ok: false, error: '玩家数据不完整或无法解析' };
  if (typeof p.getName === 'function' && !p.getName()) {
    return { ok: false, error: '存档中的玩家名称为空' };
  }
  return {
    ok: true,
    summary: {
      date: root.year + '-' + root.month + '-' + root.day,
      grade: root.grade,
      semester: root.semester,
      playerName: p.getName ? p.getName() : '',
      money: p.money,
      savedAt: root.savedAt || null,
      contests: Array.isArray(p.contests) ? p.contests.length : null,
    },
  };
}

/* savegame.normalizeCourses + normalize (ported 1:1). */
function normalizeCourses(p) {
  if (main.grade !== 10 && main.grade !== 11) return;
  if (main.grade === 11 && p.getGradecoursestart() === 0 && p.getsubjects().length > 7) {
    p.setGradecoursestart(p.getsubjects().length - 7);
  }
  if (!p.getsubjects().includes('历史')) p.addsubject('历史');
  if (!p.getsubjects().includes('地理')) p.addsubject('地理');
  if (main.grade === 11 && !p.getsubjects().includes('政治')) p.addsubject('政治');
}

function normalize(p) {
  if (!p) return;
  p.normalizeSubjects();
  normalizeCourses(p);
  const projects = p.getResearchprojects();
  for (let i = 0; i < projects.length; i++) {
    const rp = projects[i];
    if (rp.stage >= 1) rp.literaturecompleted = true;
    if (rp.stage >= 2) rp.datacompleted = true;
  }
}
