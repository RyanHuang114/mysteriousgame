/* research.java ported 1:1. */

import { main } from './main.js';
import * as mainline from './mainline.js';
import { random, shuffle } from './rng.js';
import { fixed, jdouble, jtrim } from './util.js';
import {
  Journal, ResearchCooldown, ResearchProject, ResearchSubmission, ResearchTopic,
} from './entities.js';

/* ==================== 研究主题列表 ==================== */
export const researchtopics = [];

function addTopic(subject, name, difficulty, days, reward, workload) {
  researchtopics.push(new ResearchTopic(subject, name, difficulty, days, reward, workload));
}

addTopic('文学', '中英网络流行语的翻译与校园接受度调查', 3.0, 25, 4.0, 4.0);
addTopic('文学', '英文小说改编电影的字幕文化词翻译比较', 4.0, 30, 5.0, 5.0);
addTopic('文学', '中学生英语口语焦虑与课堂发言意愿调查', 3.0, 30, 4.5, 4.0);
addTopic('数学', '校园垃圾分类点的最短路线与选址优化', 5.0, 30, 5.0, 5.0);
addTopic('数学', '中学生睡眠时间与考试成绩的统计分析', 3.5, 25, 4.5, 4.0);
addTopic('数学', '校园植物中的斐波那契/黄金分割测量', 4.0, 25, 4.5, 4.5);
addTopic('物理', '不同材料与厚度的隔音效果测试', 4.0, 30, 5.0, 5.0);
addTopic('物理', '教室自然采光与遮阳方案的效果测量', 3.5, 30, 4.5, 4.5);
addTopic('物理', '纸飞机/降落伞形状与下落时间的关系', 3.0, 25, 4.0, 4.0);
addTopic('化学', '温度与品牌对维C泡腾片溶解速度的影响', 3.5, 25, 4.5, 4.0);
addTopic('化学', '校园周边土壤/水样的pH与简易水质检测', 4.0, 30, 5.0, 5.0);
addTopic('化学', '自制水果电池的电压与影响因素', 4.0, 30, 5.0, 5.0);
addTopic('生物', '校园植物叶形/叶脉与光照环境的观察', 3.0, 25, 4.0, 4.0);
addTopic('生物', '温度/光照对绿豆种子发芽的影响', 3.5, 25, 4.5, 4.5);
addTopic('生物', '校园蚂蚁觅食路线与食物偏好观察', 3.0, 30, 4.5, 4.0);
addTopic('历史', '本地老街/老建筑的历史变迁调查', 4.0, 30, 5.0, 4.5);
addTopic('历史', '从家谱/老照片看家庭居住方式变化', 3.5, 30, 4.5, 4.5);
addTopic('历史', '课本历史事件在影视作品中的呈现比较', 4.0, 30, 4.5, 5.0);
addTopic('地理', '校园/社区不同下垫面的温度与湿度测量', 4.0, 30, 5.0, 5.0);
addTopic('地理', '本地奶茶店/便利店分布与选址调查', 3.5, 30, 4.5, 4.5);
addTopic('地理', '校园积水点与雨水径流路径观察', 4.0, 30, 4.5, 5.0);
addTopic('文学', '网络流行语在校园的使用与态度调查', 3.0, 25, 4.0, 4.0);
addTopic('文学', '本地方言词汇/童谣的收集与整理', 3.5, 30, 4.5, 4.5);
addTopic('文学', '课本古诗中月/雨意象的统计与赏析', 3.5, 30, 4.5, 4.5);
addTopic('计算机', '校园垃圾分类/食堂排队网页或小程序原型', 5.0, 30, 5.5, 6.0);
addTopic('计算机', '用Python分析学生作息与成绩数据', 4.0, 30, 5.0, 5.0);
addTopic('计算机', '不同排序/查找算法在校园数据中的效率比较', 4.5, 30, 5.0, 5.5);
addTopic('经济', '校园自动售货机/奶茶店价格与销量调查', 3.5, 30, 5.0, 4.5);
addTopic('经济', '中学生零花钱使用与消费观调查', 3.0, 25, 4.0, 4.0);
addTopic('经济', '校园跳蚤市场/二手交易的定价实验', 4.0, 30, 5.0, 5.0);
addTopic('AP Psychology', '睡眠时间与记忆力/学习效率调查', 3.5, 25, 4.5, 4.0);
addTopic('AP Psychology', '背景音乐/颜色对做题正确率的影响', 4.0, 30, 5.0, 4.5);
addTopic('AP Psychology', '社交媒体使用与心情/注意力调查', 3.5, 30, 4.5, 4.5);

