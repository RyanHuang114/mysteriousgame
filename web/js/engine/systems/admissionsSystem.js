/* AdmissionsSystem：选校、文书、录取分和早申/RD。 */

import { session } from '../session.js';
import { print, printoptions, getInput } from '../io.js';
import { College } from '../entities.js';
import { random } from '../rng.js';
import { fixed, jdouble, parseIntStrict } from '../util.js';
import { spendEnergy } from './academicsSystem.js';


/* ==================== 申请季 ==================== */
export function applycollege(character) {}

export let collegenames = ['Harvard', 'MIT', 'Stanford', 'Yale', 'Princeton', 'Columbia', 'UChicago', 'Caltech', 'Johns Hopkins', 'Northwestern',
  'Duke', 'UPenn', 'Cornell', 'Dartmouth', 'Vanderbilt', 'Rice', 'Notre Dame', 'UC Berkeley', 'UCLA', 'UCD',
  'HKU', 'HKUST', 'Cambridge', 'IC', 'Oxford', 'Penn State', 'Arizona State', 'Michigan State', 'UC Riverside', 'University of Oregon'];
export let collegedifficulty = [10, 0, 10, 10, 10, 3, 5, 0, 5, 3,
  4, 3, 4, 3, 2, 5, 4, 4, 3, 2,
  4, 3, 4.5, 4.5, 4.5, 2, 1, 2, 2, 2];
