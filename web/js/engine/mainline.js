/* mainline.java ported 1:1. */

import { main } from './main.js';
import { Contest, College } from './entities.js';
import { random, newScheduleRandom } from './rng.js';
import {
  idiv, floorMod, jround, fixed, jdouble, jstr, parseIntStrict, normalClt, equalsIgnoreCase,
} from './util.js';

/* ==================== 日期/考试 ==================== */
export function isexamday() {
  if (main.grade >= 12) return false;
  const m = main.month;
  const d = main.day;
  return (m === 11 && (d === 25 || d === 26 || d === 27))
    || (m === 3 && (d === 5 || d === 6 || d === 9))
    || (m === 1 && (d === 14 || d === 15 || d === 16))
    || (m === 6 && (d === 19 || d === 22 || d === 23));
}
export function isexamresultday() {
  if (main.grade >= 12) return false;
  const m = main.month;
  const d = main.day;
  return (m === 11 && d === 28) || (m === 3 && d === 10) || (m === 1 && d === 19) || (m === 6 && d === 24);
}
export function isexamperiod() {
  return isexamday() || isexamresultday();
}
export function findevents(character, month, day) {
  const events = [];
  if (main.grade >= 12) return events;
  if (isexamday()) {
    events.push((month === 11 || month === 3) ? '期中考试' : '期末考试');
  } else if (isexamresultday()) {
    events.push((month === 11 || month === 3) ? '期中出分' : '期末出分');
  } else if (issat()) {
    events.push('SAT(stupid american test)');
  } else if (month === 12 && day === 1) {
    events.push('AP报名');
  } else if (month === 7 && day === 3) {
    events.push('AP出分');
  }
  return events;
}
export function issat() {
  /*sat逻辑没写完 */
  return false;
}
export function currentapcourses(character) {
  const list = [];
  for (let i = character.getGradecoursestart(); i < character.getsubjects().length; i++) {
    const course = character.getsubjects()[i];
    if (course.startsWith('AP ')) list.push(course);
  }
  return list;
}
export async function apregistration(character) {
  character.getApregistered().length = 0;
  character.setapdone(false);
  const apcourses = currentapcourses(character);
  if (apcourses.length === 0) {
    main.print('你本学年没有选择AP课程，无法报考AP考试。');
    return;
  }
  main.print('AP考试报名：本学年你选择了以下AP课程。');
  const opts = new Array(apcourses.length);
  for (let i = 0; i < apcourses.length; i++) opts[i] = (i + 1) + '. ' + apcourses[i];
  main.printoptions(opts);
  main.print('请输入要报考的序号（空格分隔；all=全部；0=不报考）：');
  const read = (await main.input.nextLine()).trim();
  if (read.length === 0 || read === '0') {
    main.print('你决定不报考AP考试。');
    return;
  }
  if (equalsIgnoreCase(read, 'all')) {
    for (let i = 0; i < apcourses.length; i++) addapcourse(character, apcourses[i]);
  } else {
    const parts = read.split(/\s+/);
    for (let i = 0; i < parts.length; i++) {
      const idx = parseIntStrict(parts[i]);
      if (idx !== null && idx >= 1 && idx <= apcourses.length) addapcourse(character, apcourses[idx - 1]);
    }
  }
  if (character.getApregistered().length === 0) {
    main.print('没有选择有效的AP科目，本次不报考。');
  } else {
    main.print('你已报考：' + joinlist(character.getApregistered()));
  }
}
function addapcourse(character, course) {
  if (course === 'AP Physics 1 & CM') {
    addapunique(character, 'AP Physics 1');
    addapunique(character, 'AP Physics CM');
  } else if (course === 'AP Physics 2 & CEM') {
    addapunique(character, 'AP Physics 2');
    addapunique(character, 'AP Physics CEM');
  } else {
    addapunique(character, course);
  }
}
function addapunique(character, exam) {
  if (!character.getApregistered().includes(exam)) character.getApregistered().push(exam);
}
export function apscore(exp) {
  if (exp >= 75) return 5;
  if (exp >= 65) return 4;
  if (exp >= 55) return 3;
  if (exp >= 45) return 2;
  return 1;
}
export function apresults(character) {
  if (character.getApregistered().length === 0) {
    main.print('你今年没有参加AP考试。');
    return;
  }
  main.print('AP成绩公布了：');
  for (let i = 0; i < character.getApregistered().length; i++) {
    const course = character.getApregistered()[i];
    const sidx = subjectindex(character, course);
    const exp = character.getSubjectexp(sidx);
    const score = apscore(exp);
    character.getApscores().push(course + '：' + score);
    main.print(course + '：AP ' + score + '分');
  }
  character.getApregistered().length = 0;
}