export async function daily(character) {
  const events = [];
  for (let i = 0; i < character.getResearchprojects().length; i++) events.push(character.getResearchprojects()[i]);
  for (let i = 0; i < character.getPendingresearch().length; i++) events.push(character.getPendingresearch()[i]);
  shuffle(events);
  const count = Math.min(3, events.length);
  for (let i = 0; i < count; i++) {
    const ev = events[i];
    if (ev instanceof ResearchProject) {
      await dailyproject(character, ev);
    } else if (typeof ev === 'string') {
      await offer(character, ev);
    }
  }
}

export function scan(character) {
  const today = main.year * 10000 + main.month * 100 + main.day;
  for (let i = 0; i < character.getSubjectexpSize(); i++) {
    if (character.getSubjectexp(i) < 70) continue;
    const subject = researchsubject(character.getSubjectname(i));
    if (character.getResearchexcluded().includes(subject)) continue;
    if (character.getResearchstarted().includes(subject)) continue;
    if (character.getPendingresearch().includes(subject)) continue;
    if (incooldown(character, subject, today)) continue;
    if (topicsfor(subject).length === 0) continue;
    character.getPendingresearch().push(subject);
  }
}

export async function offer(character, subject) {
  removeItem(character.getPendingresearch(), subject);
  main.print('你的' + subject + '熟练度已经达到70，是否要做' + subject + '方向的科研？(Y/N)');
  const read = await main.input.nextLine();
  if (read !== 'Y') {
    main.print('是否以后不考虑这一学科的科研？(Y/N)');
    const read2 = await main.input.nextLine();
    if (read2 === 'Y') {
      character.getResearchexcluded().push(subject);
      main.print('以后不再询问' + subject + '方向的科研。');
    } else {
      character.getResearchcooldowns().push(new ResearchCooldown(subject, mainline.adddays(main.year, main.month, main.day, 30)));
      main.print('30天后如果熟练度仍然达标，会再次询问。');
    }
    return;
  }

  const topics = topicsfor(subject);
  if (topics.length === 0) {
    main.print('这个学科暂时没有可用的研究主题，本次取消。');
    return;
  }

  main.print('请选择研究主题（输入序号）：');
  const topicopts = new Array(topics.length);
  for (let i = 0; i < topics.length; i++) {
    const t = topics[i];
    topicopts[i] = (i + 1) + '. ' + t.name + '（难度' + formatdiff(t.difficulty) + '，耗时' + t.days + '天，回报' + formatdiff(t.reward) + '，工作量' + formatdiff(t.workload) + '）';
  }
  main.printoptions(topicopts);
  const choice = await main.input.nextIntRange(1, topics.length);
  const t = topics[choice - 1];

  let goal;
  if (ispaperonly(subject)) {
    main.print('这个学科只能选择研究目标：完成一份项目论文');
    goal = '完成一份项目论文';
  } else {
    main.print('请选择研究目标（输入序号）：');
    main.printoptions(['1. 完成一份项目论文', '2. 制作一个实物演示', '3. both']);
    const g = await main.input.nextIntRange(1, 3);
    if (g === 1) goal = '完成一份项目论文';
    else if (g === 2) goal = '制作一个实物演示';
    else goal = 'both';
  }

  main.print('请给你的科研项目命名：');
  const name = await main.input.nextLine();
  const p = new ResearchProject(subject, t.name, t.difficulty, t.days, t.reward, t.workload, goal, name);
  character.getResearchprojects().push(p);
  character.getResearchstarted().push(subject);
  main.print('你已选择研究主题' + t.name + '和研究目标' + goal + '，现在开始研究。');
}