export let majornames = ['工程', '艺术', '文学', '商科', '计算机', '数学', '物理', '生物', '化学'];
export let majordifficulties = [5, 1, 2, 3, 5, 5, 4, 4, 4];
export function collegediff(idx, character) {
  if (idx === 1) return character.getNationality() === 'American' ? 5.0 : 15.0;
  if (idx === 7) {
    if (character.getNationality() === 'American') return 5.0;
    if (character.getNationality() === 'Green Card') return 10.0;
    return 15.0;
  }
  let d = collegedifficulty[idx];
  if (character.getNationality() === 'American') d -= 2;
  else if (character.getNationality() === 'Green Card') d -= 1;
  if (d < 0) d = 0;
  return d;
}
export function formatdiff(d) {
  if (d === Math.floor(d)) return String(Math.trunc(d));
  return jdouble(d);
}
export function joinlist(list) {
  let s = '';
  for (let i = 0; i < list.length; i++) {
    if (i > 0) s += '、';
    s += list[i];
  }
  return s;
}
export async function readint(prompt, min, max) {
  while (true) {
    print(prompt);
    const s = (await getInput().nextLine()).trim();
    const v = parseIntStrict(s);
    if (v !== null && v >= min && v <= max) return v;
    print('输入无效，请重新输入');
  }
}
export function shufflelist(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.trunc(random() * (i + 1));
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
}
export async function readcollegelist(character, prompt, used, max, round) {
  print(prompt);
  const line = (await getInput().nextLine()).trim();
  const parts = line.split(/\s+/);
  let count = 0;
  for (let i = 0; i < parts.length && count < max; i++) {
    if (parts[i].length === 0) continue;
    const v = parseIntStrict(parts[i]);
    if (v === null) continue;
    if (v === 0) break;
    if (v < 1 || v > collegenames.length) continue;
    if (used.includes(v)) continue;
    used.push(v);
    const c = new College(collegenames[v - 1], collegediff(v - 1, character));
    c.setRound(round);
    character.addCollege(c);
    count++;
  }
  return count;
}
export async function applyseason(character) {
  character.getColleges().length = 0;
  print('申请季到了。');
  const g10 = character.getGradeGPA(10);
  const g11 = character.getGradeGPA(11);
  const total = character.getTotalGPA();
  print('10年级GPA：' + fixed(g10, 2) + '（上学期' + fixed(character.getSemesterGPA(10, 1), 2)
    + '，下学期' + fixed(character.getSemesterGPA(10, 2), 2) + '）');
  print('11年级GPA：' + fixed(g11, 2) + '（上学期' + fixed(character.getSemesterGPA(11, 1), 2)
    + '，下学期' + fixed(character.getSemesterGPA(11, 2), 2) + '）');
  print('总GPA：' + fixed(total, 3) + '（10年级×0.4 + 11年级×0.6）');
  print('竞赛：' + joinlist(character.getContestlist()));
  print('科研：' + joinlist(character.getResearchlist()));
  print('社团活动：' + joinlist(character.getClublist()));
  print('其余活动：' + joinlist(character.getOtherlist()));
  print('AP成绩：' + joinlist(character.getApscores()));

  print('请选择你要申请的专业（输入序号）：');
  const mjopts = new Array(majornames.length);
  for (let i = 0; i < majornames.length; i++) mjopts[i] = (i + 1) + '. ' + majornames[i] + '（专业难度' + majordifficulties[i] + '）';
  printoptions(mjopts);
  const mj = await readint('专业序号：', 1, majornames.length);
  character.setMajor(majornames[mj - 1]);
  character.setMajordifficulty(majordifficulties[mj - 1]);

  print('可选学校：');
  const colopts = new Array(collegenames.length);
  for (let i = 0; i < collegenames.length; i++) colopts[i] = (i + 1) + '. ' + collegenames[i] + '（学校难度' + formatdiff(collegediff(i, character)) + '）';
  printoptions(colopts);
  const ed = await readint('请输入ED学校编号（1-' + collegenames.length + '）：', 1, collegenames.length);
  const edc = new College(collegenames[ed - 1], collegediff(ed - 1, character));
  edc.setRound('ED');
  character.addCollege(edc);
  const used = [];
  used.push(ed);
  const eacount = await readcollegelist(character, '请输入EA学校编号（空格分隔，输入0结束，最多15所，ED学校不能重复）：', used, 15, 'EA');
  const rdcount = await readcollegelist(character, '请输入RD学校编号（空格分隔，输入0结束，最多15所，ED/EA学校不能重复）：', used, 15, 'RD');
  print('ED：' + collegenames[ed - 1] + '；EA共' + eacount + '所；RD共' + rdcount + '所。');
  const early = [];
  for (let i = 0; i < character.getColleges().length; i++) {
    const c = character.getColleges()[i];
    if (c.getRound() === 'ED' || c.getRound() === 'EA') early.push(c);
  }
  const days = [];
  for (let i = 1; i <= 15; i++) days.push(i);
  shufflelist(days);
  for (let i = 0; i < early.length; i++) {
    let d;
    if (i < 15) {
      d = days[i];
    } else {
      d = 1 + Math.trunc(random() * 15);
    }
    early[i].setResultday(d);
  }
  character.setapplied(true);
  print('申请材料已提交，接下来可以每天打磨文书。');
}
export async function applydaily(character) {
  if (character.isapplydone()) return;
  if (!character.isapplied()) {
    if (session.year === 2027 && session.month === 8 && session.day === 1) {
      await applyseason(character);
    } else {
      return;
    }
  }
  const today = session.year * 10000 + session.month * 100 + session.day;
  if (!character.isrdphase()) {
    if (session.year === 2027 && session.month === 12 && session.day >= 1 && session.day <= 15) {
      settleearly(character, session.day);
      if (character.isapplydone()) return;
    }
    await polish(character);
    if (today === 20271231) {
      print('申请季结束了，你紧张而焦虑地等待着结果');
      print('3个月后，RD结果公布了');
      session.year = 2028;
      session.month = 4;
      session.day = 1 + Math.trunc(random() * 30);
      character.setrdphase(true);
    }
  } else {
    await rdresult(character);
  }
}
export async function polish(character) {
  const today = session.year * 10000 + session.month * 100 + session.day;
  const candidates = [];
  for (let i = 0; i < character.getColleges().length; i++) {
    const c = character.getColleges()[i];
    if (c.getResult() !== 'pending') continue;
    if ((c.getRound() === 'ED' || c.getRound() === 'EA') && today < 20271115) {
      candidates.push(c);
    } else if (c.getRound() === 'RD' && today <= 20271231) {
      candidates.push(c);
    }
  }
  if (candidates.length === 0) return;
  let n = 5 + Math.trunc(random() * 6);
  if (n > candidates.length) n = candidates.length;
  const pool = candidates.slice();
  const picked = [];
  for (let i = 0; i < n; i++) {
    const idx = Math.trunc(random() * pool.length);
    picked.push(pool.splice(idx, 1)[0]);
  }
  print('今天的文书打磨名单：');
  const polishopts = new Array(picked.length);
  for (let i = 0; i < picked.length; i++) polishopts[i] = (i + 1) + '. ' + picked[i].getName();
  printoptions(polishopts);
  for (let i = 0; i < picked.length; i++) {
    const c = picked[i];
    print('是否打磨' + c.getName() + '的文书？（精力-3，心情-10）(Y/N)');
    const read = await getInput().nextLine();
    if (read === 'Y') {
      let q = c.getEssayquality() + 2;
      if (q > 50) q = 50;
      c.setEssayquality(q);
      spendEnergy(character, 3);
      character.setMood(character.getMood() - 10);
      print(c.getName() + '的文书质量提升到' + fixed(q, 0));
    }
  }
}
export function apforMajor(major) {
  if (major === '工程') return ['AP Calculus BC', 'AP Physics 1', 'AP Physics 1 & CM', 'AP Physics 2', 'AP Physics 2 & CEM', 'AP Physics CEM', 'AP Physics CM', 'AP Chemistry', 'AP CSA', 'AP Statistics'];
  if (major === '艺术') return ['AP Art History', 'AP Music Theory', 'AP Language', 'AP Psychology'];
  if (major === '文学') return ['AP Language', 'AP World History', 'AP European History', 'AP Art History', 'AP Psychology', 'AP Seminar'];
  if (major === '商科') return ['AP Microeconomics', 'AP Macroeconomics', 'AP Statistics', 'AP Calculus BC', 'AP Psychology'];
  if (major === '计算机') return ['AP CSA', 'AP Calculus BC', 'AP Statistics', 'AP Physics 1', 'AP Physics 1 & CM', 'AP Physics 2', 'AP Physics 2 & CEM', 'AP Physics CEM', 'AP Physics CM'];
  if (major === '数学') return ['AP Calculus BC', 'AP Statistics', 'AP Physics 1', 'AP Physics 1 & CM', 'AP Physics 2', 'AP Physics 2 & CEM', 'AP Physics CEM', 'AP Physics CM', 'AP CSA'];
  if (major === '物理') return ['AP Physics 1', 'AP Physics 1 & CM', 'AP Physics 2', 'AP Physics 2 & CEM', 'AP Physics CEM', 'AP Physics CM', 'AP Calculus BC', 'AP Chemistry', 'AP CSA'];
  if (major === '生物') return ['AP Biology', 'AP Chemistry', 'AP Environmental Science', 'AP Psychology', 'AP Statistics'];
  if (major === '化学') return ['AP Chemistry', 'AP Biology', 'AP Physics 1', 'AP Physics 2', 'AP Physics 2 & CEM', 'AP Physics CEM', 'AP Physics CM', 'AP Environmental Science', 'AP Calculus BC'];
  return [];
}
export function containsString(arr, value) {
  for (let i = 0; i < arr.length; i++) if (arr[i] === value) return true;
  return false;
}
export function isStemAp(course) {
  return course === 'AP Precalculus' || course === 'AP Calculus BC' || course === 'AP Statistics'
    || course === 'AP Physics 1' || course === 'AP Physics 1 & CM'
    || course === 'AP Physics 2' || course === 'AP Physics 2 & CEM' || course === 'AP Physics CEM' || course === 'AP Physics CM'
    || course === 'AP Chemistry'
    || course === 'AP Biology' || course === 'AP CSA' || course === 'AP Environmental Science';
}
export function isHumanAp(course) {
  return course === 'AP Language' || course === 'AP World History' || course === 'AP European History'
    || course === 'AP Art History' || course === 'AP Psychology' || course === 'AP Microeconomics'
    || course === 'AP Macroeconomics' || course === 'AP Human Geography' || course === 'AP Music Theory'
    || course === 'AP Seminar';
}
export function isHumanMajor(major) {
  return major === '艺术' || major === '文学' || major === '商科';
}
export function apCourses(character) {
  const list = [];
  for (let i = 0; i < character.getApscores().length; i++) {
    const s = character.getApscores()[i];
    if (s !== null && s.includes('：')) list.push(s.substring(0, s.indexOf('：')));
  }
  return list;
}
export function apscorecomponent(character) {
  const relevant = apforMajor(character.getMajor());
  const courses = apCourses(character);
  const scores = [];
  for (let i = 0; i < courses.length; i++) {
    const s = character.getApscores()[i];
    const v = parseIntStrict(s.substring(s.indexOf('：') + 1).trim());
    scores.push(v === null ? 0 : v);
  }
  let relCount = 0;
  let relNot5 = 0;
  for (let i = 0; i < relevant.length; i++) {
    const idx = courses.indexOf(relevant[i]);
    if (idx >= 0) {
      relCount++;
      if (scores[idx] < 5) relNot5++;
    }
  }
  const base = relevant.length === 0 ? 0.0 : relCount / relevant.length * 20.0;
  let nonCount = 0;
  let nonNot5 = 0;
  for (let i = 0; i < courses.length; i++) {
    if (!containsString(relevant, courses[i])) {
      nonCount++;
      if (scores[i] < 5) nonNot5++;
    }
  }
  return base - 3.0 * relNot5 + 3.0 * nonCount - 5.0 * Math.max(0, nonCount - relCount) - 1.0 * nonNot5;
}
export function breadthscore(character) {
  const human = isHumanMajor(character.getMajor());
  const courses = apCourses(character);
  let count = 0;
  for (let i = 0; i < courses.length; i++) {
    if (human && isStemAp(courses[i])) count++;
    else if (!human && isHumanAp(courses[i])) count++;
  }
  return Math.min(6.0, count * 3.0);
}
export function contestSubjectsForMajor(major) {
  if (major === '工程') return ['物理', '化学', '数学', '计算机', '数学建模'];
  if (major === '艺术') return ['经济', '英语', '历史'];
  if (major === '文学') return ['英语', '历史', '地理', '政治'];
  if (major === '商科') return ['经济', '数学', '计算机', '数学建模'];
  if (major === '计算机') return ['计算机', '数学', '物理', '数学建模'];
  if (major === '数学') return ['数学', '计算机', '物理', '数学建模'];
  if (major === '物理') return ['物理', '数学', '化学', '计算机', '数学建模'];
  if (major === '生物') return ['生物', '化学', '数学'];
  if (major === '化学') return ['化学', '生物', '物理', '数学'];
  return [];
}
export function awardvalue(award) {
  if (award === '超金') return 10;
  if (award === '金') return 7;
  if (award === '银') return 4;
  if (award === '铜') return 2;
  return 0;
}
export function contestscore(character) {
  const subjects = contestSubjectsForMajor(character.getMajor());
  let total = 0;
  for (let i = 0; i < character.getContests().length; i++) {
    const c = character.getContests()[i];
    if (c === null || c.award === null || c.award.length === 0) continue;
    const value = awardvalue(c.award);
    if (value <= 0) continue;
    if (containsString(subjects, c.subject)) total += value;
    else total += value * 0.5;
  }
  return Math.min(10.0, total);
}
export function applicationscore(character, c) {
  const gpa = character.getTotalGPA() / 5.0 * 20;
  const essay = (c.getEssayquality() + character.getSubjectexp(0)) / 150.0 * 20;
  const sat = character.getsatscorevalue() / 1600.0 * 20;
  const toefl = character.gettoeflscorevalue() / 6.0 * 15;
  const research = character.getResearchlist().length === 0 ? 0 : 10;
  const contest = contestscore(character);
  const clubother = 15;
  const ap = apscorecomponent(character);
  const luck = character.getLuckiness() * 0.1;
  const breadth = breadthscore(character);
  const difficulty = c.getSchooldifficulty() * 5 + character.getMajordifficulty() * 5;
  return gpa + essay + sat + toefl + research + contest + clubother + ap + luck + breadth - difficulty;
}
export function settleearly(character, day) {
  const todays = [];
  for (let i = 0; i < character.getColleges().length; i++) {
    const c = character.getColleges()[i];
    if ((c.getRound() === 'ED' || c.getRound() === 'EA') && c.getResult() === 'pending' && c.getResultday() <= day) {
      todays.push(c);
    }
  }
  for (let pass = 0; pass < 2; pass++) {
    const want = pass === 0 ? 'ED' : 'EA';
    for (let i = 0; i < todays.length; i++) {
      const c = todays[i];
      if (c.getRound() !== want || c.getResult() !== 'pending') continue;
      earlyresult(character, c);
      if (character.isapplydone()) return;
    }
  }
}
export function earlyresult(character, c) {
  const round = c.getRound();
  const score = applicationscore(character, c);
  const threshold = 70;
  if (score >= threshold) {
    c.setResult('offer');
    print(c.getName() + '的' + round + '结果：收到offer！');
    if (round === 'ED') {
      character.addApplylist(c.getName());
      character.setapplydone(true);
      print('你收到了' + c.getName() + '的ED offer，你决定去' + c.getName() + '。');
    }
  } else if (score >= threshold - 8) {
    c.setResult('delay');
    c.setRound('RD');
    print(c.getName() + '的' + round + '结果：被delay到RD轮。');
  } else {
    c.setResult('reject');
    print(c.getName() + '的' + round + '结果：被拒绝。');
  }
}
export async function rdresult(character) {
  const pending = [];
  for (let i = 0; i < character.getColleges().length; i++) {
    const c = character.getColleges()[i];
    if (c.getRound() === 'RD' && c.getResult() === 'pending') pending.push(c);
  }
  if (pending.length === 0) {
    await finishapply(character);
    return;
  }
  const c = pending[Math.trunc(random() * pending.length)];
  const score = applicationscore(character, c);
  const threshold = 70;
  if (score >= threshold) {
    c.setResult('offer');
    print(c.getName() + '的RD结果：收到offer！');
  } else {
    c.setResult('reject');
    print(c.getName() + '的RD结果：被拒绝。');
  }
  let anypending = false;
  for (let i = 0; i < character.getColleges().length; i++) {
    if (character.getColleges()[i].getResult() === 'pending') anypending = true;
  }
  if (!anypending) await finishapply(character);
}
export async function finishapply(character) {
  if (character.isapplydone()) return;
  const offers = [];
  for (let i = 0; i < character.getColleges().length; i++) {
    const c = character.getColleges()[i];
    if (c.getResult() === 'offer') offers.push(c);
  }
  if (offers.length === 0) {
    print('你没有收到任何offer。');
    character.setapplydone(true);
    return;
  }
  print('你收到了以下offer：');
  const offeropts = new Array(offers.length);
  for (let i = 0; i < offers.length; i++) offeropts[i] = (i + 1) + '. ' + offers[i].getName();
  printoptions(offeropts);
  const choice = await readint('请选择你要去的学校（输入序号）：', 1, offers.length);
  character.addApplylist(offers[choice - 1].getName());
  character.setapplydone(true);
  print('你决定去' + offers[choice - 1].getName() + '。');
}

export function installCollegeCatalog(names, difficulty) {
  collegenames = names;
  collegedifficulty = difficulty;
}

export function installMajorCatalog(names, difficulty) {
  majornames = names;
  majordifficulties = difficulty;
}
