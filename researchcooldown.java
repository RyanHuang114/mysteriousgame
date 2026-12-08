package mysteriousgame;

/* 某个学科拒绝科研后的冷却：date之后（>=date）才可再次询问 */
public class researchcooldown implements java.io.Serializable {
    private static final long serialVersionUID = 1L;
    public String subject;
    public int date;

    public researchcooldown(){
        this("", 0);
    }

    public researchcooldown(String subject, int date){
        this.subject = subject;
        this.date = date;
    }
}