export async function dailyproject(character, p) {
  main.print('科研项目：' + p.name + '（' + p.subject + '，' + stagename(p) + '，进度' + fixed(p.progress, 2) + '/10）');
  if (p.stage === 1 && !p.literaturecompleted) {
    main.print('文献调研尚未完成，不能进行数据收集。');
    return;
  }
  if (p.stage === 2 && !p.datacompleted) {
    main.print('数据收集尚未完成，不能进行后续环节。');
    return;
  }
  if (p.stage === 3 && !p.papercompleted) {
    main.print('论文尚未完成，不能开始实物制作。');
    return;
  }
  main.print('今天是否推进研究？(Y/N)');
  const read = await main.input.nextLine();
  if (read !== 'Y') return;

  let cost;
  let inc;
  if (p.stage === 0) {
    inc = literatureinc(character, p);
    cost = 3;
  } else if (p.stage === 1) {
    inc = datainc(character, p);
    cost = 5;
  } else if (p.stage === 2) {
    inc = analysisinc(character, p);
    cost = 3;
  } else if (p.stage === 3) {
    inc = analysisinc(character, p);
    cost = 3;
  } else {
    return;
  }

  character.setEnergy(character.getEnergy() - cost);
  p.exp++;
  character.setResearchexp(character.getResearchexp() + 1);
  if (p.stage === 1) {
    p.datadays++;
    if (p.datadays % 3 === 0) {
      character.setMoney(character.getMoney() - 1);
      main.print('数据收集消耗了1点金钱。');
    }
  }
  p.progress += inc;
  if (p.progress >= 10) p.progress = 10;
  main.print(stagename(p) + '进度+' + fixed(inc, 2) + '，当前' + fixed(p.progress, 2) + '/10，精力-' + cost);

  if (p.progress >= 10) {
    if (p.stage === 0) {
      p.literaturecompleted = true;
      p.stage = 1;
      p.progress = 0;
      main.print('文献调研完成，进入数据收集阶段。');
    } else if (p.stage === 1) {
      p.datacompleted = true;
      p.stage = 2;
      p.progress = 0;
      if (p.goal === '制作一个实物演示') {
        main.print('数据收集完成，进入实物制作阶段。');
      } else if (p.goal === 'both') {
        main.print('数据收集完成，进入论文写作阶段；论文完成后还要制作实物。');
      } else {
        main.print('数据收集完成，进入论文写作阶段。');
      }
    } else if (p.stage === 2) {
      if (p.goal === '制作一个实物演示') {
        p.productcompleted = true;
        await complete(character, p);
      } else {
        p.papercompleted = true;
        if (p.goal === 'both') {
          p.stage = 3;
          p.progress = 0;
          main.print('论文写作完成，进入实物制作阶段。');
        } else {
          await complete(character, p);
        }
      }
    } else if (p.stage === 3) {
      p.productcompleted = true;
      await complete(character, p);
    }
  }
}

export async function complete(character, p) {
  p.quality = calcQuality(character, p);
  removeItem(character.getResearchprojects(), p);
  character.addResearch(p.name + '（' + p.subject + '，' + p.goal + '）：回报' + formatdiff(p.reward));
  character.setResearchexp(character.getResearchexp() + Math.trunc(p.reward));
  main.print('项目完成，质量 ' + p.quality + '/100，已加入科研列表。');
  await offerSubmissions(character, p);
}

export function calcQuality(character, p) {
  const skill = subjectskill(character, p.subject);
  let q = 15.0
    + Math.min(25.0, p.exp * 0.8)
    + p.difficulty * 5.0
    + Math.min(20.0, character.getResearchexp() / 5.0)
    + skill / 5.0
    - p.workload * 2.0
    - p.totaldays / 10.0;
  q = clamp(q, 0.0, 100.0);
  return Math.trunc(Math.floor(q + 0.5));
}

