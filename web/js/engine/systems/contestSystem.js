/* ContestSystem：竞赛日程与成绩。 */

import { session } from '../session.js';
import { print, getInput } from '../io.js';
import { Contest } from '../entities.js';
import { random, newScheduleRandom } from '../rng.js';
import { normalClt } from '../util.js';
import { adddays, dateday, datemonth, dateyear, monthdays } from '../calendarMath.js';
import { formatdiff } from './admissionsSystem.js';
import { aliassubject } from './academicsSystem.js';

/* ==================== 竞赛 ==================== */
export let contestdefs = [
  new Contest('BPhO', '物理', 5, 11, false, 'award', 'SPC'),
  new Contest('Physics Bowl', '物理', 4, 3, false, 'none', ''),
  new Contest('SPC', '物理', 2, 2, false, 'none', ''),
  new Contest('CCO', '化学', 5, 9, false, 'award', 'CCC'),
  new Contest('UKChO', '化学', 3, 1, false, 'none', ''),
  new Contest('CCC', '化学', 2, 4, false, 'none', ''),
  new Contest('BBO', '生物', 4, 4, false, 'none', ''),
  new Contest('USABO', '生物', 4, 9, false, 'none', ''),
  new Contest('AMC10', '数学', 3, 11, false, 'grade10', ''),
  new Contest('AMC12', '数学', 4, 11, false, 'none', ''),
  new Contest('AIME', '数学', 5, 4, false, 'amcgold', ''),
  new Contest('HMMT', '数学', 7, 1, false, 'none', ''),
  new Contest('BMT', '数学', 7, 10, false, 'none', ''),
  new Contest('PUMAC', '数学', 10, 1, false, 'none', ''),
  new Contest('USACO', '计算机', 5, 0, false, 'none', ''),
  new Contest('IEO', '经济', 5, 0, true, 'team', ''),
  new Contest('HIMCM', '数学建模', 5, 11, true, 'team', ''),
  new Contest('IMMC', '数学建模', 4, 2, true, 'team', ''),
];
export function makeContestSchedule() {
  const list = [];
  const rnd = newScheduleRandom();
  for (let i = 0; i < contestdefs.length; i++) {
    const def = contestdefs[i];
    if (def.team) continue;
    if (def.month > 0) {
      for (let y = 2025; y <= 2027; y++) {
        const exam = randomday(rnd, y, def.month);
        if (exam < 20250901 || exam > 20270831) continue;
        const c = def.copy();
        c.year = y;
        c.examdate = exam;
        c.regdate = onemonthbefore(exam);
        c.resultdate = addmonthhalf(exam);
        list.push(c);
      }
    } else {
      for (let start = 2025; start <= 2026; start++) {
        const exam = randomacademic(rnd, start);
        const c = def.copy();
        c.year = start;
        c.examdate = exam;
        c.regdate = onemonthbefore(exam);
        c.resultdate = addmonthhalf(exam);
        list.push(c);
      }
    }
  }
  return list;
}

