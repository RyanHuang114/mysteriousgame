/* 学术诚信与买题记录的视图。字段仍平铺在 player 上。 */

export class IntegrityState {
  constructor(owner) {
    this.owner = owner;
  }

  getIntegrity() {
    return this.owner.getIntegrity();
  }

  setIntegrity(integrity) {
    this.owner.setIntegrity(integrity);
  }

  getCheatCount() {
    return this.owner.getCheatcount();
  }

  setCheatCount(cheatCount) {
    this.owner.setCheatcount(cheatCount);
  }

  isCheatBanned() {
    return this.owner.ischeatbanned();
  }

  setCheatBanned(banned) {
    this.owner.setcheatbanned(banned);
  }

  isCheatCaught() {
    return this.owner.ischeatcaught();
  }

  setCheatCaught(caught) {
    this.owner.setcheatcaught(caught);
  }

  isSatCheatPurchased() {
    return this.owner.issatcheatpurchased();
  }

  setSatCheatPurchased(purchased) {
    this.owner.setsatcheatpurchased(purchased);
  }

  isToeflCheatPurchased() {
    return this.owner.istoeflcheatpurchased();
  }

  setToeflCheatPurchased(purchased) {
    this.owner.settoeflcheatpurchased(purchased);
  }
}
