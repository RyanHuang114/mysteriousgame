/* CalendarSystem：考试日、校历、上学日、假期、skip。日期计算转给 calendarMath。 */

import { session } from '../session.js';
import { print } from '../io.js';
import { random } from '../rng.js';
import {
  datenum, weekday, weekdayname, adddays, minusmonth, dateyear, datemonth, dateday, monthdays,
} from '../calendarMath.js';

export {
  datenum, weekday, weekdayname, adddays, minusmonth, dateyear, datemonth, dateday, monthdays,
};


/* ==================== 日期/考试 ==================== */
export function isexamday() {
  if (session.grade >= 12) return false;
  const m = session.month;
  const d = session.day;
  return (m === 11 && (d === 25 || d === 26 || d === 27))
    || (m === 3 && (d === 5 || d === 6 || d === 9))
    || (m === 1 && (d === 14 || d === 15 || d === 16))
    || (m === 6 && (d === 19 || d === 22 || d === 23));
}
export function isexamresultday() {
  if (session.grade >= 12) return false;
  const m = session.month;
  const d = session.day;
  return (m === 11 && d === 28) || (m === 3 && d === 10) || (m === 1 && d === 19) || (m === 6 && d === 24);
}
export function isexamperiod() {
  return isexamday() || isexamresultday();
}
export function findevents(character, month, day) {
  const events = [];
  if (session.grade >= 12) return events;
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

export function isschoolday() {
  if (session.grade >= 12) return false;
  if (weekday(session.year, session.month, session.day) >= 5) return false;
  const m = session.month;
  const d = session.day;
  if (m >= 9) return true;
  if (m === 1) return d <= 18;
  if (m === 2) return d >= 15;
  if (m >= 3 && m <= 5) return true;
  if (m === 6) return d <= 23;
  return false;
}

export function isvacation() {
  const m = session.month;
  const d = session.day;
  if ((m === 1 && d >= 19) || (m === 2 && d <= 14)) return true;
  if (m === 7 || m === 8 || (m === 6 && d >= 24)) return true;
  return false;
}
export function skipsetdate(y, m, d) {
  session.year = y;
  session.month = m;
  session.day = d;
  const academicstart = m >= 9 ? y : y - 1;
  session.grade = 10 + (academicstart - 2025);
  if (m >= 9 || m === 1 || (m === 2 && d < 15)) session.semester = 1;
  else session.semester = 2;
}
export function skip(character) {
  const today = session.year * 10000 + session.month * 100 + session.day;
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
      if (session.year === 2027 && session.month === 12 && session.day >= 1 && session.day <= 15 && d < session.day) d = session.day;
      if (today > 20271215) d = 15;
      skipsetdate(2027, 12, d);
      return;
    }
    if (ea !== null) {
      let d = eaday;
      if (session.year === 2027 && session.month === 12 && session.day >= 1 && session.day <= 15 && d < session.day) d = session.day;
      if (today > 20271215) d = 15;
      skipsetdate(2027, 12, d);
      return;
    }
    if (!character.isrdphase()) {
      print('申请季结束了，你紧张而焦虑地等待着结果');
      print('3个月后，RD结果公布了');
      session.year = 2028;
      session.month = 4;
      session.day = 1 + Math.trunc(random() * 30);
      session.grade = 12;
      session.semester = 2;
      character.setrdphase(true);
      return;
    }
    const nd = adddays(session.year, session.month, session.day, 1);
    skipsetdate(dateyear(nd), datemonth(nd), dateday(nd));
    return;
  }
  if (isvacation()) {
    const ty = session.year;
    let tm;
    let td;
    if (session.month === 1 || session.month === 2) {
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
    print('期中考试：11月25日、26日、27日（11月28日出分）');
    print('期末考试：1月14日、15日、16日（1月19日出分）');
    print('');
  } else {
    print('期中考试：3月5日、6日、9日（3月10日出分）');
    print('期末考试：6月19日、22日、23日（6月24日出分）');
    print('');
  }
}
