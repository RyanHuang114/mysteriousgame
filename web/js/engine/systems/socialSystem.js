/* Social / romance seasoning runtime (web).
 * Content tables: socialCatalog.js — append there to extend.
 */

import { session } from '../session.js';
import { print, printoptions, getInput } from '../io.js';
import { random } from '../rng.js';
import { spendEnergy } from './academicsSystem.js';
import {
  RELATION_STAGES,
  RELATION_MIN_FAVOR,
  SEEK_ACTIONS,
  NPC_PING_LINES,
  GOSSIP_LINES,
  SOCIAL_TUNING,
  pickWeightedGender,
  pickTags,
} from './socialCatalog.js';

function todayKey() {
  return session.year * 10000 + session.month * 100 + session.day;
}

export function relationIndex(relation) {
  const i = RELATION_STAGES.indexOf(relation);
  return i < 0 ? 0 : i;
}

export function stageName(index) {
  if (index < 0) return RELATION_STAGES[0];
  if (index >= RELATION_STAGES.length) return RELATION_STAGES[RELATION_STAGES.length - 1];
  return RELATION_STAGES[index];
}

export { pickWeightedGender, pickTags };

/** Normalize legacy / partial classmate records after load or generation. */
export function normalizeClassmate(cm) {
  if (!cm) return cm;
  if (!cm.getRelation || !cm.getRelation() || cm.getRelation() === '') {
    cm.setRelation(RELATION_STAGES[0]);
  } else if (RELATION_STAGES.indexOf(cm.getRelation()) < 0) {
    cm.setRelation(RELATION_STAGES[0]);
  }
  if (!cm.getGender || !cm.getGender()) {
    cm.setGender(pickWeightedGender());
  }
  if (typeof cm.getTags === 'function') {
    const tags = cm.getTags();
    if (!tags || !tags.length) cm.setTags(pickTags(null, 1));
  } else if (!cm.tags_) {
    cm.tags_ = pickTags(null, 1);
  }
  if (typeof cm.lastInteractDay === 'undefined' && typeof cm.getLastInteractDay === 'function') {
    /* ok */
  }
  return cm;
}

export function normalizeAllClassmates(character) {
  const list = character.getClassmates();
  for (let i = 0; i < list.length; i++) normalizeClassmate(list[i]);
  return list;
}

export function ensureSocialDay(character) {
  const key = todayKey();
  if (character.socialDayKey !== key) {
    character.socialDayKey = key;
    character.socialActionsToday = 0;
  }
  if (typeof character.gossipCount !== 'number') character.gossipCount = 0;
  if (typeof character.socialActionsToday !== 'number') character.socialActionsToday = 0;
}

export function addFavor(cm, delta) {
  cm.setFavorability(cm.getFavorability() + delta);
}

/** Raise stage while favor thresholds allow (one step per call unless force chain). */
export function tryAdvanceRelation(cm) {
  let idx = relationIndex(cm.getRelation());
  let changed = false;
  while (idx + 1 < RELATION_STAGES.length) {
    const need = RELATION_MIN_FAVOR[idx + 1];
    if (cm.getFavorability() < need) break;
    idx += 1;
    cm.setRelation(RELATION_STAGES[idx]);
    changed = true;
    break; // one stage per interaction — seasoning, not rocket climb
  }
  return changed;
}

export function markInteract(cm) {
  if (typeof cm.setLastInteractDay === 'function') cm.setLastInteractDay(todayKey());
  else cm.lastInteractDay_ = todayKey();
}

function lastInteract(cm) {
  if (typeof cm.getLastInteractDay === 'function') return cm.getLastInteractDay();
  return cm.lastInteractDay_ || 0;
}

function fillTemplate(text, cm) {
  const tags = (typeof cm.getTags === 'function' ? cm.getTags() : cm.tags_) || [];
  const tag = tags.length ? tags[Math.floor(random() * tags.length)] : '神秘';
  return String(text)
    .replace(/\{name\}/g, cm.getName())
    .replace(/\{gender\}/g, cm.getGender() || '？')
    .replace(/\{tag\}/g, tag);
}

