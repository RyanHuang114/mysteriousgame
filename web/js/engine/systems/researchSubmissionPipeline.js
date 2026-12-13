/* ResearchSubmissionPipeline：投稿时间线。 */

import { session } from '../session.js';
import { print, printoptions, getInput } from '../io.js';
import { random } from '../rng.js';
import { fixed } from '../util.js';
import { ResearchSubmission } from '../entities.js';
import { adddays, dateday, datemonth, dateyear, weekday } from '../calendarMath.js';
import { journalsFor } from './researchCatalog.js';


export async function offerSubmissions(character, p) {
  print('科研项目已完成。是否投稿科研竞赛/期刊？');
  printoptions(['1. 投稿竞赛', '2. 投稿期刊', '3. 竞赛和期刊都投', '0. 不投稿']);
  const choice = await getInput().nextIntRange(0, 3);
  if (choice === 0) return;
  const comp = choice === 1 || choice === 3;
  const journal = choice === 2 || choice === 3;
  if (comp) {
    print('请选择科研竞赛：');
    printoptions(['1. 丘成桐', '2. ISEF', '3. 两个都参加']);
    const c = await getInput().nextIntRange(1, 3);
    print('你选择了科研竞赛投稿。');
    if (c === 1 || c === 3) await startKT(character, p);
    if (c === 2 || c === 3) startISEF(character, p);
  }
  if (journal) await startJournal(character, p);
}

export async function startKT(character, p) {
  const s = new ResearchSubmission(p.name, p.subject, '丘成桐');
  s.quality = p.quality;
  character.getResearchsubmissions().push(s);
  print('你报名了丘成桐科研竞赛。是否贿赂初赛评委？(Y/N)');
  const read = await getInput().nextLine();
  if (read === 'Y') {
    s.bribe_prelim = true;
    character.setMoney(character.getMoney() - 25);
    character.setIntegrity(character.getIntegrity() - 20);
    print('你贿赂了初赛评委，金钱-25，诚信-20。');
  }
  s.phase = 'KT_PRELIM';
  s.nextdate = adddays(session.year, session.month, session.day, 30);
  print('一个月后公布初赛结果。');
}

export function startISEF(character, p) {
  const s = new ResearchSubmission(p.name, p.subject, 'ISEF');
  s.quality = p.quality;
  character.getResearchsubmissions().push(s);
  print('你把材料交给学校，等待学校审核后给予你学校推荐名额。');
  s.phase = 'ISEF_SCHOOL';
  s.nextdate = adddays(session.year, session.month, session.day, 7);
}

export async function startJournal(character, p) {
  const s = new ResearchSubmission(p.name, p.subject, '期刊');
  s.quality = p.quality;
  character.getResearchsubmissions().push(s);
  await chooseJournal(character, s);
  print('投稿后一周内会进行初审。');
  s.phase = 'JOURNAL_DESK';
  s.nextdate = adddays(session.year, session.month, session.day, 7);
  s.finaldate = s.nextdate;
}


export async function chooseJournal(character, s) {
  const list = journalsFor(s.subject);
  print('选择期刊（JCR分区 / Impact Factor）：');
  const opts = new Array(list.length);
  for (let i = 0; i < list.length; i++) {
    const j = list[i];
    opts[i] = (i + 1) + '. ' + j.name + '（JCR Q' + j.jcr + '，IF ' + fixed(j.impactfactor, 1) + '）';
  }
  printoptions(opts);
  const choice = await getInput().nextIntRange(1, list.length);
  const j = list[choice - 1];
  s.journal = j.name;
  s.jcr = j.jcr;
  s.impactfactor = j.impactfactor;
  print('你选择了' + j.name + '（JCR Q' + j.jcr + '，IF ' + fixed(j.impactfactor, 1) + '）。');
}

export function deskScore(character, s) {
  return s.quality * 0.8 + 10.0 + character.getLuckiness() * 0.05
    + (s.jcr - 1) * 10.0
    - Math.max(0.0, s.impactfactor - 2.0) * 3.0;
}

export async function journalRejectChoice(character, s) {
  print('初审被拒，请选择：');
  printoptions(['1. 重投其他期刊', '2. 打磨论文后重投', '3. 再也不投稿']);
  const choice = await getInput().nextIntRange(1, 3);
  if (choice === 3) {
    s.award = 'Desk Reject';
    s.done = true;
    print('你决定不再投稿。');
    return;
  }
  if (choice === 2) {
    s.quality = Math.min(100, s.quality + 5);
    print('你打磨了论文，质量+5，当前质量' + s.quality + '/100。');
  }
  await chooseJournal(character, s);
  s.phase = 'JOURNAL_DESK';
  s.nextdate = adddays(session.year, session.month, session.day, 7);
  print('一周后进行初审。');
}

