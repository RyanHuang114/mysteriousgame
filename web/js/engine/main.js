/* main.java ported 1:1 — startup flow, game loop, menus, output helpers.
 *
 * Engine layer: no DOM / browser APIs. Output goes through io.out, input
 * through io.ask.  main.print lines are emitted as 'typed' (the UI types them
 * character by character, matching the desktop 25ms print animation);
 * printoptions/printline/println lines are emitted as 'instant' and must
 * appear immediately, exactly as their Java counterparts did.
 */

import * as mainline from './mainline.js';
import * as research from './research.js';
import * as specialevent from './specialevent.js';
import * as cheatevent from './cheatevent.js';
import * as achievements from './achievements.js';
import * as result from './result.js';
import * as save from './save.js';
import { GameInput, SkipException, ResultException } from './input.js';
import { io, setInput, print as writePrint, printoptions as writeOptions, printline as writeLine, emitStatus } from './io.js';
import { random } from './rng.js';
import { fixed, parseIntStrict } from './util.js';
import { player } from './player.js';
import { session } from './session.js';
import * as calendarMath from './calendarMath.js';
import { ensureCatalogs } from './systems/catalogs.js';
import { buildHudSnapshot } from './hudSnapshot.js';

export { session };

/* 初次启动顺序：是否读档----否----创建角色----输入姓名---创建player---开始前说明---
   调用mainline启动主线---显示玩家信息---启动计时循环 */
export const main = {
  input: null,

  print(text) {
    writePrint(text);
  },
  printoptions(options) {
    writeOptions(options);
  },
  printline() {
    writeLine();
  },
  showupdatelog() {
    showupdatelog();
  },
  showafterword() {
    showafterword();
  },
  showdevelopers() {
    showdevelopers();
  },
};

const sessionFields = ['year', 'month', 'day', 'grade', 'semester', 'dailyeventlist', 'futureeventlist', 'futureeventtime', 'loadedgame', 'startskipdate'];
for (let i = 0; i < sessionFields.length; i++) {
  const key = sessionFields[i];
  Object.defineProperty(main, key, {
    enumerable: true,
    configurable: true,
    get() {
      return session[key];
    },
    set(value) {
      session[key] = value;
    },
  });
}
Object.defineProperty(main, 'character', {
  enumerable: true,
  configurable: true,
  get() {
    return session.currentplayer;
  },
  set(value) {
    session.currentplayer = value;
  },
});
Object.defineProperty(main, 'currentplayer', {
  enumerable: true,
  configurable: true,
  get() {
    return session.currentplayer;
  },
  set(value) {
    session.currentplayer = value;
  },
});