export function stagename(p) {
  if (p.stage === 0) return '文献调研';
  if (p.stage === 1) return '数据收集';
  if (p.stage === 2) return p.goal === '制作一个实物演示' ? '实物制作' : '论文写作';
  if (p.stage === 3) return '实物制作';
  return '完成';
}

export async function offerSubmissions(character, p) {
  main.print('科研项目已完成。是否投稿科研竞赛/期刊？');
  main.printoptions(['1. 投稿竞赛', '2. 投稿期刊', '3. 竞赛和期刊都投', '0. 不投稿']);
  const choice = await main.input.nextIntRange(0, 3);
  if (choice === 0) return;
  const comp = choice === 1 || choice === 3;
  const journal = choice === 2 || choice === 3;
  if (comp) {
    main.print('请选择科研竞赛：');
    main.printoptions(['1. 丘成桐', '2. ISEF', '3. 两个都参加']);
    const c = await main.input.nextIntRange(1, 3);
    main.print('你选择了科研竞赛投稿。');
    if (c === 1 || c === 3) await startKT(character, p);
    if (c === 2 || c === 3) startISEF(character, p);
  }
  if (journal) await startJournal(character, p);
}

export async function startKT(character, p) {
  const s = new ResearchSubmission(p.name, p.subject, '丘成桐');
  s.quality = p.quality;
  character.getResearchsubmissions().push(s);
  main.print('你报名了丘成桐科研竞赛。是否贿赂初赛评委？(Y/N)');
  const read = await main.input.nextLine();
  if (read === 'Y') {
    s.bribe_prelim = true;
    character.setMoney(character.getMoney() - 25);
    character.setIntegrity(character.getIntegrity() - 20);
    main.print('你贿赂了初赛评委，金钱-25，诚信-20。');
  }
  s.phase = 'KT_PRELIM';
  s.nextdate = mainline.adddays(main.year, main.month, main.day, 30);
  main.print('一个月后公布初赛结果。');
}

export function startISEF(character, p) {
  const s = new ResearchSubmission(p.name, p.subject, 'ISEF');
  s.quality = p.quality;
  character.getResearchsubmissions().push(s);
  main.print('你把材料交给学校，等待学校审核后给予你学校推荐名额。');
  s.phase = 'ISEF_SCHOOL';
  s.nextdate = mainline.adddays(main.year, main.month, main.day, 7);
}

export async function startJournal(character, p) {
  const s = new ResearchSubmission(p.name, p.subject, '期刊');
  s.quality = p.quality;
  character.getResearchsubmissions().push(s);
  await chooseJournal(character, s);
  main.print('投稿后一周内会进行初审。');
  s.phase = 'JOURNAL_DESK';
  s.nextdate = mainline.adddays(main.year, main.month, main.day, 7);
  s.finaldate = s.nextdate;
}

