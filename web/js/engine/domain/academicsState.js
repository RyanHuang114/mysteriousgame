/* 学业视图：课程、熟练度、GPA、AP，以及 SAT/托福成绩。不单独参与存档。 */

export class AcademicsState {
  constructor(owner) {
    this.owner = owner;
  }

  getSubjects() {
    return this.owner.getsubjects();
  }

  getSubjectExp(idx) {
    return this.owner.getSubjectexp(idx);
  }

  setSubjectExp(idx, value) {
    this.owner.setSubjectexp(idx, value);
  }

  getGpa() {
    return this.owner.getGPA();
  }

  setGpa(gpa) {
    this.owner.setGPA(gpa);
  }

  getTotalGpa() {
    return this.owner.getTotalGPA();
  }

  getGradeCourseStart() {
    return this.owner.getGradecoursestart();
  }

  setGradeCourseStart(start) {
    this.owner.setGradecoursestart(start);
  }

  getApRegistered() {
    return this.owner.getApregistered();
  }

  getApScores() {
    return this.owner.getApscores();
  }

  isApDone() {
    return this.owner.isapdone();
  }

  setApDone(apDone) {
    this.owner.setapdone(apDone);
  }

  getPeCount() {
    return this.owner.getPecount();
  }

  getToeflScore() {
    return this.owner.gettoeflscorevalue();
  }

  setToeflScore(score) {
    this.owner.settoeflscorevalue(score);
  }

  getSatScore() {
    return this.owner.getsatscorevalue();
  }

  setSatScore(score) {
    this.owner.setsatscorevalue(score);
  }
}