/* ==================== 更新日志（手动填写） ==================== */
export const updatelog = [
  'Mysterioug Game v1.1.0 更新日志',
  '本次更新包含以下内容：',
  '增加了：存档功能，科研系统，作弊系统，竞赛系统，成就系统，以及部分支线事件，包括npc互动与特殊事件',
  '修复了：选课系统bug，每日课程显示bug与随机数bug，结局判定bug，更新了部分事件的判定逻辑并修改了一些事件',
  '下次更新预告：社团系统，npc互动系统，更多的支线事件与特殊事件。',
  '我们预计将在下个版本或下下个版本中加入恋爱支线与web图形化界面；',
  '如果您使用的是web版本，请手动保存存档文件，关闭浏览器后本地数据将会丢失',
  '若您对游戏有更多建议，可以填写问卷https://v.wjx.cn/vm/mGGs4KT.aspx 或联系策划组成员',
];
/* ==================== 后记（手动填写） ==================== */
export const afterword = [
  '这是一个非常初步的版本，我们预计将在未来的版本中逐步完善游戏，增强对现实的模拟，并加入图形化界面',
  '无论通过什么方式，但是感谢你玩到这里触发结局。笔者制作这个游戏的初衷有二，其一是为了让非国际学校的',
  '同学体验国际学校生活，其二则是为了讽刺现实。无论是特殊结局还是特殊事件，笔者希望现实中的你能对这些',
  '“特殊事件”多多留心，并在适当的时候做出你认为正确的选择。',
  '现实是残酷而黑暗的，笔者在游戏里唯二体现这一点的只有不设保底的随机事件与上面提及过的特殊结局和特殊事件',
  '《三体》中的宇宙在过去是12维的田园时代，现在是三维，而未来则是难以想象的二维。笔者不敢说黑暗森林是否真的',
  '在现实中存在——毕竟现实里抱有善意的人依然在释放他们的温暖——然而我们不可忽略的是，现实世界里自然选择般的竞争与',
  '先天的不公无处不在。十年前的国际生想要申请到一所好的大学只需要考5门AP，考一个托福和sat，也不需要多么丰富的',
  '活动或竞赛履历；而如今，一篇科研论文，数个不同的竞赛，人均10门的ap，6.0的托福和1550的sat已经成为申请的标配',
  '这到底是一种“通货膨胀”还是现实世界的维度降低，我们无从得知。',
  'Never-the-less, 在无限美好的黄昏之后，是光天化日的黑夜。',
];
/* ==================== 开发者名单（手动填写） ==================== */
export const developers = [
  '架构与游戏设计：Ryan Huang',
  '代码：Ryan Huang & Deepseek',
  '策划组：Ryan Huang, Chip Sun, Sean Li, Alice Liu, Sophie Chen, Tori Zhu, Deepseek',
];

export function showupdatelog() {
  printline();
  print('更新日志');
  if (updatelog.length === 0) print('（待填写）');
  for (let i = 0; i < updatelog.length; i++) print(updatelog[i]);
  printline();
}

export function showafterword() {
  printline();
  print('后记');
  if (afterword.length === 0) print('（待填写）');
  for (let i = 0; i < afterword.length; i++) print(afterword[i]);
}

export function showdevelopers() {
  printline();
  print('开发者名单');
  if (developers.length === 0) print('（待填写）');
  for (let i = 0; i < developers.length; i++) print(developers[i]);
  printline();
}

export function print(text) {
  main.print(text);
}
export function printline() {
  main.printline();
}
export function printoptions(options) {
  main.printoptions(options);
}

/* ==================== 入口 ==================== */
export async function start() {
  await ensureCatalogs();
  main.input = new GameInput();
  setInput(main.input);
  main.input.enabled = false;
  if (io.clear) io.clear();
  showupdatelog();

  let read = '';
  while (true) {
    print('欢迎进入Mysterious Game, 您是否需要读档? (Y/N，输入skip可跳过若干天)');
    read = await main.input.nextLine();
    if (read === 'skip') {
      const target = await main.input.nextSkipTarget(2025, 9, 1);
      if (target !== 0) {
        main.startskipdate = target;
        read = 'N';
        break;
      }
      continue;
    }
    if (read === 'Y') {
      break;
    } else if (read === 'N') {
      break;
    } else {
      print('无法识别您的输入，请重新输入');
    }
  }
  if (read === 'Y') {
    const loaded = save.loadGame();
    if (loaded !== null) {
      print('读档成功，欢迎回来，' + loaded.getName() + '。');
      await game(loaded);
      main.input.close();
      return;
    }
    print('没有找到存档或存档损坏，将开始新游戏。');
  }
  print('新玩家，欢迎您，正在为您创建角色');
  delay();
  print('欢迎来到Shanghai Jiangrui International School(SJRIS)');
  delay(500);
  print('你是一名10年级新生，你将在这所学校度过作为国际学校学生的三年生活');
  delay(500);
  print('作为一名国际学校学生，你的生活自由度将是“前所未有”的，请你随着主线剧情，自由探索');
  delay(500);
  print('对了，我们还不知道你叫什么名字呢，请输入你的名字');
  read = await main.input.nextLine();
  const character = new player(read);
  print('太好了，欢迎你，' + character.getName() + ' !');
  delay(500);
  print('让我们开始吧!');
  delay(250);
  print('声明：本游戏与现实无关，不存在对现实人物/主体的任何损害，若游玩时感到不适，请及时退出');
  delay();
  printline();
  main.futureeventlist.length = 0;
  main.futureeventtime.length = 0;
  await game(character);

  main.input.close();
}