export function journalsFor(subject) {
  const list = [];
  if (subject === '英语' || subject === '文学') {
    list.push(new Journal('Journal of Language and Literature Studies', 2, 1.8));
    list.push(new Journal('Applied Linguistics Review', 1, 3.2));
    list.push(new Journal('English Today', 2, 2.0));
    list.push(new Journal('Literary Studies Quarterly', 3, 1.2));
    list.push(new Journal('Journal of English for Academic Purposes', 1, 2.8));
  } else if (subject === '数学') {
    list.push(new Journal('Journal of Mathematical Analysis and Applications', 1, 2.6));
    list.push(new Journal('Mathematics Letters', 2, 1.9));
    list.push(new Journal('Applied Mathematics and Computation', 1, 4.0));
    list.push(new Journal('Mathematical Methods in the Applied Sciences', 2, 2.4));
    list.push(new Journal('Journal of Number Theory', 2, 1.5));
  } else if (subject === '物理') {
    list.push(new Journal('Physical Review Letters', 1, 8.6));
    list.push(new Journal('Journal of Applied Physics', 2, 3.2));
    list.push(new Journal('Physics Letters A', 2, 2.4));
    list.push(new Journal('European Physical Journal C', 1, 4.4));
    list.push(new Journal('American Journal of Physics', 2, 1.5));
  } else if (subject === '化学') {
    list.push(new Journal('Journal of the American Chemical Society', 1, 15.0));
    list.push(new Journal('Journal of Chemical Education', 2, 2.0));
    list.push(new Journal('Chemical Physics Letters', 2, 2.5));
    list.push(new Journal('Green Chemistry', 1, 9.8));
    list.push(new Journal('Journal of Physical Chemistry A', 2, 2.9));
  } else if (subject === '生物') {
    list.push(new Journal('Nature', 1, 64.8));
    list.push(new Journal('Biology Letters', 1, 3.0));
    list.push(new Journal('Journal of Experimental Biology', 2, 2.8));
    list.push(new Journal('Ecology', 1, 4.5));
    list.push(new Journal('BMC Biology', 2, 4.0));
  } else if (subject === '历史') {
    list.push(new Journal('Journal of Historical Studies', 2, 1.5));
    list.push(new Journal('History Today', 3, 0.8));
    list.push(new Journal('Past & Present', 1, 2.0));
    list.push(new Journal('The American Historical Review', 1, 2.2));
    list.push(new Journal('Journal of Social History', 2, 1.4));
  } else if (subject === '地理') {
    list.push(new Journal('Geographical Research', 2, 2.0));
    list.push(new Journal('Annals of the Association of American Geographers', 1, 3.5));
    list.push(new Journal('Journal of Geographical Sciences', 2, 2.8));
    list.push(new Journal('Environment and Planning A', 1, 4.0));
    list.push(new Journal('Physical Geography', 3, 1.2));
  } else if (subject === '体育') {
    list.push(new Journal('Journal of Sports Sciences', 2, 2.8));
    list.push(new Journal('Medicine & Science in Sports & Exercise', 1, 4.5));
    list.push(new Journal('Sports Medicine', 1, 9.0));
    list.push(new Journal('Journal of Human Kinetics', 3, 1.5));
    list.push(new Journal('International Journal of Sports Science', 2, 2.2));
  } else if (subject === '语文') {
    list.push(new Journal('Chinese Literature: Essays, Articles, Reviews', 2, 1.2));
    list.push(new Journal('Journal of Chinese Literature and Culture', 2, 1.0));
    list.push(new Journal('Modern Chinese Literature and Culture', 1, 1.5));
    list.push(new Journal('文学评论', 2, 1.8));
    list.push(new Journal('中国语文', 2, 1.6));
  } else if (subject === '计算机') {
    list.push(new Journal('IEEE Transactions on Computers', 1, 3.6));
    list.push(new Journal('Journal of Machine Learning Research', 1, 6.0));
    list.push(new Journal('Computer', 2, 2.0));
    list.push(new Journal('ACM Computing Surveys', 1, 16.6));
    list.push(new Journal('Journal of Computer Science', 3, 1.2));
  } else if (subject === '经济') {
    list.push(new Journal('Economics Letters', 2, 2.0));
    list.push(new Journal('American Economic Review', 1, 10.5));
    list.push(new Journal('Journal of Economic Perspectives', 1, 7.0));
    list.push(new Journal('Applied Economics', 3, 1.5));
    list.push(new Journal('Journal of Behavioral Economics', 2, 1.8));
  } else if (subject === 'AP Psychology') {
    list.push(new Journal('Journal of Psychology', 2, 2.5));
    list.push(new Journal('Psychological Science', 1, 6.0));
    list.push(new Journal('Frontiers in Psychology', 2, 3.0));
    list.push(new Journal('Journal of Applied Psychology', 1, 9.0));
    list.push(new Journal('Psychology Today', 4, 0.5));
  } else {
    list.push(new Journal('International Journal of Research', 3, 1.0));
    list.push(new Journal('Journal of Academic Studies', 2, 1.5));
    list.push(new Journal('Science and Society', 2, 2.0));
    list.push(new Journal('Research Letters', 3, 1.2));
    list.push(new Journal('Global Journal of Science', 4, 0.8));
  }
  return list;
}

