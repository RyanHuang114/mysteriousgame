package mysteriousgame;

/* 一个研究主题：学科方向、名称、难度0~10、耗时(天)、回报0~10、工作量0~10 */
public class researchtopic implements java.io.Serializable {
    private static final long serialVersionUID = 1L;
    public String subject;
    public String name;
    public double difficulty;
    public int days;
    public double reward;
    public double workload;

    public researchtopic(String subject, String name, double difficulty, int days, double reward, double workload){
        this.subject = subject;
        this.name = name;
        this.difficulty = difficulty;
        this.days = days;
        this.reward = reward;
        this.workload = workload;
    }
}
