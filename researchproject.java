package mysteriousgame;

/* 进行中的科研项目：阶段0文献调研、1数据收集、2数据分析与论文撰写、3完成 */
public class researchproject implements java.io.Serializable {
    private static final long serialVersionUID = 1L;
    public String subject;
    public String topicname;
    public double difficulty;
    public int totaldays;
    public double reward;
    public double workload;
    public String goal;
    public String name;
    public int stage;
    public double progress;
    public boolean literaturecompleted;
    public boolean datacompleted;
    public boolean papercompleted;
    public boolean productcompleted;
    public int exp;
    public int datadays;
    public int quality;

    public researchproject(){
        this("", "", 0.0, 0, 0.0, 0.0, "", "");
    }

    public researchproject(String subject, String topicname, double difficulty, int totaldays,
            double reward, double workload, String goal, String name){
        this.subject = subject;
        this.topicname = topicname;
        this.difficulty = difficulty;
        this.totaldays = totaldays;
        this.reward = reward;
        this.workload = workload;
        this.goal = goal;
        this.name = name;
        this.stage = 0;
        this.progress = 0.0;
    }
}