export async function checkevents(character) {
  const today = session.year * 10000 + session.month * 100 + session.day;
  for (let i = 0; i < character.getResearchsubmissions().length; i++) {
    const s = character.getResearchsubmissions()[i];
    if (s.done || s.nextdate > today) continue;
    if (s.type === '丘成桐') await processKT(character, s, today);
    else if (s.type === 'ISEF') await processISEF(character, s, today);
    else if (s.type === '期刊') await processJournal(character, s);
  }
}

export async function processKT(character, s, today) {
  if (s.phase === 'KT_PRELIM') {
    if (s.bribe_prelim) {
      print('初赛结果公布：你进入了半决赛答辩。');
      scheduleKTSemifinal(s, today);
    } else {
      const roll = Math.trunc(random() * 51);
      if (roll === 25) {
        print('初赛结果公布：你入围了半决赛答辩。');
        scheduleKTSemifinal(s, today);
      } else {
        print('初赛结果公布：你没有入围半决赛。');
        print('看着半决赛入围名单，你发现有很多很水的论文居然入选了');
        s.done = true;
      }
    }
  } else if (s.phase === 'KT_SEMI_BRIBE') {
    print('半决赛答辩前两天，是否贿赂半决赛评委？(Y/N)');
    const read = await getInput().nextLine();
    if (read === 'Y') {
      s.bribe_semi = true;
      character.setMoney(character.getMoney() - 30);
      character.setIntegrity(character.getIntegrity() - 10);
      print('你贿赂了半决赛评委，金钱-30，诚信-10。');
    }
    s.phase = 'KT_SEMI_DEFENSE';
    s.nextdate = s.finaldate;
  } else if (s.phase === 'KT_SEMI_DEFENSE') {
    print('你参加了丘成桐半决赛答辩。');
    s.phase = 'KT_FINALIST';
    s.nextdate = adddays(session.year, session.month, session.day, 15);
    print('半个月后公布决赛入围名单。');
  } else if (s.phase === 'KT_FINALIST') {
    let entered = s.bribe_semi;
    if (!entered) entered = Math.trunc(random() * 11) === 5;
    if (entered) {
      print('决赛入围名单公布：你进入了决赛答辩。');
      s.finaldate = secondSundayAfter(today);
      s.phase = 'KT_FINAL_BRIBE';
      s.nextdate = s.finaldate - 5;
    } else {
      print('决赛入围名单公布：你没有进入决赛答辩。');
      s.done = true;
    }
  } else if (s.phase === 'KT_FINAL_BRIBE') {
    print('决赛答辩前五天，是否贿赂决赛评委？(Y/N)');
    const read = await getInput().nextLine();
    if (read === 'Y') {
      s.bribe_final = true;
      character.setMoney(character.getMoney() - 30);
      character.setIntegrity(character.getIntegrity() - 10);
      print('你贿赂了决赛评委，金钱-30，诚信-10。');
    }
    s.phase = 'KT_FINAL_DEFENSE';
    s.nextdate = s.finaldate;
  } else if (s.phase === 'KT_FINAL_DEFENSE') {
    print('你参加了丘成桐决赛答辩。');
    s.phase = 'KT_RESULT';
    s.nextdate = adddays(session.year, session.month, session.day, 1);
  } else if (s.phase === 'KT_RESULT') {
    let award;
    if (s.bribe_final) {
      award = '一等奖';
    } else {
      const roll = Math.trunc(random() * 4);
      if (roll === 0) award = '无奖项';
      else if (roll === 1) award = '优胜奖';
      else if (roll === 2) award = '三等奖';
      else award = '二等奖';
    }
    s.award = award;
    s.done = true;
    print('丘成桐决赛结果：' + award + '。');
    character.getResearchlist().push(s.projectname + '（丘成桐）：' + award);
  }
}

export function scheduleKTSemifinal(s, today) {
  s.finaldate = nextSunday(today);
  s.phase = 'KT_SEMI_BRIBE';
  s.nextdate = s.finaldate - 2;
  print('半决赛答辩安排在下个周日（' + datemonth(s.finaldate) + '月' + dateday(s.finaldate) + '日）。');
}