export async function game(character) {
  main.character = character;
  main.input.enabled = true;
  if (!main.loadedgame) {
    main.year = 2025;
    main.month = 9;
    main.day = 1;
    main.grade = 10;
    main.semester = 1;
  }
  main.loadedgame = false;
  if (main.startskipdate !== 0) {
    mainline.skipsetdate(calendarMath.dateyear(main.startskipdate), calendarMath.datemonth(main.startskipdate), calendarMath.dateday(main.startskipdate));
    main.startskipdate = 0;
  }
  while (true) {
    try {
      if (session.abortToResult) break;
      show(character);
      if (result.isresult(character) || session.abortToResult) {
        print(character.getName() + '，你已触发结局判定');
        printline();
        break;
      }
      if (main.grade === 12 && main.month === 6) {
        print('三年的国际学校生活结束了');
        break;
      }
      if (main.month === 9 && main.day === 1 && main.grade < 12) {
        print('今天是学期的第一天，你收到了校历:');
        mainline.schedule(1);
        character.setGradecoursestart(character.getsubjects().length);
        await choosesubject(character);
        character.addsubject('Pre-AP Literature');
        character.addsubject('AP Language');
        character.addsubject('语文');
        if (main.grade === 10) {
          character.addsubject('历史');
          character.addsubject('地理');
        } else if (main.grade === 11) {
          character.addsubject('历史');
          character.addsubject('地理');
          character.addsubject('政治');
        }
      }
      if (main.month === 2 && main.day === 15 && main.grade < 12) {
        print('今天是学期的第一天，你收到了校历:');
        mainline.schedule(2);
      }
      if (main.month === 5 && main.day === 1 && main.grade < 12 && !character.isapdone()) {
        print('AP考试月来了，你正在参加AP考试');
        character.setapdone(true);
        mainline.skipsetdate(main.year, 6, 1);
        continue;
      }
      main.dailyeventlist.length = 0;
      main.dailyeventlist = mainline.findevents(character, main.month, main.day);
      character.setEnergy(mainline.dailyenergy(character.getLive()));
      mainline.beginEnergyDay();
      pushStatus(character);
      character.resetDailygain();
      const examday = mainline.isexamday();
      if (!examday) {
        mainline.forget(character);
        await research.daily(character);
      }
      await research.checkevents(character);
      eventqueue(character, main.dailyeventlist);

      await resolveevents(main.dailyeventlist, character);
      if (!examday) await mainline.examevents(character);
      await mainline.contestevent(character);
      if (!examday) {
        await cheatevent.daily(character);
        await specialevent.daily(character);
      }
      await mainline.applydaily(character);
      mainline.energysettle(character);
      mainline.suddendeath(character);
      if (!examday) research.scan(character);
      achievements.check(character);

      addtime();
      save.saveGame(character);
      delay();
      printline();
    } catch (e) {
      if (e instanceof ResultException) {
        if (!session.uiPrintedResult) {
          print(character.getName() + '，你已触发结局判定');
          printline();
        }
        break;
      }
      if (e instanceof SkipException) {
        if (e.targetDate !== 0) {
          mainline.skipsetdate(calendarMath.dateyear(e.targetDate), calendarMath.datemonth(e.targetDate), calendarMath.dateday(e.targetDate));
        }
        main.dailyeventlist.length = 0;
        continue;
      }
      throw e;
    }
  }
  session.abortToResult = false;
  achievements.checkEnd(character);
  if (!session.uiPrintedResult) {
    print(result.findresult(character));
  }
  session.uiPrintedResult = false;
  showafterword();
  showdevelopers();
  showquery();
  main.input.enabled = false;
  print('您是否要重新开始游戏？(Y/N)');

  const read = await main.input.nextLine();
  if (read === 'Y') {
    await start();
  } else {
    print('感谢您的游玩，祝您生活愉快');
  }
  main.input.close();
}

