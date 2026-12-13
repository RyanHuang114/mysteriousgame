package mysteriousgame.domain;

import java.util.ArrayList;

import mysteriousgame.College;
import mysteriousgame.player;

/** 申请季视图：专业、学校列表和录取结果。字段仍平铺在 player 上。 */
public final class AdmissionsState {
    private final player owner;

    public AdmissionsState(player owner) {
        this.owner = owner;
    }

    public boolean isApplied() {
        return owner.isapplied();
    }

    public void setApplied(boolean applied) {
        owner.setapplied(applied);
    }

    public String getMajor() {
        return owner.getMajor();
    }

    public void setMajor(String major) {
        owner.setMajor(major);
    }

    public int getMajorDifficulty() {
        return owner.getMajordifficulty();
    }

    public void setMajorDifficulty(int difficulty) {
        owner.setMajordifficulty(difficulty);
    }

    public ArrayList<College> getColleges() {
        return owner.getColleges();
    }

    public ArrayList<String> getOffers() {
        return owner.getApplylist();
    }

    public boolean isApplyDone() {
        return owner.isapplydone();
    }

    public void setApplyDone(boolean applyDone) {
        owner.setapplydone(applyDone);
    }

    public boolean isRdPhase() {
        return owner.isrdphase();
    }

    public void setRdPhase(boolean rdPhase) {
        owner.setrdphase(rdPhase);
    }
}