/* ==================== 每日上课 ==================== */
export const lessongame = ['飞行棋', '雀魂', '打瓦', '掼蛋', '反正就是玩手机了'];
export async function dailylesson(character) {
  const lesson = ['认真上课', '上课睡觉', '上课玩手机', '逃课', '上课写作业'];

  let start = character.getGradecoursestart();
  if (start < 0) start = 0;
  const ran = Math.trunc(random() * 7 + 3);
  const serious = character.isSeriousweek()
    && main.year * 10000 + main.month * 100 + main.day <= character.getSeriousweekend();
  for (let i = 2; i < ran; i++) {
    const courseidx = start + Math.trunc(random() * (character.getsubjects().length - start));
    main.print('今天你的第' + (i - 1) + '门课是：' + character.getsubjects()[courseidx]);
    let choice;
    if (serious) {
      choice = 1;
    } else {
      main.print('你选择(输入序号)：');
      const lessopts = new Array(lesson.length);
      for (let j = 0; j < lesson.length; j++) lessopts[j] = (j + 1) + '.' + lesson[j];
      main.printoptions(lessopts);
      choice = await main.input.nextIntRange(1, 5);
    }
    const subjectidx = subjectindex(character, character.getsubjects()[courseidx]);
    character.setEnergy(character.getEnergy() - 1);
    if (choice === 1) {
      main.print('你认真上课，对应学科熟练度+0.75');
      settlesubjectexp(character, subjectidx, 0.75);
    } else if (choice === 2) {
      main.print('你上课睡觉，对应学科熟练度+0.0，生命值恢复+1，心情值恢复+1');
      character.setLive(character.getLive() + 1);
      character.setMood(character.getMood() + 1);
    } else if (choice === 3) {
      main.print('你上课在' + lessongame[Math.trunc(random() * lessongame.length)] + '，对应学科熟练度-0.2，心情值恢复+3');
      character.setMood(character.getMood() + 3);
      settlesubjectexp(character, subjectidx, -0.2);
    } else if (choice === 4) {
      main.print('你逃课了，对应学科熟练度-0.5，心情值恢复+2，教师信任度-5');
      character.setMood(character.getMood() + 2);
      character.setTeachercred(character.getTeachercred() - 5);
      settlesubjectexp(character, subjectidx, -0.5);
    } else if (choice === 5) {
      main.print('你上课写作业，对应学科熟练度+0.0，随机学科熟练度+0.75');
      settlesubjectexp(character, Math.trunc(random() * character.getSubjectexpSize()), 0.75);
    }
  }
}
export function aliassubject(subject) {
  if (subject !== null && subject === '文学') return '英语';
  return subject;
}
export function subjectindex(character, course) {
  const c = aliassubject(course);
  if (c === '英语' || c === 'Pre-AP Literature' || c === 'AP Language') return 0;
  else if (c === '语文') return 9;
  else if (c === 'AP Chemistry') return 3;
  else if (c === '有机化学') return 3;
  else if (c === 'AP Physics 1' || c === 'AP Physics 1 & CM'
    || c === 'AP Physics 2' || c === 'AP Physics 2 & CEM'
    || c === 'AP Physics CM' || c === 'AP Physics CEM') return 2;
  else if (c === 'AP World History') return 5;
  else if (c === 'AP European History' || c === 'AP Art History') return 5;
  else if (c === '历史') return 5;
  else if (c === 'AP Human Geography') return 6;
  else if (c === '地理') return 6;
  else if (c === '政治') return 7;
  else if (c === 'AP Biology' || c === 'Biology') return 4;
  else if (c === 'AP Environmental Science') return 4;
  else if (c === 'AP Precalculus' || c === 'AP Calculus BC' || c === 'AP Statistics'
    || c === 'Discrete Mathematics' || c === 'Linear Algebra') return 1;
  else if (c === 'AP CSA' || c === '计算机') return 10;
  else if (c === 'AP Microeconomics' || c === 'AP Macroeconomics' || c === '经济') return 11;
  else return character.getextrasubject(c);
}
export function settlesubjectexp(character, idx, value) {
  if (value > 0) {
    let left = 4.0 - character.getDailygain(idx);
    if (left < 0) left = 0;
    if (value > left) value = left;
  }
  let exp = character.getSubjectexp(idx) + value;
  if (exp < 0) exp = 0;
  character.setSubjectexp(idx, exp);
  if (value > 0) character.setDailygain(idx, character.getDailygain(idx) + value);
}
export function dailyenergy(live) {
  /* Updated balance (user request): previous halved value PLUS 3. */
  return idiv(idiv(live, 10) - 1, 2) + 3;
}
export function energysettle(character) {
  main.print('今日精力剩余：' + character.getEnergy());
  if (character.getEnergy() > 0) {
    character.setLive(character.getLive() + 2);
    character.setMood(character.getMood() + 3);
  }
  if (character.getEnergy() < 0) {
    main.print('你的精力透支了，心情值-10，生命值-10');
    character.setMood(character.getMood() - 10);
    character.setLive(character.getLive() - 10);
  }
  character.updateDebuffTimers();
}
export function suddendeath(character) {
  if (character.getLive() < 75 && Math.trunc(random() * 4) === 2) character.setsuddendeath(true);
}
export async function PE(character) {
  main.print('你发现今天有体育课，你是否选择上体育课？(Y/N)');
  const choice = await main.input.nextLine();
  if (choice === 'Y') {
    main.print('你选择了上体育课，生命值恢复+5，心情值恢复+5，生命值上限+1，心情值上限+1');
    character.setLive(character.getLive() + 5);
    character.setMood(character.getMood() + 5);
    character.setLive_max(character.getLive_max() + 1);
    character.setMood_max(character.getMood_max() + 1);
    character.setPecount(character.getPecount() + 1);
    if (character.getPecount() % 5 === 0) {
      character.setLive_max(character.getLive_max() + 2);
      main.print('你已经上了' + character.getPecount() + '次体育课，生命值上限+2');
    }
  }
}

