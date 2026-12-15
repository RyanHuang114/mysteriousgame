/* Plain state entities ported 1:1 from the Java classes. */

import { random } from './rng.js';
import {
  RELATION_STAGES,
  NAME_POOL,
  pickWeightedGender,
  pickTags,
} from './systems/socialCatalog.js';

export class Contest {
  constructor(name = '', subject = '', difficulty = 0.0, month = 0, team = false, condition = '', conditionparam = '') {
    this.name = name;
    this.subject = subject;
    this.difficulty = difficulty;
    this.month = month;
    this.team = team;
    this.condition = condition;
    this.conditionparam = conditionparam;

    this.year = 0;
    this.examdate = 0;
    this.regdate = 0;
    this.resultdate = 0;
    this.state = 'scheduled';
    this.award = '';
    this.cheatbought = false;
  }
  copy() {
    return new Contest(this.name, this.subject, this.difficulty, this.month, this.team, this.condition, this.conditionparam);
  }
}

export class College {
  constructor(name = '', schooldifficulty = 0.0) {
    this.name_ = name;
    this.schooldifficulty_ = schooldifficulty;
    this.essayquality_ = 0.0;
    this.round_ = 'RD';
    this.result_ = 'pending';
    this.resultday_ = 0;
  }
  getName() {
    return this.name_;
  }
  getSchooldifficulty() {
    return this.schooldifficulty_;
  }
  getEssayquality() {
    return this.essayquality_;
  }
  setEssayquality(v) {
    this.essayquality_ = v;
  }
  getRound() {
    return this.round_;
  }
  setRound(v) {
    this.round_ = v;
  }
  getResult() {
    return this.result_;
  }
  setResult(v) {
    this.result_ = v;
  }
  getResultday() {
    return this.resultday_;
  }
  setResultday(v) {
    this.resultday_ = v;
  }
}

export const MAX_FAVORABILITY = 70;

export class Classmate {
  constructor(name = '', gender = '') {
    this.name_ = name;
    this.gender_ = gender;
    this.favorability_ = 5;
    this.relation_ = RELATION_STAGES[0];
    this.tags_ = [];
    this.lastInteractDay_ = 0;
  }
  getName() {
    return this.name_;
  }
  getGender() {
    return this.gender_;
  }
  setGender(v) {
    this.gender_ = v;
  }
  getFavorability() {
    return this.favorability_;
  }
  setFavorability(v) {
    if (v > MAX_FAVORABILITY) v = MAX_FAVORABILITY;
    if (v < 0) v = 0;
    this.favorability_ = v;
  }
  getRelation() {
    return this.relation_ || RELATION_STAGES[0];
  }
  setRelation(v) {
    this.relation_ = v;
  }
  getTags() {
    return this.tags_ || [];
  }
  setTags(v) {
    this.tags_ = Array.isArray(v) ? v.slice() : [];
  }
  getLastInteractDay() {
    return this.lastInteractDay_ || 0;
  }
  setLastInteractDay(v) {
    this.lastInteractDay_ = v || 0;
  }
}

export function makeClassmates(shuffleFn) {
  const pool = NAME_POOL.length
    ? NAME_POOL.map((e) => ({ name: e.name, gender: e.gender, tags: e.tags }))
    : [
      { name: '求子春' }, { name: '蒋睿' }, { name: '真菌' }, { name: '张亿元' },
      { name: '王超' }, { name: '埃斯皮' }, { name: '刘恬蔼' }, { name: '千里眼' },
    ];
  shuffleFn(pool);
  const list = [];
  const count = Math.min(8, pool.length);
  for (let i = 0; i < count; i++) {
    const entry = pool[i];
    const gender = entry.gender || pickWeightedGender();
    const cm = new Classmate(entry.name, gender);
    cm.setTags(pickTags(entry.tags, entry.tags && entry.tags.length > 1 ? entry.tags.length : 1 + (random() < 0.3 ? 1 : 0)));
    cm.setRelation(RELATION_STAGES[0]);
    list.push(cm);
  }
  return list;
}

export class ResearchProject {
  constructor(subject = '', topicname = '', difficulty = 0.0, totaldays = 0, reward = 0.0, workload = 0.0, goal = '', name = '') {
    this.subject = subject;
    this.topicname = topicname;
    this.difficulty = difficulty;
    this.totaldays = totaldays;
    this.reward = reward;
    this.workload = workload;
    this.goal = goal;
    this.name = name;
    this.stage = 0;
    this.progress = 0.0;
    this.literaturecompleted = false;
    this.datacompleted = false;
    this.papercompleted = false;
    this.productcompleted = false;
    this.exp = 0;
    this.datadays = 0;
    this.quality = 0;
  }
}

export class ResearchSubmission {
  constructor(projectname = '', subject = '', type = '') {
    this.projectname = projectname;
    this.subject = subject;
    this.type = type;
    this.phase = '';
    this.nextdate = 0;
    this.finaldate = 0;
    this.bribe_prelim = false;
    this.bribe_semi = false;
    this.bribe_final = false;
    this.journal = '';
    this.jcr = 0;
    this.impactfactor = 0.0;
    this.award = '';
    this.quality = 0;
    this.done = false;
  }
}

export class ResearchCooldown {
  constructor(subject = '', date = 0) {
    this.subject = subject;
    this.date = date;
  }
}

export class ResearchTopic {
  constructor(subject = '', name = '', difficulty = 0.0, days = 0, reward = 0.0, workload = 0.0) {
    this.subject = subject;
    this.name = name;
    this.difficulty = difficulty;
    this.days = days;
    this.reward = reward;
    this.workload = workload;
  }
}

export class Question {
  constructor(subject = '', question = '', answer = '') {
    this.subject = subject;
    this.question = question;
    this.answer = answer;
  }
}

export class Journal {
  constructor(name = '', jcr = 0, impactfactor = 0.0) {
    this.name = name;
    this.jcr = jcr;
    this.impactfactor = impactfactor;
  }
}

/* School activity definitions/state (lists are empty in the original game). */
export class SchoolActivity {
  constructor(name = '', signdate = 0, activitydate = 0, signupdesc = '', prep = null, choicegroups = null, choiceoptions = null, effect = null) {
    this.name = name;
    this.signdate = signdate;
    this.activitydate = activitydate;
    this.signupdesc = signupdesc;
    this.prep = prep;
    this.choicegroups = choicegroups;
    this.choiceoptions = choiceoptions;
    this.effect = effect;
  }
}

export class SchoolActivityState {
  constructor() {
    this.name = '';
    this.signdate = 0;
    this.activitydate = 0;
    this.prepindex = 0;
  }
}

/* Conflict definitions (list is empty in the original game). */
export class Conflict {
  constructor(condition = null, content = '', options = null, effect = null) {
    this.condition = condition;
    this.content = content;
    this.options = options;
    this.effect = effect;
  }
}
