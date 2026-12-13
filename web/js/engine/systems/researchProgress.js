/* ResearchProgress：每日推进、选题和质量。 */

import { session } from '../session.js';
import { print, printoptions, getInput } from '../io.js';
import { shuffle } from '../rng.js';
import { fixed } from '../util.js';
import { ResearchCooldown, ResearchProject } from '../entities.js';
import { adddays } from '../calendarMath.js';
import { formatdiff, ispaperonly, researchsubject, topicsfor } from './researchCatalog.js';
import { offerSubmissions } from './researchSubmissionPipeline.js';
import { spendEnergy } from './academicsSystem.js';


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
  const today = session.year * 10000 + session.month * 100 + session.day;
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
  print('你的' + subject + '熟练度已经达到70，是否要做' + subject + '方向的科研？(Y/N)');
  const read = await getInput().nextLine();
  if (read !== 'Y') {
    print('是否以后不考虑这一学科的科研？(Y/N)');
    const read2 = await getInput().nextLine();
    if (read2 === 'Y') {
      character.getResearchexcluded().push(subject);
      print('以后不再询问' + subject + '方向的科研。');
    } else {
      character.getResearchcooldowns().push(new ResearchCooldown(subject, adddays(session.year, session.month, session.day, 30)));
      print('30天后如果熟练度仍然达标，会再次询问。');
    }
    return;
  }

  const topics = topicsfor(subject);
  if (topics.length === 0) {
    print('这个学科暂时没有可用的研究主题，本次取消。');
    return;
  }

  print('请选择研究主题（输入序号）：');
  const topicopts = new Array(topics.length);
  for (let i = 0; i < topics.length; i++) {
    const t = topics[i];
    topicopts[i] = (i + 1) + '. ' + t.name + '（难度' + formatdiff(t.difficulty) + '，耗时' + t.days + '天，回报' + formatdiff(t.reward) + '，工作量' + formatdiff(t.workload) + '）';
  }
  printoptions(topicopts);
  const choice = await getInput().nextIntRange(1, topics.length);
  const t = topics[choice - 1];

  let goal;
  if (ispaperonly(subject)) {
    print('这个学科只能选择研究目标：完成一份项目论文');
    goal = '完成一份项目论文';
  } else {
    print('请选择研究目标（输入序号）：');
    printoptions(['1. 完成一份项目论文', '2. 制作一个实物演示', '3. both']);
    const g = await getInput().nextIntRange(1, 3);
    if (g === 1) goal = '完成一份项目论文';
    else if (g === 2) goal = '制作一个实物演示';
    else goal = 'both';
  }

  print('请给你的科研项目命名：');
  const name = await getInput().nextLine();
  const p = new ResearchProject(subject, t.name, t.difficulty, t.days, t.reward, t.workload, goal, name);
  character.getResearchprojects().push(p);
  character.getResearchstarted().push(subject);
  print('你已选择研究主题' + t.name + '和研究目标' + goal + '，现在开始研究。');
}

export async function dailyproject(character, p) {
  print('科研项目：' + p.name + '（' + p.subject + '，' + stagename(p) + '，进度' + fixed(p.progress, 2) + '/10）');
  if (p.stage === 1 && !p.literaturecompleted) {
    print('文献调研尚未完成，不能进行数据收集。');
    return;
  }
  if (p.stage === 2 && !p.datacompleted) {
    print('数据收集尚未完成，不能进行后续环节。');
    return;
  }
  if (p.stage === 3 && !p.papercompleted) {
    print('论文尚未完成，不能开始实物制作。');
    return;
  }
  print('今天是否推进研究？(Y/N)');
  const read = await getInput().nextLine();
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

  spendEnergy(character, cost);
  p.exp++;
  character.setResearchexp(character.getResearchexp() + 1);
  if (p.stage === 1) {
    p.datadays++;
    if (p.datadays % 3 === 0) {
      character.setMoney(character.getMoney() - 1);
      print('数据收集消耗了1点金钱。');
    }
  }
  p.progress += inc;
  if (p.progress >= 10) p.progress = 10;
  print(stagename(p) + '进度+' + fixed(inc, 2) + '，当前' + fixed(p.progress, 2) + '/10，精力-' + cost);

  if (p.progress >= 10) {
    if (p.stage === 0) {
      p.literaturecompleted = true;
      p.stage = 1;
      p.progress = 0;
      print('文献调研完成，进入数据收集阶段。');
    } else if (p.stage === 1) {
      p.datacompleted = true;
      p.stage = 2;
      p.progress = 0;
      if (p.goal === '制作一个实物演示') {
        print('数据收集完成，进入实物制作阶段。');
      } else if (p.goal === 'both') {
        print('数据收集完成，进入论文写作阶段；论文完成后还要制作实物。');
      } else {
        print('数据收集完成，进入论文写作阶段。');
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
          print('论文写作完成，进入实物制作阶段。');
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
  print('项目完成，质量 ' + p.quality + '/100，已加入科研列表。');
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


export function incooldown(character, subject, today) {
  for (let i = 0; i < character.getResearchcooldowns().length; i++) {
    const c = character.getResearchcooldowns()[i];
    if (c.subject === subject && today < c.date) return true;
  }
  return false;
}

function removeItem(list, item) {
  const idx = list.indexOf(item);
  if (idx >= 0) list.splice(idx, 1);
}
