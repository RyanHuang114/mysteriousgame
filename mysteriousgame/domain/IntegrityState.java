package mysteriousgame.domain;

import mysteriousgame.player;

/** 学术诚信与买题记录的视图。字段仍平铺在 player 上。 */
public final class IntegrityState {
    private final player owner;

    public IntegrityState(player owner) {
        this.owner = owner;
    }

    public int getIntegrity() {
        return owner.getIntegrity();
    }

    public void setIntegrity(int integrity) {
        owner.setIntegrity(integrity);
    }

    public int getCheatCount() {
        return owner.getCheatcount();
    }

    public void setCheatCount(int cheatCount) {
        owner.setCheatcount(cheatCount);
    }

    public boolean isCheatBanned() {
        return owner.ischeatbanned();
    }

    public void setCheatBanned(boolean banned) {
        owner.setcheatbanned(banned);
    }

    public boolean isCheatCaught() {
        return owner.ischeatcaught();
    }

    public void setCheatCaught(boolean caught) {
        owner.setcheatcaught(caught);
    }

    public boolean isSatCheatPurchased() {
        return owner.issatcheatpurchased();
    }

    public void setSatCheatPurchased(boolean purchased) {
        owner.setsatcheatpurchased(purchased);
    }

    public boolean isToeflCheatPurchased() {
        return owner.istoeflcheatpurchased();
    }

    public void setToeflCheatPurchased(boolean purchased) {
        owner.settoeflcheatpurchased(purchased);
    }
}
