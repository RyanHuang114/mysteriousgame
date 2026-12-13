/* CalendarMath：纯日期计算。2 月固定 28 天，2025-09-01 为星期一。不读 session。 */

import { idiv, floorMod } from './util.js';

export function datenum(y, m, d) {
  const mon = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let n = (y - 2025) * 365;
  for (let i = 0; i < m - 1; i++) n += mon[i];
  n += d;
  return n;
}

export function weekday(y, m, d) {
  return floorMod(datenum(y, m, d) - datenum(2025, 9, 1), 7); /* 0=星期一 */
}

export function weekdayname(w) {
  const names = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
  return names[w];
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

export function monthdays(m) {
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return days[m - 1];
}