/* ==================== 考试 ==================== */
export function midtermday(character) {
  main.print('今天进行期中考试。');
}
export function finalday(character) {
  main.print('今天进行期末考试。');
}
export function midterm(character) {
  examresult(character, false);
}
export function finalexam(character) {
  examresult(character, true);
}
export function examresult(character, isfinal) {
  const subjects = character.getsubjects();
  let start = character.getGradecoursestart();
  if (start < 0) start = 0;
  let sum = 0;
  let count = 0;
  for (let i = start; i < subjects.length; i++) {
    const course = subjects[i];
    const grade = subjectgrade(character.getSubjectexp(subjectindex(character, course)));
    main.print(course + '：' + grade);
    sum += gradevalue(course, grade) * 5;
    count++;
  }
  let gpa = count > 0 ? sum / (count * 5.0) : 0.0;
  gpa = jround(gpa * 100) / 100.0;
  character.setGPA(gpa);
  character.setLastexamgpa(gpa);
  character.addSemesterGPA(main.grade, main.semester, gpa);
  if (isfinal) character.setLastsemestergpa(character.getSemesterGPA(main.grade, main.semester));
  main.print('GPA：' + fixed(gpa, 2));
}
export function subjectgrade(exp) {
  if (exp >= 92) return 'A+';
  else if (exp >= 87) return 'A';
  else if (exp >= 82) return 'A-';
  else if (exp >= 77) return 'B+';
  else if (exp >= 72) return 'B';
  else if (exp >= 65) return 'B-';
  else if (exp >= 60) return 'C';
  else if (exp >= 55) return 'D';
  else return 'F';
}
export function gradeindex(grade) {
  if (grade === 'A+') return 0;
  else if (grade === 'A') return 1;
  else if (grade === 'A-') return 2;
  else if (grade === 'B+') return 3;
  else if (grade === 'B') return 4;
  else if (grade === 'B-') return 5;
  else if (grade === 'C') return 6;
  else if (grade === 'D') return 7;
  else return 8;
}
export const apvalue = [5.0, 5.0, 4.7, 4.3, 4.0, 3.7, 3.2, 2.7, 0];
export const preapvalue = [4.8, 4.8, 4.5, 4.1, 3.8, 3.5, 3.0, 2.5, 0];
export const hvalue = [4.5, 4.5, 4.2, 3.8, 3.5, 3.2, 2.7, 2.2, 0];
export const standardvalue = [4.0, 4.0, 3.7, 3.3, 3.0, 2.7, 2.2, 1.7, 0];
export function gradevalue(course, grade) {
  const i = gradeindex(grade);
  if (course === 'Pre-AP Literature') return preapvalue[i];
  else if (course === '语文') return hvalue[i];
  else if (course === 'Discrete Mathematics' || course === 'Biology' || course === 'Linear Algebra') return standardvalue[i];
  else return apvalue[i];
}

