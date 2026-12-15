/* Social / romance seasoning content tables.
 *
 * Append-only style: push into the exported arrays / use the helpers below.
 * Runtime logic lives in socialSystem.js — keep heavy flow there.
 */

import { random } from '../rng.js';

/** Relation ladder (index = stage rank). */
export const RELATION_STAGES = [
  '陌生',
  '认识',
  '朋友',
  '好友',
  '暧昧',
  '交往',
];

/** Min favorability required to *enter* each stage (same index as RELATION_STAGES). */
export const RELATION_MIN_FAVOR = [0, 8, 18, 30, 42, 55];

/**
 * Gender / presentation labels — meme-rich on purpose.
 * weight: relative spawn weight when generating classmates.
 */
export const GENDER_POOL = [
  { id: 'male', label: '男', weight: 34 },
  { id: 'female', label: '女', weight: 34 },
  { id: 'nanliang', label: '小南梁', weight: 4 },
  { id: 'undef', label: '未定义生物', weight: 3 },
  { id: 'apache', label: '阿帕奇武装直升机', weight: 2 },
  { id: 'walmart', label: '沃尔玛购物袋', weight: 2 },
  { id: 'kobe', label: '科比', weight: 2 },
  { id: 'neko', label: '柔情猫娘', weight: 3 },
  { id: 'trans', label: 'trans', weight: 2 },
  { id: 'les', label: 'les', weight: 2 },
  { id: 'gay', label: 'gay', weight: 2 },
  { id: 'binary', label: 'binary', weight: 1 },
  { id: 'nonbinary', label: 'nonbinary', weight: 1 },
  { id: 'asexual', label: 'asexual', weight: 1 },
  { id: 'prokaryote', label: 'prokaryote', weight: 1 },
  { id: 'trinary', label: 'trinary', weight: 1 },
  { id: 'tetranary', label: 'tetranary', weight: 1 },
  { id: 'pentanary', label: 'pentanary', weight: 1 },
  { id: 'hexanary', label: 'hexanary', weight: 1 },
  { id: 'heptanary', label: 'heptanary', weight: 1 },
  { id: 'octonary', label: 'octonary', weight: 1 },
  { id: 'nonary', label: 'nonary', weight: 1 },
  { id: 'decanary', label: 'decanary', weight: 1 },
  { id: 's', label: 's', weight: 1 },
  { id: 'm', label: 'm', weight: 1 },
];

/** Personality / vibe tags (short). Affect copy weights lightly. */
export const TAG_POOL = [
  '卷', '社牛', '阴郁', '义气', '摸鱼', '戏精', '干饭', '神秘', '毒舌', '暖',
];

export function pickWeightedGender() {
  let sum = 0;
  for (let i = 0; i < GENDER_POOL.length; i++) sum += GENDER_POOL[i].weight;
  let roll = random() * sum;
  for (let i = 0; i < GENDER_POOL.length; i++) {
    roll -= GENDER_POOL[i].weight;
    if (roll <= 0) return GENDER_POOL[i].label;
  }
  return GENDER_POOL[GENDER_POOL.length - 1].label;
}

export function pickTags(preferred, count) {
  const n = count == null ? (1 + (random() < 0.35 ? 1 : 0)) : count;
  const out = [];
  if (preferred && preferred.length) {
    for (let i = 0; i < preferred.length && out.length < n; i++) {
      if (!out.includes(preferred[i])) out.push(preferred[i]);
    }
  }
  const pool = TAG_POOL.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const t = pool[i];
    pool[i] = pool[j];
    pool[j] = t;
  }
  for (let i = 0; i < pool.length && out.length < n; i++) {
    if (!out.includes(pool[i])) out.push(pool[i]);
  }
  return out;
}

/**
 * Name pool. Optional overrides: gender (label), tags (string[]).
 * Add entries with `addName({ name, gender, tags })`.
 */
export const NAME_POOL = [];

export function addName(entry) {
  if (!entry || !entry.name) return;
  NAME_POOL.push({
    name: String(entry.name),
    gender: entry.gender || null,
    tags: Array.isArray(entry.tags) ? entry.tags.slice() : null,
  });
}