export async function resolveevents(events, character) {
  if (events.length > 0) {
    print('你来到学校，触发了以下事件：');
  }

  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    if (event === '期中考试' || event === '期中出分'
      || event === '期末考试' || event === '期末出分'
      || event === 'AP报名' || event === 'AP出分') {
      await checkevent(character, event);
      continue;
    }
    if (event === '上课' && character.isSeriousweek()) {
      const today = main.year * 10000 + main.month * 100 + main.day;
      if (today <= character.getSeriousweekend()) {
        await checkevent(character, event);
        continue;
      }
      character.setSeriousweek(false);
    }
    print('你发现了一个事件/任务，请选择是否接受(Y/N):' + event);
    const read = await main.input.nextLine();
    if (read === 'Y') {
      if (event === '上课' && calendarMath.weekday(main.year, main.month, main.day) === 0
        && !character.isSeriousweek()) {
        print('这一周都认真上课吗？(Y/N)');
        const week = await main.input.nextLine();
        if (week === 'Y') {
          character.setSeriousweek(true);
          const w = calendarMath.weekday(main.year, main.month, main.day);
          character.setSeriousweekend(calendarMath.adddays(main.year, main.month, main.day, 6 - w));
          print('这一周你都会认真上课。');
        }
      }
      await checkevent(character, event);
    }
  }
}

export function showquery() {
  print('感谢您的游玩，为了更好的体验，请您填写以下问卷');
  print('https://v.wjx.cn/vm/mGGs4KT.aspx');
}

export function eventqueue(character, events) {
  if (mainline.isschoolday() && !mainline.isexamperiod()) {
    events.push('上课');
    if (Math.trunc(random() * 15) === 2) events.push('体育课');
  }
}

export async function checkevent(character, event) {
  if (event === '期中考试') {
    mainline.midtermday(character);
  } else if (event === '期中出分') {
    mainline.midterm(character);
  } else if (event === '期末考试') {
    mainline.finalday(character);
  } else if (event === '期末出分') {
    mainline.finalexam(character);
  } else if (event === 'AP报名') {
    await mainline.apregistration(character);
  } else if (event === 'AP出分') {
    mainline.apresults(character);
  } else if (event === 'SAT(stupid american test)') {
    await mainline.sat(character);
  } else if (event === 'TOEFL') {
    await mainline.toefl(character);
  } else if (event === '体育课') {
    await mainline.PE(character);
  } else if (event === 'Apply College') {
    mainline.applycollege(character);
  } else if (event === '上课') {
    await mainline.dailylesson(character);
  }
}

