/* Build structured HUD payload for the web UI (status / radar / dues). */

import { dailyenergy } from './systems/academicsSystem.js';
import { satdates } from './systems/standardizedSystem.js';
import { isexamday, isexamresultday } from './systems/calendarSystem.js';
import { activation } from './softField.js';
import { RELATION_STAGES } from './systems/socialCatalog.js';

const SUBJECT_AXES = ['英语', '数学', '物理', '化学', '生物', '历史', '地理', '政治', '体育', '语文', '计算机', '经济'];

function ymd(n) {
  const y = Math.trunc(n / 10000);
  const m = Math.trunc(n / 100) % 100;
  const d = n % 100;
  return y + '/' + m + '/' + d;
}

function collectDues(character, clock) {
  const today = clock.year * 10000 + clock.month * 100 + clock.day;
  const dues = [];

  if (isexamday()) {
    dues.push({ when: ymd(today), label: '考试日（进行中）', kind: 'exam' });
  } else if (isexamresultday()) {
    dues.push({ when: ymd(today), label: '出分日', kind: 'exam' });
  } else {
    const windows = [
      [11, 25, '期中考试'],
      [3, 5, '期中考试'],
      [1, 14, '期末考试'],
      [6, 19, '期末考试'],
      [11, 28, '期中出分'],
      [3, 10, '期中出分'],
      [1, 19, '期末出分'],
      [6, 24, '期末出分'],
    ];
    for (let i = 0; i < windows.length; i++) {
      const [m, d, label] = windows[i];
      let y = clock.year;
      if (m < clock.month || (m === clock.month && d < clock.day)) y++;
      if (clock.grade >= 12 && y > clock.year) continue;
      const date = y * 10000 + m * 100 + d;
      if (date >= today) dues.push({ when: ymd(date), label, kind: 'exam', sort: date });
    }
  }

  for (let i = 0; i < satdates.length; i++) {
    const date = satdates[i];
    if (date >= today) {
      dues.push({ when: ymd(date), label: 'SAT', kind: 'sat', sort: date });
      break;
    }
  }

  const contests = character.getContests ? character.getContests() : [];
  for (let i = 0; i < contests.length; i++) {
    const c = contests[i];
    if (!c || c.state === 'done' || c.state === 'declined' || c.state === 'unavailable') continue;
    if (c.state === 'scheduled' && c.regdate >= today) {
      dues.push({ when: ymd(c.regdate), label: c.name + ' 报名', kind: 'contest', sort: c.regdate });
    }
    if ((c.state === 'scheduled' || c.state === 'registered') && c.examdate >= today) {
      dues.push({ when: ymd(c.examdate), label: c.name + ' 考试', kind: 'contest', sort: c.examdate });
    }
    if ((c.state === 'registered' || c.state === 'waiting') && c.resultdate >= today) {
      dues.push({ when: ymd(c.resultdate), label: c.name + ' 出分', kind: 'contest', sort: c.resultdate });
    }
  }

  const subs = character.getResearchsubmissions ? character.getResearchsubmissions() : [];
  for (let i = 0; i < subs.length; i++) {
    const s = subs[i];
    if (!s || s.done) continue;
    const name = (s.projectname || s.type || '科研');
    if (typeof s.nextdate === 'number' && s.nextdate >= today) {
      dues.push({ when: ymd(s.nextdate), label: name + ' 下一节点', kind: 'research', sort: s.nextdate });
    }
    if (typeof s.finaldate === 'number' && s.finaldate >= today) {
      dues.push({ when: ymd(s.finaldate), label: name + ' 截止', kind: 'research', sort: s.finaldate });
    }
  }

  dues.sort((a, b) => (a.sort || 0) - (b.sort || 0));
  const seen = new Set();
  const out = [];
  for (let i = 0; i < dues.length; i++) {
    const key = dues[i].when + '|' + dues[i].label;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ when: dues[i].when, label: dues[i].label, kind: dues[i].kind });
    if (out.length >= 8) break;
  }
  return out;
}

function subjectAxes(character) {
  const axes = [];
  for (let i = 0; i < SUBJECT_AXES.length; i++) {
    let v = 0;
    try {
      v = character.getSubjectexp(i);
    } catch (e) {
      v = 0;
    }
    axes.push({ name: SUBJECT_AXES[i], value: Number(v) || 0 });
  }
  return axes;
}

function classmatesHudRows(character) {
  if (!character || !character.getClassmates) return [];
  let list;
  try {
    list = character.getClassmates();
  } catch (e) {
    return [];
  }
  const rows = [];
  for (let i = 0; i < list.length; i++) {
    const cm = list[i];
    const rel = (cm.getRelation && cm.getRelation()) || RELATION_STAGES[0];
    const tags = (cm.getTags && cm.getTags()) || cm.tags_ || [];
    rows.push({
      name: cm.getName ? cm.getName() : '？',
      gender: (cm.getGender && cm.getGender()) || '？',
      relation: rel || RELATION_STAGES[0],
      favor: cm.getFavorability ? cm.getFavorability() : 0,
      tags: tags.slice(0, 2),
    });
  }
  rows.sort((a, b) => {
    const ia = RELATION_STAGES.indexOf(a.relation);
    const ib = RELATION_STAGES.indexOf(b.relation);
    if (ib !== ia) return ib - ia;
    return b.favor - a.favor;
  });
  return rows;
}

export function buildHudSnapshot(character, clock) {
  const energyDaily = dailyenergy(character.getLive());
  const a = activation(character, 'daily');
  return {
    year: clock.year,
    month: clock.month,
    day: clock.day,
    weekday: clock.weekday || '',
    grade: clock.grade,
    semester: clock.semester,
    live: character.getLive(),
    liveMax: character.getLive_max(),
    mood: character.getMood(),
    moodMax: character.getMood_max(),
    gpa: character.getLastsemestergpa(),
    nationality: character.getNationality(),
    money: character.getMoney(),
    energy: character.getEnergy(),
    energyDaily,
    subjects: subjectAxes(character),
    dues: collectDues(character, clock),
    classmates: classmatesHudRows(character),
    tension: a,
  };
}