export async function chooseJournal(character, s) {
  const list = journalsFor(s.subject);
  main.print('选择期刊（JCR分区 / Impact Factor）：');
  const opts = new Array(list.length);
  for (let i = 0; i < list.length; i++) {
    const j = list[i];
    opts[i] = (i + 1) + '. ' + j.name + '（JCR Q' + j.jcr + '，IF ' + fixed(j.impactfactor, 1) + '）';
  }
  main.printoptions(opts);
  const choice = await main.input.nextIntRange(1, list.length);
  const j = list[choice - 1];
  s.journal = j.name;
  s.jcr = j.jcr;
  s.impactfactor = j.impactfactor;
  main.print('你选择了' + j.name + '（JCR Q' + j.jcr + '，IF ' + fixed(j.impactfactor, 1) + '）。');
}

export function deskScore(character, s) {
  return s.quality * 0.8 + 10.0 + character.getLuckiness() * 0.05
    + (s.jcr - 1) * 10.0
    - Math.max(0.0, s.impactfactor - 2.0) * 3.0;
}

export async function journalRejectChoice(character, s) {
  main.print('初审被拒，请选择：');
  main.printoptions(['1. 重投其他期刊', '2. 打磨论文后重投', '3. 再也不投稿']);
  const choice = await main.input.nextIntRange(1, 3);
  if (choice === 3) {
    s.award = 'Desk Reject';
    s.done = true;
    main.print('你决定不再投稿。');
    return;
  }
  if (choice === 2) {
    s.quality = Math.min(100, s.quality + 5);
    main.print('你打磨了论文，质量+5，当前质量' + s.quality + '/100。');
  }
  await chooseJournal(character, s);
  s.phase = 'JOURNAL_DESK';
  s.nextdate = mainline.adddays(main.year, main.month, main.day, 7);
  main.print('一周后进行初审。');
}

export async function checkevents(character) {
  const today = main.year * 10000 + main.month * 100 + main.day;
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
      main.print('初赛结果公布：你进入了半决赛答辩。');
      scheduleKTSemifinal(s, today);
    } else {
      const roll = Math.trunc(random() * 51);
      if (roll === 25) {
        main.print('初赛结果公布：你入围了半决赛答辩。');
        scheduleKTSemifinal(s, today);
      } else {
        main.print('初赛结果公布：你没有入围半决赛。');
        main.print('看着半决赛入围名单，你发现有很多很水的论文居然入选了');
        s.done = true;
      }
    }
  } else if (s.phase === 'KT_SEMI_BRIBE') {
    main.print('半决赛答辩前两天，是否贿赂半决赛评委？(Y/N)');
    const read = await main.input.nextLine();
    if (read === 'Y') {
      s.bribe_semi = true;
      character.setMoney(character.getMoney() - 30);
      character.setIntegrity(character.getIntegrity() - 10);
      main.print('你贿赂了半决赛评委，金钱-30，诚信-10。');
    }
    s.phase = 'KT_SEMI_DEFENSE';
    s.nextdate = s.finaldate;
  } else if (s.phase === 'KT_SEMI_DEFENSE') {
    main.print('你参加了丘成桐半决赛答辩。');
    s.phase = 'KT_FINALIST';
    s.nextdate = mainline.adddays(main.year, main.month, main.day, 15);
    main.print('半个月后公布决赛入围名单。');
  } else if (s.phase === 'KT_FINALIST') {
    let entered = s.bribe_semi;
    if (!entered) entered = Math.trunc(random() * 11) === 5;
    if (entered) {
      main.print('决赛入围名单公布：你进入了决赛答辩。');
      s.finaldate = secondSundayAfter(today);
      s.phase = 'KT_FINAL_BRIBE';
      s.nextdate = s.finaldate - 5;
    } else {
      main.print('决赛入围名单公布：你没有进入决赛答辩。');
      s.done = true;
    }
  } else if (s.phase === 'KT_FINAL_BRIBE') {
    main.print('决赛答辩前五天，是否贿赂决赛评委？(Y/N)');
    const read = await main.input.nextLine();
    if (read === 'Y') {
      s.bribe_final = true;
      character.setMoney(character.getMoney() - 30);
      character.setIntegrity(character.getIntegrity() - 10);
      main.print('你贿赂了决赛评委，金钱-30，诚信-10。');
    }
    s.phase = 'KT_FINAL_DEFENSE';
    s.nextdate = s.finaldate;
  } else if (s.phase === 'KT_FINAL_DEFENSE') {
    main.print('你参加了丘成桐决赛答辩。');
    s.phase = 'KT_RESULT';
    s.nextdate = mainline.adddays(main.year, main.month, main.day, 1);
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
    main.print('丘成桐决赛结果：' + award + '。');
    character.getResearchlist().push(s.projectname + '（丘成桐）：' + award);
  }
}