/* ==================== 日期工具 ==================== */
export function datenum(y, m, d) {
  const mon = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let n = (y - 2025) * 365;
  for (let i = 0; i < m - 1; i++) n += mon[i];
  n += d;
  return n;
}
export function weekday(y, m, d) {
  return floorMod(datenum(y, m, d) - datenum(2025, 9, 1), 7);
}
export function weekdayname(w) {
  const names = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
  return names[w];
}
export function isschoolday() {
  if (main.grade >= 12) return false;
  if (weekday(main.year, main.month, main.day) >= 5) return false;
  const m = main.month;
  const d = main.day;
  if (m >= 9) return true;
  if (m === 1) return d <= 18;
  if (m === 2) return d >= 15;
  if (m >= 3 && m <= 5) return true;
  if (m === 6) return d <= 23;
  return false;
}
export function adddays(y, m, d, n) {
  const mon = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  while (n > 0) {
    d++;
    if (d > mon[m - 1]) {
      d = 1;
      m++;
      if (m > 12) {
        m = 1;
        y++;
      }
    }
    n--;
  }
  return y * 10000 + m * 100 + d;
}
export function minusmonth(y, m, d) {
  if (m === 1) {
    y--;
    m = 12;
  } else {
    m--;
  }
  return y * 10000 + m * 100 + d;
}
export function dateyear(date) {
  return idiv(date, 10000);
}
export function datemonth(date) {
  return idiv(date, 100) % 100;
}
export function dateday(date) {
  return date % 100;
}

/* ==================== 标化 ==================== */
export function toeflscore(exp) {
  if (exp > 70) return 6.0;
  else if (exp > 60) return 5.5;
  else if (exp > 55) return 5.0;
  else if (exp > 50) return 4.5;
  else if (exp > 45) return 4.0;
  else if (exp > 40) return 3.5;
  else if (exp > 35) return 3.0;
  else if (exp > 30) return 2.5;
  else if (exp > 25) return 2.0;
  else if (exp > 20) return 1.5;
  else if (exp > 15) return 1.0;
  else return 0.5;
}
export function satscore(character) {
  const base = character.getSubjectexp(0) / 5.0 * 100 + 50;
  const bonus = Math.trunc(character.getLuckiness() * random());
  let score = Math.trunc(jround((base + bonus * 5) / 10.0) * 10);
  if (score > 1600) score = 1600;
  if (score < 400) score = 400;
  return score;
}
export const satdates = [20250913, 20251004, 20251108, 20251206,
  20260314, 20260502, 20260606, 20260822, 20260912, 20261003, 20261107, 20261205,
  20270306, 20270501, 20270605, 20270828, 20270918, 20271009, 20271106, 20271204];
