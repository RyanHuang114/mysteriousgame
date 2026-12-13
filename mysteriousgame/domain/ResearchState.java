package mysteriousgame.domain;

import java.util.ArrayList;

import mysteriousgame.player;
import mysteriousgame.researchcooldown;
import mysteriousgame.researchproject;
import mysteriousgame.researchsubmission;

/** 科研视图：进行中的项目、投稿和已完成列表。字段仍平铺在 player 上。 */
public final class ResearchState {
    private final player owner;

    public ResearchState(player owner) {
        this.owner = owner;
    }

    public int getResearchExp() {
        return owner.getResearchexp();
    }

    public void setResearchExp(int exp) {
        owner.setResearchexp(exp);
    }

    public ArrayList<String> getCompleted() {
        return owner.getResearchlist();
    }

    public ArrayList<researchproject> getProjects() {
        return owner.getResearchprojects();
    }

    public ArrayList<researchsubmission> getSubmissions() {
        return owner.getResearchsubmissions();
    }

    public ArrayList<String> getPending() {
        return owner.getPendingresearch();
    }

    public ArrayList<String> getExcluded() {
        return owner.getResearchexcluded();
    }

    public ArrayList<String> getStarted() {
        return owner.getResearchstarted();
    }

    public ArrayList<researchcooldown> getCooldowns() {
        return owner.getResearchcooldowns();
    }
}