export async function processISEF(character, s, today) {
  if (s.phase === 'ISEF_SCHOOL') {
    print('你没有获得学校的推荐名额，只能自荐。你发现学校把推荐名额都给了校领导的儿子们');
    print('是否贿赂 ISEF 初赛评委？(Y/N)');
    const read = await getInput().nextLine();
    if (read === 'Y') {
      s.bribe_prelim = true;
      character.setMoney(character.getMoney() - 15);
      character.setIntegrity(character.getIntegrity() - 10);
      print('你贿赂了初赛评委，金钱-15，诚信-10。');
    }
    s.phase = 'ISEF_PRELIM';
    s.nextdate = adddays(session.year, session.month, session.day, 30);
  } else if (s.phase === 'ISEF_PRELIM') {
    let entered = s.bribe_prelim;
    if (!entered) entered = (Math.trunc(random() * 20) + 1) === 18;
    if (entered) {
      print('ISEF 初赛结果：你进入了决赛。');
      s.finaldate = adddays(session.year, session.month, session.day, 45);
      s.phase = 'ISEF_FINAL_BRIBE';
      s.nextdate = s.finaldate - 1;
    } else {
      print('ISEF 初赛结果：你没有进入决赛。');
      s.done = true;
    }
  } else if (s.phase === 'ISEF_FINAL_BRIBE') {
    print('ISEF 决赛前一天，是否贿赂决赛评委？(Y/N)');
    const read = await getInput().nextLine();
    if (read !== 'Y') {
      print('你没有贿赂决赛评委，最终没有获奖。');
      s.done = true;
      return;
    }
    s.bribe_final = true;
    const roll = Math.trunc(random() * 3) + 1;
    if (roll === 2) {
      print('这位评委为人正直，拒绝了你的贿赂，你的ISEF道路到此为止了');
      const report = Math.trunc(random() * 11);
      if (report === 10) {
        character.setcheatcaught(true);
        print('你的作弊行为被举报了。');
      }
      s.done = true;
      return;
    }
    character.setMoney(character.getMoney() - 50);
    character.setIntegrity(character.getIntegrity() - 10);
    print('你贿赂了决赛评委，金钱-50，诚信-10。');
    s.phase = 'ISEF_FINAL';
    s.nextdate = s.finaldate;
  } else if (s.phase === 'ISEF_FINAL') {
    print('你参加了 ISEF 决赛。');
    s.phase = 'ISEF_RESULT';
    s.nextdate = adddays(session.year, session.month, session.day, 1);
  } else if (s.phase === 'ISEF_RESULT') {
    s.award = '一等奖';
    s.done = true;
    print('ISEF 决赛结果：一等奖。');
    character.getResearchlist().push(s.projectname + '（ISEF）：一等奖');
  }
}

export async function processJournal(character, s) {
  if (s.phase === 'JOURNAL_DESK') {
    const desk = deskScore(character, s);
    if (desk < 50.0) {
      print('初审结果：Desk Reject。');
      await journalRejectChoice(character, s);
    } else {
      print('初审结果：Under Review。');
      s.phase = 'JOURNAL_REVIEW';
      s.nextdate = adddays(session.year, session.month, session.day, 30);
      print('一个月后公布同行评审结果。');
    }
  } else if (s.phase === 'JOURNAL_REVIEW') {
    const roll = Math.trunc(random() * 3);
    if (roll === 2) {
      print('你遇到了AI审稿，审稿人给你提了一大堆莫名其妙的意见，最后被Reject了');
      s.award = 'AI审稿拒稿';
      s.done = true;
      return;
    }
    const review = s.quality * 0.8 + character.getLuckiness() * 0.1 + (random() * 21.0 - 10.0);
    let result;
    if (review >= 75.0) result = 'Accept';
    else if (review >= 60.0) result = 'Minor Revision';
    else result = 'Major Revision';
    s.award = result;
    s.done = true;
    print('同行评审结果：' + result + '。');
    character.getResearchlist().push(s.projectname + '（期刊：' + s.journal + '）：' + result);
  }
}

export function nextSunday(date) {
  const y = dateyear(date);
  const m = datemonth(date);
  const d = dateday(date);
  const w = weekday(y, m, d);
  let add = (6 - w + 7) % 7;
  if (add === 0) add = 7;
  return adddays(y, m, d, add);
}

export function secondSundayAfter(date) {
  const first = nextSunday(date);
  return adddays(dateyear(first), datemonth(first), dateday(first), 7);
}
