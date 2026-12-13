/* 科研视图：进行中的项目、投稿和已完成列表。字段仍平铺在 player 上。 */

export class ResearchState {
  constructor(owner) {
    this.owner = owner;
  }

  getResearchExp() {
    return this.owner.getResearchexp();
  }

  setResearchExp(exp) {
    this.owner.setResearchexp(exp);
  }

  getCompleted() {
    return this.owner.getResearchlist();
  }

  getProjects() {
    return this.owner.getResearchprojects();
  }

  getSubmissions() {
    return this.owner.getResearchsubmissions();
  }

  getPending() {
    return this.owner.getPendingresearch();
  }

  getExcluded() {
    return this.owner.getResearchexcluded();
  }

  getStarted() {
    return this.owner.getResearchstarted();
  }

  getCooldowns() {
    return this.owner.getResearchcooldowns();
  }
}
