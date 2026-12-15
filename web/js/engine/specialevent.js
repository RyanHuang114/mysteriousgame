/* specialevent.java ported 1:1. */

import { main } from './main.js';
import * as mainline from './mainline.js';
import { random } from './rng.js';
import { Question, Conflict, SchoolActivity, SchoolActivityState, Classmate } from './entities.js';
import * as social from './systems/socialSystem.js';
import { refreshHud } from './hudPush.js';

/* ==================== 问题列表 ==================== */
export const questions = [];

function addQuestion(subject, question, answer) {
  questions.push(new Question(subject, question, answer));
}

addQuestion('英语', '英语中“苹果”的单词是什么？', 'apple');
addQuestion('英语', '英语中“书”的单词是什么？', 'book');
addQuestion('英语', '英语中“朋友”的单词是什么？', 'friend');
addQuestion('文学', '英语中“文学”的单词是什么？', 'literature');
addQuestion('数学', '3的平方是多少？', '9');
addQuestion('数学', '三角形的内角和是多少度？', '180');
addQuestion('数学', 'sin30°的值是多少（用小数表示）？', '0.5');
addQuestion('数学', 'All pink elephants can fly (T/F)', 'T');
addQuestion('物理', '标准大气压下水的沸点是多少摄氏度？', '100');
addQuestion('物理', '高中物理中重力加速度g通常取多少m/s²？', '9.8');
addQuestion('物理', '质量2kg、速度3m/s的物体动能是多少焦耳？', '9');
addQuestion('化学', '水的化学式是什么？', 'H2O');
addQuestion('化学', '空气中体积分数最多的气体化学式是什么？', 'N2');
addQuestion('化学', '原子序数为1的元素元素符号是什么？', 'H');
addQuestion('生物', '人体最大的器官是什么？', '皮肤');
addQuestion('生物', '细胞进行有氧呼吸的主要场所是什么？', '线粒体');
addQuestion('生物', '细胞中主要的遗传物质是什么？', 'DNA');
addQuestion('历史', '中国历史上第一个统一的中央集权王朝是什么？', '秦朝');
addQuestion('历史', '辛亥革命爆发于哪一年？', '1911');
addQuestion('历史', '第一次世界大战爆发于哪一年？', '1914');
addQuestion('地理', '世界上面积最大的大洋是什么？', '太平洋');
addQuestion('地理', '中国最长的河流是什么？', '长江');
addQuestion('地理', '地球自转一周约多少小时？', '24');
addQuestion('政治', '我国的根本政治制度是什么？', '人民代表大会制度');
addQuestion('政治', '我国的根本大法是什么？', '宪法');
addQuestion('政治', '我国最高国家权力机关是什么？', '全国人民代表大会');
addQuestion('体育', '足球比赛每队上场多少人？', '11');
addQuestion('体育', '篮球比赛每队上场多少人？', '5');
addQuestion('体育', '标准田径跑道一圈多少米？', '400');
addQuestion('语文', '《静夜思》的作者是谁？', '李白');
addQuestion('语文', '《西游记》的作者是谁？', '吴承恩');
addQuestion('语文', '《红楼梦》的作者是谁？', '曹雪芹');
addQuestion('计算机', '二进制1010等于十进制多少？', '10');
addQuestion('计算机', '一个字节等于多少位？', '8');
addQuestion('计算机', '1KB等于多少字节？', '1024');
addQuestion('经济', '其他条件不变时，商品价格上升，需求量会减少还是增加？', '减少');
addQuestion('经济', 'GDP的中文全称是什么？', '国内生产总值');
addQuestion('经济', '通货膨胀通常表现为物价持续上涨还是下跌？', '上涨');
addQuestion('AP Psychology', '巴甫洛夫实验中，狗听到铃声就分泌唾液，这属于哪种条件反射？', '经典条件反射');
addQuestion('AP Psychology', '马斯洛需求层次理论的最高层是什么？', '自我实现');
addQuestion('AP Psychology', '神经元之间传递信息的结构叫什么？', '突触');
addQuestion('AP Music Theory', 'C大调的主音是哪个音？', 'C');
addQuestion('AP Music Theory', '一个八度包含多少个半音？', '12');
addQuestion('AP Music Theory', '4/4拍每小节有几拍？', '4');

/* ==================== 需要玩家做选择的特殊事件 ==================== */
export const conflicts = [];
export const schoolactivities = [];

