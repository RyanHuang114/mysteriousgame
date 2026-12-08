package mysteriousgame;

public class College implements java.io.Serializable {
    private static final long serialVersionUID = 1L;
    private String name;
    private double schooldifficulty;
    private double essayquality;
    private String round;
    private String result;
    private int resultday;

    public College() {
        this("", 0.0);
    }

    public College(String name, double schooldifficulty) {
        this.name = name;
        this.schooldifficulty = schooldifficulty;
        this.essayquality = 0.0;
        this.round = "RD";
        this.result = "pending";
        this.resultday = 0;
    }

    public String getName() {
        return name;
    }
    public double getSchooldifficulty() {
        return schooldifficulty;
    }
    public double getEssayquality() {
        return essayquality;
    }
    public void setEssayquality(double essayquality) {
        this.essayquality = essayquality;
    }
    public String getRound() {
        return round;
    }
    public void setRound(String round) {
        this.round = round;
    }
    public String getResult() {
        return result;
    }
    public void setResult(String result) {
        this.result = result;
    }
    public int getResultday() {
        return resultday;
    }
    public void setResultday(int resultday) {
        this.resultday = resultday;
    }
}
