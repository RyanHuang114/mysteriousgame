/* Player state, ported 1:1 from player.java. */

import { random, shuffle } from './rng.js';
import * as mainline from './mainline.js';
import { Classmate, College, Contest, ResearchCooldown, ResearchProject, ResearchSubmission, makeClassmates } from './entities.js';
import { VitalState } from './domain/vitalState.js';
import { AcademicsState } from './domain/academicsState.js';
import { AdmissionsState } from './domain/admissionsState.js';
import { ResearchState } from './domain/researchState.js';
import { IntegrityState } from './domain/integrityState.js';

const domainViews = new WeakMap();

function viewSlot(owner) {
  let slot = domainViews.get(owner);
  if (!slot) {
    slot = {};
    domainViews.set(owner, slot);
  }
  return slot;
}

export class player {
  constructor(name = '') {
    this.applylist = [];
    this.subjectlist = [];
    this.energy = 0;
    this.name_ = name;
    this.live = 0;
    this.live_max = 0;
    this.mood = 0;
    this.mood_max = 0;
    this.GPA = 0.0;
    this.nationality = '';
    this.student_status = 0;
    this.subjectexp = [];
    this.dailygain = [];
    this.subjectexpname = [];
    this.researchexp = 0;
    this.socialexp = 0;
    this.teachercred = 0;
    this.money = 0;
    this.integrity = 0;
    this.cheatcount = 0;
    this.cheatbanned = false;
    this.cheatcaught = false;
    this.satcheatpurchased = false;
    this.satcheatday = 0;
    this.toeflcheatpurchased = false;
    this.toeflcheatday = 0;
    this.achievementlist = null;
    this.lotterywon = false;
    this.luckiness = 0;
    this.liveisdebuff = false;
    this.livedebuff_time = 0;
    this.moodisdebuff = false;
    this.mooddebuff_time = 0;
    this.pecount = 0;
    this.toeflbanned = false;
    this.toeflexam = 0;
    this.toeflscoreday = 0;
    this.satbanned = false;
    this.satexam = 0;
    this.satscoreday = 0;
    this.toeflscorevalue = 0.0;
    this.satscorevalue = 0;
    this.semestergpasum = [0, 0, 0, 0, 0, 0];
    this.semestergpacount = [0, 0, 0, 0, 0, 0];
    this.lastsemestergpa = 0.0;
    this.lastexamgpa = 0.0;
    this.gradecoursestart = 0;
    this.apregistered = null;
    this.apscores = null;
    this.apdone = false;
    this.seriousweek = false;
    this.seriousweekend = 0;
    this.contestlist = [];
    this.researchlist = [];
    this.clublist = [];
    this.otherlist = [];
    this.contests = null;
    this.classmates = null;
    this.activitystates = null;
    this.researchprojects = null;
    this.researchsubmissions = null;
    this.pendingresearch = null;
    this.researchexcluded = null;
    this.researchstarted = null;
    this.researchcooldowns = null;
    this.applied = false;
    this.major = '';
    this.majordifficulty = 0;
    this.colleges = [];
    this.edresultday = 0;
    this.rdphase = false;
    this.applydone = false;
    this.suddendeath = false;
    this.socialDayKey = 0;
    this.socialActionsToday = 0;
    this.gossipCount = 0;

    this.initRandomStats();
  }