export async function choosesubject(character) {
  print(main.grade + '年级，你可以选择2门AP课程，请在下列选项中选择一个(输入序号)');
  const apoptions = [];
  for (let i = 0; i < 8; i++) {
    if (isapchoosable(character, i)) apoptions.push((i + 1) + '. ' + subjectsap[i]);
  }
  if (main.grade === 11) {
    if (isbio(character)) {
      if (isapchoosable(character, 8)) apoptions.push('9. ' + subjectsap[8]);
    } else {
      for (let i = 9; i < 11; i++) {
        if (isapchoosable(character, i)) apoptions.push((i + 1) + '. ' + subjectsap[i]);
      }
    }
  }
  if (main.grade === 11) {
    for (let i = 11; i < subjectsap.length; i++) {
      if (isapchoosable(character, i)) apoptions.push((i + 1) + '. ' + subjectsap[i]);
    }
  }
  printoptions(apoptions);

  let choice = 0;
  while (true) {
    choice = await main.input.nextIntRange(1, subjectsap.length);
    if (isapchoosable(character, choice - 1)) break;
    print('不能选择这门课程，请重新输入。');
  }
  character.addsubject(subjectsap[choice - 1]);
  print('你选择了' + subjectsap[choice - 1] + '作为你' + main.grade + '年级的第一门AP课程');

  print('请选择第二门AP课程（输入序号，不能与第一门相同）：');
  let choice2 = 0;
  while (true) {
    choice2 = await main.input.nextIntRange(1, subjectsap.length);
    if (choice2 === choice) {
      print('不能与第一门AP课程相同，请重新输入。');
      continue;
    }
    if (isapchoosable(character, choice2 - 1)) break;
    print('不能选择这门课程，请重新输入。');
  }
  character.addsubject(subjectsap[choice2 - 1]);
  print('你选择了' + subjectsap[choice2 - 1] + '作为你' + main.grade + '年级的第二门AP课程');

  print('现在你需要选择一门数学课程，请在下列选项中选择一个(输入序号)');
  const mathoptions = [];
  if (main.grade === 10) {
    for (let i = 0; i < 2; i++) {
      if (mathchoosable(character, i)) mathoptions.push((i + 1) + '. ' + subjectsmath[i]);
    }
  } else {
    for (let i = 1; i < 3; i++) {
      if (mathchoosable(character, i)) mathoptions.push((i + 1) + '. ' + subjectsmath[i]);
    }
  }
  printoptions(mathoptions);
  let choicem = 0;
  while (true) {
    choicem = await main.input.nextIntRange(1, subjectsmath.length);
    if (mathchoosable(character, choicem - 1)) break;
    print('不能选择这门课程，请重新输入。');
  }
  character.addsubject(subjectsmath[choicem - 1]);
  print('你选择了' + subjectsmath[choicem - 1] + '作为你' + main.grade + '年级的数学课程');

  print('现在你需要选择一门Elective课程，请在下列选项中选择一个(输入序号)');
  const eleoptions = [];
  if (main.grade === 10) {
    for (let i = 0; i < subjectselective.length; i++) {
      if (electivechoosable(character, i)) eleoptions.push((i + 1) + '. ' + subjectselective[i]);
    }
  } else {
    for (let i = 2; i < 4; i++) {
      if (electivechoosable(character, i)) eleoptions.push((i + 1) + '. ' + subjectselective[i]);
    }
  }
  printoptions(eleoptions);
  let choicee = 0;
  while (true) {
    choicee = await main.input.nextIntRange(1, subjectselective.length);
    if (electivechoosable(character, choicee - 1)) break;
    print('不能选择这门课程，请重新输入。');
  }
  character.addsubject(subjectselective[choicee - 1]);
  print('你选择了' + subjectselective[choicee - 1] + '作为你' + main.grade + '年级的Elective课程');
  print('你已经完成了' + main.grade + '年级的课程选择，祝你在新学期学习顺利');
}

/* 某门AP是否可选：不能重复选，10年级选过的11年级不能再选，9~11按年级/生物先修限制 */
export function isapchoosable(character, idx) {
  if (idx < 0 || idx >= subjectsap.length) return false;
  const course = subjectsap[idx];
  /* AP Physics 1 与 AP Physics 1 & CM 视为同一门AP，不能跨年级重复 */
  if (course === 'AP Physics 1' || course === 'AP Physics 1 & CM') {
    if (character.getsubjects().includes('AP Physics 1')
      || character.getsubjects().includes('AP Physics 1 & CM')) return false;
  } else if (course === 'AP Physics 2' || course === 'AP Physics 2 & CEM') {
    if (character.getsubjects().includes('AP Physics 2')
      || character.getsubjects().includes('AP Physics 2 & CEM')) return false;
  } else if (character.getsubjects().includes(course)) {
    return false;
  }
  if (idx < 8) return true;
  if (idx === 8) return main.grade === 11 && isbio(character);
  if (idx === 9 || idx === 10) return main.grade === 11 && !isbio(character);
  if (idx >= 11 && idx < subjectsap.length) return main.grade === 11;
  return false;
}