function pickText(texts, cm) {
  if (!texts || !texts.length) return '……';
  return fillTemplate(texts[Math.trunc(random() * texts.length)], cm);
}

function actionAllowed(action, stageIdx) {
  return stageIdx >= action.minStage && stageIdx <= action.maxStage;
}

function actionWeight(action, cm) {
  let w = 1;
  const bias = action.tagBias;
  if (!bias) return w;
  const tags = (typeof cm.getTags === 'function' ? cm.getTags() : []) || [];
  for (let i = 0; i < tags.length; i++) {
    if (bias[tags[i]] != null) w *= bias[tags[i]];
  }
  return w;
}

function unlockedActions(cm) {
  const stageIdx = relationIndex(cm.getRelation());
  const list = [];
  for (let i = 0; i < SEEK_ACTIONS.length; i++) {
    if (actionAllowed(SEEK_ACTIONS[i], stageIdx)) list.push(SEEK_ACTIONS[i]);
  }
  return list;
}

async function runSeekAction(character, cm, action) {
  const before = cm.getRelation();
  spendEnergy(character, action.energy);
  addFavor(cm, action.favor);
  if (action.social) character.setSocialexp(character.getSocialexp() + action.social);
  if (action.mood) character.setMood(character.getMood() + action.mood);
  markInteract(cm);
  print(pickText(action.texts, cm));
  if (action.advance) {
    if (tryAdvanceRelation(cm) && cm.getRelation() !== before) {
      print('你和' + cm.getName() + '的关系变为：' + cm.getRelation());
    }
  } else {
    tryAdvanceRelation(cm);
  }
  character.socialActionsToday = (character.socialActionsToday || 0) + 1;
}

/** Optional player-initiated "找人". */
export async function maybePlayerSeek(character) {
  ensureSocialDay(character);
  normalizeAllClassmates(character);
  const left = SOCIAL_TUNING.playerSeeksPerDay - (character.socialActionsToday || 0);
  if (left <= 0) return;
  if (random() > SOCIAL_TUNING.playerSeekOfferChance) return;

  print('今天还有空：要主动找同学吗？(Y/N)');
  const yn = await getInput().nextLine();
  if (yn !== 'Y' && yn !== 'y') return;

  const list = character.getClassmates();
  if (!list.length) {
    print('……周围暂时没有可找的人。');
    return;
  }

  print('找谁？（输入序号）');
  const labels = [];
  for (let i = 0; i < list.length; i++) {
    const cm = list[i];
    labels.push(
      (i + 1) + '. ' + cm.getName()
      + '（' + (cm.getGender() || '？')
      + ' · ' + cm.getRelation()
      + ' · 好感' + cm.getFavorability() + '）'
    );
  }
  printoptions(labels);
  const pick = await getInput().nextIntRange(1, list.length);
  const cm = list[pick - 1];
  const actions = unlockedActions(cm);
  if (!actions.length) {
    print('你们暂时没什么合适的互动。');
    return;
  }

  print('和' + cm.getName() + '做什么？');
  const alabels = [];
  for (let i = 0; i < actions.length; i++) {
    alabels.push((i + 1) + '. ' + actions[i].label + '（精力-' + actions[i].energy + '）');
  }
  printoptions(alabels);
  const ai = await getInput().nextIntRange(1, actions.length);
  await runSeekAction(character, cm, actions[ai - 1]);
}

function npcSeekChance(cm) {
  const idx = relationIndex(cm.getRelation());
  if (idx < 2) return 0;
  let p = SOCIAL_TUNING.npcSeekChance;
  p += idx * 0.03;
  p += Math.max(0, cm.getFavorability() - 20) * 0.002;
  return Math.min(0.45, p);
}