  /* The original player(String) constructor's random initialisation. */
  initRandomStats() {
    let ran = Math.trunc(random() * 3);
    if (ran === 0) {
      this.mood = 110;
      this.mood_max = 110;
    } else if (ran === 1) {
      this.mood = 100;
      this.mood_max = 100;
    } else {
      this.mood = 130;
      this.mood_max = 130;
    }
    ran = Math.trunc(random() * 3);
    if (ran === 0) {
      this.live = 110;
      this.live_max = 110;
    } else if (ran === 1) {
      this.live = 100;
      this.live_max = 100;
    } else {
      this.live = 130;
      this.live_max = 130;
    }
    ran = Math.trunc(random() * 3);
    if (ran === 0) {
      this.nationality = 'Green Card';
      this.money = 220;
    } else if (ran === 1) {
      this.nationality = 'Chinese';
      this.money = 200;
    } else {
      this.nationality = 'American';
      this.money = 250;
    }
    this.luckiness = Math.trunc(random() * 101);
    this.GPA = 0.0;
    this.student_status = 100;

    for (let i = 0; i < 12; i++) {
      this.subjectexp.push(25.0);
      this.dailygain.push(0.0);
    }
    this.researchexp = 25;
    this.socialexp = 25;
    this.teachercred = 25;
    this.integrity = 100;
    this.cheatcount = 0;
    this.cheatbanned = false;
    this.cheatcaught = false;
    this.satcheatpurchased = false;
    this.satcheatday = 0;
    this.toeflcheatpurchased = false;
    this.toeflcheatday = 0;
    this.lotterywon = false;
    this.liveisdebuff = false;
    this.livedebuff_time = 0;
    this.moodisdebuff = false;
    this.mooddebuff_time = 0;
    this.suddendeath = false;
    this.energy = 10;
    this.pecount = 0;
    this.toeflbanned = false;
    this.toeflexam = 0;
    this.toeflscoreday = 0;
    this.satbanned = false;
    this.satexam = 0;
    this.satscoreday = 0;
    this.toeflscorevalue = 0.0;
    this.satscorevalue = 0;
    this.applied = false;
    this.major = '';
    this.majordifficulty = 0;
    this.edresultday = 0;
    this.rdphase = false;
    this.applydone = false;
    this.lastsemestergpa = 0.0;
    this.lastexamgpa = 0.0;
    this.gradecoursestart = 0;
    this.apdone = false;
  }

