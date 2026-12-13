/* AcademicsSystem：上课、遗忘、精力、体育、期中期末、GPA、AP、每日考试流程入口。 */

import { session } from '../session.js';
import { print, printoptions, getInput } from '../io.js';
import { weekday } from '../calendarMath.js';
import { random } from '../rng.js';
import { idiv, jround, fixed, equalsIgnoreCase, parseIntStrict } from '../util.js';
import { refreshHud } from '../hudPush.js';
import { joinlist } from './admissionsSystem.js';
import { sat, satpractice, satresult, toefl, toeflpractice, toeflresult } from './standardizedSystem.js';

/** Per-day flag: overdraft penalty fires once when energy first goes negative. */
let energyOverdraftSettled = false;

export function beginEnergyDay() {
  energyOverdraftSettled = false;
}

/** Spend energy and settle overdraft immediately (not at day end). */
export function spendEnergy(character, cost) {
  const before = character.getEnergy();
  character.setEnergy(before - cost);
  if (!energyOverdraftSettled && before >= 0 && character.getEnergy() < 0) {
    energyOverdraftSettled = true;
    print('你的精力透支了，心情值-5，生命值-5');
    character.setMood(character.getMood() - 5);
    character.setLive(character.getLive() - 5);
  }
  refreshHud(character);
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
    print('你本学年没有选择AP课程，无法报考AP考试。');
    return;
  }
  print('AP考试报名：本学年你选择了以下AP课程。');
  const opts = new Array(apcourses.length);
  for (let i = 0; i < apcourses.length; i++) opts[i] = (i + 1) + '. ' + apcourses[i];
  printoptions(opts);
  print('请输入要报考的序号（空格分隔；all=全部；0=不报考）：');
  const read = (await getInput().nextLine()).trim();
  if (read.length === 0 || read === '0') {
    print('你决定不报考AP考试。');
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
    print('没有选择有效的AP科目，本次不报考。');
  } else {
    print('你已报考：' + joinlist(character.getApregistered()));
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
    print('你今年没有参加AP考试。');
    return;
  }
  print('AP成绩公布了：');
  for (let i = 0; i < character.getApregistered().length; i++) {
    const course = character.getApregistered()[i];
    const sidx = subjectindex(character, course);
    const exp = character.getSubjectexp(sidx);
    const score = apscore(exp);
    character.getApscores().push(course + '：' + score);
    print(course + '：AP ' + score + '分');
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
    && session.year * 10000 + session.month * 100 + session.day <= character.getSeriousweekend();
  for (let i = 2; i < ran; i++) {
    const courseidx = start + Math.trunc(random() * (character.getsubjects().length - start));
    print('今天你的第' + (i - 1) + '门课是：' + character.getsubjects()[courseidx]);
    let choice;
    if (serious) {
      choice = 1;
    } else {
      print('你选择(输入序号)：');
      const lessopts = new Array(lesson.length);
      for (let j = 0; j < lesson.length; j++) lessopts[j] = (j + 1) + '.' + lesson[j];
      printoptions(lessopts);
      choice = await getInput().nextIntRange(1, 5);
    }
    const subjectidx = subjectindex(character, character.getsubjects()[courseidx]);
    spendEnergy(character, 1);
    if (choice === 1) {
      print('你认真上课，对应学科熟练度+0.75');
      settlesubjectexp(character, subjectidx, 0.75);
    } else if (choice === 2) {
      print('你上课睡觉，对应学科熟练度+0.0，生命值恢复+1，心情值恢复+1');
      character.setLive(character.getLive() + 1);
      character.setMood(character.getMood() + 1);
    } else if (choice === 3) {
      print('你上课在' + lessongame[Math.trunc(random() * lessongame.length)] + '，对应学科熟练度-0.2，心情值恢复+3');
      character.setMood(character.getMood() + 3);
      settlesubjectexp(character, subjectidx, -0.2);
    } else if (choice === 4) {
      print('你逃课了，对应学科熟练度-0.5，心情值恢复+2，教师信任度-5');
      character.setMood(character.getMood() + 2);
      character.setTeachercred(character.getTeachercred() - 5);
      settlesubjectexp(character, subjectidx, -0.5);
    } else if (choice === 5) {
      print('你上课写作业，对应学科熟练度+0.0，随机学科熟练度+0.75');
      settlesubjectexp(character, Math.trunc(random() * character.getSubjectexpSize()), 0.75);
    }
    // mood/live/radar may change after spendEnergy's push
    refreshHud(character);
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
  /* Day-end is quiet: overdraft already settled per-event via spendEnergy.
   * Leftover energy only converts mildly (1 mood), not a bulk +2/+3 dump. */
  print('今日精力剩余：' + character.getEnergy());
  if (character.getEnergy() > 0) {
    character.setMood(character.getMood() + 1);
    print('余力尚存，心情+1');
  } else if (character.getEnergy() < 0 && !energyOverdraftSettled) {
    energyOverdraftSettled = true;
    print('你的精力透支了，心情值-5，生命值-5');
    character.setMood(character.getMood() - 5);
    character.setLive(character.getLive() - 5);
  }
  character.updateDebuffTimers();
  refreshHud(character);
}
export function suddendeath(character) {
  if (character.getLive() < 75 && Math.trunc(random() * 4) === 2) character.setsuddendeath(true);
}
export async function PE(character) {
  print('你发现今天有体育课，你是否选择上体育课？(Y/N)');
  const choice = await getInput().nextLine();
  if (choice === 'Y') {
    print('你选择了上体育课，生命值恢复+5，心情值恢复+5，生命值上限+1，心情值上限+1');
    character.setLive(character.getLive() + 5);
    character.setMood(character.getMood() + 5);
    character.setLive_max(character.getLive_max() + 1);
    character.setMood_max(character.getMood_max() + 1);
    character.setPecount(character.getPecount() + 1);
    if (character.getPecount() % 5 === 0) {
      character.setLive_max(character.getLive_max() + 2);
      print('你已经上了' + character.getPecount() + '次体育课，生命值上限+2');
    }
  }
}

/* ==================== 考试 ==================== */
export function midtermday(character) {
  print('今天进行期中考试。');
}
export function finalday(character) {
  print('今天进行期末考试。');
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
    print(course + '：' + grade);
    sum += gradevalue(course, grade) * 5;
    count++;
  }
  let gpa = count > 0 ? sum / (count * 5.0) : 0.0;
  gpa = jround(gpa * 100) / 100.0;
  character.setGPA(gpa);
  character.setLastexamgpa(gpa);
  character.addSemesterGPA(session.grade, session.semester, gpa);
  if (isfinal) character.setLastsemestergpa(character.getSemesterGPA(session.grade, session.semester));
  print('GPA：' + fixed(gpa, 2));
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

export async function examevents(character) {
  const today = session.year * 10000 + session.month * 100 + session.day;
  if (character.gettoeflexam() !== 0 && today === character.gettoeflexam()) {
    print('今天是你报名的托福考试日，考试正在进行中');
  }
  if (character.getsatexam() !== 0 && today === character.getsatexam()) {
    print('今天是你报名的SAT考试日，考试正在进行中');
  }
  if (character.gettoeflexam() !== 0 && today === character.gettoeflscoreday()) await toeflresult(character);
  if (character.getsatexam() !== 0 && today === character.getsatscoreday()) await satresult(character);
  if (!character.istoeflbanned() && character.gettoeflexam() === 0 && weekday(session.year, session.month, session.day) === 0) {
    await toefl(character);
  }
  if (!character.issatbanned() && character.getsatexam() === 0) await sat(character);
  if (character.gettoeflexam() !== 0 && today < character.gettoeflexam()) await toeflpractice(character);
  if (character.getsatexam() !== 0 && today < character.getsatexam()) await satpractice(character);
}

export function forget(character) {
  const size = character.getSubjectexpSize();
  if (size <= 0) return;
  const count = Math.min(1, size);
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
