package mysteriousgame;

/*竞赛：既保存定义（名称/学科/难度/月份/组队/触发条件），也保存某一年某场竞赛的报名、考试、结果状态*/
public class contest implements java.io.Serializable {
    private static final long serialVersionUID = 1L;

    public String name;
    public String subject;
    public double difficulty;
    public int month;
    public boolean team;
    public String condition;
    public String conditionparam;

    public int year;
    public int examdate;
    public int regdate;
    public int resultdate;
    public String state = "scheduled";
    public String award = "";
    public boolean cheatbought;

    public contest(){
        this("", "", 0.0, 0, false, "", "");
    }

    public contest(String name, String subject, double difficulty, int month, boolean team, String condition, String conditionparam){
        this.name = name;
        this.subject = subject;
        this.difficulty = difficulty;
        this.month = month;
        this.team = team;
        this.condition = condition;
        this.conditionparam = conditionparam;
    }

    public contest copy(){
        return new contest(name, subject, difficulty, month, team, condition, conditionparam);
    }
}