export async function sat(character) {
  const today = main.year * 10000 + main.month * 100 + main.day;
  for (let i = 0; i < satdates.length; i++) {
    const date = satdates[i];
    const reg = minusmonth(dateyear(date), datemonth(date), dateday(date));
    if (today === reg) {
      main.print(datemonth(date) + '月' + dateday(date) + '日有SAT考试，你是否要报考？(Y/N)');
      const read = await main.input.nextLine();
      if (read === 'Y') {
        character.setsatexam(date);
        character.setsatscoreday(adddays(dateyear(date), datemonth(date), dateday(date), 14));
        main.print('你报名了' + datemonth(date) + '月' + dateday(date) + '日的SAT考试');
      }
    }
  }
}
export async function toefl(character) {
  const exam = adddays(main.year, main.month, main.day, 5);
  main.print('本周六（' + datemonth(exam) + '月' + dateday(exam) + '日）有托福考试，你是否要参加？(Y/N)');
  const read = await main.input.nextLine();
  if (read === 'Y') {
    character.settoeflexam(exam);
    character.settoeflscoreday(adddays(main.year, main.month, main.day, 8));
    main.print('你报名了本周六的托福考试');
  }
}
export async function toeflpractice(character) {
  const left = datenum(dateyear(character.gettoeflexam()), datemonth(character.gettoeflexam()), dateday(character.gettoeflexam()))
    - datenum(main.year, main.month, main.day);
  main.print('距离托福考试还有' + left + '天，是否练习？(Y/N)');
  const read = await main.input.nextLine();
  if (read === 'Y') {
    character.setEnergy(character.getEnergy() - 3);
    settlesubjectexp(character, 0, 3);
    main.print('你练习了托福：精力-3，英语熟练度+3');
  }
}
export async function satpractice(character) {
  const left = datenum(dateyear(character.getsatexam()), datemonth(character.getsatexam()), dateday(character.getsatexam()))
    - datenum(main.year, main.month, main.day);
  main.print('距离SAT考试还有' + left + '天，是否练习？(Y/N)');
  const read = await main.input.nextLine();
  if (read === 'Y') {
    character.setEnergy(character.getEnergy() - 3);
    settlesubjectexp(character, 0, 3);
    main.print('你练习了SAT：精力-3，英语熟练度+3');
  }
}
export async function toeflresult(character) {
  let score;
  if (character.istoeflcheatpurchased()) {
    score = 6.0;
    character.settoeflcheatpurchased(false);
    main.print('托福出分了，你靠买题考了：' + jdouble(score));
  } else {
    score = toeflscore(character.getSubjectexp(0));
    main.print('托福出分了，你的托福成绩是：' + jdouble(score));
  }
  character.settoeflscorevalue(score);
  character.settoeflexam(0);
  character.settoeflscoreday(0);
  main.print('你是否考虑再次报考托福？(Y/N)');
  const read = await main.input.nextLine();
  if (read === 'N') {
    character.settoeflbanned(true);
    main.print('你决定不再报考托福了');
  }
}
export async function satresult(character) {
  let score;
  if (character.issatcheatpurchased()) {
    score = 1550 + Math.trunc(random() * 6) * 10;
    character.setsatcheatpurchased(false);
    main.print('SAT出分了，你靠买题考了：' + score);
  } else {
    score = satscore(character);
    main.print('SAT出分了，你的SAT成绩是：' + score);
  }
  character.setsatscorevalue(score);
  character.setsatexam(0);
  character.setsatscoreday(0);
  main.print('你是否考虑再次报考SAT？(Y/N)');
  const read = await main.input.nextLine();
  if (read === 'N') {
    character.setsatbanned(true);
    main.print('你决定不再报考SAT了');
  }
}
export async function examevents(character) {
  const today = main.year * 10000 + main.month * 100 + main.day;
  if (character.gettoeflexam() !== 0 && today === character.gettoeflexam()) {
    main.print('今天是你报名的托福考试日，考试正在进行中');
  }
  if (character.getsatexam() !== 0 && today === character.getsatexam()) {
    main.print('今天是你报名的SAT考试日，考试正在进行中');
  }
  if (character.gettoeflexam() !== 0 && today === character.gettoeflscoreday()) await toeflresult(character);
  if (character.getsatexam() !== 0 && today === character.getsatscoreday()) await satresult(character);
  if (!character.istoeflbanned() && character.gettoeflexam() === 0 && weekday(main.year, main.month, main.day) === 0) {
    await toefl(character);
  }
  if (!character.issatbanned() && character.getsatexam() === 0) await sat(character);
  if (character.gettoeflexam() !== 0 && today < character.gettoeflexam()) await toeflpractice(character);
  if (character.getsatexam() !== 0 && today < character.getsatexam()) await satpractice(character);
}

/* ==================== 申请季 ==================== */
export function applycollege(character) {}

