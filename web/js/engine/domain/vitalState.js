/* 生存状态视图。数值仍在 player 的原字段上，不写入存档。 */

export class VitalState {
  constructor(owner) {
    this.owner = owner;
  }

  getName() {
    return this.owner.getName();
  }

  getLive() {
    return this.owner.getLive();
  }

  setLive(live) {
    this.owner.setLive(live);
  }

  getLiveMax() {
    return this.owner.getLive_max();
  }

  setLiveMax(liveMax) {
    this.owner.setLive_max(liveMax);
  }

  getMood() {
    return this.owner.getMood();
  }

  setMood(mood) {
    this.owner.setMood(mood);
  }

  getMoodMax() {
    return this.owner.getMood_max();
  }

  setMoodMax(moodMax) {
    this.owner.setMood_max(moodMax);
  }

  getEnergy() {
    return this.owner.getEnergy();
  }

  setEnergy(energy) {
    this.owner.setEnergy(energy);
  }

  getMoney() {
    return this.owner.getMoney();
  }

  setMoney(money) {
    this.owner.setMoney(money);
  }

  getLuckiness() {
    return this.owner.getLuckiness();
  }

  getNationality() {
    return this.owner.getNationality();
  }

  setNationality(nationality) {
    this.owner.setNationality(nationality);
  }

  isSuddenDeath() {
    return this.owner.issuddendeath();
  }

  setSuddenDeath(suddenDeath) {
    this.owner.setsuddendeath(suddenDeath);
  }
}
