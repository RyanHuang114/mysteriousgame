package mysteriousgame.domain;

import java.util.ArrayList;

import mysteriousgame.player;

/** 学业视图：课程、熟练度、GPA、AP，以及 SAT/托福成绩字段。不单独参与存档。 */
public final class AcademicsState {
    private final player owner;

    public AcademicsState(player owner) {
        this.owner = owner;
    }

    public ArrayList<String> getSubjects() {
        return owner.getsubjects();
    }

    public double getSubjectExp(int idx) {
        return owner.getSubjectexp(idx);
    }

    public void setSubjectExp(int idx, double value) {
        owner.setSubjectexp(idx, value);
    }

    public double getGpa() {
        return owner.getGPA();
    }

    public void setGpa(double gpa) {
        owner.setGPA(gpa);
    }

    public double getTotalGpa() {
        return owner.getTotalGPA();
    }

    public int getGradeCourseStart() {
        return owner.getGradecoursestart();
    }

    public void setGradeCourseStart(int start) {
        owner.setGradecoursestart(start);
    }

    public ArrayList<String> getApRegistered() {
        return owner.getApregistered();
    }

    public ArrayList<String> getApScores() {
        return owner.getApscores();
    }

    public boolean isApDone() {
        return owner.isapdone();
    }

    public void setApDone(boolean apDone) {
        owner.setapdone(apDone);
    }

    public int getPeCount() {
        return owner.getPecount();
    }

    public double getToeflScore() {
        return owner.gettoeflscorevalue();
    }

    public void setToeflScore(double score) {
        owner.settoeflscorevalue(score);
    }

    public int getSatScore() {
        return owner.getsatscorevalue();
    }

    public void setSatScore(int score) {
        owner.setsatscorevalue(score);
    }
}