export const collegenames = ['Harvard', 'MIT', 'Stanford', 'Yale', 'Princeton', 'Columbia', 'UChicago', 'Caltech', 'Johns Hopkins', 'Northwestern',
  'Duke', 'UPenn', 'Cornell', 'Dartmouth', 'Vanderbilt', 'Rice', 'Notre Dame', 'UC Berkeley', 'UCLA', 'UCD',
  'HKU', 'HKUST', 'Cambridge', 'IC', 'Oxford', 'Penn State', 'Arizona State', 'Michigan State', 'UC Riverside', 'University of Oregon'];
export const collegedifficulty = [10, 0, 10, 10, 10, 3, 5, 0, 5, 3,
  4, 3, 4, 3, 2, 5, 4, 4, 3, 2,
  4, 3, 4.5, 4.5, 4.5, 2, 1, 2, 2, 2];
export const majornames = ['工程', '艺术', '文学', '商科', '计算机', '数学', '物理', '生物', '化学'];
export const majordifficulties = [5, 1, 2, 3, 5, 5, 4, 4, 4];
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
    main.print(prompt);
    const s = (await main.input.nextLine()).trim();
    const v = parseIntStrict(s);
    if (v !== null && v >= min && v <= max) return v;
    main.print('输入无效，请重新输入');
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
  main.print(prompt);
  const line = (await main.input.nextLine()).trim();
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
  main.print('申请季到了。');
  const g10 = character.getGradeGPA(10);
  const g11 = character.getGradeGPA(11);
  const total = character.getTotalGPA();
  main.print('10年级GPA：' + fixed(g10, 2) + '（上学期' + fixed(character.getSemesterGPA(10, 1), 2)
    + '，下学期' + fixed(character.getSemesterGPA(10, 2), 2) + '）');
  main.print('11年级GPA：' + fixed(g11, 2) + '（上学期' + fixed(character.getSemesterGPA(11, 1), 2)
    + '，下学期' + fixed(character.getSemesterGPA(11, 2), 2) + '）');
  main.print('总GPA：' + fixed(total, 3) + '（10年级×0.4 + 11年级×0.6）');
  main.print('竞赛：' + joinlist(character.getContestlist()));
  main.print('科研：' + joinlist(character.getResearchlist()));
  main.print('社团活动：' + joinlist(character.getClublist()));
  main.print('其余活动：' + joinlist(character.getOtherlist()));
  main.print('AP成绩：' + joinlist(character.getApscores()));

  main.print('请选择你要申请的专业（输入序号）：');
  const mjopts = new Array(majornames.length);
  for (let i = 0; i < majornames.length; i++) mjopts[i] = (i + 1) + '. ' + majornames[i] + '（专业难度' + majordifficulties[i] + '）';
  main.printoptions(mjopts);
  const mj = await readint('专业序号：', 1, majornames.length);
  character.setMajor(majornames[mj - 1]);
  character.setMajordifficulty(majordifficulties[mj - 1]);

  main.print('可选学校：');
  const colopts = new Array(collegenames.length);
  for (let i = 0; i < collegenames.length; i++) colopts[i] = (i + 1) + '. ' + collegenames[i] + '（学校难度' + formatdiff(collegediff(i, character)) + '）';
  main.printoptions(colopts);
  const ed = await readint('请输入ED学校编号（1-' + collegenames.length + '）：', 1, collegenames.length);
  const edc = new College(collegenames[ed - 1], collegediff(ed - 1, character));
  edc.setRound('ED');
  character.addCollege(edc);
  const used = [];
  used.push(ed);
  const eacount = await readcollegelist(character, '请输入EA学校编号（空格分隔，输入0结束，最多15所，ED学校不能重复）：', used, 15, 'EA');
  const rdcount = await readcollegelist(character, '请输入RD学校编号（空格分隔，输入0结束，最多15所，ED/EA学校不能重复）：', used, 15, 'RD');
  main.print('ED：' + collegenames[ed - 1] + '；EA共' + eacount + '所；RD共' + rdcount + '所。');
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
  main.print('申请材料已提交，接下来可以每天打磨文书。');
}
export async function applydaily(character) {
  if (character.isapplydone()) return;
  if (!character.isapplied()) {
    if (main.year === 2027 && main.month === 8 && main.day === 1) {
      await applyseason(character);
    } else {
      return;
    }
  }
  const today = main.year * 10000 + main.month * 100 + main.day;
  if (!character.isrdphase()) {
    if (main.year === 2027 && main.month === 12 && main.day >= 1 && main.day <= 15) {
      settleearly(character, main.day);
      if (character.isapplydone()) return;
    }
    await polish(character);
    if (today === 20271231) {
      main.print('申请季结束了，你紧张而焦虑地等待着结果');
      main.print('3个月后，RD结果公布了');
      main.year = 2028;
      main.month = 4;
      main.day = 1 + Math.trunc(random() * 30);
      character.setrdphase(true);
    }
  } else {
    await rdresult(character);
  }
}
export async function polish(character) {
  const today = main.year * 10000 + main.month * 100 + main.day;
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
  main.print('今天的文书打磨名单：');
  const polishopts = new Array(picked.length);
  for (let i = 0; i < picked.length; i++) polishopts[i] = (i + 1) + '. ' + picked[i].getName();
  main.printoptions(polishopts);
  for (let i = 0; i < picked.length; i++) {
    const c = picked[i];
    main.print('是否打磨' + c.getName() + '的文书？（精力-3，心情-10）(Y/N)');
    const read = await main.input.nextLine();
    if (read === 'Y') {
      let q = c.getEssayquality() + 2;
      if (q > 50) q = 50;
      c.setEssayquality(q);
      character.setEnergy(character.getEnergy() - 3);
      character.setMood(character.getMood() - 10);
      main.print(c.getName() + '的文书质量提升到' + fixed(q, 0));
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
    main.print(c.getName() + '的' + round + '结果：收到offer！');
    if (round === 'ED') {
      character.addApplylist(c.getName());
      character.setapplydone(true);
      main.print('你收到了' + c.getName() + '的ED offer，你决定去' + c.getName() + '。');
    }
  } else if (score >= threshold - 8) {
    c.setResult('delay');
    c.setRound('RD');
    main.print(c.getName() + '的' + round + '结果：被delay到RD轮。');
  } else {
    c.setResult('reject');
    main.print(c.getName() + '的' + round + '结果：被拒绝。');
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
    main.print(c.getName() + '的RD结果：收到offer！');
  } else {
    c.setResult('reject');
    main.print(c.getName() + '的RD结果：被拒绝。');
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
    main.print('你没有收到任何offer。');
    character.setapplydone(true);
    return;
  }
  main.print('你收到了以下offer：');
  const offeropts = new Array(offers.length);
  for (let i = 0; i < offers.length; i++) offeropts[i] = (i + 1) + '. ' + offers[i].getName();
  main.printoptions(offeropts);
  const choice = await readint('请选择你要去的学校（输入序号）：', 1, offers.length);
  character.addApplylist(offers[choice - 1].getName());
  character.setapplydone(true);
  main.print('你决定去' + offers[choice - 1].getName() + '。');
}
export function isvacation() {
  const m = main.month;
  const d = main.day;
  if ((m === 1 && d >= 19) || (m === 2 && d <= 14)) return true;
  if (m === 7 || m === 8 || (m === 6 && d >= 24)) return true;
  return false;
}
export function skipsetdate(y, m, d) {
  main.year = y;
  main.month = m;
  main.day = d;
  const academicstart = m >= 9 ? y : y - 1;
  main.grade = 10 + (academicstart - 2025);
  if (m >= 9 || m === 1 || (m === 2 && d < 15)) main.semester = 1;
  else main.semester = 2;
}
export function skip(character) {
  const today = main.year * 10000 + main.month * 100 + main.day;
  if (character.isapplydone()) {
    skipsetdate(2028, 6, 1);
    return;
  }
  if (!character.isapplied() && today >= 20270801) {
    skipsetdate(2027, 8, 1);
    return;
  }
  if (character.isapplied() && !character.isapplydone()) {
    let ed = null;
    let ea = null;
    let eaday = 99;
    for (let i = 0; i < character.getColleges().length; i++) {
      const c = character.getColleges()[i];
      if (c.getResult() !== 'pending') continue;
      if (c.getRound() === 'ED') ed = c;
      else if (c.getRound() === 'EA') {
        if (c.getResultday() < eaday) {
          eaday = c.getResultday();
          ea = c;
        }
      }
    }
    if (ed !== null) {
      let d = ed.getResultday();
      if (main.year === 2027 && main.month === 12 && main.day >= 1 && main.day <= 15 && d < main.day) d = main.day;
      if (today > 20271215) d = 15;
      skipsetdate(2027, 12, d);
      return;
    }
    if (ea !== null) {
      let d = eaday;
      if (main.year === 2027 && main.month === 12 && main.day >= 1 && main.day <= 15 && d < main.day) d = main.day;
      if (today > 20271215) d = 15;
      skipsetdate(2027, 12, d);
      return;
    }
    if (!character.isrdphase()) {
      main.print('申请季结束了，你紧张而焦虑地等待着结果');
      main.print('3个月后，RD结果公布了');
      main.year = 2028;
      main.month = 4;
      main.day = 1 + Math.trunc(random() * 30);
      main.grade = 12;
      main.semester = 2;
      character.setrdphase(true);
      return;
    }
    const nd = adddays(main.year, main.month, main.day, 1);
    skipsetdate(dateyear(nd), datemonth(nd), dateday(nd));
    return;
  }
  if (isvacation()) {
    const ty = main.year;
    let tm;
    let td;
    if (main.month === 1 || main.month === 2) {
      tm = 2;
      td = 15;
    } else {
      tm = 9;
      td = 1;
    }
    const dest = ty * 10000 + tm * 100 + td;
    if (today < 20270801 && dest > 20270801) skipsetdate(2027, 8, 1);
    else skipsetdate(ty, tm, td);
    return;
  }
  skipsetdate(2027, 8, 1);
}
export function schedule(semester) {
  if (semester === 1) {
    main.print('期中考试：11月25日、26日、27日（11月28日出分）');
    main.print('期末考试：1月14日、15日、16日（1月19日出分）');
    main.print('');
  } else {
    main.print('期中考试：3月5日、6日、9日（3月10日出分）');
    main.print('期末考试：6月19日、22日、23日（6月24日出分）');
    main.print('');
  }
}
export function forget(character) {
  const size = character.getSubjectexpSize();
  if (size <= 0) return;
  const count = Math.min(3, size);
  const idx = [];
  for (let i = 0; i < size; i++) idx.push(i);
  for (let i = 0; i < count; i++) {
    const j = i + Math.trunc(random() * (size - i));
    const tmp = idx[i];
    idx[i] = idx[j];
    idx[j] = tmp;
    const k = idx[i];
    let v = character.getSubjectexp(k) - 1.0;
    if (v < 0) v = 0;
    character.setSubjectexp(k, v);
  }
}

/* ==================== 竞赛 ==================== */
export const contestdefs = [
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
export function monthdays(m) {
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return days[m - 1];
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
  const today = main.year * 10000 + main.month * 100 + main.day;
  const list = character.getContests();
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    if (c.state === 'scheduled' && today === c.regdate && c.regdate >= 20250901) {
      if (!contestcondition(character, c)) {
        c.state = 'unavailable';
        continue;
      }
      main.print('竞赛报名：' + c.name + '（' + c.subject + '，难度' + formatdiff(c.difficulty) + '）');
      main.print('考试日期：' + datestr(c.examdate) + '；结果公布：' + datestr(c.resultdate));
      main.print('是否报名？(Y/N)');
      const read = await main.input.nextLine();
      if (read === 'Y') {
        c.state = 'registered';
        main.print('报名成功。');
      } else {
        c.state = 'declined';
        main.print('已放弃本次竞赛。');
      }
    } else if (c.state === 'registered' && today === c.examdate) {
      c.award = contestresult(character, c);
      c.state = 'waiting';
      main.print('今天参加了' + c.name + '考试。');
      main.print('考试结束，结果将于' + datestr(c.resultdate) + '公布。');
    } else if (c.state === 'waiting' && today === c.resultdate) {
      c.state = 'done';
      character.addContest(c.name + '（' + dateyear(c.examdate) + '）：' + c.award);
      main.print('竞赛结果公布：' + c.name + '：' + c.award);
    }
  }
}
export function contestcondition(character, c) {
  if (c.condition === 'none') return true;
  if (c.condition === 'team') return true;
  if (c.condition === 'grade10') return main.grade === 10;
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