/** Rare NPC-initiated contact. */
export async function maybeNpcSeek(character) {
  ensureSocialDay(character);
  normalizeAllClassmates(character);
  const list = character.getClassmates();
  const candidates = [];
  const weights = [];
  for (let i = 0; i < list.length; i++) {
    const cm = list[i];
    const p = npcSeekChance(cm);
    if (p <= 0) continue;
    if (random() < p) {
      candidates.push(cm);
      weights.push(0.5 + relationIndex(cm.getRelation()) + cm.getFavorability() / 40);
    }
  }
  if (!candidates.length) return;

  let sum = 0;
  for (let i = 0; i < weights.length; i++) sum += weights[i];
  let roll = random() * sum;
  let cm = candidates[0];
  for (let i = 0; i < candidates.length; i++) {
    roll -= weights[i];
    if (roll <= 0) {
      cm = candidates[i];
      break;
    }
  }

  const idx = relationIndex(cm.getRelation());
  const pool = NPC_PING_LINES[idx] || NPC_PING_LINES[String(idx)] || [
    '{name}忽然出现，想找你说两句。',
  ];
  print(fillTemplate(pool[Math.trunc(random() * pool.length)], cm));
  print('要理' + cm.getName() + '吗？(Y/N)');
  const yn = await getInput().nextLine();
  if (yn !== 'Y' && yn !== 'y') {
    print('你找了个理由溜走。好感微微下降。');
    addFavor(cm, -1);
    return;
  }

  const actions = unlockedActions(cm);
  let action = null;
  let best = -1;
  for (let i = 0; i < actions.length; i++) {
    const w = actionWeight(actions[i], cm);
    if (w > best) {
      best = w;
      action = actions[i];
    }
  }
  if (!action) {
    print('你们站着尬聊了三十秒。');
    addFavor(cm, 1);
    markInteract(cm);
    return;
  }
  print('你决定：' + action.label + '。');
  await runSeekAction(character, cm, action);
}

export function maybeGossip(character) {
  ensureSocialDay(character);
  if (!GOSSIP_LINES.length) return;
  if (random() > SOCIAL_TUNING.gossipChance) return;

  const list = normalizeAllClassmates(character);
  const cm = list.length ? list[Math.trunc(random() * list.length)] : null;
  const g = GOSSIP_LINES[Math.trunc(random() * GOSSIP_LINES.length)];
  let text = g.text;
  if (cm) text = fillTemplate(text, cm);
  else {
    text = text
      .replace(/\{name\}/g, '某人')
      .replace(/\{gender\}/g, '？')
      .replace(/\{tag\}/g, '神秘');
  }
  print('【八卦】' + text);
  if (g.mood) character.setMood(character.getMood() + g.mood);
  if (g.social) character.setSocialexp(character.getSocialexp() + g.social);
  if (cm && g.favorSplash) addFavor(cm, g.favorSplash);
  character.gossipCount = (character.gossipCount || 0) + 1;
}

/** Soft idle favor decay for mid+ relations with no contact today. */
export function lightSocialDecay(character) {
  const list = normalizeAllClassmates(character);
  const today = todayKey();
  for (let i = 0; i < list.length; i++) {
    const cm = list[i];
    if (relationIndex(cm.getRelation()) < 2) continue;
    if (lastInteract(cm) === today) continue;
    if (random() < SOCIAL_TUNING.idleDecayChance) {
      addFavor(cm, -SOCIAL_TUNING.idleDecayAmount);
    }
  }
}

/** Daily hook — call from specialevent.daily (non-exam days). */
export async function daily(character) {
  ensureSocialDay(character);
  normalizeAllClassmates(character);
  maybeGossip(character);
  await maybeNpcSeek(character);
  await maybePlayerSeek(character);
  lightSocialDecay(character);
}

/** Compact rows for HUD. */
export function classmatesHudRows(character) {
  if (!character || !character.getClassmates) return [];
  const list = normalizeAllClassmates(character);
  const rows = [];
  for (let i = 0; i < list.length; i++) {
    const cm = list[i];
    const tags = (typeof cm.getTags === 'function' ? cm.getTags() : []) || [];
    rows.push({
      name: cm.getName(),
      gender: cm.getGender() || '？',
      relation: cm.getRelation() || RELATION_STAGES[0],
      favor: cm.getFavorability(),
      tags: tags.slice(0, 2),
    });
  }
  rows.sort((a, b) => {
    const d = relationIndex(b.relation) - relationIndex(a.relation);
    if (d !== 0) return d;
    return b.favor - a.favor;
  });
  return rows;
}
