/* achievements.java ported 1:1. */

import { main } from './main.js';

export function check(character) {
  /* 第一次竞赛：获奖=初出茅庐，无奖=这什么扎啤竞赛 */
  if (character.getContestlist().length > 0 && !has(character, '初出茅庐') && !has(character, '这什么扎啤竞赛')) {
    const first = character.getContestlist()[0];
    if (first.endsWith('：无奖项')) {
      unlock(character, '这什么扎啤竞赛');
    } else {
      unlock(character, '初出茅庐');
    }
  }
  if (award(character, '超金') && !has(character, '老子是天才')) {
    unlock(character, '老子是天才');
  }
  /* 超金和金算同一档，加银、铜即可 */
  if (awardgold(character) && award(character, '银') && award(character, '铜') && !has(character, '金银铜大满贯')) {
    unlock(character, '金银铜大满贯');
  }
  if (amcgold(character) && aime(character) && !has(character, 'AMC/AIME 连击')) {
    unlock(character, 'AMC/AIME 连击');
  }

  const gpa = character.getTotalGPA();
  if (gpa >= 4.0 - 1e-9 && !has(character, 'GPA满绩')) {
    unlock(character, 'GPA满绩');
  } else if (gpa >= 3.8 && !has(character, '超高GPA')) {
    unlock(character, '超高GPA');
  }

  /* 每一科一个“XX百晓生” */
  for (let i = 0; i < character.getSubjectexpSize(); i++) {
    if (character.getSubjectexp(i) >= 100.0) {
      const name = character.getSubjectname(i) + '百晓生';
      if (!has(character, name)) unlock(character, name);
    }
  }

  if (character.getsatscorevalue() >= 1550 && character.gettoeflscorevalue() >= 6.0 && !has(character, '标化双神')) {
    unlock(character, '标化双神');
  }
  if (character.getResearchlist().length >= 1 && !has(character, '科研起步')) {
    unlock(character, '科研起步');
  }
  if (character.getResearchlist().length >= 5 && !has(character, '科研大户')) {
    unlock(character, '科研大户');
  }
  if (character.getSocialexp() >= 100 && !has(character, '社交达人')) {
    unlock(character, '社交达人');
  }

  /* Social seasoning */
  const classmates = character.getClassmates ? character.getClassmates() : [];
  let dating = 0;
  let quirkyDating = 0;
  let allKnown = classmates.length > 0;
  for (let i = 0; i < classmates.length; i++) {
    const cm = classmates[i];
    const rel = cm.getRelation ? cm.getRelation() : '';
    const g = cm.getGender ? cm.getGender() : '';
    if (rel === '交往') {
      dating++;
      if (g && g !== '男' && g !== '女') quirkyDating++;
    }
    if (!rel || rel === '陌生' || rel === '') allKnown = false;
  }
  if (dating >= 1 && !has(character, '第一次认真')) {
    unlock(character, '第一次认真');
  }
  if (quirkyDating >= 1 && !has(character, '标签之外')) {
    unlock(character, '标签之外');
  }
  if (allKnown && !has(character, '全员认识')) {
    unlock(character, '全员认识');
  }
  if ((character.gossipCount || 0) >= 8 && !has(character, '八卦雷达')) {
    unlock(character, '八卦雷达');
  }
  if (character.getTeachercred() >= 100 && !has(character, '教师之友')) {
    unlock(character, '教师之友');
  }
  if (character.islotterywon() && !has(character, '狗运人生')) {
    unlock(character, '狗运人生');
  }
  if (ivy(character) && !has(character, '藤校收割')) {
    unlock(character, '藤校收割');
  }
  if (character.getNationality() === 'Chinese' && mitcaltech(character) && !has(character, '逆天而行')) {
    unlock(character, '逆天而行');
  }
  if (character.getResearchprojects().length >= 3 && !has(character, '时间管理大师')) {
    unlock(character, '时间管理大师');
  }
  if (gpa >= 3.8 && character.getsatscorevalue() >= 1550 && character.gettoeflscorevalue() >= 6.0 && !has(character, '卷王')) {
    unlock(character, '卷王');
  }
}

export function checkEnd(character) {
  check(character);
  if (character.getApplylist().length === 0 && character.getMoney() <= 215 && !has(character, '全聚德')) {
    unlock(character, '全聚德');
  }
  if (character.getApplylist().length === 0 && character.getMoney() > 215 && !has(character, '富二代')) {
    unlock(character, '富二代');
  }
  if (character.ischeatcaught() && !has(character, '作弊被抓')) {
    unlock(character, '作弊被抓');
  }
}

export function unlock(character, name) {
  if (has(character, name)) return;
  character.addAchievement(name);
  main.print('解锁成就：' + name);
}

export function has(character, name) {
  return character.getAchievementlist().includes(name);
}

export function award(character, awardName) {
  for (let i = 0; i < character.getContestlist().length; i++) {
    if (character.getContestlist()[i].endsWith('：' + awardName)) return true;
  }
  return false;
}

export function awardgold(character) {
  return award(character, '超金') || award(character, '金');
}

export function amcgold(character) {
  for (let i = 0; i < character.getContestlist().length; i++) {
    const s = character.getContestlist()[i];
    if ((s.startsWith('AMC10（') || s.startsWith('AMC12（'))
      && (s.endsWith('：金') || s.endsWith('：超金'))) {
      return true;
    }
  }
  return false;
}

export function aime(character) {
  for (let i = 0; i < character.getContestlist().length; i++) {
    if (character.getContestlist()[i].startsWith('AIME（')) return true;
  }
  return false;
}

export function ivy(character) {
  const ivies = ['Harvard', 'Yale', 'Princeton', 'Columbia', 'UPenn', 'Cornell', 'Dartmouth'];
  for (let i = 0; i < character.getApplylist().length; i++) {
    for (let j = 0; j < ivies.length; j++) {
      if (character.getApplylist()[i] === ivies[j]) return true;
    }
  }
  return false;
}

export function mitcaltech(character) {
  for (let i = 0; i < character.getApplylist().length; i++) {
    const s = character.getApplylist()[i];
    if (s === 'MIT' || s === 'Caltech') return true;
  }
  return false;
}