export function scheduleKTSemifinal(s, today) {
  s.finaldate = nextSunday(today);
  s.phase = 'KT_SEMI_BRIBE';
  s.nextdate = s.finaldate - 2;
  main.print('半决赛答辩安排在下个周日（' + mainline.datemonth(s.finaldate) + '月' + mainline.dateday(s.finaldate) + '日）。');
}

export async function processISEF(character, s, today) {
  if (s.phase === 'ISEF_SCHOOL') {
    main.print('你没有获得学校的推荐名额，只能自荐。你发现学校把推荐名额都给了校领导的儿子们');
    main.print('是否贿赂 ISEF 初赛评委？(Y/N)');
    const read = await main.input.nextLine();
    if (read === 'Y') {
      s.bribe_prelim = true;
      character.setMoney(character.getMoney() - 15);
      character.setIntegrity(character.getIntegrity() - 10);
      main.print('你贿赂了初赛评委，金钱-15，诚信-10。');
    }
    s.phase = 'ISEF_PRELIM';
    s.nextdate = mainline.adddays(main.year, main.month, main.day, 30);
  } else if (s.phase === 'ISEF_PRELIM') {
    let entered = s.bribe_prelim;
    if (!entered) entered = (Math.trunc(random() * 20) + 1) === 18;
    if (entered) {
      main.print('ISEF 初赛结果：你进入了决赛。');
      s.finaldate = mainline.adddays(main.year, main.month, main.day, 45);
      s.phase = 'ISEF_FINAL_BRIBE';
      s.nextdate = s.finaldate - 1;
    } else {
      main.print('ISEF 初赛结果：你没有进入决赛。');
      s.done = true;
    }
  } else if (s.phase === 'ISEF_FINAL_BRIBE') {
    main.print('ISEF 决赛前一天，是否贿赂决赛评委？(Y/N)');
    const read = await main.input.nextLine();
    if (read !== 'Y') {
      main.print('你没有贿赂决赛评委，最终没有获奖。');
      s.done = true;
      return;
    }
    s.bribe_final = true;
    const roll = Math.trunc(random() * 3) + 1;
    if (roll === 2) {
      main.print('这位评委为人正直，拒绝了你的贿赂，你的ISEF道路到此为止了');
      const report = Math.trunc(random() * 11);
      if (report === 10) {
        character.setcheatcaught(true);
        main.print('你的作弊行为被举报了。');
      }
      s.done = true;
      return;
    }
    character.setMoney(character.getMoney() - 50);
    character.setIntegrity(character.getIntegrity() - 10);
    main.print('你贿赂了决赛评委，金钱-50，诚信-10。');
    s.phase = 'ISEF_FINAL';
    s.nextdate = s.finaldate;
  } else if (s.phase === 'ISEF_FINAL') {
    main.print('你参加了 ISEF 决赛。');
    s.phase = 'ISEF_RESULT';
    s.nextdate = mainline.adddays(main.year, main.month, main.day, 1);
  } else if (s.phase === 'ISEF_RESULT') {
    s.award = '一等奖';
    s.done = true;
    main.print('ISEF 决赛结果：一等奖。');
    character.getResearchlist().push(s.projectname + '（ISEF）：一等奖');
  }
}

