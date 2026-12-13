/* StandardizedSystem：SAT / 托福。 */

import { session } from '../session.js';
import { print, getInput } from '../io.js';
import { random } from '../rng.js';
import { jround, jdouble } from '../util.js';
import {
  adddays, datenum, dateyear, datemonth, dateday, minusmonth,
} from '../calendarMath.js';
import { settlesubjectexp, spendEnergy } from './academicsSystem.js';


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
  const today = session.year * 10000 + session.month * 100 + session.day;
  for (let i = 0; i < satdates.length; i++) {
    const date = satdates[i];
    const reg = minusmonth(dateyear(date), datemonth(date), dateday(date));
    if (today === reg) {
      print(datemonth(date) + '月' + dateday(date) + '日有SAT考试，你是否要报考？(Y/N)');
      const read = await getInput().nextLine();
      if (read === 'Y') {
        character.setsatexam(date);
        character.setsatscoreday(adddays(dateyear(date), datemonth(date), dateday(date), 14));
        print('你报名了' + datemonth(date) + '月' + dateday(date) + '日的SAT考试');
      }
    }
  }
}
export async function toefl(character) {
  const exam = adddays(session.year, session.month, session.day, 5);
  print('本周六（' + datemonth(exam) + '月' + dateday(exam) + '日）有托福考试，你是否要参加？(Y/N)');
  const read = await getInput().nextLine();
  if (read === 'Y') {
    character.settoeflexam(exam);
    character.settoeflscoreday(adddays(session.year, session.month, session.day, 8));
    print('你报名了本周六的托福考试');
  }
}
export async function toeflpractice(character) {
  const left = datenum(dateyear(character.gettoeflexam()), datemonth(character.gettoeflexam()), dateday(character.gettoeflexam()))
    - datenum(session.year, session.month, session.day);
  print('距离托福考试还有' + left + '天，是否练习？(Y/N)');
  const read = await getInput().nextLine();
  if (read === 'Y') {
    spendEnergy(character, 3);
    settlesubjectexp(character, 0, 3);
    print('你练习了托福：精力-3，英语熟练度+3');
  }
}
export async function satpractice(character) {
  const left = datenum(dateyear(character.getsatexam()), datemonth(character.getsatexam()), dateday(character.getsatexam()))
    - datenum(session.year, session.month, session.day);
  print('距离SAT考试还有' + left + '天，是否练习？(Y/N)');
  const read = await getInput().nextLine();
  if (read === 'Y') {
    spendEnergy(character, 3);
    settlesubjectexp(character, 0, 3);
    print('你练习了SAT：精力-3，英语熟练度+3');
  }
}
export async function toeflresult(character) {
  let score;
  if (character.istoeflcheatpurchased()) {
    score = 6.0;
    character.settoeflcheatpurchased(false);
    print('托福出分了，你靠买题考了：' + jdouble(score));
  } else {
    score = toeflscore(character.getSubjectexp(0));
    print('托福出分了，你的托福成绩是：' + jdouble(score));
  }
  character.settoeflscorevalue(score);
  character.settoeflexam(0);
  character.settoeflscoreday(0);
  print('你是否考虑再次报考托福？(Y/N)');
  const read = await getInput().nextLine();
  if (read === 'N') {
    character.settoeflbanned(true);
    print('你决定不再报考托福了');
  }
}
export async function satresult(character) {
  let score;
  if (character.issatcheatpurchased()) {
    score = 1550 + Math.trunc(random() * 6) * 10;
    character.setsatcheatpurchased(false);
    print('SAT出分了，你靠买题考了：' + score);
  } else {
    score = satscore(character);
    print('SAT出分了，你的SAT成绩是：' + score);
  }
  character.setsatscorevalue(score);
  character.setsatexam(0);
  character.setsatscoreday(0);
  print('你是否考虑再次报考SAT？(Y/N)');
  const read = await getInput().nextLine();
  if (read === 'N') {
    character.setsatbanned(true);
    print('你决定不再报考SAT了');
  }
}