export async function checkConflicts(character) {
  for (let i = 0; i < conflicts.length; i++) {
    const c = conflicts[i];
    if (c.condition(character)) {
      main.print(c.content);
      const copts = new Array(c.options.length);
      for (let j = 0; j < c.options.length; j++) copts[j] = (j + 1) + '. ' + c.options[j];
      main.printoptions(copts);
      const choice = await main.input.nextIntRange(1, c.options.length);
      if (c.effect !== null) c.effect(character, choice - 1);
      return;
    }
  }
}

export async function checkSchoolActivities(character) {
  const today = main.year * 10000 + main.month * 100 + main.day;

  /* 报名日 */
  for (let i = 0; i < schoolactivities.length; i++) {
    const a = schoolactivities[i];
    if (today === a.signdate && !hasActivity(character, a.name)) {
      main.print(a.signupdesc);
      main.print('是否报名？(Y/N)');
      const read = await main.input.nextLine();
      if (read === 'Y') {
        const st = new SchoolActivityState();
        st.name = a.name;
        st.signdate = a.signdate;
        st.activitydate = a.activitydate;
        character.getActivitystates().push(st);
      }
    }
  }

  /* 已报名：报名后到活动日之间的准备，以及活动日当天 */
  for (let i = character.getActivitystates().length - 1; i >= 0; i--) {
    const st = character.getActivitystates()[i];
    const a = findActivity(st.name);
    if (a === null) {
      character.getActivitystates().splice(i, 1);
      continue;
    }
    if (today > st.signdate && today < st.activitydate) {
      if (a.prep !== null && st.prepindex < a.prep.length) {
        main.print(a.prep[st.prepindex]);
        st.prepindex++;
      }
    }
    if (today === st.activitydate) {
      main.print('今天是' + a.name + '活动日。');
      const answers = new Array(a.choicegroups.length).fill(0);
      for (let j = 0; j < a.choicegroups.length; j++) {
        main.print(a.choicegroups[j]);
        const opts = a.choiceoptions[j];
        const sopts = new Array(opts.length);
        for (let k = 0; k < opts.length; k++) sopts[k] = (k + 1) + '. ' + opts[k];
        main.printoptions(sopts);
        answers[j] = (await main.input.nextIntRange(1, opts.length)) - 1;
      }
      if (a.effect !== null) a.effect(character, answers);
      character.getActivitystates().splice(i, 1);
    }
  }
}

export function hasActivity(character, name) {
  for (let i = 0; i < character.getActivitystates().length; i++) {
    if (character.getActivitystates()[i].name === name) return true;
  }
  return false;
}

export function findActivity(name) {
  for (let i = 0; i < schoolactivities.length; i++) {
    if (schoolactivities[i].name === name) return schoolactivities[i];
  }
  return null;
}

/* ==================== 每日入口 ==================== */
export async function daily(character) {
  await checkConflicts(character);
  await checkSchoolActivities(character);

  const w = mainline.weekday(main.year, main.month, main.day);

  /* 事件1：周一到周五，每天1/5概率 */
  if (w >= 0 && w <= 4 && random() < 0.2) {
    await eventLunch(character);
  }

  /* 事件2：每天1/6概率 */
  if (random() < 1.0 / 6.0) {
    await eventClassmateQuestion(character);
  }

  /* 买彩票：每天1/20概率 */
  if (random() < 1.0 / 20.0) {
    eventLottery(character);
  }

  /* 灵光一现：每天1/16概率 */
  if (random() < 1.0 / 16.0) {
    eventInspiration(character);
  }

  /* 社交调味：八卦 / NPC来找 / 主动找人 */
  await social.daily(character);
  refreshHud(character);
}

/* ==================== 无选择事件 ==================== */
export function eventLottery(character) {
  main.print('你买了一张彩票。');
  if (random() < 0.01) {
    const prize = Math.trunc(character.getLuckiness() * random() * 100 + 100);
    character.setMoney(character.getMoney() + prize);
    character.setMood(character.getMood_max());
    character.setlotterywon(true);
    main.print('中奖了！奖金' + prize + '万，心情回满。');
  } else {
    character.setMood(character.getMood() - 1);
    main.print('没中奖，心情-1。');
  }
}

export function eventInspiration(character) {
  main.print('你灵光一现，突然想到了一个绝妙的idea');
  if (random() < 1.0 / 20.0) {
    main.print('你发现这个idea是正确的');
    if (character.getSubjectexpSize() > 0) {
      main.print('随机学科熟练度+2');
      const idx = Math.trunc(random() * character.getSubjectexpSize());
      character.setSubjectexp(idx, character.getSubjectexp(idx) + 2);
    }
    character.setMood(character.getMood() + 2);
  } else {
    main.print('你发现自己犯糖了');
    main.print('心情-1');
    character.setMood(character.getMood() - 1);
  }
}