export function mathchoosable(character, idx) {
  if (idx < 0 || idx >= subjectsmath.length) return false;
  if (character.getsubjects().includes(subjectsmath[idx])) return false;
  if (main.grade === 10) return idx < 2;
  return idx >= 1;
}

export function electivechoosable(character, idx) {
  if (idx < 0 || idx >= subjectselective.length) return false;
  if (character.getsubjects().includes(subjectselective[idx])) return false;
  if (main.grade === 10) return idx === 0 || idx === 1 || idx === 4;
  return idx === 2 || idx === 3;
}

export const subjectsap = ['AP Chemistry', 'AP Physics 1', 'AP Physics 1 & CM', 'AP CSA', 'AP Psychology', 'AP World History', 'AP Music Theory', 'AP Microeconomics', 'AP Biology',
  'AP Human Geography', 'AP Macroeconomics', 'AP Environmental Science', 'AP European History', 'AP Art History',
  'AP Physics 2', 'AP Physics 2 & CEM'];
export const subjectsmath = ['AP Precalculus', 'AP Calculus BC', 'AP Statistics'];
export const subjectselective = ['Discrete Mathematics', 'Biology', 'AP Seminar', 'Linear Algebra', '有机化学'];

export function isbio(character) {
  if (character.getsubjects().includes('Biology')) return true;
  return false;
}

export function addtime() {
  const mon = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if ((main.day + 1) % mon[main.month - 1] === 1) {
    if ((main.month + 1) % 12 === 1) {
      main.day = 1;
      main.month = 1;
      main.year++;
    } else {
      main.day = (main.day + 1) % mon[main.month - 1];
      main.month++;
    }
  } else {
    main.day++;
  }
  if (main.month === 9 && main.day === 1) {
    if (main.semester === 2) main.grade++;
    main.semester = 1;
  }
  if (main.month === 2 && main.day === 15) {
    main.semester = 2;
  }
}

export function show(character) {
  show_time();
  printline();
  show_playerinfo(character);
}
export function show_time() {
  print(main.year + '年' + main.month + '月' + main.day + '日 ' + calendarMath.weekdayname(calendarMath.weekday(main.year, main.month, main.day)) + '，' + main.grade + '年级第' + main.semester + '学期');
}
export function show_playerinfo(character) {
  print('生命值:' + character.getLive() + '/' + character.getLive_max() + ' 心情值:' + character.getMood() + '/' + character.getMood_max() + ' GPA:' + fixed(character.getLastsemestergpa(), 2) + ' 身份:' + character.getNationality() + ' 金钱:' + character.getMoney());
  pushStatus(character);
}

function pushStatus(character) {
  try {
    const weekday = calendarMath.weekdayname(calendarMath.weekday(main.year, main.month, main.day));
    emitStatus(buildHudSnapshot(character, {
      year: main.year,
      month: main.month,
      day: main.day,
      weekday,
      grade: main.grade,
      semester: main.semester,
    }));
  } catch (e) {
    /* soft status is optional for headless tests */
  }
}
/* Presentation-only delay from the desktop build (Thread.sleep). */
export function delay(ms) {
  /* intentionally no-op: the web version renders instantly (typing animation adapted) */
}

/** Synchronous full-state snapshot for the manual save button. */
export function snapshotJSON() {
  return save.snapshotJSON();
}
export function hasSave() {
  return save.hasSave();
}
export function clearSave() {
  save.clearSave();
}

/** Validate a save-file JSON without touching the running game. */
export function validateSaveJSON(json) {
  return save.validateJSON(json);
}

/** Queue a JSON save file to be consumed by the next 读档 (Y) choice. */
export function queueFileLoad(json) {
  save.queueLoadFromJSON(json);
}
