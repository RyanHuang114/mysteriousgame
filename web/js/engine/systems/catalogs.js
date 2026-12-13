/* 从 data/*.json 覆盖代码里的默认目录。解析失败或文件不存在时保留嵌入数据。
 *
 * 查找顺序：
 * - Node（file:）：仓库根 data/，然后 web/data/
 * - 浏览器：web/data/（相对本模块 ../../../data/，GitHub Pages 与 serve-web 都能命中），
 *   再试仓库根相对路径 ../../../../data/
 */

import { Contest } from '../entities.js';
import { ResearchTopic } from '../entities.js';
import { installCollegeCatalog, installMajorCatalog } from './admissionsSystem.js';
import { installContestDefs } from './contestSystem.js';
import { installResearchTopics } from './researchCatalog.js';

export const catalogStatus = {
  colleges: false,
  majors: false,
  contests: false,
  research: false,
};

function candidateUrls(filename) {
  const webCopy = new URL(`../../../data/${filename}`, import.meta.url);
  const repoCopy = new URL(`../../../../data/${filename}`, import.meta.url);
  const ordered = import.meta.url.startsWith('file:')
    ? [repoCopy, webCopy]
    : [webCopy, repoCopy];
  const seen = new Set();
  const urls = [];
  for (let i = 0; i < ordered.length; i++) {
    const href = ordered[i].href;
    if (seen.has(href)) continue;
    seen.add(href);
    urls.push(ordered[i]);
  }
  return urls;
}

async function readText(url) {
  if (url.protocol === 'file:') {
    const fs = await import('node:fs/promises');
    const { fileURLToPath } = await import('node:url');
    return await fs.readFile(fileURLToPath(url), 'utf8');
  }
  if (typeof fetch !== 'function') throw new Error('no fetch');
  const res = await fetch(url);
  if (!res.ok) throw new Error(String(res.status));
  return await res.text();
}

async function readJson(filename) {
  const urls = candidateUrls(filename);
  for (let i = 0; i < urls.length; i++) {
    try {
      const text = await readText(urls[i]);
      if (!text || text.trim().length === 0) continue;
      return JSON.parse(text.replace(/^\uFEFF/, ''));
    } catch (e) {
      /* try the next path */
    }
  }
  return null;
}

function asList(parsed) {
  if (!Array.isArray(parsed) || parsed.length === 0) return null;
  return parsed;
}

function isMap(item) {
  return item !== null && typeof item === 'object' && !Array.isArray(item);
}

async function overlayColleges() {
  try {
    const list = asList(await readJson('colleges.json'));
    if (!list) return false;
    const names = new Array(list.length);
    const diff = new Array(list.length);
    for (let i = 0; i < list.length; i++) {
      const map = list[i];
      if (!isMap(map) || typeof map.name !== 'string' || typeof map.difficulty !== 'number' || !Number.isFinite(map.difficulty)) {
        return false;
      }
      names[i] = map.name;
      diff[i] = map.difficulty;
    }
    installCollegeCatalog(names, diff);
    catalogStatus.colleges = true;
    return true;
  } catch (e) {
    return false;
  }
}

async function overlayMajors() {
  try {
    const list = asList(await readJson('majors.json'));
    if (!list) return false;
    const names = new Array(list.length);
    const diff = new Array(list.length);
    for (let i = 0; i < list.length; i++) {
      const map = list[i];
      if (!isMap(map) || typeof map.name !== 'string' || typeof map.difficulty !== 'number' || !Number.isFinite(map.difficulty)) {
        return false;
      }
      names[i] = map.name;
      diff[i] = Math.trunc(map.difficulty);
    }
    installMajorCatalog(names, diff);
    catalogStatus.majors = true;
    return true;
  } catch (e) {
    return false;
  }
}

async function overlayContests() {
  try {
    const list = asList(await readJson('contests.json'));
    if (!list) return false;
    const defs = new Array(list.length);
    for (let i = 0; i < list.length; i++) {
      const map = list[i];
      if (!isMap(map)) return false;
      if (typeof map.name !== 'string' || typeof map.subject !== 'string'
        || typeof map.difficulty !== 'number' || !Number.isFinite(map.difficulty)
        || typeof map.month !== 'number' || !Number.isFinite(map.month)
        || typeof map.team !== 'boolean' || typeof map.condition !== 'string') {
        return false;
      }
      let param = map.conditionParam;
      if (param === undefined) param = map.conditionparam;
      if (param === undefined || param === null) param = '';
      if (typeof param !== 'string') return false;
      defs[i] = new Contest(
        map.name,
        map.subject,
        map.difficulty,
        Math.trunc(map.month),
        map.team,
        map.condition,
        param,
      );
    }
    installContestDefs(defs);
    catalogStatus.contests = true;
    return true;
  } catch (e) {
    return false;
  }
}

async function overlayResearch() {
  try {
    const list = asList(await readJson('research_topics.json'));
    if (!list) return false;
    const loaded = [];
    for (let i = 0; i < list.length; i++) {
      const map = list[i];
      if (!isMap(map)) return false;
      if (typeof map.subject !== 'string' || typeof map.name !== 'string'
        || typeof map.difficulty !== 'number' || !Number.isFinite(map.difficulty)
        || typeof map.days !== 'number' || !Number.isFinite(map.days)
        || typeof map.reward !== 'number' || !Number.isFinite(map.reward)
        || typeof map.workload !== 'number' || !Number.isFinite(map.workload)) {
        return false;
      }
      loaded.push(new ResearchTopic(
        map.subject,
        map.name,
        map.difficulty,
        Math.trunc(map.days),
        map.reward,
        map.workload,
      ));
    }
    installResearchTopics(loaded);
    catalogStatus.research = true;
    return true;
  } catch (e) {
    return false;
  }
}

async function loadAll() {
  await overlayColleges();
  await overlayMajors();
  await overlayContests();
  await overlayResearch();
  return catalogStatus;
}

let loading = null;

export function ensureCatalogs() {
  if (!loading) loading = loadAll();
  return loading;
}

ensureCatalogs();