/* ==================== 原有特殊事件 ==================== */
export async function eventLunch(character) {
  main.print('你感到胃袋略显空荡，正在思索是吃食堂还是点外卖');
  main.print('1. 吃食堂');
  main.print('2. 吃外卖');
  const choice = await main.input.nextIntRange(1, 2);

  if (choice === 2) {
    const w = mainline.weekday(main.year, main.month, main.day);
    if (w === 1 || w === 3) {
      main.print('太好了，今天可以点外卖，心情+5');
      character.setMood(character.getMood() + 5);
    } else {
      main.print('法克，今天不能点外卖，心情-5');
      character.setMood(character.getMood() - 5);
    }
  } else {
    if (random() < 0.5) {
      main.print('谢特，今天食堂的饭菜简直就是答辩，心情-5');
      character.setMood(character.getMood() - 5);
    } else {
      main.print('你选择了吃食堂');
    }
  }
}

export async function eventClassmateQuestion(character) {
  const classmates = character.getClassmates();
  const allcourses = character.getsubjects();
  const courses = [];
  for (let i = 0; i < allcourses.length; i++) {
    const course = allcourses[i];
    const sidx = mainline.subjectindex(character, course);
    const subject = character.getSubjectname(sidx);
    /* AP Seminar 不作为同学提问的学科 */
    if (subject === 'AP Seminar') continue;
    courses.push(course);
  }
  if (classmates.length === 0 || courses.length === 0) return;

  const cm = classmates[Math.trunc(random() * classmates.length)];
  const course = courses[Math.trunc(random() * courses.length)];
  const sidx = mainline.subjectindex(character, course);
  const subject = character.getSubjectname(sidx);
  const pool = questionsFor(subject);
  const useList = pool.length > 0 && random() < 0.5;

  if (!useList) {
    /* 只写“问题”的通用分支 */
    main.print(cm.getName() + '向你询问了一个' + course + '科目的问题，是否回答？(Y/N)');
    const read = await main.input.nextLine();
    if (read === 'Y') {
      main.print('你回答了' + cm.getName() + '的问题，社交经验+2，' + course + '熟练度+2，好感度+2');
      character.setSocialexp(character.getSocialexp() + 2);
      character.setSubjectexp(sidx, character.getSubjectexp(sidx) + 2);
      cm.setFavorability(cm.getFavorability() + 2);
      social.markInteract(cm);
      social.tryAdvanceRelation(cm);
    } else {
      main.print('你拒绝了' + cm.getName() + '的问题，好感度-1');
      character.setSocialexp(character.getSocialexp() - 2);
      cm.setFavorability(cm.getFavorability() - 1);
    }
  } else {
    /* 从该学科的问题列表随机抽一个，答案正确/错误/拒绝 */
    const q = pool[Math.trunc(random() * pool.length)];
    main.print(cm.getName() + '向你询问了一个' + course + '科目的' + q.question + '，是否回答？(Y/N)');
    const read = await main.input.nextLine();
    if (read === 'Y') {
      main.print('你的答案是：');
      const ans = await main.input.nextLine();
      if (ans.trim().toLowerCase() === q.answer.trim().toLowerCase()) {
        main.print('你答对了这个问题，社交经验+5，' + course + '熟练度+3，好感度+5');
        character.setSocialexp(character.getSocialexp() + 5);
        character.setSubjectexp(sidx, character.getSubjectexp(sidx) + 3);
        cm.setFavorability(cm.getFavorability() + 5);
        social.markInteract(cm);
        social.tryAdvanceRelation(cm);
      } else {
        main.print('非常不幸，你答错了这个问题，社交经验+1');
        character.setSocialexp(character.getSocialexp() + 1);
      }
    } else {
      main.print('你拒绝了' + cm.getName() + '的问题，社交经验-1，好感度-1');
      character.setSocialexp(character.getSocialexp() - 1);
      cm.setFavorability(cm.getFavorability() - 1);
    }
  }
}

export function questionsFor(subject) {
  const list = [];
  for (let i = 0; i < questions.length; i++) {
    if (mainline.aliassubject(questions[i].subject) === subject) list.push(questions[i]);
  }
  return list;
}
