package mysteriousgame.domain;

import mysteriousgame.player;

/** 生存状态视图。数值仍存在 player 的原字段上，本对象是 transient，不写入存档。 */
public final class VitalState {
    private final player owner;

    public VitalState(player owner) {
        this.owner = owner;
    }

    public String getName() {
        return owner.getName();
    }

    public int getLive() {
        return owner.getLive();
    }

    public void setLive(int live) {
        owner.setLive(live);
    }

    public int getLiveMax() {
        return owner.getLive_max();
    }

    public void setLiveMax(int liveMax) {
        owner.setLive_max(liveMax);
    }

    public int getMood() {
        return owner.getMood();
    }

    public void setMood(int mood) {
        owner.setMood(mood);
    }

    public int getMoodMax() {
        return owner.getMood_max();
    }

    public void setMoodMax(int moodMax) {
        owner.setMood_max(moodMax);
    }

    public int getEnergy() {
        return owner.getEnergy();
    }

    public void setEnergy(int energy) {
        owner.setEnergy(energy);
    }

    public int getMoney() {
        return owner.getMoney();
    }

    public void setMoney(int money) {
        owner.setMoney(money);
    }

    public int getLuckiness() {
        return owner.getLuckiness();
    }

    public String getNationality() {
        return owner.getNationality();
    }

    public void setNationality(String nationality) {
        owner.setNationality(nationality);
    }

    public boolean isSuddenDeath() {
        return owner.issuddendeath();
    }

    public void setSuddenDeath(boolean suddenDeath) {
        owner.setsuddendeath(suddenDeath);
    }
}