[
  { name: '求子春', tags: ['神秘'] },
  { name: '蒋睿', tags: ['卷'] },
  { name: '真菌', tags: ['阴郁'] },
  { name: '张亿元', tags: ['干饭'] },
  { name: '王超', tags: ['社牛'] },
  { name: '埃斯皮', tags: ['戏精'] },
  { name: '刘恬蔼', tags: ['暖'] },
  { name: '千里眼', tags: ['毒舌'] },
  { name: '竹子天', tags: ['义气'] },
  { name: '李哥', tags: ['摸鱼'] },
  { name: '损刑智', tags: ['卷', '毒舌'] },
  { name: 'Soviet Superman', tags: ['神秘', '戏精'] },
  { name: '洪蜻蜓', tags: ['社牛'] },
  { name: '阿梁', gender: '小南梁', tags: ['戏精', '暖'] },
  { name: '可塑体', gender: '未定义生物', tags: ['神秘'] },
  { name: '购物袋', gender: '沃尔玛购物袋', tags: ['干饭'] },
  { name: 'Cobe Bryant', gender: '科比', tags: ['社牛'] },
  // Reserved for later special quests; gender/tags left open for random roll
  { name: '校领导的儿子' },
].forEach(addName);

/**
 * Player-initiated actions. Unlock by minStage (relation index).
 * favor: base favor delta; energy: cost; texts: result lines (pick one).
 * advance: if true, try stage++ when favor threshold met after action.
 */
export const SEEK_ACTIONS = [];

export function addSeekAction(entry) {
  SEEK_ACTIONS.push({
    id: entry.id,
    label: entry.label,
    minStage: entry.minStage || 0,
    maxStage: entry.maxStage == null ? 99 : entry.maxStage,
    favor: entry.favor == null ? 2 : entry.favor,
    energy: entry.energy == null ? 1 : entry.energy,
    social: entry.social == null ? 1 : entry.social,
    mood: entry.mood || 0,
    advance: !!entry.advance,
    texts: entry.texts || ['你们随便聊了几句。'],
    tagBias: entry.tagBias || null,
  });
}

addSeekAction({
  id: 'hi',
  label: '打个招呼',
  minStage: 0,
  maxStage: 1,
  favor: 3,
  energy: 1,
  social: 1,
  advance: true,
  texts: [
    '你硬着头皮打了个招呼，气氛短暂凝固后又松了一点。',
    '对方回了一个含糊的嗯，好歹算认识了。',
  ],
});
addSeekAction({
  id: 'chat',
  label: '随便聊聊',
  minStage: 1,
  favor: 2,
  energy: 1,
  social: 2,
  texts: [
    '你们吐槽了食堂和作业，世界暂时公平了一点。',
    '聊到一半突然没话，但也不算尴尬。',
  ],
});
addSeekAction({
  id: 'study',
  label: '一起自习',
  minStage: 2,
  favor: 3,
  energy: 1,
  social: 1,
  mood: -1,
  tagBias: { 卷: 1.4, 摸鱼: 0.7 },
  texts: [
    '图书馆相对无言，笔尖声音意外地安心。',
    '对方讲题讲到你开始怀疑人生，但熟练度好像涨了。',
  ],
});
addSeekAction({
  id: 'hang',
  label: '出去走走',
  minStage: 2,
  favor: 3,
  energy: 1,
  social: 2,
  mood: 2,
  tagBias: { 社牛: 1.3, 阴郁: 0.8 },
  texts: [
    '绕着操场走了两圈，风把烦心事吹稀薄了一点。',
    '便利店分食一份关东煮，咸得刚刚好。',
  ],
});
addSeekAction({
  id: 'deep',
  label: '深聊一会儿',
  minStage: 3,
  favor: 4,
  energy: 1,
  social: 2,
  mood: 1,
  advance: true,
  texts: [
    '话题不知怎么滑到未来，你们都假装很镇定。',
    '对方说了一句很轻的话，你记住了。',
  ],
});
addSeekAction({
  id: 'flirt',
  label: '试探一下',
  minStage: 3,
  maxStage: 4,
  favor: 4,
  energy: 1,
  social: 2,
  mood: 1,
  advance: true,
  texts: [
    '你说了句模棱两可的话，对方耳朵好像红了一下——也许是错觉。',
    '空气突然变得可疑，但谁都没有拆穿。',
  ],
});
addSeekAction({
  id: 'date',
  label: '认真表白',
  minStage: 4,
  maxStage: 4,
  favor: 5,
  energy: 1,
  social: 3,
  mood: 3,
  advance: true,
  texts: [
    '你把话说清楚了。世界没有崩塌，反而安静得过分。',
    '对方愣了一下，然后点了点头——至少今天是。',
  ],
});
addSeekAction({
  id: 'together',
  label: '普通约会',
  minStage: 5,
  favor: 2,
  energy: 1,
  social: 2,
  mood: 3,
  texts: [
    '没什么特别的行程，但并肩走着就够用了。',
    '你们把一天过得很普通，普通得有点珍贵。',
  ],
});