export async function processJournal(character, s) {
  if (s.phase === 'JOURNAL_DESK') {
    const desk = deskScore(character, s);
    if (desk < 50.0) {
      main.print('初审结果：Desk Reject。');
      await journalRejectChoice(character, s);
    } else {
      main.print('初审结果：Under Review。');
      s.phase = 'JOURNAL_REVIEW';
      s.nextdate = mainline.adddays(main.year, main.month, main.day, 30);
      main.print('一个月后公布同行评审结果。');
    }
  } else if (s.phase === 'JOURNAL_REVIEW') {
    const roll = Math.trunc(random() * 3);
    if (roll === 2) {
      main.print('你遇到了AI审稿，审稿人给你提了一大堆莫名其妙的意见，最后被Reject了');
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
    main.print('同行评审结果：' + result + '。');
    character.getResearchlist().push(s.projectname + '（期刊：' + s.journal + '）：' + result);
  }
}

export function nextSunday(date) {
  const y = mainline.dateyear(date);
  const m = mainline.datemonth(date);
  const d = mainline.dateday(date);
  const w = mainline.weekday(y, m, d);
  let add = (6 - w + 7) % 7;
  if (add === 0) add = 7;
  return mainline.adddays(y, m, d, add);
}

export function secondSundayAfter(date) {
  const first = nextSunday(date);
  return mainline.adddays(mainline.dateyear(first), mainline.datemonth(first), mainline.dateday(first), 7);
}

export function literatureinc(character, p) {
  const base = 10.0 / (p.totaldays * 0.15);
  const skill = subjectskill(character, p.subject);
  let mod = 0.5 + character.getLuckiness() / 200.0 + skill / 200.0 - p.difficulty / 20.0;
  mod = clamp(mod, 0.2, 2.0);
  return base * mod;
}

export function datainc(character, p) {
  const base = 10.0 / (p.totaldays * 0.60);
  const skill = subjectskill(character, p.subject);
  let mod = 0.5 + character.getLuckiness() / 200.0 + skill / 200.0 - p.workload / 20.0;
  mod = clamp(mod, 0.2, 2.0);
  return base * mod;
}

export function analysisinc(character, p) {
  const base = 10.0 / (p.totaldays * 0.15);
  const math = subjectskill(character, '数学');
  const english = subjectskill(character, '英语');
  let mod = 0.5 + math / 200.0 + english / 200.0 + character.getLuckiness() / 400.0;
  mod = clamp(mod, 0.2, 2.0);
  return base * mod;
}

export function clamp(v, min, max) {
  if (v < min) return min;
  if (v > max) return max;
  return v;
}

export function subjectskill(character, subject) {
  if (subject === '文学') return Math.max(subjectskill(character, '英语'), subjectskill(character, '语文'));
  for (let i = 0; i < character.getSubjectexpSize(); i++) {
    if (character.getSubjectname(i) === subject) return character.getSubjectexp(i);
  }
  return 25.0;
}

export function researchsubject(subject) {
  if (subject === null) return '';
  if (subject === '英语' || subject === '语文' || subject === '文学') return '文学';
  return subject;
}

export function topicsfor(subject) {
  const list = [];
  for (let i = 0; i < researchtopics.length; i++) {
    if (researchsubject(researchtopics[i].subject) === researchsubject(subject)) list.push(researchtopics[i]);
  }
  return list;
}

export function incooldown(character, subject, today) {
  for (let i = 0; i < character.getResearchcooldowns().length; i++) {
    const c = character.getResearchcooldowns()[i];
    if (c.subject === subject && today < c.date) return true;
  }
  return false;
}

export function ispaperonly(subject) {
  subject = mainline.aliassubject(subject);
  return subject === '英语' || subject === '经济' || subject === '历史'
    || subject === '地理' || subject === '生物'
    || subject === 'AP Microeconomics' || subject === 'AP Macroeconomics';
}

export function formatdiff(d) {
  if (d === Math.floor(d)) return String(Math.trunc(d));
  return jdouble(d);
}

function removeItem(list, item) {
  const idx = list.indexOf(item);
  if (idx >= 0) list.splice(idx, 1);
}