  getName() {
    return this.name_;
  }
  getApplylist() {
    return this.applylist;
  }
  getApplylistAt(idx) {
    return this.applylist[idx];
  }
  addApplylist(s) {
    this.applylist.push(s);
  }
  getsubjects() {
    return this.subjectlist;
  }
  getsubjectsAt(idx) {
    return this.subjectlist[idx];
  }
  addsubject(s) {
    this.subjectlist.push(s);
  }
  getEnergy() {
    return this.energy;
  }
  setEnergy(v) {
    this.energy = v;
  }
  getLive() {
    return this.live;
  }
  setLive(v) {
    if (v > this.live_max) v = this.live_max;
    this.live = v;
  }
  getLive_max() {
    return this.live_max;
  }
  setLive_max(v) {
    this.live_max = v;
  }
  getMood() {
    return this.mood;
  }
  setMood(v) {
    if (v > this.mood_max) v = this.mood_max;
    this.mood = v;
  }
  getMood_max() {
    return this.mood_max;
  }
  setMood_max(v) {
    this.mood_max = v;
  }
  getGPA() {
    return this.GPA;
  }
  setGPA(v) {
    this.GPA = v;
  }
  getNationality() {
    return this.nationality;
  }
  setNationality(v) {
    this.nationality = v;
  }
  getStudent_status() {
    return this.student_status;
  }
  setStudent_status(v) {
    this.student_status = v;
  }
  getSubjectexp(idx) {
    return this.subjectexp[idx];
  }
  setSubjectexp(idx, value) {
    this.subjectexp[idx] = value;
  }
  addsubjectexp(value) {
    this.subjectexp.push(value);
    this.dailygain.push(0.0);
  }
  getDailygain(idx) {
    return this.dailygain[idx];
  }
  setDailygain(idx, value) {
    this.dailygain[idx] = value;
  }
  resetDailygain() {
    for (let i = 0; i < this.dailygain.length; i++) this.dailygain[i] = 0.0;
  }
  getextrasubject(course) {
    for (let i = 0; i < this.subjectexpname.length; i++) {
      if (this.subjectexpname[i] === course) return 12 + i;
    }
    this.subjectexpname.push(course);
    this.subjectexp.push(25.0);
    this.dailygain.push(0.0);
    return this.subjectexp.length - 1;
  }
  getSubjectexpSize() {
    return this.subjectexp.length;
  }
  /* Java-plural spelling kept for 1:1 call sites. */
  getSubjectexpSizes() {
    return this.subjectexp.length;
  }
  getResearchexp() {
    return this.researchexp;
  }
  setResearchexp(v) {
    this.researchexp = v;
  }
  getSocialexp() {
    return this.socialexp;
  }
  setSocialexp(v) {
    this.socialexp = v;
  }
  getTeachercred() {
    return this.teachercred;
  }
  setTeachercred(v) {
    this.teachercred = v;
  }
  getMoney() {
    return this.money;
  }
  setMoney(v) {
    this.money = v;
  }
  getIntegrity() {
    return this.integrity;
  }
  setIntegrity(v) {
    this.integrity = v;
  }
  getCheatcount() {
    return this.cheatcount;
  }
  setCheatcount(v) {
    this.cheatcount = v;
  }
  ischeatbanned() {
    return this.cheatbanned;
  }
  setcheatbanned(v) {
    this.cheatbanned = v;
  }
  ischeatcaught() {
    return this.cheatcaught;
  }
  setcheatcaught(v) {
    this.cheatcaught = v;
  }
  issatcheatpurchased() {
    return this.satcheatpurchased;
  }
  setsatcheatpurchased(v) {
    this.satcheatpurchased = v;
  }
  getsatcheatday() {
    return this.satcheatday;
  }
  setsatcheatday(v) {
    this.satcheatday = v;
  }
  istoeflcheatpurchased() {
    return this.toeflcheatpurchased;
  }
  settoeflcheatpurchased(v) {
    this.toeflcheatpurchased = v;
  }
  gettoeflcheatday() {
    return this.toeflcheatday;
  }
  settoeflcheatday(v) {
    this.toeflcheatday = v;
  }
  getAchievementlist() {
    if (this.achievementlist === null) this.achievementlist = [];
    return this.achievementlist;
  }
  addAchievement(s) {
    this.getAchievementlist().push(s);
  }
  islotterywon() {
    return this.lotterywon;
  }
  setlotterywon(v) {
    this.lotterywon = v;
  }
  getLuckiness() {
    return this.luckiness;
  }
  islivedebuff() {
    return this.liveisdebuff;
  }
  getLivedebuff_time() {
    return this.livedebuff_time;
  }
  setLivedebuff_time(v) {
    this.livedebuff_time = v;
  }
  add_livedebufftime() {
    this.livedebuff_time++;
  }
  ismooddebuff() {
    return this.moodisdebuff;
  }
  getMooddebuff_time() {
    return this.mooddebuff_time;
  }
  setMooddebuff_time(v) {
    this.mooddebuff_time = v;
  }
  add_mooddebufftime() {
    this.mooddebuff_time++;
  }
  updateDebuffTimers() {
    this.livedebuff_time = this.nextDebuffTime(this.live, this.livedebuff_time);
    this.mooddebuff_time = this.nextDebuffTime(this.mood, this.mooddebuff_time);
    this.liveisdebuff = this.live < 75;
    this.moodisdebuff = this.mood < 75;
  }
  nextDebuffTime(value, time) {
    if (value < 50) return time + 2;
    if (value < 75) return time + 1;
    if (value > 75) return Math.max(0, time - 1);
    return time;
  }
  getPecount() {
    return this.pecount;
  }
  setPecount(v) {
    this.pecount = v;
  }
  istoeflbanned() {
    return this.toeflbanned;
  }
  settoeflbanned(v) {
    this.toeflbanned = v;
  }
  gettoeflexam() {
    return this.toeflexam;
  }
  settoeflexam(v) {
    this.toeflexam = v;
  }
  gettoeflscoreday() {
    return this.toeflscoreday;
  }
  settoeflscoreday(v) {
    this.toeflscoreday = v;
  }
  issatbanned() {
    return this.satbanned;
  }
  setsatbanned(v) {
    this.satbanned = v;
  }
  getsatexam() {
    return this.satexam;
  }
  setsatexam(v) {
    this.satexam = v;
  }
  getsatscoreday() {
    return this.satscoreday;
  }
  setsatscoreday(v) {
    this.satscoreday = v;
  }
  gettoeflscorevalue() {
    return this.toeflscorevalue;
  }
  settoeflscorevalue(v) {
    this.toeflscorevalue = v;
  }
  getsatscorevalue() {
    return this.satscorevalue;
  }
  setsatscorevalue(v) {
    this.satscorevalue = v;
  }
  setSemesterGPA(grade, semester, gpa) {
    const idx = (grade - 10) * 2 + (semester - 1);
    if (idx >= 0 && idx < this.semestergpasum.length) {
      this.semestergpasum[idx] = gpa;
      this.semestergpacount[idx] = 1;
    }
  }
  addSemesterGPA(grade, semester, gpa) {
    const idx = (grade - 10) * 2 + (semester - 1);
    if (idx >= 0 && idx < this.semestergpasum.length) {
      this.semestergpasum[idx] += gpa;
      this.semestergpacount[idx]++;
    }
  }
  getSemesterGPA(grade, semester) {
    const idx = (grade - 10) * 2 + (semester - 1);
    if (idx >= 0 && idx < this.semestergpasum.length && this.semestergpacount[idx] > 0) {
      return this.semestergpasum[idx] / this.semestergpacount[idx];
    }
    return 0.0;
  }
  getGradeGPA(grade) {
    return (this.getSemesterGPA(grade, 1) + this.getSemesterGPA(grade, 2)) / 2.0;
  }
  getTotalGPA() {
    return this.getGradeGPA(10) * 0.4 + this.getGradeGPA(11) * 0.6;
  }
  getLastsemestergpa() {
    if (this.lastsemestergpa !== 0.0) return this.lastsemestergpa;
    if (this.lastexamgpa !== 0.0) return this.lastexamgpa;
    return this.GPA;
  }
  setLastsemestergpa(v) {
    this.lastsemestergpa = v;
  }
  getLastexamgpa() {
    return this.lastexamgpa;
  }
  setLastexamgpa(v) {
    this.lastexamgpa = v;
  }
  getGradecoursestart() {
    return this.gradecoursestart;
  }
  setGradecoursestart(v) {
    this.gradecoursestart = v;
  }
  getApregistered() {
    if (this.apregistered === null) this.apregistered = [];
    return this.apregistered;
  }
  getApscores() {
    if (this.apscores === null) this.apscores = [];
    return this.apscores;
  }
  isapdone() {
    return this.apdone;
  }
  setapdone(v) {
    this.apdone = v;
  }
  isSeriousweek() {
    return this.seriousweek;
  }
  setSeriousweek(v) {
    this.seriousweek = v;
  }
  getSeriousweekend() {
    return this.seriousweekend;
  }
  setSeriousweekend(v) {
    this.seriousweekend = v;
  }
  getContestlist() {
    return this.contestlist;
  }
  addContest(s) {
    this.contestlist.push(s);
  }
  getContests() {
    if (this.contests === null) this.contests = mainline.makeContestSchedule();
    return this.contests;
  }
  getClassmates() {
    if (this.classmates === null) this.classmates = makeClassmates(shuffle);
    // Lazy-normalize legacy saves (empty relation / missing tags)
    for (let i = 0; i < this.classmates.length; i++) {
      const cm = this.classmates[i];
      if (!cm) continue;
      if (!cm.relation_ || cm.relation_ === '') cm.relation_ = '陌生';
      if (!Array.isArray(cm.tags_)) cm.tags_ = [];
      if (typeof cm.lastInteractDay_ !== 'number') cm.lastInteractDay_ = 0;
    }
    return this.classmates;
  }
  getActivitystates() {
    if (this.activitystates === null) this.activitystates = [];
    return this.activitystates;
  }
  getResearchprojects() {
    if (this.researchprojects === null) this.researchprojects = [];
    return this.researchprojects;
  }
  getResearchsubmissions() {
    if (this.researchsubmissions === null) this.researchsubmissions = [];
    return this.researchsubmissions;
  }
  getPendingresearch() {
    if (this.pendingresearch === null) this.pendingresearch = [];
    return this.pendingresearch;
  }
  getResearchexcluded() {
    if (this.researchexcluded === null) this.researchexcluded = [];
    return this.researchexcluded;
  }
  getResearchstarted() {
    if (this.researchstarted === null) this.researchstarted = [];
    return this.researchstarted;
  }
  getResearchcooldowns() {
    if (this.researchcooldowns === null) this.researchcooldowns = [];
    return this.researchcooldowns;
  }
  getResearchlist() {
    return this.researchlist;
  }
  addResearch(s) {
    this.researchlist.push(s);
  }
  getClublist() {
    return this.clublist;
  }
  addClub(s) {
    this.clublist.push(s);
  }
  getOtherlist() {
    return this.otherlist;
  }
  addOther(s) {
    this.otherlist.push(s);
  }
  getSubjectname(idx) {
    const fixedNames = ['英语', '数学', '物理', '化学', '生物', '历史', '地理', '政治', '体育', '语文', '计算机', '经济'];
    if (idx >= 0 && idx < 12) return fixedNames[idx];
    const e = idx - 12;
    if (e >= 0 && e < this.subjectexpname.length) return this.subjectexpname[e];
    return '其他';
  }
  normalizeSubjects() {
    if (this.subjectexp === null) this.subjectexp = [];
    if (this.dailygain === null) this.dailygain = [];
    if (this.subjectexpname === null) this.subjectexpname = [];
    while (this.subjectexp.length < 10) this.subjectexp.push(25.0);
    while (this.dailygain.length < this.subjectexp.length) this.dailygain.push(0.0);
    if (this.subjectexp.length === 12 + this.subjectexpname.length) return;

    const oldexp = this.subjectexp.slice();
    const olddaily = this.dailygain.slice();
    const oldnames = this.subjectexpname.slice();

    const newexp = [];
    const newdaily = [];
    for (let i = 0; i < 10; i++) {
      newexp.push(oldexp[i]);
      newdaily.push(i < olddaily.length ? olddaily[i] : 0.0);
    }

    let computer = 25.0;
    let economy = 25.0;
    let computerset = false;
    let economyset = false;
    const extranames = [];
    const extravals = [];
    const extradays = [];

    for (let i = 10; i < oldexp.length; i++) {
      const name = i - 10 < oldnames.length ? oldnames[i - 10] : '';
      const val = oldexp[i];
      const day = i < olddaily.length ? olddaily[i] : 0.0;
      if (name === 'AP CSA') {
        computer = val;
        computerset = true;
      } else if (name === '计算机') {
        if (!computerset) {
          computer = val;
          computerset = true;
        }
      } else if (name === 'AP Microeconomics' || name === 'AP Macroeconomics') {
        if (!economyset || val > economy) economy = val;
        economyset = true;
      } else if (name === '经济') {
        if (!economyset) {
          economy = val;
          economyset = true;
        }
      } else {
        extranames.push(name);
        extravals.push(val);
        extradays.push(day);
      }
    }

    newexp.push(computer);
    newdaily.push(0.0);
    newexp.push(economy);
    newdaily.push(0.0);
    for (let i = 0; i < extranames.length; i++) {
      newexp.push(extravals[i]);
      newdaily.push(extradays[i]);
    }

    this.subjectexp = newexp;
    this.dailygain = newdaily;
    this.subjectexpname = extranames;
  }
  isapplied() {
    return this.applied;
  }
  setapplied(v) {
    this.applied = v;
  }
  getMajor() {
    return this.major;
  }
  setMajor(v) {
    this.major = v;
  }
  getMajordifficulty() {
    return this.majordifficulty;
  }
  setMajordifficulty(v) {
    this.majordifficulty = v;
  }
  getColleges() {
    return this.colleges;
  }
  addCollege(c) {
    this.colleges.push(c);
  }
  getEdresultday() {
    return this.edresultday;
  }
  setEdresultday(v) {
    this.edresultday = v;
  }
  isrdphase() {
    return this.rdphase;
  }
  setrdphase(v) {
    this.rdphase = v;
  }
  isapplydone() {
    return this.applydone;
  }
  setapplydone(v) {
    this.applydone = v;
  }
  issuddendeath() {
    return this.suddendeath;
  }
  setsuddendeath(v) {
    this.suddendeath = v;
  }

  /* 子域视图不挂在实例字段上，save 的 Object.keys 不会把它们写进 v3。 */
  vitals() {
    const slot = viewSlot(this);
    if (!slot.vitals) slot.vitals = new VitalState(this);
    return slot.vitals;
  }

  academics() {
    const slot = viewSlot(this);
    if (!slot.academics) slot.academics = new AcademicsState(this);
    return slot.academics;
  }

  admissions() {
    const slot = viewSlot(this);
    if (!slot.admissions) slot.admissions = new AdmissionsState(this);
    return slot.admissions;
  }

  researchState() {
    const slot = viewSlot(this);
    if (!slot.research) slot.research = new ResearchState(this);
    return slot.research;
  }

  integrity() {
    const slot = viewSlot(this);
    if (!slot.integrity) slot.integrity = new IntegrityState(this);
    return slot.integrity;
  }
}
