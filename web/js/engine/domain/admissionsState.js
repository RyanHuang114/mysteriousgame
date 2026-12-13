/* 申请季视图：专业、学校列表和录取结果。字段仍平铺在 player 上。 */

export class AdmissionsState {
  constructor(owner) {
    this.owner = owner;
  }

  isApplied() {
    return this.owner.isapplied();
  }

  setApplied(applied) {
    this.owner.setapplied(applied);
  }

  getMajor() {
    return this.owner.getMajor();
  }

  setMajor(major) {
    this.owner.setMajor(major);
  }

  getMajorDifficulty() {
    return this.owner.getMajordifficulty();
  }

  setMajorDifficulty(difficulty) {
    this.owner.setMajordifficulty(difficulty);
  }

  getColleges() {
    return this.owner.getColleges();
  }

  getOffers() {
    return this.owner.getApplylist();
  }

  isApplyDone() {
    return this.owner.isapplydone();
  }

  setApplyDone(applyDone) {
    this.owner.setapplydone(applyDone);
  }

  isRdPhase() {
    return this.owner.isrdphase();
  }

  setRdPhase(rdPhase) {
    this.owner.setrdphase(rdPhase);
  }
}