function randomday(rnd, y, m) {
  return y * 10000 + m * 100 + (1 + rnd.nextInt(monthdays(m)));
}
function randomacademic(rnd, start) {
  const months = [10, 11, 12, 1, 2, 3, 4, 5];
  const m = months[rnd.nextInt(months.length)];
  const y = m >= 10 ? start : start + 1;
  return randomday(rnd, y, m);
}
function onemonthbefore(date) {
  const y = dateyear(date);
  const m = datemonth(date);
  let d = dateday(date);
  let pm = m - 1;
  let py = y;
  if (pm === 0) {
    pm = 12;
    py--;
  }
  if (d > monthdays(pm)) d = monthdays(pm);
  return py * 10000 + pm * 100 + d;
}
function addmonthhalf(date) {
  const y = dateyear(date);
  const m = datemonth(date);
  let d = dateday(date);
  let nm = m + 1;
  let ny = y;
  if (nm === 13) {
    nm = 1;
    ny++;
  }
  if (d > monthdays(nm)) d = monthdays(nm);
  const first = ny * 10000 + nm * 100 + d;
  return adddays(dateyear(first), datemonth(first), dateday(first), 15);
}
function datestr(date) {
  return dateyear(date) + '年' + datemonth(date) + '月' + dateday(date) + '日';
}
export async function contestevent(character) {
  const today = session.year * 10000 + session.month * 100 + session.day;
  const list = character.getContests();
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    if (c.state === 'scheduled' && today === c.regdate && c.regdate >= 20250901) {
      if (!contestcondition(character, c)) {
        c.state = 'unavailable';
        continue;
      }
      print('竞赛报名：' + c.name + '（' + c.subject + '，难度' + formatdiff(c.difficulty) + '）');
      print('考试日期：' + datestr(c.examdate) + '；结果公布：' + datestr(c.resultdate));
      print('是否报名？(Y/N)');
      const read = await getInput().nextLine();
      if (read === 'Y') {
        c.state = 'registered';
        print('报名成功。');
      } else {
        c.state = 'declined';
        print('已放弃本次竞赛。');
      }
    } else if (c.state === 'registered' && today === c.examdate) {
      c.award = contestresult(character, c);
      c.state = 'waiting';
      print('今天参加了' + c.name + '考试。');
      print('考试结束，结果将于' + datestr(c.resultdate) + '公布。');
    } else if (c.state === 'waiting' && today === c.resultdate) {
      c.state = 'done';
      character.addContest(c.name + '（' + dateyear(c.examdate) + '）：' + c.award);
      print('竞赛结果公布：' + c.name + '：' + c.award);
    }
  }
}
export function contestcondition(character, c) {
  if (c.condition === 'none') return true;
  if (c.condition === 'team') return true;
  if (c.condition === 'grade10') return session.grade === 10;
  if (c.condition === 'award') return hasaward(character, c.conditionparam);
  if (c.condition === 'amcgold') return hasgold(character, 'AMC10') || hasgold(character, 'AMC12');
  return true;
}
export function hasaward(character, name) {
  const list = character.getContestlist();
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    if (s !== null && s.startsWith(name + '（') && s.includes('）：')) {
      const award = s.substring(s.indexOf('）：') + 2);
      if (award !== '无奖项') return true;
    }
  }
  return false;
}
export function hasgold(character, name) {
  const list = character.getContestlist();
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    if (s !== null && s.startsWith(name + '（') && s.includes('）：')) {
      const award = s.substring(s.indexOf('）：') + 2);
      if (award === '金' || award === '超金') return true;
    }
  }
  return false;
}
export function hasawardYear(character, name, year) {
  const prefix = name + '（' + year + '）：';
  const list = character.getContestlist();
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    if (s !== null && s.startsWith(prefix)) return s.substring(prefix.length) !== '无奖项';
  }
  return false;
}
export function hasgoldYear(character, name, year) {
  const prefix = name + '（' + year + '）：';
  const list = character.getContestlist();
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    if (s !== null && s.startsWith(prefix)) {
      const award = s.substring(prefix.length);
      return award === '金' || award === '超金';
    }
  }
  return false;
}
export function contestskill(character, subject) {
  subject = aliassubject(subject);
  if (subject === '物理') return character.getSubjectexp(2);
  if (subject === '化学') return character.getSubjectexp(3);
  if (subject === '生物') return character.getSubjectexp(4);
  if (subject === '数学' || subject === '数学建模') return character.getSubjectexp(1);
  if (subject === '英语') return character.getSubjectexp(0);
  if (subject === '计算机') return character.getSubjectexp(10);
  if (subject === '经济') return character.getSubjectexp(11);
  return 25.0;
}
export function contestresult(character, c) {
  if (c.cheatbought) return random() < 0.5 ? '金' : '超金';
  const skill = contestskill(character, c.subject);
  let power;
  if (c.team) power = 0.6 * skill + 0.3 * character.getSocialexp() + 0.1 * character.getTeachercred();
  else power = skill;
  const score = power + (character.getLuckiness() - 50) * 0.2 + normalClt(0, 8, 6) - c.difficulty * 5;
  if (score >= 40) return '超金';
  if (score >= 25) return '金';
  if (score >= 10) return '银';
  if (score >= -5) return '铜';
  return '无奖项';
}

export function installContestDefs(defs) {
  contestdefs = defs;
}