/**
 * NPC-initiated ping lines by stage rank (fallback pools).
 * Append with addNpcPing(stageIndex, line).
 */
export const NPC_PING_LINES = {
  2: ['{name}在走廊叫住你，想一起去打印室。', '{name}发来消息：今晚要不要组队写作业？'],
  3: ['{name}塞给你一颗糖：吃完再卷。', '{name}说有事想听你意见，其实可能只是想找你。'],
  4: ['{name}看了你很久，才问你要不要晚一点见面。', '{name}的消息只有一句：在吗。'],
  5: ['{name}提醒你别忘了吃饭。', '{name}站在你常用的座位旁边，像在等你。'],
};

export function addNpcPing(stageIndex, line) {
  const key = String(stageIndex);
  if (!NPC_PING_LINES[key]) NPC_PING_LINES[key] = [];
  NPC_PING_LINES[key].push(line);
}

/**
 * Gossip / rumor blurbs. Use {name} {gender} {tag} placeholders.
 * kind: 'weird' | 'rumor' | 'soft'
 */
export const GOSSIP_LINES = [];

export function addGossip(entry) {
  GOSSIP_LINES.push({
    kind: entry.kind || 'weird',
    text: entry.text,
    mood: entry.mood || 0,
    social: entry.social || 0,
    favorSplash: entry.favorSplash || 0,
  });
}

addGossip({ kind: 'weird', text: '有人坚称三号楼电梯会在 13 层多停 0.3 秒，专门用来消化谎言。', mood: 1 });
addGossip({ kind: 'weird', text: '食堂的神秘菜品再次出现：颜色不可名状，味道像周一。', mood: -1 });
addGossip({ kind: 'rumor', text: '传闻 {name}（{gender}）在竞赛群里发错截图，全校都看到了置顶表情包。', mood: 1, social: 1, favorSplash: 1 });
addGossip({ kind: 'rumor', text: '有人说 {name} 其实是 {tag} 人设，私下完全相反。', social: 1 });
addGossip({ kind: 'rumor', text: '走廊八卦：{name} 和某人互相存了备注，备注内容令人不安地认真。', mood: 1, favorSplash: 1 });
addGossip({ kind: 'soft', text: '晚自习熄灯后，有人听到打印室传来很轻的笑声——也许是打印机。', mood: 1 });
addGossip({ kind: 'weird', text: '学校论坛热帖：档案性别能不能写成沃尔玛购物袋。回帖区已从 binary 吵到 decanary。', mood: 2, social: 1 });
addGossip({ kind: 'rumor', text: '有人坚称看见校领导的儿子又在教师通道晃悠，像在巡视领地。', mood: 1, social: 1 });
addGossip({ kind: 'rumor', text: '小道消息：{name} 最近总在你常去的位置附近徘徊，也许是错觉。', favorSplash: 2 });

/** Tunables — tweak without touching logic. */
export const SOCIAL_TUNING = {
  /** Max player-initiated seeks per calendar day. */
  playerSeeksPerDay: 1,
  /** Chance to offer player seek prompt (if seeks remaining). */
  playerSeekOfferChance: 0.55,
  /** Base chance NPC seeks you. */
  npcSeekChance: 0.12,
  /** Gossip daily chance. */
  gossipChance: 0.14,
  /** Favor soft decay chance per day if stage >= 朋友 and no contact. */
  idleDecayChance: 0.08,
  idleDecayAmount: 1,
};
